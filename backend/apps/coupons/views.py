from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny, IsAdminUser
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from django.db.models import Q
from .models import Coupon, SavedCoupon, UsedCoupon
from .serializers import CouponListSerializer, CouponDetailSerializer, SavedCouponSerializer, UsedCouponSerializer
from .services import CouponAPIService


class CouponViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet para listar e visualizar cupons.
    Acesso público - não requer autenticação.
    """
    queryset = Coupon.objects.filter(is_active=True).select_related('store', 'category')
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['store', 'category', 'coupon_type', 'is_featured']
    search_fields = ['title', 'description', 'code', 'store__name']
    ordering_fields = ['created_at', 'views_count', 'uses_count']
    ordering = ['-is_featured', '-created_at']

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return CouponDetailSerializer
        return CouponListSerializer

    def retrieve(self, request, *args, **kwargs):
        """Incrementa contador de visualizações ao ver detalhes"""
        instance = self.get_object()
        instance.increment_views()
        return super().retrieve(request, *args, **kwargs)

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def save(self, request, pk=None):
        """Salva/favorita um cupão"""
        coupon = self.get_object()
        user_id = request.user.id
        
        saved_coupon, created = SavedCoupon.objects.get_or_create(
            user_id=user_id,
            coupon=coupon
        )
        
        if created:
            return Response({'message': 'Cupão guardado com sucesso'}, status=status.HTTP_201_CREATED)
        else:
            saved_coupon.delete()
            return Response({'message': 'Cupão removido dos guardados'}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def use(self, request, pk=None):
        """Marca um cupão como usado"""
        coupon = self.get_object()
        user_id = request.user.id
        
        used_coupon, created = UsedCoupon.objects.get_or_create(
            user_id=user_id,
            coupon=coupon
        )
        
        if created:
            coupon.uses_count += 1
            coupon.save(update_fields=['uses_count'])
            return Response({'message': 'Cupão marcado como usado'}, status=status.HTTP_201_CREATED)
        else:
            return Response({'message': 'Cupão já foi usado anteriormente'}, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def saved(self, request):
        """Lista cupons guardados pelo usuário"""
        saved_coupons = SavedCoupon.objects.filter(user_id=request.user.id).select_related('coupon')
        serializer = SavedCouponSerializer(saved_coupons, many=True, context={'request': request})
        return Response(serializer.data)

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def used(self, request):
        """Lista cupons usados pelo usuário"""
        used_coupons = UsedCoupon.objects.filter(user_id=request.user.id).select_related('coupon')
        serializer = UsedCouponSerializer(used_coupons, many=True, context={'request': request})
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def stats(self, request):
        """Estatísticas gerais dos cupons"""
        from django.db.models import Sum
        
        total_coupons = Coupon.objects.filter(is_active=True).count()
        total_views = Coupon.objects.filter(is_active=True).aggregate(
            total=Sum('views_count')
        )['total'] or 0
        total_uses = Coupon.objects.filter(is_active=True).aggregate(
            total=Sum('uses_count')
        )['total'] or 0
        
        return Response({
            'total_coupons': total_coupons,
            'total_views': total_views,
            'total_uses': total_uses,
        })

    @action(detail=False, methods=['post'], permission_classes=[IsAdminUser])
    def sync(self, request):
        """
        Sincroniza cupons da API externa (apenas para administradores)
        """
        from django.core.management import call_command
        from io import StringIO
        
        limit = request.data.get('limit')
        update_existing = request.data.get('update_existing', False)
        
        # Capturar output do comando
        out = StringIO()
        try:
            call_command(
                'sync_coupons',
                limit=limit,
                update_existing=update_existing,
                stdout=out
            )
            output = out.getvalue()
            return Response({
                'message': 'Sincronização concluída',
                'output': output
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({
                'error': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
