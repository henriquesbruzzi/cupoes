# 🔐 Configuração do Supabase

## Passo a Passo

### 1. Criar Projeto no Supabase

1. Acesse [https://supabase.com](https://supabase.com)
2. Faça login ou crie uma conta
3. Clique em "New Project"
4. Preencha:
   - **Name**: Cupões PT (ou qualquer nome)
   - **Database Password**: Escolha uma senha forte
   - **Region**: Escolha a região mais próxima (ex: West Europe)
5. Clique em "Create new project"

### 2. Obter Credenciais

Após criar o projeto, você precisará de 3 credenciais:

#### A. URL do Projeto
1. Vá em **Settings** (ícone de engrenagem no menu lateral)
2. Clique em **API**
3. Copie a **Project URL** (algo como: `https://xxxxx.supabase.co`)

#### B. Anon Key (Chave Pública)
1. Na mesma página **Settings > API**
2. Copie a **anon public** key (chave longa começando com `eyJ...`)

#### C. JWT Secret
1. Na mesma página **Settings > API**
2. Role até a seção **JWT Settings**
3. Copie o **JWT Secret** (chave longa)

### 3. Configurar Backend

Edite o arquivo `backend/.env`:

```env
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_KEY=sua-chave-anon-public-aqui
SUPABASE_JWT_SECRET=seu-jwt-secret-aqui
```

### 4. Configurar Frontend

Edite o arquivo `frontend/.env`:

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anon-public-aqui
```

### 5. Configurar Autenticação (Opcional)

Se quiser usar login com Google ou Apple:

1. Vá em **Authentication** no menu lateral
2. Clique em **Providers**
3. Ative os provedores desejados (Google, Apple, etc)
4. Configure as credenciais conforme instruções do Supabase

### ✅ Pronto!

Agora você pode usar autenticação JWT no seu projeto. Os usuários podem:
- Criar conta com email/senha
- Fazer login
- Guardar cupons favoritos
- Ver estatísticas pessoais

## Nota Importante

⚠️ **Nunca commite os arquivos `.env` no Git!** Eles já estão no `.gitignore`.
