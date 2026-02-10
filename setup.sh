#!/bin/bash

echo "🚀 Configurando projeto Cupões PT..."

# Cores para output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Backend Setup
echo -e "${YELLOW}📦 Configurando Backend (Django)...${NC}"
cd backend

# Criar venv se não existir
if [ ! -d "venv" ]; then
    echo "Criando ambiente virtual..."
    python3 -m venv venv
fi

# Ativar venv
echo "Ativando ambiente virtual..."
source venv/bin/activate

# Instalar dependências
echo "Instalando dependências do Django..."
pip install --upgrade pip
pip install -r requirements.txt

# Criar .env.local se não existir
if [ ! -f ".env.local" ]; then
    echo "Criando arquivo .env.local..."
    cat > .env.local << 'EOF'
SECRET_KEY=django-insecure-change-me-in-production
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Supabase
SUPABASE_URL=
SUPABASE_KEY=
SUPABASE_JWT_SECRET=
EOF
    echo -e "${YELLOW}⚠️  IMPORTANTE: Edite o arquivo backend/.env.local com suas credenciais do Supabase!${NC}"
fi

# Migrações
echo "Executando migrações..."
python manage.py makemigrations
python manage.py migrate

echo -e "${GREEN}✅ Backend configurado!${NC}"
cd ..

# Frontend Setup
echo -e "${YELLOW}📦 Configurando Frontend (React)...${NC}"
cd frontend

# Instalar dependências
if [ ! -d "node_modules" ]; then
    echo "Instalando dependências do React..."
    npm install
fi

# Criar .env.local se não existir
if [ ! -f ".env.local" ]; then
    echo "Criando arquivo .env.local..."
    cat > .env.local << 'EOF'
VITE_API_URL=http://localhost:8000/api
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
EOF
    echo -e "${YELLOW}⚠️  IMPORTANTE: Edite o arquivo frontend/.env.local com suas credenciais do Supabase!${NC}"
fi

echo -e "${GREEN}✅ Frontend configurado!${NC}"
cd ..

echo -e "${GREEN}✨ Setup completo!${NC}"
echo ""
echo "Próximos passos:"
echo "1. Configure as credenciais do Supabase nos arquivos .env.local"
echo "2. Para iniciar o backend: cd backend && source venv/bin/activate && python manage.py runserver"
echo "3. Para iniciar o frontend: cd frontend && npm run dev"
echo ""
echo -e "${YELLOW}⚠️  Não esqueça de criar um superusuário:${NC}"
echo "   cd backend && source venv/bin/activate && python manage.py createsuperuser"
