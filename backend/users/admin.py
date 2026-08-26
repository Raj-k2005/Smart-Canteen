from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ('Canteen', {'fields': ('role', 'reward_points')}),
    )
    list_display = ('username', 'email', 'role', 'reward_points', 'is_staff')
    list_filter = ('role',)
