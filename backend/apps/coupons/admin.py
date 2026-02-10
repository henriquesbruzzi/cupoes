from django.contrib import admin
from .models import Coupon, SavedCoupon, UsedCoupon


@admin.register(Coupon)
class CouponAdmin(admin.ModelAdmin):
    list_display = ['title', 'store', 'category', 'coupon_type', 'discount_display', 'views_count', 'uses_count', 'is_active', 'created_at']
    list_filter = ['is_active', 'is_featured', 'coupon_type', 'store', 'category', 'created_at']
    search_fields = ['title', 'description', 'code', 'store__name']
    readonly_fields = ['views_count', 'uses_count', 'created_at', 'updated_at']
    fieldsets = (
        ('Informações Básicas', {
            'fields': ('title', 'description', 'code', 'store', 'category')
        }),
        ('Desconto', {
            'fields': ('coupon_type', 'discount_value', 'discount_percentage', 'minimum_purchase')
        }),
        ('Imagem', {
            'fields': ('image', 'image_url', 'is_promo')
        }),
        ('Validade', {
            'fields': ('valid_from', 'valid_until', 'days_until_expiry')
        }),
        ('Estatísticas', {
            'fields': ('views_count', 'uses_count')
        }),
        ('Metadados', {
            'fields': ('source', 'external_id', 'is_active', 'is_featured')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(SavedCoupon)
class SavedCouponAdmin(admin.ModelAdmin):
    list_display = ['user_id', 'coupon', 'created_at']
    list_filter = ['created_at']
    search_fields = ['user_id', 'coupon__title']


@admin.register(UsedCoupon)
class UsedCouponAdmin(admin.ModelAdmin):
    list_display = ['user_id', 'coupon', 'used_at']
    list_filter = ['used_at']
    search_fields = ['user_id', 'coupon__title']
