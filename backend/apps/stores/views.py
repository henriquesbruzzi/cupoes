from rest_framework import viewsets, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import Store
from .serializers import StoreSerializer


class StoreViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet para listar e visualizar lojas.
    Apenas leitura - lojas são gerenciadas pelo admin.
    """
    queryset = Store.objects.filter(is_active=True)
    serializer_class = StoreSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'description']
    ordering_fields = ['name', 'created_at']
    ordering = ['name']
