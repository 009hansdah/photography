# Photography Portfolio — Implementation Plan

A responsive, elegant photography portfolio with two distinct browsing experiences — **Infinite Flow View** and **Grid View** — inspired by the attached references (House of Yellow color palette, Apple "Shot on iPhone" flow gallery, and an editorial masonry grid). Backend on Django + PostgreSQL, frontend on React with modern animation libraries. Fully responsive across mobile, tablet, and desktop.

---

## 1. Design Language

### 1.1 Color Palette (from reference)
| Token | Hex (approx) | Usage |
|---|---|---|
| `--color-bg-light` | `#F3F0A6` | Pale yellow background (light sections, cards) |
| `--color-bg-dark` | `#0A0A0A` | Near-black background (flow view, dark sections) |
| `--color-ink` | `#111111` | Primary text on light bg |
| `--color-paper` | `#F5F5F0` | Off-white text on dark bg |
| `--color-accent` | `#F3F0A6` | CTA pill buttons, highlights on dark bg |
| `--color-muted` | `#8A8A85` | Secondary text, meta labels |
| `--color-line` | `#D8D5A0` / `#2A2A2A` | Divider lines (light/dark variants) |

### 1.2 Typography
- Display: a tight, bold grotesk (e.g. **Neue Montreal**, **Suisse Int'l**, or **General Sans**) for headings/logo lockup.
- Body/meta: a clean sans (e.g. **Inter** or **Söhne**) at small sizes for tags, view counts, location labels.
- Maintain generous negative space; type scales down proportionally on mobile (see §6).

### 1.3 Signature Interactions
- **Flow View**: horizontal, edge-to-edge filmstrip of full-bleed images that drifts/scrolls infinitely, subtle parallax and scale-on-hover/tap.
- **Grid View**: dense, variable-aspect masonry grid, minimal gutters, hover reveal of title/location.
- Shared: soft crossfade between routes, magnetic cursor on desktop, tap-scale feedback on touch.

---

## 2. Tech Stack

### Backend
- **Django 5** + **Django REST Framework**
- **PostgreSQL** (via `psycopg`)
- **django-cors-headers**, **django-filter**
- **Pillow** for image processing (thumbnails, blurhash generation)
- **django-storages** + S3/Cloudflare R2 for media (or local `MEDIA_ROOT` in dev)
- **Celery + Redis** (optional, for async thumbnail/variant generation)

### Frontend
- **React 18** + **Vite**
- **React Router v6**
- **TailwindCSS** (utility styling, responsive breakpoints, CSS variables for theme tokens)
- **Framer Motion** — page transitions, hover/tap micro-interactions, shared layout animations
- **GSAP + ScrollTrigger** — the infinite horizontal flow, scroll-driven parallax
- **Lenis** (`@studio-freight/lenis`) — buttery smooth scroll, ties into GSAP ScrollTrigger
- **embla-carousel-react** (optional alternative/fallback engine for the flow, has robust native touch/drag support — pairs well with GSAP for visuals)
- **react-intersection-observer** — lazy loading, view-based animation triggers
- **react-use-gesture / @use-gesture/react** — drag, swipe, pinch across touch and pointer devices
- **react-query (TanStack Query)** — data fetching/caching from DRF API
- **blurhash / react-blurhash** — placeholder shimmer while full-res image loads

---

## 3. Backend — Django + PostgreSQL

### 3.1 Data Models

```python
# photos/models.py
from django.db import models

class Location(models.Model):
    name = models.CharField(max_length=120)          # "Rome, Italy"
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)

    def __str__(self):
        return self.name


class Tag(models.Model):
    name = models.CharField(max_length=60, unique=True)

    def __str__(self):
        return self.name


class Album(models.Model):
    title = models.CharField(max_length=150)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)
    cover = models.ForeignKey(
        "Photo", null=True, blank=True,
        on_delete=models.SET_NULL, related_name="cover_of"
    )
    is_published = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class Photo(models.Model):
    ORIENTATION_CHOICES = [
        ("landscape", "Landscape"),
        ("portrait", "Portrait"),
        ("square", "Square"),
    ]

    album = models.ForeignKey(Album, on_delete=models.CASCADE, related_name="photos")
    title = models.CharField(max_length=150, blank=True)
    image = models.ImageField(upload_to="photos/originals/%Y/%m/")
    thumbnail = models.ImageField(upload_to="photos/thumbs/%Y/%m/", blank=True)
    width = models.PositiveIntegerField(default=0)
    height = models.PositiveIntegerField(default=0)
    orientation = models.CharField(max_length=10, choices=ORIENTATION_CHOICES, blank=True)
    blurhash = models.CharField(max_length=64, blank=True)
    location = models.ForeignKey(Location, null=True, blank=True,
                                  on_delete=models.SET_NULL, related_name="photos")
    tags = models.ManyToManyField(Tag, blank=True, related_name="photos")
    order = models.PositiveIntegerField(default=0)
    captured_at = models.DateField(null=True, blank=True)
    views = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["order", "-created_at"]

    def __str__(self):
        return self.title or f"Photo {self.pk}"
```

`width`, `height`, `orientation`, and `blurhash` are computed on save (via a `pre_save`/`post_save` signal using **Pillow**) so the frontend can reserve correct aspect-ratio boxes before the image loads — this is essential for a jump-free responsive masonry grid.

### 3.2 Signals — auto-generate thumbnail + blurhash + orientation

```python
# photos/signals.py
from PIL import Image
from django.db.models.signals import pre_save
from django.dispatch import receiver
from io import BytesIO
from django.core.files.base import ContentFile
import blurhash as bh
from .models import Photo

@receiver(pre_save, sender=Photo)
def process_image(sender, instance, **kwargs):
    if not instance.image or instance._state.adding is False and instance.blurhash:
        return
    img = Image.open(instance.image)
    instance.width, instance.height = img.size
    ratio = instance.width / instance.height
    instance.orientation = (
        "square" if 0.9 <= ratio <= 1.1
        else "landscape" if ratio > 1.1
        else "portrait"
    )
    small = img.copy()
    small.thumbnail((32, 32))
    instance.blurhash = bh.encode(small, x_components=4, y_components=3)

    thumb = img.copy()
    thumb.thumbnail((800, 800))
    buf = BytesIO()
    thumb.save(buf, format="JPEG", quality=82)
    instance.thumbnail.save(
        f"thumb_{instance.image.name.split('/')[-1]}",
        ContentFile(buf.getvalue()),
        save=False,
    )
```

### 3.3 Serializers & API

```python
# photos/serializers.py
from rest_framework import serializers
from .models import Photo, Album, Location, Tag

class LocationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Location
        fields = ["id", "name", "latitude", "longitude"]

class TagSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tag
        fields = ["id", "name"]

class PhotoSerializer(serializers.ModelSerializer):
    location = LocationSerializer(read_only=True)
    tags = TagSerializer(many=True, read_only=True)
    srcset = serializers.SerializerMethodField()

    class Meta:
        model = Photo
        fields = [
            "id", "title", "image", "thumbnail", "srcset",
            "width", "height", "orientation", "blurhash",
            "location", "tags", "order", "captured_at", "views",
        ]

    def get_srcset(self, obj):
        # Return responsive image URLs (e.g. via storage backend transforms
        # or pre-generated sizes: 480w / 800w / 1200w / 2000w)
        request = self.context.get("request")
        base = obj.image.url
        return {
            "480": base,   # swap for real resized variants in production
            "800": obj.thumbnail.url if obj.thumbnail else base,
            "1600": base,
            "2400": base,
        }

class AlbumSerializer(serializers.ModelSerializer):
    photos = PhotoSerializer(many=True, read_only=True)

    class Meta:
        model = Album
        fields = ["id", "title", "slug", "description", "photos", "is_published"]
```

```python
# photos/views.py
from rest_framework import viewsets, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import Photo, Album
from .serializers import PhotoSerializer, AlbumSerializer

class PhotoViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Photo.objects.select_related("location").prefetch_related("tags")
    serializer_class = PhotoSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ["album", "orientation", "location", "tags"]
    search_fields = ["title", "location__name", "tags__name"]
    ordering_fields = ["order", "created_at", "views"]

class AlbumViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Album.objects.filter(is_published=True).prefetch_related("photos")
    serializer_class = AlbumSerializer
    lookup_field = "slug"
```

### 3.4 URL Routing

```python
# config/urls.py
from rest_framework.routers import DefaultRouter
from photos.views import PhotoViewSet, AlbumViewSet

router = DefaultRouter()
router.register("photos", PhotoViewSet)
router.register("albums", AlbumViewSet)

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/", include(router.urls)),
]
```

**Key endpoints**
- `GET /api/v1/photos/?album=<slug>&ordering=order` — flow/grid feed
- `GET /api/v1/photos/?orientation=portrait`
- `GET /api/v1/albums/<slug>/`
- `GET /api/v1/photos/?search=rome`

### 3.5 Settings essentials
- `CORS_ALLOWED_ORIGINS` for the Vite dev server / production frontend domain.
- `DATABASES` → Postgres via `dj-database-url` or explicit `ENGINE: django.db.backends.postgresql`.
- Pagination: `PageNumberPagination` with a `page_size` tuned per view (grid can request larger pages; flow can use cursor-based infinite pagination).
- Consider a `DEVICE`-aware `srcset` endpoint or pre-generated image variants (480/800/1600/2400px) so mobile never downloads desktop-sized originals.

---

## 4. Frontend — React Architecture

### 4.1 Folder Structure

```
src/
├── api/
│   └── client.js            # axios/fetch wrapper + React Query hooks
├── assets/
├── components/
│   ├── layout/
│   │   ├── Navbar.jsx
│   │   └── ViewSwitcher.jsx  # Flow | Grid | (Map) toggle, top-right pill
│   ├── flow/
│   │   ├── FlowView.jsx
│   │   ├── FlowTrack.jsx     # GSAP-driven horizontal track
│   │   └── FlowItem.jsx
│   ├── grid/
│   │   ├── GridView.jsx
│   │   ├── GridItem.jsx
│   │   └── useMasonryColumns.js
│   └── common/
│       ├── ImageWithBlurhash.jsx
│       ├── LocationTag.jsx
│       └── LightboxModal.jsx
├── hooks/
│   ├── useLenis.js
│   ├── useBreakpoint.js
│   └── useResponsiveColumns.js
├── pages/
│   ├── Home.jsx
│   ├── Album.jsx
│   └── PhotoDetail.jsx
├── styles/
│   ├── tokens.css            # CSS variables (color, spacing, radii)
│   └── index.css
├── App.jsx
└── main.jsx
```

### 4.2 View Switcher (shared header)
A pill-shaped toggle (`Flow | Grid | Map`) fixed top-right, mirroring the reference. State lives in the route (`/?view=flow` or `/?view=grid`) so it's shareable/bookmarkable and survives refresh.

```jsx
// components/layout/ViewSwitcher.jsx
import { motion } from "framer-motion";
import { useSearchParams } from "react-router-dom";

const VIEWS = ["flow", "grid"];

export default function ViewSwitcher() {
  const [params, setParams] = useSearchParams();
  const active = params.get("view") || "flow";

  return (
    <div className="view-switcher" role="tablist">
      {VIEWS.map((v) => (
        <button
          key={v}
          role="tab"
          aria-selected={active === v}
          className={`view-switcher__btn ${active === v ? "is-active" : ""}`}
          onClick={() => setParams({ view: v })}
        >
          {active === v && (
            <motion.span
              layoutId="view-pill"
              className="view-switcher__pill"
              transition={{ type: "spring", stiffness: 400, damping: 32 }}
            />
          )}
          <span className="relative z-10">{v[0].toUpperCase() + v.slice(1)}</span>
        </button>
      ))}
    </div>
  );
}
```

### 4.3 Flow View — infinite horizontal scroll (GSAP + Lenis)

Core idea: an oversized horizontal track duplicated/looped, driven by `GSAP.quickTo` for inertia and `ScrollTrigger` to translate vertical wheel/touch input into horizontal motion. Lenis smooths the raw scroll delta.

```jsx
// components/flow/FlowTrack.jsx
import { useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import Lenis from "@studio-freight/lenis";
import FlowItem from "./FlowItem";

gsap.registerPlugin(ScrollTrigger);

export default function FlowTrack({ photos }) {
  const trackRef = useRef(null);
  const wrapperRef = useRef(null);

  useLayoutEffect(() => {
    const lenis = new Lenis({ orientation: "horizontal", smoothWheel: true });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    const track = trackRef.current;
    const totalWidth = track.scrollWidth - window.innerWidth;

    const ctx = gsap.context(() => {
      gsap.to(track, {
        x: () => -totalWidth,
        ease: "none",
        scrollTrigger: {
          trigger: wrapperRef.current,
          start: "top top",
          end: () => `+=${totalWidth}`,
          scrub: 1,
          pin: true,
          invalidateOnRefresh: true,
        },
      });
    }, wrapperRef);

    return () => {
      ctx.revert();
      lenis.destroy();
    };
  }, [photos]);

  return (
    <div ref={wrapperRef} className="flow-wrapper">
      <div ref={trackRef} className="flow-track">
        {photos.map((p) => (
          <FlowItem key={p.id} photo={p} />
        ))}
      </div>
    </div>
  );
}
```

```jsx
// components/flow/FlowItem.jsx
import { motion } from "framer-motion";
import ImageWithBlurhash from "../common/ImageWithBlurhash";
import LocationTag from "../common/LocationTag";

export default function FlowItem({ photo }) {
  return (
    <motion.figure
      className={`flow-item flow-item--${photo.orientation}`}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <ImageWithBlurhash photo={photo} sizes="(max-width: 640px) 80vw, 40vw" />
      <figcaption className="flow-item__meta">
        <LocationTag location={photo.location} />
      </figcaption>
    </motion.figure>
  );
}
```

> **Note on responsiveness**: On touch devices, horizontal `ScrollTrigger`-pinning can feel heavy. Below the `md` breakpoint, swap the GSAP-pin engine for **embla-carousel-react** with `dragFree: true` and `loop: true` — same visual language, native touch/momentum, far lighter on mobile GPUs/battery. See §6.2.

### 4.4 Grid View — responsive masonry

```jsx
// components/grid/GridView.jsx
import { motion, AnimatePresence } from "framer-motion";
import GridItem from "./GridItem";
import useResponsiveColumns from "../../hooks/useResponsiveColumns";

export default function GridView({ photos }) {
  const columns = useResponsiveColumns(photos); // returns array-of-arrays per column

  return (
    <div className="grid-view" style={{ "--cols": columns.length }}>
      {columns.map((col, i) => (
        <div className="grid-view__col" key={i}>
          <AnimatePresence>
            {col.map((photo) => (
              <motion.div
                key={photo.id}
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              >
                <GridItem photo={photo} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}
```

```js
// hooks/useResponsiveColumns.js
import { useMemo } from "react";
import useBreakpoint from "./useBreakpoint";

const COLS_BY_BREAKPOINT = { base: 1, sm: 2, md: 3, lg: 4, xl: 5 };

export default function useResponsiveColumns(photos) {
  const bp = useBreakpoint(); // "base" | "sm" | "md" | "lg" | "xl"
  const colCount = COLS_BY_BREAKPOINT[bp] ?? 3;

  return useMemo(() => {
    const cols = Array.from({ length: colCount }, () => []);
    const heights = new Array(colCount).fill(0);
    photos.forEach((p) => {
      const shortest = heights.indexOf(Math.min(...heights));
      cols[shortest].push(p);
      heights[shortest] += p.height / p.width; // approximate rendered height
    });
    return cols;
  }, [photos, colCount]);
}
```

```jsx
// hooks/useBreakpoint.js
import { useState, useEffect } from "react";

const QUERIES = {
  xl: "(min-width: 1280px)",
  lg: "(min-width: 1024px)",
  md: "(min-width: 768px)",
  sm: "(min-width: 480px)",
};

export default function useBreakpoint() {
  const [bp, setBp] = useState("base");

  useEffect(() => {
    const mqls = Object.entries(QUERIES).map(([key, q]) => [key, window.matchMedia(q)]);
    const evaluate = () => {
      const match = mqls.find(([, mql]) => mql.matches);
      setBp(match ? match[0] : "base");
    };
    evaluate();
    mqls.forEach(([, mql]) => mql.addEventListener("change", evaluate));
    return () => mqls.forEach(([, mql]) => mql.removeEventListener("change", evaluate));
  }, []);

  return bp;
}
```

Each `GridItem` reserves its box via `aspect-ratio: width / height` (from the API payload) so there is **zero layout shift** while images lazy-load — critical on slower mobile connections.

### 4.5 Location Tag (shared component)

```jsx
// components/common/LocationTag.jsx
export default function LocationTag({ location }) {
  if (!location) return null;
  return (
    <span className="location-tag">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 22s7-6.5 7-12a7 7 0 1 0-14 0c0 5.5 7 12 7 12z" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="12" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      {location.name}
    </span>
  );
}
```

### 4.6 Image component with Blurhash placeholder

```jsx
// components/common/ImageWithBlurhash.jsx
import { Blurhash } from "react-blurhash";
import { useState } from "react";

export default function ImageWithBlurhash({ photo, sizes }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="image-frame" style={{ aspectRatio: `${photo.width}/${photo.height}` }}>
      {!loaded && (
        <Blurhash hash={photo.blurhash} width="100%" height="100%" resolutionX={32} resolutionY={32} />
      )}
      <img
        src={photo.srcset["1600"]}
        srcSet={`${photo.srcset["480"]} 480w, ${photo.srcset["800"]} 800w, ${photo.srcset["1600"]} 1600w, ${photo.srcset["2400"]} 2400w`}
        sizes={sizes}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        style={{ opacity: loaded ? 1 : 0 }}
        alt={photo.title}
      />
    </div>
  );
}
```

---

## 5. Data Fetching

```js
// api/client.js
import { useQuery } from "@tanstack/react-query";

const BASE_URL = import.meta.env.VITE_API_URL;

export function usePhotos({ album, orientation, ordering = "order" } = {}) {
  return useQuery({
    queryKey: ["photos", { album, orientation, ordering }],
    queryFn: async () => {
      const params = new URLSearchParams({ ordering, ...(album && { album }), ...(orientation && { orientation }) });
      const res = await fetch(`${BASE_URL}/api/v1/photos/?${params}`);
      if (!res.ok) throw new Error("Failed to fetch photos");
      return res.json();
    },
    staleTime: 5 * 60 * 1000,
  });
}
```

---

## 6. Responsive Strategy (mobile → desktop)

The two views need **different engines, not just scaled-down CSS**, because "infinite horizontal drag" behaves very differently with a mouse+wheel vs. a thumb.

### 6.1 Breakpoints

| Name | Width | Notes |
|---|---|---|
| `base` | < 480px | Phones (portrait) |
| `sm` | ≥ 480px | Large phones / small tablets (portrait) |
| `md` | ≥ 768px | Tablets |
| `lg` | ≥ 1024px | Small laptops |
| `xl` | ≥ 1280px | Desktop / large monitors |

Use Tailwind's config to mirror these exactly so utility classes (`md:grid-cols-3`) and the `useBreakpoint` hook stay in sync:

```js
// tailwind.config.js
module.exports = {
  theme: {
    screens: { sm: "480px", md: "768px", lg: "1024px", xl: "1280px", "2xl": "1536px" },
    extend: {
      colors: {
        bgLight: "#F3F0A6",
        bgDark: "#0A0A0A",
        ink: "#111111",
        paper: "#F5F5F0",
        muted: "#8A8A85",
      },
    },
  },
};
```

### 6.2 Flow View responsiveness

| Breakpoint | Engine | Item width | Interaction |
|---|---|---|---|
| `base`/`sm` (mobile) | **embla-carousel-react**, `dragFree: true`, `loop: true` | ~80vw per item, peek of next | Native touch swipe, momentum, snap-free drag |
| `md` (tablet) | Embla or light GSAP (test perf) | ~55vw | Touch + trackpad |
| `lg`/`xl` (desktop) | **GSAP + ScrollTrigger + Lenis**, pinned section | ~40vw landscape / ~24vw portrait | Mouse wheel → horizontal translate, drag-to-scrub, hover scale |

Implementation pattern: a single `FlowView.jsx` picks the engine at runtime:

```jsx
// components/flow/FlowView.jsx
import useBreakpoint from "../../hooks/useBreakpoint";
import FlowTrackGSAP from "./FlowTrack";
import FlowTrackEmbla from "./FlowTrackEmbla";

export default function FlowView({ photos }) {
  const bp = useBreakpoint();
  const isTouchPrimary = bp === "base" || bp === "sm";
  return isTouchPrimary
    ? <FlowTrackEmbla photos={photos} />
    : <FlowTrackGSAP photos={photos} />;
}
```

Additional mobile-specific rules:
- Disable `ScrollTrigger` pinning below `md` (pinning + address-bar collapse causes jank on iOS Safari).
- Reduce parallax/scale amplitude by ~60% on touch devices (`prefers-reduced-motion` and coarse-pointer media queries both checked).
- Respect `@media (prefers-reduced-motion: reduce)` globally — swap GSAP/Framer transitions for simple opacity crossfades.

```css
@media (hover: none) and (pointer: coarse) {
  .flow-item:active { transform: scale(0.98); }
}
@media (prefers-reduced-motion: reduce) {
  * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
```

### 6.3 Grid View responsiveness

- Column count driven by `useResponsiveColumns` (§4.4): **1 → 2 → 3 → 4 → 5** columns from `base` to `xl`.
- Gutter shrinks on mobile: `--grid-gap: clamp(2px, 0.6vw, 12px)`.
- On `base`/`sm`, switch from hover-reveal captions (no hover on touch) to **always-visible, compact caption** under each image (title truncated + location tag), matching the "tag for location below every image" requirement uniformly across breakpoints.
- Tap target for opening the lightbox is the whole card (min 44×44px per Apple/Google touch guidelines).

```css
.grid-view {
  display: grid;
  grid-template-columns: repeat(var(--cols), 1fr);
  gap: var(--grid-gap, 8px);
  padding: clamp(12px, 3vw, 32px);
}
.grid-item__caption {
  opacity: 1; /* mobile: always visible */
}
@media (min-width: 1024px) {
  .grid-item__caption {
    opacity: 0;
    transition: opacity 0.3s ease;
  }
  .grid-item:hover .grid-item__caption { opacity: 1; }
}
```

### 6.4 Navigation & View Switcher on small screens

- Nav collapses to a hamburger + logo lockup below `md`; the Flow/Grid pill switcher moves from top-right to a **sticky bottom bar** on mobile (thumb-reachable), matching common mobile-app ergonomics.
- Connect/CTA button becomes icon-only or moves into the hamburger menu below `sm`.

```css
.view-switcher {
  position: fixed;
  top: 20px; right: 20px;
}
@media (max-width: 767px) {
  .view-switcher {
    top: auto; right: 50%;
    bottom: 16px; transform: translateX(50%);
  }
}
```

### 6.5 Images & performance across devices

- Serve `srcset`/`sizes` (already modeled in §3–4) so phones fetch ≤800px variants, desktops fetch up to 2400px.
- Use `loading="lazy"` + `IntersectionObserver` pre-fetch of the *next* 2–3 flow items so swiping never shows a blank frame.
- Cap concurrent decoded full-res images in Flow View (recycle offscreen `<img>` `src` to a low-res placeholder) to control memory on lower-end phones.
- Test both views under Chrome DevTools' CPU 4x throttling + `prefers-reduced-data` to confirm graceful degradation.

### 6.6 Touch vs. pointer input matrix

| Input | Flow View | Grid View |
|---|---|---|
| Touch swipe (phone) | Embla drag/snap, horizontal | Vertical scroll, tap to open lightbox |
| Trackpad (laptop) | Two-finger horizontal scroll → GSAP scrub | Vertical scroll |
| Mouse wheel (desktop) | Vertical wheel mapped to horizontal translate | Normal vertical scroll |
| Keyboard | `←/→` to move flow track (a11y) | `Tab` focuses grid items, `Enter` opens lightbox |

---

## 7. Accessibility Checklist
- All images have descriptive `alt` text (title + location fallback: `"Photo — Rome, Italy"`).
- Flow/Grid switcher and lightbox are keyboard-navigable with visible focus rings (`:focus-visible`).
- Color contrast: verify pale-yellow-on-black and black-on-pale-yellow meet WCAG AA for meta text (may need to darken `--color-muted` slightly on light bg).
- Respect `prefers-reduced-motion` (see §6.2).

---

## 8. Suggested Milestones

1. **Backend scaffolding** — models, migrations, admin, seed script with sample photos/locations/tags.
2. **API layer** — DRF viewsets, srcset/thumbnail pipeline, Postman/Insomnia collection.
3. **Design tokens & layout shell** — Tailwind config, navbar, view switcher, routing.
4. **Grid View** (build first — simpler, validates data + image pipeline end-to-end, responsive columns).
5. **Flow View** — desktop GSAP/Lenis engine, then mobile Embla engine, then merge via `useBreakpoint` switch.
6. **Lightbox / detail view** — shared element transition (Framer Motion `layoutId`) from grid/flow item to full detail.
7. **Cross-device QA** — real-device testing (iOS Safari, Android Chrome), Lighthouse mobile audit, reduced-motion audit.
8. **Deploy** — Django on Railway/Render/Fly.io + managed Postgres; React static build on Vercel/Netlify; media on S3/R2 with CDN.

---

## 9. package.json (frontend dependencies reference)

```json
{
  "dependencies": {
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "react-router-dom": "^6.26.0",
    "@tanstack/react-query": "^5.51.0",
    "framer-motion": "^11.3.0",
    "gsap": "^3.12.5",
    "@studio-freight/lenis": "^1.0.42",
    "embla-carousel-react": "^8.1.6",
    "@use-gesture/react": "^10.3.1",
    "react-intersection-observer": "^9.13.0",
    "react-blurhash": "^0.3.0",
    "blurhash": "^2.0.5",
    "tailwindcss": "^3.4.9",
    "clsx": "^2.1.1"
  }
}
```

## 10. requirements.txt (backend dependencies reference)

```
Django>=5.0,<5.1
djangorestframework>=3.15
django-cors-headers>=4.4
django-filter>=24.2
psycopg[binary]>=3.2
Pillow>=10.4
blurhash-python>=1.1.3
django-storages>=1.14
boto3>=1.34
gunicorn>=22.0
whitenoise>=6.7
python-dotenv>=1.0
```
