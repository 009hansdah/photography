from django.contrib import admin
from .models import Location, Tag, Album, Photo


@admin.register(Location)
class LocationAdmin(admin.ModelAdmin):
    list_display = ("name", "latitude", "longitude")
    search_fields = ("name",)


@admin.register(Tag)
class TagAdmin(admin.ModelAdmin):
    list_display = ("name",)
    search_fields = ("name",)


class PhotoInline(admin.TabularInline):
    model = Photo
    extra = 0
    fields = ("title", "image", "order", "category", "location", "captured_at", "orientation", "width", "height")
    readonly_fields = ("orientation", "width", "height")


@admin.register(Album)
class AlbumAdmin(admin.ModelAdmin):
    list_display = ("title", "slug", "is_published", "created_at")
    list_filter = ("is_published",)
    prepopulated_fields = {"slug": ("title",)}
    inlines = [PhotoInline]


@admin.register(Photo)
class PhotoAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "album",
        "category",
        "orientation",
        "width",
        "height",
        "location",
        "captured_at",
        "order",
        "views",
    )
    list_filter = ("orientation", "category", "album", "tags", "captured_at")
    search_fields = ("title", "location__name")
    list_editable = ("order",)
    readonly_fields = ("width", "height", "orientation", "blurhash")
    filter_horizontal = ("tags",)
