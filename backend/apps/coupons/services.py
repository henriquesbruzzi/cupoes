"""
Serviço para buscar cupons da API externa
"""
import requests
from django.conf import settings
from typing import List, Dict, Optional
import logging

logger = logging.getLogger(__name__)


class CouponAPIService:
    """Serviço para interagir com a API externa de cupons"""
    
    def __init__(self):
        self.api_key = getattr(settings, 'COUPON_API_KEY', '')
        self.api_url = getattr(settings, 'COUPON_API_URL', '')
        self.headers = {
            'Content-Type': 'application/json',
        }
    
    def fetch_coupons(self, limit: Optional[int] = None, offset: Optional[int] = None) -> List[Dict]:
        """
        Busca cupons da API externa
        
        Args:
            limit: Número máximo de cupons a retornar
            offset: Offset para paginação
            
        Returns:
            Lista de cupons da API
        """
        if not self.api_url:
            logger.error("COUPON_API_URL não configurado")
            return []
        
        if not self.api_key:
            logger.error("COUPON_API_KEY não configurado")
            return []
        
        try:
            # API couponapi.org usa query parameters: ?API_KEY=...&format=json
            params = {
                'API_KEY': self.api_key,
                'format': 'json',
            }
            if limit:
                params['limit'] = limit
            if offset:
                params['offset'] = offset
            
            response = requests.get(
                self.api_url,
                headers=self.headers,
                params=params,
                timeout=30
            )
            
            response.raise_for_status()
            data = response.json()
            
            # Verificar se há erro na resposta
            if isinstance(data, dict) and data.get('result') is False:
                error_msg = data.get('error', 'Erro desconhecido')
                logger.error(f"Erro da API: {error_msg}")
                return []
            
            # API couponapi.org retorna: {"result": true, "offers": [...]}
            if isinstance(data, dict) and data.get('result') is True:
                offers = data.get('offers', [])
                # Filtrar apenas ofertas ativas (se não houver ativas, usar todas para debug)
                active_offers = [offer for offer in offers if offer.get('status') == 'active']
                if len(active_offers) == 0 and len(offers) > 0:
                    logger.warning(f"Nenhuma oferta ativa encontrada. Usando todas as ofertas para debug.")
                    # Retornar todas para ver a estrutura completa
                    return offers[:100]  # Limitar para não sobrecarregar
                logger.info(f"Total de ofertas: {len(offers)}, Ativas: {len(active_offers)}")
                return active_offers
            
            # Fallback para outros formatos
            if isinstance(data, list):
                return data
            elif isinstance(data, dict):
                # Tentar diferentes chaves comuns
                coupons = data.get('coupons', data.get('results', data.get('data', [])))
                return coupons if isinstance(coupons, list) else []
            else:
                logger.warning(f"Formato de resposta inesperado: {type(data)}")
                return []
                
        except requests.exceptions.RequestException as e:
            logger.error(f"Erro ao buscar cupons da API: {str(e)}")
            return []
        except Exception as e:
            logger.error(f"Erro inesperado ao buscar cupons: {str(e)}")
            return []
    
    def normalize_coupon_data(self, api_coupon: Dict) -> Dict:
        """
        Normaliza os dados do cupão da API para o formato do nosso modelo
        
        Args:
            api_coupon: Dados do cupão da API
            
        Returns:
            Dicionário normalizado
        """
        # Mapeamento para API couponapi.org
        # A API usa 'offer_id' ao invés de 'id'
        offer_id = api_coupon.get('offer_id', api_coupon.get('id', ''))
        
        normalized = {
            'external_id': str(offer_id),
            'title': api_coupon.get('title', api_coupon.get('name', api_coupon.get('offer_title', f'Cupão {offer_id}'))),
            'description': api_coupon.get('description', api_coupon.get('desc', api_coupon.get('offer_description', ''))),
            'code': api_coupon.get('code', api_coupon.get('coupon_code', api_coupon.get('offer_code', ''))),
            'image_url': api_coupon.get('image', api_coupon.get('image_url', api_coupon.get('offer_image', ''))),
            'is_promo': api_coupon.get('is_promo', api_coupon.get('promo', False)),
            'is_featured': api_coupon.get('is_featured', api_coupon.get('featured', False)),
            'source': 'api',
        }
        
        # Processar desconto
        discount = api_coupon.get('discount', {})
        if isinstance(discount, dict):
            discount_type = discount.get('type', 'percentage')
            discount_value = discount.get('value', discount.get('amount', 0))
            
            if discount_type == 'percentage' or '%' in str(discount_value):
                normalized['coupon_type'] = 'percentage'
                normalized['discount_percentage'] = int(float(str(discount_value).replace('%', '')))
            else:
                normalized['coupon_type'] = 'fixed'
                normalized['discount_value'] = float(discount_value)
        else:
            # Se discount é um número direto
            if '%' in str(discount):
                normalized['coupon_type'] = 'percentage'
                normalized['discount_percentage'] = int(float(str(discount).replace('%', '')))
            else:
                normalized['coupon_type'] = 'percentage'
                normalized['discount_percentage'] = int(float(discount)) if discount else None
        
        # Processar loja
        store_name = api_coupon.get('store', api_coupon.get('store_name', api_coupon.get('merchant', api_coupon.get('retailer', api_coupon.get('offer_retailer', 'Loja Desconhecida')))))
        if store_name:
            normalized['store_name'] = store_name
        
        # Processar categoria
        category_name = api_coupon.get('category', api_coupon.get('category_name', ''))
        if category_name:
            normalized['category_name'] = category_name
        
        # Processar validade
        if api_coupon.get('valid_until'):
            normalized['valid_until'] = api_coupon['valid_until']
        if api_coupon.get('expires_at'):
            normalized['valid_until'] = api_coupon['expires_at']
        if api_coupon.get('expires_in_days'):
            normalized['days_until_expiry'] = int(api_coupon['expires_in_days'])
        if api_coupon.get('days_until_expiry'):
            normalized['days_until_expiry'] = int(api_coupon['days_until_expiry'])
        
        # Processar compra mínima
        if api_coupon.get('minimum_purchase'):
            normalized['minimum_purchase'] = float(api_coupon['minimum_purchase'])
        if api_coupon.get('min_purchase'):
            normalized['minimum_purchase'] = float(api_coupon['min_purchase'])
        
        return normalized
