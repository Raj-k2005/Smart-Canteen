from rest_framework import serializers
from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ('id', 'food_item', 'name', 'price', 'quantity')


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    placedAt = serializers.DateTimeField(source='placed_at', read_only=True)
    orderId = serializers.CharField(source='order_id', read_only=True)
    pickupSlot = serializers.CharField(source='pickup_slot')
    paymentMethod = serializers.CharField(source='payment_method')
    couponApplied = serializers.BooleanField(source='coupon_applied')

    class Meta:
        model = Order
        fields = (
            'id', 'orderId', 'token', 'status', 'total',
            'pickupSlot', 'paymentMethod', 'couponApplied',
            'eta', 'placedAt', 'items',
        )
        read_only_fields = ('id', 'orderId', 'token', 'status', 'eta', 'placedAt', 'items')


class PlaceOrderSerializer(serializers.Serializer):
    """Validates the incoming cart payload."""
    cart = serializers.ListField(child=serializers.DictField(), min_length=1)
    pickupSlot = serializers.CharField(max_length=20)
    paymentMethod = serializers.CharField(max_length=20)
    couponApplied = serializers.BooleanField(default=False)
