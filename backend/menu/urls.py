from django.urls import path
from . import views

urlpatterns = [
    path('', views.food_list, name='food-list'),
    path('create/', views.food_create, name='food-create'),
    path('<int:pk>/', views.food_detail, name='food-detail'),
    path('<int:pk>/update/', views.food_update, name='food-update'),
]
