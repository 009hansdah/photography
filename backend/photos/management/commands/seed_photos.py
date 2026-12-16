"""
Seed the database with sample photos, locations, tags, and an album.
Usage: python manage.py seed_photos
"""
import os
import shutil
from pathlib import Path

from django.conf import settings
from django.core.files import File
from django.core.management.base import BaseCommand

from photos.models import Album, Location, Photo, Tag


SAMPLE_DATA = [
    {
        "title": "Storm Over the Moors",
        "filename": "storm-clouds.jpg",
        "location": {"name": "Yorkshire, England", "lat": 54.0, "lng": -1.5},
        "tags": ["landscape", "black & white"],
        "order": 1,
        "captured_at": "2024-03-15",
        "views": 12400,
    },
    {
        "title": "Fontana di Trevi",
        "filename": "trevi-fountain.jpg",
        "location": {"name": "Rome, Italy", "lat": 41.9009, "lng": 12.4833},
        "tags": ["architecture", "travel"],
        "order": 2,
        "captured_at": "2024-06-22",
        "views": 8900,
    },
    {
        "title": "Tropical Stillness",
        "filename": "tropical-bird.jpg",
        "location": {"name": "Costa Rica", "lat": 10.0, "lng": -84.0},
        "tags": ["nature", "wildlife"],
        "order": 3,
        "captured_at": "2024-01-10",
        "views": 6200,
    },
    {
        "title": "The Shard Reflections",
        "filename": "glass-building.jpg",
        "location": {"name": "London, England", "lat": 51.5074, "lng": -0.1278},
        "tags": ["architecture", "urban"],
        "order": 4,
        "captured_at": "2024-05-03",
        "views": 15300,
    },
    {
        "title": "Golden Hour Rush",
        "filename": "city-skyline.jpg",
        "location": {"name": "Chicago, USA", "lat": 41.8781, "lng": -87.6298},
        "tags": ["urban", "street"],
        "order": 5,
        "captured_at": "2024-07-18",
        "views": 21000,
    },
    {
        "title": "Atlantic Fury",
        "filename": "ocean-waves.jpg",
        "location": {"name": "Cornwall, England", "lat": 50.2660, "lng": -5.0527},
        "tags": ["landscape", "seascape"],
        "order": 6,
        "captured_at": "2024-02-28",
        "views": 9700,
    },
    {
        "title": "Via delle Grotte",
        "filename": "narrow-alley.jpg",
        "location": {"name": "Matera, Italy", "lat": 40.6663, "lng": 16.6114},
        "tags": ["street", "travel"],
        "order": 7,
        "captured_at": "2024-06-25",
        "views": 7300,
    },
    {
        "title": "Torres del Paine",
        "filename": "mountain-lake.jpg",
        "location": {"name": "Patagonia, Chile", "lat": -51.0, "lng": -73.0},
        "tags": ["landscape", "travel"],
        "order": 8,
        "captured_at": "2024-04-12",
        "views": 18500,
    },
    {
        "title": "Saharan Solitude",
        "filename": "desert-dunes.jpg",
        "location": {"name": "Merzouga, Morocco", "lat": 31.0801, "lng": -4.0131},
        "tags": ["landscape", "travel"],
        "order": 9,
        "captured_at": "2024-11-05",
        "views": 11200,
    },
]


class Command(BaseCommand):
    help = "Seed the database with sample photography portfolio data"

    def add_arguments(self, parser):
        parser.add_argument(
            "--photos-dir",
            type=str,
            default=str(
                Path(settings.BASE_DIR).parent / "frontend" / "public" / "photos"
            ),
            help="Directory containing sample photo files",
        )

    def handle(self, *args, **options):
        photos_dir = Path(options["photos_dir"])

        if not photos_dir.exists():
            self.stderr.write(
                self.style.ERROR(f"Photos directory not found: {photos_dir}")
            )
            return

        # Create album
        album, _ = Album.objects.get_or_create(
            slug="portfolio",
            defaults={
                "title": "Portfolio",
                "description": "A curated collection of photographs from around the world.",
                "is_published": True,
            },
        )
        self.stdout.write(f"Album: {album.title}")

        for item in SAMPLE_DATA:
            # Location
            loc_data = item["location"]
            location, _ = Location.objects.get_or_create(
                name=loc_data["name"],
                defaults={"latitude": loc_data["lat"], "longitude": loc_data["lng"]},
            )

            # Tags
            tags = []
            for tag_name in item["tags"]:
                tag, _ = Tag.objects.get_or_create(name=tag_name)
                tags.append(tag)

            # Photo
            photo_file = photos_dir / item["filename"]
            if not photo_file.exists():
                self.stderr.write(
                    self.style.WARNING(f"  Skipping {item['filename']}: file not found")
                )
                continue

            # Check if already exists
            existing = Photo.objects.filter(
                title=item["title"], album=album
            ).first()
            if existing:
                self.stdout.write(f"  Already exists: {item['title']}")
                continue

            photo = Photo(
                album=album,
                title=item["title"],
                location=location,
                order=item["order"],
                captured_at=item["captured_at"],
                views=item["views"],
            )

            with open(photo_file, "rb") as f:
                photo.image.save(item["filename"], File(f), save=False)

            photo.save()
            photo.tags.set(tags)

            self.stdout.write(
                self.style.SUCCESS(f"  Created: {item['title']} ({location.name})")
            )

        self.stdout.write(self.style.SUCCESS("\nSeed complete!"))
