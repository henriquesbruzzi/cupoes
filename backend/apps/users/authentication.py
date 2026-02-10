"""
Autenticação JWT via Supabase
"""
import jwt
from django.conf import settings
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from django.contrib.auth.models import AnonymousUser


class SupabaseUser:
    """Classe para representar um usuário do Supabase"""
    def __init__(self, user_id, email=None, **kwargs):
        self.id = user_id
        self.email = email
        self.is_authenticated = True
        self.is_anonymous = False
        for key, value in kwargs.items():
            setattr(self, key, value)


class SupabaseJWTAuthentication(BaseAuthentication):
    """
    Autenticação JWT do Supabase.
    Verifica o token JWT no header Authorization.
    """
    def authenticate(self, request):
        auth_header = request.META.get('HTTP_AUTHORIZATION', '')
        
        if not auth_header or not auth_header.startswith('Bearer '):
            return None
        
        token = auth_header.split(' ')[1]
        
        try:
            # Decodifica o token JWT usando o secret do Supabase
            payload = jwt.decode(
                token,
                settings.SUPABASE_JWT_SECRET,
                algorithms=['HS256'],
                audience='authenticated'
            )
            
            user_id = payload.get('sub')
            email = payload.get('email')
            
            if not user_id:
                raise AuthenticationFailed('Token inválido: sub não encontrado')
            
            user = SupabaseUser(user_id=user_id, email=email)
            return (user, token)
            
        except jwt.ExpiredSignatureError:
            raise AuthenticationFailed('Token expirado')
        except jwt.InvalidTokenError as e:
            raise AuthenticationFailed(f'Token inválido: {str(e)}')
        except Exception as e:
            raise AuthenticationFailed(f'Erro na autenticação: {str(e)}')

    def authenticate_header(self, request):
        return 'Bearer'
