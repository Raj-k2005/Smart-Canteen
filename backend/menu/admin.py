from django.contrib import admin
from .models import FoodItem


@admin.register(FoodItem)
class FoodItemAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'price', 'available', 'popular', 'prep_time')
    list_filter = ('category', 'available', 'popular')
    search_fields = ('name',)
    list_editable = ('available', 'popular')
