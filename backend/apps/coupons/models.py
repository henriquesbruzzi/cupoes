from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from apps.stores.models import Store
from apps.categories.models import Category


class CouponType(models.TextChoices):
    PERCENTAGE = 'percentage', 'Percentagem'
    FIXED = 'fixed', 'Valor Fixo'
    BUY_X_GET_Y = 'buy_x_get_y', 'Leve X Pague Y'
    FREE_SHIPPING = 'free_shipping', 'Envio Grátis'
    OTHER = 'other', 'Outro'


class CouponSource(models.TextChoices):
    MANUAL = 'manual', 'Manual'
    API = 'api', 'API'
    SCRAPER = 'scraper', 'Scraper'


class Coupon(models.Model):
    """Modelo principal para cupons"""
    title = models.CharField(max_length=300)
    description = models.TextField()
    code = models.CharField(max_length=50, blank=True, help_text="Código do cupão (pode estar vazio)")
    
    # Relacionamentos
    store = models.ForeignKey(Store, on_delete=models.CASCADE, related_name='coupons')
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True, blank=True, related_name='coupons')
    
    # Tipo e valor do desconto
    coupon_type = models.CharField(max_length=20, choices=CouponType.choices, default=CouponType.OTHER)
    discount_value = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    discount_percentage = models.IntegerField(
        null=True, 
        blank=True,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
        help_text="Percentagem de desconto (0-100)"
    )
    minimum_purchase = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    
    # Imagem e badges
    image = models.ImageField(upload_to='coupons/images/', blank=True, null=True)
    image_url = models.URLField(blank=True, help_text="URL da imagem se não for upload")
    is_promo = models.BooleanField(default=False, help_text="Badge 'Promo'")
    
    # Validade
    valid_from = models.DateTimeField(null=True, blank=True)
    valid_until = models.DateTimeField(null=True, blank=True)
    days_until_expiry = models.IntegerField(null=True, blank=True, help_text="Dias até expirar")
    
    # Estatísticas
    views_count = models.IntegerField(default=0)
    uses_count = models.IntegerField(default=0)
    
    # Metadados
    source = models.CharField(max_length=20, choices=CouponSource.choices, default=CouponSource.MANUAL)
    external_id = models.CharField(max_length=100, blank=True, help_text="ID externo se vier de API")
    is_active = models.BooleanField(default=True)
    is_featured = models.BooleanField(default=False)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-is_featured', '-created_at']
        verbose_name = 'Cupão'
        verbose_name_plural = 'Cupões'
        indexes = [
            models.Index(fields=['-created_at']),
            models.Index(fields=['store', 'is_active']),
            models.Index(fields=['category', 'is_active']),
        ]

    def __str__(self):
        return f"{self.title} - {self.store.name}"

    @property
    def discount_display(self):
        """Retorna a representação do desconto para exibição"""
        if self.coupon_type == CouponType.PERCENTAGE and self.discount_percentage:
            return f"{self.discount_percentage}%"
        elif self.coupon_type == CouponType.FIXED and self.discount_value:
            return f"{self.discount_value}€"
        elif self.coupon_type == CouponType.BUY_X_GET_Y:
            return self.title
        return "Desconto"

    @property
    def is_expired(self):
        """Verifica se o cupão está expirado"""
        if self.valid_until:
            from django.utils import timezone
            return timezone.now() > self.valid_until
        return False

    def increment_views(self):
        """Incrementa o contador de visualizações"""
        self.views_count += 1
        self.save(update_fields=['views_count'])


class SavedCoupon(models.Model):
    """Cupons salvos/favoritados por usuários"""
    user_id = models.CharField(max_length=255, help_text="ID do usuário do Supabase")
    coupon = models.ForeignKey(Coupon, on_delete=models.CASCADE, related_name='saved_by')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['user_id', 'coupon']
        ordering = ['-created_at']
        verbose_name = 'Cupão Guardado'
        verbose_name_plural = 'Cupões Guardados'

    def __str__(self):
        return f"{self.user_id} - {self.coupon.title}"


class UsedCoupon(models.Model):
    """Cupons usados por usuários"""
    user_id = models.CharField(max_length=255, help_text="ID do usuário do Supabase")
    coupon = models.ForeignKey(Coupon, on_delete=models.CASCADE, related_name='used_by')
    used_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['user_id', 'coupon']
        ordering = ['-used_at']
        verbose_name = 'Cupão Usado'
        verbose_name_plural = 'Cupões Usados'

    def __str__(self):
        return f"{self.user_id} - {self.coupon.title}"
