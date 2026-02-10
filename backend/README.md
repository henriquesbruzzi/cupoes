# Cupões PT - Backend (Django)

API REST para o sistema de cupons Cupões PT.

## Instalação

1. Crie um ambiente virtual:
```bash
python -m venv venv
source venv/bin/activate  # Linux/Mac
# ou
venv\Scripts\activate  # Windows
```

2. Instale as dependências:
```bash
pip install -r requirements.txt
```

3. Configure as variáveis de ambiente:
```bash
cp .env.example .env
# Edite o .env com suas configurações do Supabase
```

4. Execute as migrações:
```bash
python manage.py migrate
```

5. Crie um superusuário:
```bash
python manage.py createsuperuser
```

6. Execute o servidor:
```bash
python manage.py runserver
```

## Estrutura do Projeto

- `apps/coupons/` - App para gerenciar cupons
- `apps/stores/` - App para gerenciar lojas
- `apps/categories/` - App para gerenciar categorias
- `apps/users/` - App para autenticação e perfil de usuários

## API Endpoints

### Cupons
- `GET /api/coupons/` - Lista todos os cupons
- `GET /api/coupons/{id}/` - Detalhes de um cupão
- `POST /api/coupons/{id}/save/` - Salva um cupão (requer auth)
- `POST /api/coupons/{id}/use/` - Marca cupão como usado (requer auth)
- `GET /api/coupons/saved/` - Lista cupons guardados (requer auth)
- `GET /api/coupons/used/` - Lista cupons usados (requer auth)
- `GET /api/coupons/stats/` - Estatísticas gerais

### Lojas
- `GET /api/stores/` - Lista todas as lojas

### Categorias
- `GET /api/categories/` - Lista todas as categorias

### Usuários
- `GET /api/users/profile/stats/` - Estatísticas do perfil (requer auth)
- `GET /api/users/health/` - Health check

## Autenticação

A autenticação é feita via JWT do Supabase. Envie o token no header:
```
Authorization: Bearer <token>
```
