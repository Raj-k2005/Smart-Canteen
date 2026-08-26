from django.contrib import admin
from .models import Order, OrderItem


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ('food_item', 'name', 'price', 'quantity')


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('order_id', 'token', 'user', 'status', 'total', 'pickup_slot', 'placed_at')
    list_filter = ('status',)
    search_fields = ('order_id', 'token', 'user__username')
    list_editable = ('status',)
    inlines = [OrderItemInline]
