from django.db import models


class FoodItem(models.Model):
    CATEGORY_CHOICES = [
        ('veg', 'Veg'),
        ('non-veg', 'Non-Veg'),
        ('snacks', 'Snacks'),
        ('drinks', 'Drinks'),
        ('fast-food', 'Fast Food'),
    ]

    name = models.CharField(max_length=120)
    description = models.TextField()
    price = models.PositiveIntegerField(help_text='Price in INR')
    rating = models.DecimalField(max_digits=3, decimal_places=1, default=4.0)
    image = models.URLField(max_length=500)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    available = models.BooleanField(default=True)
    prep_time = models.PositiveSmallIntegerField(help_text='Minutes')
    popular = models.BooleanField(default=False)
    tag = models.CharField(max_length=40, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['id']

    def __str__(self):
        return self.name
