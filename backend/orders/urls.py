from django.urls import path
from . import views

urlpatterns = [
    path('', views.place_order, name='place-order'),          # POST
    path('mine/', views.my_orders, name='my-orders'),          # GET
    path('<int:pk>/', views.order_detail, name='order-detail'),
    path('<int:pk>/status/', views.update_order_status, name='order-status'),
]
