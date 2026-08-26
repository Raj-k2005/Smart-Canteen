"""
Management command to seed the database with initial menu items.
Run: python manage.py seed_menu
"""
from django.core.management.base import BaseCommand
from menu.models import FoodItem


FOOD_ITEMS = [
    {
        "name": "Paneer Tikka Wrap",
        "description": "Smoky paneer, mint chutney, fresh veggies in a soft wrap",
        "price": 120, "rating": 4.7,
        "image": "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80",
        "category": "veg", "available": True, "prep_time": 8, "popular": True, "tag": "Bestseller",
    },
    {
        "name": "Classic Margherita",
        "description": "Wood-fired pizza with fresh mozzarella & basil",
        "price": 180, "rating": 4.8,
        "image": "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=800&q=80",
        "category": "fast-food", "available": True, "prep_time": 12, "popular": True, "tag": "",
    },
    {
        "name": "Chicken Biryani",
        "description": "Aromatic basmati with tender chicken & spices",
        "price": 220, "rating": 4.9,
        "image": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80",
        "category": "non-veg", "available": True, "prep_time": 15, "popular": True, "tag": "Chef's Pick",
    },
    {
        "name": "Masala Chai",
        "description": "Hand-crushed spices, milk, jaggery",
        "price": 25, "rating": 4.6,
        "image": "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=800&q=80",
        "category": "drinks", "available": True, "prep_time": 4, "popular": False, "tag": "",
    },
    {
        "name": "Veggie Burger",
        "description": "Crispy patty, melted cheese, signature sauce",
        "price": 110, "rating": 4.5,
        "image": "https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=800&q=80",
        "category": "fast-food", "available": True, "prep_time": 9, "popular": False, "tag": "",
    },
    {
        "name": "Samosa Plate",
        "description": "Crispy samosas with tangy chutneys",
        "price": 40, "rating": 4.4,
        "image": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80",
        "category": "snacks", "available": True, "prep_time": 5, "popular": False, "tag": "",
    },
    {
        "name": "Cold Coffee",
        "description": "Iced coffee blended with vanilla & chocolate",
        "price": 80, "rating": 4.7,
        "image": "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80",
        "category": "drinks", "available": True, "prep_time": 6, "popular": True, "tag": "",
    },
    {
        "name": "Chicken Wings",
        "description": "Crispy fried wings tossed in hot sauce",
        "price": 180, "rating": 4.6,
        "image": "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=800&q=80",
        "category": "non-veg", "available": False, "prep_time": 14, "popular": False, "tag": "",
    },
    {
        "name": "Veg Sandwich",
        "description": "Grilled multigrain with veggies & cheese",
        "price": 70, "rating": 4.3,
        "image": "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80",
        "category": "veg", "available": True, "prep_time": 6, "popular": False, "tag": "",
    },
    {
        "name": "French Fries",
        "description": "Golden crispy fries with peri-peri seasoning",
        "price": 90, "rating": 4.5,
        "image": "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80",
        "category": "snacks", "available": True, "prep_time": 7, "popular": False, "tag": "",
    },
    {
        "name": "Mango Lassi",
        "description": "Creamy yogurt drink with fresh mango",
        "price": 60, "rating": 4.8,
        "image": "https://images.unsplash.com/photo-1571805341302-f857931adef3?auto=format&fit=crop&w=800&q=80",
        "category": "drinks", "available": True, "prep_time": 3, "popular": False, "tag": "",
    },
    {
        "name": "Pasta Alfredo",
        "description": "Creamy white sauce pasta with herbs",
        "price": 160, "rating": 4.6,
        "image": "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=800&q=80",
        "category": "fast-food", "available": True, "prep_time": 11, "popular": False, "tag": "",
    },
]


class Command(BaseCommand):
    help = 'Seed the database with initial menu items'

    def handle(self, *args, **kwargs):
        if FoodItem.objects.exists():
            self.stdout.write(self.style.WARNING('Menu already seeded. Skipping.'))
            return

        for data in FOOD_ITEMS:
            FoodItem.objects.create(**data)

        self.stdout.write(self.style.SUCCESS(f'Seeded {len(FOOD_ITEMS)} menu items.'))
