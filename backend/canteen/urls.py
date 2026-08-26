from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('users.urls')),
    path('api/menu/', include('menu.urls')),
    path('api/orders/', include('orders.urls')),
    path('api/admin/orders/', include([
        path('', __import__('orders.views', fromlist=['admin_orders']).admin_orders),
    ])),
    path('api/queue/', __import__('orders.views', fromlist=['queue_status']).queue_status),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
