# Cupões PT - Sistema de Cupons

Sistema completo de cupons desenvolvido com Django (Backend) e React (Frontend).

## 🚀 Início Rápido

### Opção 1: Script Automatizado (Recomendado)

```bash
./setup.sh
```

### Opção 2: Configuração Manual

#### Backend (Django)

1. Entre na pasta do backend:
```bash
cd backend
```

2. Crie e ative o ambiente virtual:
```bash
python3 -m venv venv
source venv/bin/activate  # Linux/Mac
# ou
venv\Scripts\activate  # Windows
```

3. Instale as dependências:
```bash
pip install --upgrade pip
pip install -r requirements.txt
```

4. Configure as variáveis de ambiente:
```bash
cp .env.example .env
# Edite o .env com suas credenciais do Supabase
```

5. Execute as migrações:
```bash
python manage.py makemigrations
python manage.py migrate
```

6. Crie um superusuário (opcional):
```bash
python manage.py createsuperuser
```

7. Inicie o servidor:
```bash
python manage.py runserver
```

O backend estará disponível em `http://localhost:8000`

#### Frontend (React)

1. Entre na pasta do frontend:
```bash
cd frontend
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
```bash
cp .env.example .env
# Edite o .env com suas credenciais do Supabase
```

4. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

O frontend estará disponível em `http://localhost:3000`

## 📋 Configuração do Supabase

Para usar a autenticação JWT, você precisa:

1. Criar um projeto no [Supabase](https://supabase.com)
2. Obter as seguintes credenciais:
   - `SUPABASE_URL`: URL do seu projeto
   - `SUPABASE_ANON_KEY`: Chave anônima pública
   - `SUPABASE_JWT_SECRET`: Secret JWT (encontrado em Settings > API > JWT Settings)

3. Configurar no backend (`backend/.env`):
```env
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_KEY=sua-chave-anon
SUPABASE_JWT_SECRET=seu-jwt-secret
```

4. Configurar no frontend (`frontend/.env`):
```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anon
```

## 🏗️ Estrutura do Projeto

```
projetoCupoes/
├── backend/                 # Django Backend
│   ├── apps/
│   │   ├── coupons/        # App de cupons
│   │   ├── stores/         # App de lojas
│   │   ├── categories/     # App de categorias
│   │   └── users/          # App de usuários e autenticação
│   ├── cupoes_pt/          # Configurações do Django
│   └── manage.py
│
├── frontend/               # React Frontend
│   ├── src/
│   │   ├── components/     # Componentes reutilizáveis
│   │   ├── contexts/      # Contextos React (Auth, etc)
│   │   ├── pages/         # Páginas da aplicação
│   │   ├── services/      # Serviços de API
│   │   └── App.jsx
│   └── package.json
│
└── setup.sh               # Script de configuração
```

## 📚 Funcionalidades

### Públicas (Sem Login)
- ✅ Visualizar todos os cupons
- ✅ Buscar e filtrar cupons
- ✅ Ver detalhes dos cupons
- ✅ Ver estatísticas gerais

### Autenticadas (Com Login)
- ✅ Guardar/favoritar cupons
- ✅ Marcar cupons como usados
- ✅ Ver cupons guardados
- ✅ Ver estatísticas pessoais
- ✅ Perfil do usuário

## 🔌 API Endpoints

### Cupons
- `GET /api/coupons/` - Lista todos os cupons
- `GET /api/coupons/{id}/` - Detalhes de um cupão
- `POST /api/coupons/{id}/save/` - Salva um cupão (auth)
- `POST /api/coupons/{id}/use/` - Marca como usado (auth)
- `GET /api/coupons/saved/` - Lista cupons guardados (auth)
- `GET /api/coupons/used/` - Lista cupons usados (auth)
- `GET /api/coupons/stats/` - Estatísticas gerais

### Lojas
- `GET /api/stores/` - Lista todas as lojas

### Categorias
- `GET /api/categories/` - Lista todas as categorias

### Usuários
- `GET /api/users/profile/stats/` - Estatísticas do perfil (auth)
- `GET /api/users/health/` - Health check

## 🛠️ Tecnologias

### Backend
- Django 4.2
- Django REST Framework
- PostgreSQL (SQLite para desenvolvimento)
- JWT Authentication via Supabase

### Frontend
- React 18
- Vite
- React Router
- React Query
- Tailwind CSS
- Axios
- Supabase JS Client

## 📝 Notas

- O acesso aos cupons é **público** - não requer autenticação
- A autenticação é opcional e permite funcionalidades extras (guardar, usar, etc)
- Quando você fornecer a API externa para buscar cupons, podemos integrá-la facilmente no modelo `Coupon` com o campo `external_id` e `source`

## 🐛 Troubleshooting

### Erro de autenticação
- Verifique se as credenciais do Supabase estão corretas nos arquivos `.env`
- Certifique-se de que o JWT Secret está correto no backend

### Erro de CORS
- Verifique se o frontend está rodando na porta 3000
- Verifique as configurações de CORS no `backend/cupoes_pt/settings.py`

### Erro de migrações
- Execute `python manage.py makemigrations` novamente
- Se necessário, delete o banco e execute as migrações do zero
