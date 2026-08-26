from rest_framework import serializers
from .models import FoodItem

PLACEHOLDER_IMAGE = (
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c"
    "?auto=format&fit=crop&w=800&q=80"
)


class FoodItemSerializer(serializers.ModelSerializer):
    # Accept camelCase from the frontend, store as snake_case in the DB
    prepTime = serializers.IntegerField(source='prep_time')
    rating = serializers.DecimalField(
        max_digits=3, decimal_places=1, required=False, default=4.0
    )
    # Allow blank — we substitute the placeholder in validate()
    image = serializers.CharField(max_length=500, required=False, allow_blank=True, default='')
    tag = serializers.CharField(max_length=40, required=False, allow_blank=True, default='')
    popular = serializers.BooleanField(required=False, default=False)
    available = serializers.BooleanField(required=False, default=True)

    class Meta:
        model = FoodItem
        fields = (
            'id', 'name', 'description', 'price', 'rating',
            'image', 'category', 'available', 'prepTime', 'popular', 'tag',
        )

    def validate_image(self, value):
        """Substitute placeholder when image URL is empty."""
        return value.strip() if value.strip() else PLACEHOLDER_IMAGE
