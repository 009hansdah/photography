import os
from rest_framework import viewsets, filters
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import Photo, Album
from .serializers import PhotoSerializer, AlbumSerializer


@api_view(["GET"])
def site_settings(request):
    return Response({
        "instagram_url": os.getenv("VITE_INSTAGRAM_URL", "https://instagram.com/"),
        "linkedin_url": os.getenv("VITE_LINKEDIN_URL", "https://linkedin.com/")
    })

class PhotoViewSet(viewsets.ReadOnlyModelViewSet):
    """Read-only API for browsing photos with filtering and search."""

    queryset = Photo.objects.select_related("location").prefetch_related("tags")
    serializer_class = PhotoSerializer
    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]
    filterset_fields = ["album", "orientation", "category", "location", "tags"]
    search_fields = ["title", "location__name", "tags__name"]
    ordering_fields = ["order", "created_at", "views"]


class AlbumViewSet(viewsets.ReadOnlyModelViewSet):
    """Read-only API for browsing published albums."""

    queryset = Album.objects.filter(is_published=True).prefetch_related(
        "photos__location", "photos__tags"
    )
    serializer_class = AlbumSerializer
    lookup_field = "slug"
