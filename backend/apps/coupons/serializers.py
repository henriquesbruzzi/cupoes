from rest_framework import serializers
from .models import Coupon, SavedCoupon, UsedCoupon
from apps.stores.serializers import StoreSerializer
from apps.categories.serializers import CategorySerializer


class CouponListSerializer(serializers.ModelSerializer):
    """Serializer para listagem de cupons (menos detalhes)"""
    store = StoreSerializer(read_only=True)
    category = CategorySerializer(read_only=True)
    discount_display = serializers.CharField(read_only=True)
    is_expired = serializers.BooleanField(read_only=True)
    image_url_display = serializers.SerializerMethodField()
    
    class Meta:
        model = Coupon
        fields = [
            'id', 'title', 'description', 'code', 'store', 'category',
            'coupon_type', 'discount_display', 'discount_percentage', 'discount_value',
            'minimum_purchase', 'image', 'image_url', 'image_url_display',
            'is_promo', 'valid_until', 'days_until_expiry', 'views_count',
            'uses_count', 'is_expired', 'is_featured', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']

    def get_image_url_display(self, obj):
        """Retorna a URL da imagem (upload ou URL externa)"""
        if obj.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return obj.image_url or None


class CouponDetailSerializer(CouponListSerializer):
    """Serializer para detalhes completos do cupão"""
    is_saved = serializers.SerializerMethodField()
    is_used = serializers.SerializerMethodField()
    
    class Meta(CouponListSerializer.Meta):
        fields = CouponListSerializer.Meta.fields + ['is_saved', 'is_used', 'valid_from']

    def get_is_saved(self, obj):
        """Verifica se o cupão está salvo pelo usuário atual"""
        request = self.context.get('request')
        if request and hasattr(request, 'user') and request.user and hasattr(request.user, 'id'):
            return SavedCoupon.objects.filter(user_id=request.user.id, coupon=obj).exists()
        return False

    def get_is_used(self, obj):
        """Verifica se o cupão foi usado pelo usuário atual"""
        request = self.context.get('request')
        if request and hasattr(request, 'user') and request.user and hasattr(request.user, 'id'):
            return UsedCoupon.objects.filter(user_id=request.user.id, coupon=obj).exists()
        return False


class SavedCouponSerializer(serializers.ModelSerializer):
    coupon = CouponListSerializer(read_only=True)
    
    class Meta:
        model = SavedCoupon
        fields = ['id', 'coupon', 'created_at']
        read_only_fields = ['id', 'created_at']


class UsedCouponSerializer(serializers.ModelSerializer):
    coupon = CouponListSerializer(read_only=True)
    
    class Meta:
        model = UsedCoupon
        fields = ['id', 'coupon', 'used_at']
        read_only_fields = ['id', 'used_at']
