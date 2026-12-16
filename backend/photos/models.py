from django.db import models


class Location(models.Model):
    """A geographic location associated with photos."""

    name = models.CharField(max_length=120)  # "Rome, Italy"
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)

    def __str__(self):
        return self.name


class Tag(models.Model):
    """A descriptive tag for categorizing photos."""

    name = models.CharField(max_length=60, unique=True)

    def __str__(self):
        return self.name


class Album(models.Model):
    """A collection of related photos."""

    title = models.CharField(max_length=150)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)
    cover = models.ForeignKey(
        "Photo",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="cover_of",
    )
    is_published = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class Photo(models.Model):
    """A single photograph with metadata."""

    ORIENTATION_CHOICES = [
        ("landscape", "Landscape"),
        ("portrait", "Portrait"),
        ("square", "Square"),
    ]

    CATEGORY_CHOICES = [
        ("landscape", "Landscape"),
        ("portrait", "Portrait"),
        ("street", "Street"),
        ("architecture", "Architecture"),
        ("wildlife", "Wildlife"),
        ("travel", "Travel"),
        ("nature", "Nature"),
        ("urban", "Urban"),
        ("seascape", "Seascape"),
        ("general", "General"),
    ]

    album = models.ForeignKey(
        Album, on_delete=models.CASCADE, related_name="photos"
    )
    title = models.CharField(max_length=150, blank=True)
    image = models.ImageField(upload_to="photos/originals/%Y/%m/")
    thumbnail = models.ImageField(
        upload_to="photos/thumbs/%Y/%m/", blank=True
    )
    width = models.PositiveIntegerField(default=0)
    height = models.PositiveIntegerField(default=0)
    orientation = models.CharField(
        max_length=10, choices=ORIENTATION_CHOICES, blank=True
    )
    category = models.CharField(
        max_length=20, choices=CATEGORY_CHOICES, default="general", blank=True
    )
    blurhash = models.CharField(max_length=64, blank=True)
    location = models.ForeignKey(
        Location,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="photos",
    )
    tags = models.ManyToManyField(Tag, blank=True, related_name="photos")
    order = models.PositiveIntegerField(default=0)
    captured_at = models.DateField(null=True, blank=True)
    views = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["order", "-created_at"]

    def __str__(self):
        return self.title or f"Photo {self.pk}"
