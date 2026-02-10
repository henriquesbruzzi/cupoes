from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from apps.coupons.models import SavedCoupon, UsedCoupon


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def profile_stats(request):
    """Estatísticas do perfil do usuário"""
    user_id = request.user.id
    
    saved_count = SavedCoupon.objects.filter(user_id=user_id).count()
    used_count = UsedCoupon.objects.filter(user_id=user_id).count()
    
    # Calcular total poupado (simplificado - pode ser melhorado)
    used_coupons = UsedCoupon.objects.filter(user_id=user_id).select_related('coupon')
    total_saved = 0
    for used in used_coupons:
        coupon = used.coupon
        if coupon.discount_value:
            total_saved += float(coupon.discount_value)
        # Para percentagens, seria necessário saber o valor da compra
    
    return Response({
        'saved_coupons': saved_count,
        'used_coupons': used_count,
        'total_saved': round(total_saved, 2),
        'user': {
            'id': request.user.id,
            'email': getattr(request.user, 'email', None),
        }
    })


@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(request):
    """Endpoint de health check"""
    return Response({'status': 'ok', 'message': 'Cupões PT API está funcionando'})
