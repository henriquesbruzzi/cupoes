"""
Management command para sincronizar cupons da API externa
"""
from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import datetime
from apps.coupons.models import Coupon, CouponSource
from apps.stores.models import Store
from apps.categories.models import Category
from apps.coupons.services import CouponAPIService
import logging

logger = logging.getLogger(__name__)


class Command(BaseCommand):
    help = 'Sincroniza cupons da API externa'

    def add_arguments(self, parser):
        parser.add_argument(
            '--limit',
            type=int,
            default=None,
            help='Número máximo de cupons a sincronizar',
        )
        parser.add_argument(
            '--update-existing',
            action='store_true',
            help='Atualizar cupons existentes',
        )

    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS('🔄 Iniciando sincronização de cupons...'))
        
        service = CouponAPIService()
        api_coupons = service.fetch_coupons(limit=options.get('limit'))
        
        if not api_coupons:
            self.stdout.write(self.style.WARNING('⚠️  Nenhum cupão encontrado na API'))
            return
        
        self.stdout.write(f'📦 Encontrados {len(api_coupons)} cupons na API')
        
        created_count = 0
        updated_count = 0
        skipped_count = 0
        error_count = 0
        
        for api_coupon in api_coupons:
            try:
                normalized = service.normalize_coupon_data(api_coupon)
                
                if not normalized.get('external_id'):
                    self.stdout.write(self.style.WARNING(f'⚠️  Cupão sem ID externo, pulando...'))
                    skipped_count += 1
                    continue
                
                # Buscar ou criar loja
                store_name = normalized.pop('store_name', None)
                if not store_name:
                    self.stdout.write(self.style.WARNING(f'⚠️  Cupão {normalized["external_id"]} sem loja, pulando...'))
                    skipped_count += 1
                    continue
                
                store, _ = Store.objects.get_or_create(
                    name=store_name,
                    defaults={'is_active': True}
                )
                
                # Buscar ou criar categoria
                category = None
                category_name = normalized.pop('category_name', None)
                if category_name:
                    category, _ = Category.objects.get_or_create(
                        name=category_name,
                        defaults={'is_active': True}
                    )
                
                # Buscar cupão existente ou criar novo
                coupon, created = Coupon.objects.get_or_create(
                    external_id=normalized['external_id'],
                    source=CouponSource.API,
                    defaults={
                        'title': normalized.get('title', 'Sem título'),
                        'description': normalized.get('description', ''),
                        'code': normalized.get('code', ''),
                        'store': store,
                        'category': category,
                        'coupon_type': normalized.get('coupon_type', 'other'),
                        'discount_percentage': normalized.get('discount_percentage'),
                        'discount_value': normalized.get('discount_value'),
                        'minimum_purchase': normalized.get('minimum_purchase'),
                        'image_url': normalized.get('image_url', ''),
                        'is_promo': normalized.get('is_promo', False),
                        'is_featured': normalized.get('is_featured', False),
                        'days_until_expiry': normalized.get('days_until_expiry'),
                        'is_active': True,
                    }
                )
                
                # Atualizar se solicitado e cupão já existe
                if not created and options.get('update_existing'):
                    coupon.title = normalized.get('title', coupon.title)
                    coupon.description = normalized.get('description', coupon.description)
                    coupon.code = normalized.get('code', coupon.code)
                    coupon.image_url = normalized.get('image_url', coupon.image_url)
                    coupon.is_promo = normalized.get('is_promo', coupon.is_promo)
                    coupon.is_featured = normalized.get('is_featured', coupon.is_featured)
                    coupon.days_until_expiry = normalized.get('days_until_expiry', coupon.days_until_expiry)
                    coupon.discount_percentage = normalized.get('discount_percentage', coupon.discount_percentage)
                    coupon.discount_value = normalized.get('discount_value', coupon.discount_value)
                    coupon.minimum_purchase = normalized.get('minimum_purchase', coupon.minimum_purchase)
                    
                    # Atualizar validade se fornecida
                    if normalized.get('valid_until'):
                        try:
                            if isinstance(normalized['valid_until'], str):
                                coupon.valid_until = datetime.fromisoformat(normalized['valid_until'].replace('Z', '+00:00'))
                            else:
                                coupon.valid_until = normalized['valid_until']
                        except:
                            pass
                    
                    coupon.save()
                    updated_count += 1
                    self.stdout.write(f'  ✅ Atualizado: {coupon.title}')
                elif created:
                    created_count += 1
                    self.stdout.write(f'  ✨ Criado: {coupon.title}')
                else:
                    skipped_count += 1
                    
            except Exception as e:
                error_count += 1
                logger.error(f"Erro ao processar cupão: {str(e)}")
                self.stdout.write(self.style.ERROR(f'  ❌ Erro: {str(e)}'))
        
        # Resumo
        self.stdout.write(self.style.SUCCESS('\n📊 Resumo da sincronização:'))
        self.stdout.write(f'  ✨ Criados: {created_count}')
        self.stdout.write(f'  🔄 Atualizados: {updated_count}')
        self.stdout.write(f'  ⏭️  Pulados: {skipped_count}')
        self.stdout.write(f'  ❌ Erros: {error_count}')
        self.stdout.write(self.style.SUCCESS('\n✅ Sincronização concluída!'))
