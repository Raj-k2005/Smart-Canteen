import random
import string
from django.db import models
from django.conf import settings
from menu.models import FoodItem


def generate_token():
    return f"T-{random.randint(10, 99)}"


def generate_order_id():
    return f"ORD-{random.randint(1000, 9999)}"


class Order(models.Model):
    STATUS_CHOICES = [
        ('placed', 'Placed'),
        ('preparing', 'Preparing'),
        ('ready', 'Ready'),
        ('completed', 'Completed'),
    ]

    order_id = models.CharField(max_length=20, unique=True, default=generate_order_id)
    token = models.CharField(max_length=10, default=generate_token)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='orders',
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='placed')
    total = models.PositiveIntegerField(default=0)
    pickup_slot = models.CharField(max_length=20, blank=True, default='')
    payment_method = models.CharField(max_length=20, blank=True, default='upi')
    coupon_applied = models.BooleanField(default=False)
    eta = models.PositiveSmallIntegerField(default=12, help_text='Minutes')
    placed_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-placed_at']

    def __str__(self):
        return f"{self.order_id} — {self.user.username} — {self.status}"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    food_item = models.ForeignKey(FoodItem, on_delete=models.SET_NULL, null=True)
    name = models.CharField(max_length=120)   # snapshot at order time
    price = models.PositiveIntegerField()      # snapshot at order time
    quantity = models.PositiveSmallIntegerField(default=1)

    def __str__(self):
        return f"{self.quantity}x {self.name}"
