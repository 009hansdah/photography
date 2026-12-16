from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework.routers import DefaultRouter
from photos.views import PhotoViewSet, AlbumViewSet, site_settings

router = DefaultRouter()
router.register("photos", PhotoViewSet)
router.register("albums", AlbumViewSet)

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/settings/", site_settings, name="site_settings"),
    path("api/v1/", include(router.urls)),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
