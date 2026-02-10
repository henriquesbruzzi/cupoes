# 🔌 Integração com API Externa de Cupons

Quando você fornecer a API para buscar cupons, podemos integrá-la facilmente. Aqui está como será feito:

## Estrutura Preparada

O modelo `Coupon` já tem campos preparados para integração:

- `external_id`: ID do cupão na API externa
- `source`: Fonte do cupão (`manual`, `api`, `scraper`)
- `image_url`: URL da imagem (se vier da API)

## Como Integrar

### Opção 1: Management Command (Recomendado)

Criaremos um comando Django que busca cupons da API e salva no banco:

```python
# backend/apps/coupons/management/commands/sync_coupons.py
from django.core.management.base import BaseCommand
from apps.coupons.models import Coupon, Store, Category

class Command(BaseCommand):
    def handle(self, *args, **options):
        # 1. Buscar cupons da API
        # 2. Para cada cupão:
        #    - Verificar se já existe (por external_id)
        #    - Criar ou atualizar
        #    - Associar com Store e Category
        pass
```

Uso:
```bash
python manage.py sync_coupons
```

### Opção 2: Endpoint de Sincronização

Criar um endpoint que sincroniza cupons:

```python
# backend/apps/coupons/views.py
@action(detail=False, methods=['post'], permission_classes=[IsAdminUser])
def sync(self, request):
    # Sincronizar cupons da API
    pass
```

### Opção 3: Tarefa Agendada (Celery)

Para sincronização automática periódica.

## Campos que Precisaremos Mapear

Quando você fornecer a API, precisaremos mapear:

| Campo API Externa | Campo Django |
|------------------|--------------|
| `id` | `external_id` |
| `title` | `title` |
| `description` | `description` |
| `code` | `code` |
| `discount` | `discount_percentage` ou `discount_value` |
| `store` | `store` (buscar/criar Store) |
| `category` | `category` (buscar/criar Category) |
| `image` | `image_url` |
| `valid_until` | `valid_until` |
| `expires_in_days` | `days_until_expiry` |

## Próximos Passos

1. **Forneça a documentação da API** (endpoints, autenticação, formato de resposta)
2. **Criaremos o código de integração** baseado na sua API
3. **Testaremos a sincronização**
4. **Configuraremos atualização automática** (se necessário)

## Exemplo de Estrutura Esperada

```json
{
  "coupons": [
    {
      "id": "123",
      "title": "20% em Frutas e Legumes",
      "description": "Desconto em toda a secção...",
      "code": "FRUTAS20",
      "discount_percentage": 20,
      "store": "Continente",
      "category": "Frescos",
      "image": "https://...",
      "valid_until": "2024-12-31",
      "expires_in_days": 7
    }
  ]
}
```

**Aguardo a documentação da sua API para implementar a integração!** 🚀
