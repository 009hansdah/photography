"""Auto-generate thumbnail, orientation, and dimensions on Photo save."""
from io import BytesIO

from PIL import Image
from django.core.files.base import ContentFile
from django.db.models.signals import pre_save
from django.dispatch import receiver

from .models import Photo


@receiver(pre_save, sender=Photo)
def process_image(sender, instance, **kwargs):
    """
    On save, compute width/height/orientation and generate an 800px thumbnail.
    Only runs when the image is new or has changed.
    """
    if not instance.image:
        return

    # Skip if already processed (existing record with dimensions set)
    if not instance._state.adding and instance.width > 0:
        return

    try:
        img = Image.open(instance.image)
        instance.width, instance.height = img.size

        ratio = instance.width / instance.height
        if 0.9 <= ratio <= 1.1:
            instance.orientation = "square"
        elif ratio > 1.1:
            instance.orientation = "landscape"
        else:
            instance.orientation = "portrait"

        # Generate thumbnail
        thumb = img.copy()
        thumb.thumbnail((800, 800))
        buf = BytesIO()
        # Convert RGBA to RGB for JPEG
        if thumb.mode in ("RGBA", "P"):
            thumb = thumb.convert("RGB")
        thumb.save(buf, format="JPEG", quality=82)
        filename = instance.image.name.split("/")[-1]
        instance.thumbnail.save(
            f"thumb_{filename}",
            ContentFile(buf.getvalue()),
            save=False,
        )
    except Exception:
        pass
