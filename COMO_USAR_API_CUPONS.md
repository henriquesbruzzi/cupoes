# 🔌 Como Usar a API de Cupons

## ✅ Configuração Completa

A API já está configurada! As credenciais estão em `backend/.env.local`:

```env
COUPON_API_KEY=d7bd7e0bd9a7b3995d034058dcf0f9cc
COUPON_API_URL=https://couponapi.org/api/getIncrementalFeed/
```

A API usa query parameters (`?API_KEY=...&format=json`) e já está configurada corretamente.

### 2. Formato Esperado da API

A API deve retornar um JSON com uma das seguintes estruturas:

**Opção 1: Array direto**
```json
[
  {
    "id": "123",
    "title": "20% em Frutas e Legumes",
    "description": "Desconto em toda a secção...",
    "code": "FRUTAS20",
    "discount": 20,
    "store": "Continente",
    "category": "Frescos",
    "image": "https://...",
    "valid_until": "2024-12-31T23:59:59Z",
    "expires_in_days": 7
  }
]
```

**Opção 2: Objeto com chave**
```json
{
  "coupons": [...],
  "results": [...],
  "data": [...]
}
```

### 3. Campos Suportados

O serviço tenta mapear automaticamente os seguintes campos:

| Campo API | Mapeamento |
|-----------|-----------|
| `id` | `external_id` |
| `title` ou `name` | `title` |
| `description` ou `desc` | `description` |
| `code` ou `coupon_code` | `code` |
| `image` ou `image_url` | `image_url` |
| `store` ou `store_name` ou `merchant` | `store` (cria/busca Store) |
| `category` ou `category_name` | `category` (cria/busca Category) |
| `discount` (número ou objeto) | `discount_percentage` ou `discount_value` |
| `valid_until` ou `expires_at` | `valid_until` |
| `expires_in_days` ou `days_until_expiry` | `days_until_expiry` |
| `minimum_purchase` ou `min_purchase` | `minimum_purchase` |
| `is_promo` ou `promo` | `is_promo` |
| `is_featured` ou `featured` | `is_featured` |

## Uso

### Opção 1: Management Command (Recomendado)

```bash
cd backend
source venv/bin/activate

# Sincronizar todos os cupons
python manage.py sync_coupons

# Sincronizar apenas 50 cupons
python manage.py sync_coupons --limit 50

# Atualizar cupons existentes
python manage.py sync_coupons --update-existing
```

### Opção 2: Via API (Admin apenas)

```bash
POST /api/coupons/sync/
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "limit": 50,
  "update_existing": true
}
```

## Autenticação

A API **couponapi.org** usa query parameters na URL:

```
https://couponapi.org/api/getIncrementalFeed/?API_KEY=d7bd7e0bd9a7b3995d034058dcf0f9cc&format=json
```

O serviço já está configurado para usar esse formato automaticamente.

## Ajustes Personalizados

Se a estrutura da sua API for diferente, edite:

1. **`backend/apps/coupons/services.py`**:
   - Método `fetch_coupons()`: ajustar como os dados são extraídos
   - Método `normalize_coupon_data()`: ajustar o mapeamento dos campos

2. **`backend/apps/coupons/management/commands/sync_coupons.py`**:
   - Ajustar a lógica de criação/atualização dos cupons

## Troubleshooting

### Erro: "COUPON_API_URL não configurado"
- Verifique se o `COUPON_API_URL` está no `.env.local`

### Erro: "COUPON_API_KEY não configurado"
- Verifique se o `COUPON_API_KEY` está no `.env.local`

### Cupons não aparecem
- Verifique os logs do comando
- Verifique se a estrutura JSON da API está correta
- Teste a API diretamente com curl/Postman

### Campos não mapeados corretamente
- Edite o método `normalize_coupon_data()` em `services.py`
- Adicione os campos específicos da sua API

## Exemplo de Teste

```bash
# Testar a API diretamente
curl -H "Authorization: Bearer d7bd7e0bd9a7b3995d034058dcf0f9cc" \
     https://api.exemplo.com/coupons

# Sincronizar
python manage.py sync_coupons --limit 10
```

## Próximos Passos

1. **Adicione o endpoint** no `.env.local`
2. **Teste a sincronização** com `python manage.py sync_coupons --limit 10`
3. **Ajuste o mapeamento** se necessário
4. **Configure sincronização automática** (opcional, com Celery)
