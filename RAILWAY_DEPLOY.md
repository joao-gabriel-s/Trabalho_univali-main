# 🚀 Deploy Locadora de Carros no Railway

## 📋 Pré-requisitos
- Conta no [Railway](https://railway.app)
- Repositório Git integrado ao GitHub
- Variáveis de ambiente configuradas para backend e frontend

## 🔧 Configuração do Backend
### 1. Variáveis de ambiente
```bash
DATABASE_URL="postgresql://username:password@host:port/database"
JWT_SECRET="sua_chave_jwt"
NODE_ENV="production"
PORT="4000"
FRONTEND_URL="https://seu-frontend.railway.app"
```

### 2. Serviço no Railway
1. Acesse o dashboard do Railway e clique em **New Project**
2. Selecione **Deploy from GitHub repo**
3. Escolha o repositório *Locadora de Carros*
4. Configure o serviço com:
   - Root Directory: `backend`
   - Build Command: `npm run build`
   - Start Command: `npm start`
5. Adicione um serviço PostgreSQL e copie a `DATABASE_URL` para as variáveis do backend

### 3. Scripts no `package.json`
```json
{
  "scripts": {
    "build": "tsc",
    "start": "node dist/index.js",
    "dev": "ts-node-dev --respawn --transpile-only src/index.ts",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate deploy"
  }
}
```

## 🎨 Configuração do Frontend
### 1. Variáveis de ambiente
```bash
VITE_API_URL="https://seu-backend.railway.app"
NODE_ENV="production"
```

### 2. Serviço no Railway
1. Crie um novo service no mesmo projeto
2. Configure com:
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Start Command: `npm run preview`
3. Garanta que o domínio público do backend esteja definido em `VITE_API_URL`

### 3. Scripts no `package.json`
```json
{
  "scripts": {
    "build": "tsc && vite build",
    "preview": "vite preview --host 0.0.0.0 --port $PORT"
  }
}
```

## 📦 Estrutura recomendada
```
Locadora_de_Carros/
├── backend/
│   ├── src/
│   ├── prisma/
│   └── package.json
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
└── docker-compose.yml (opcional para execução local)
```

## 🔄 Processo de deploy
1. Limpe arquivos não versionados: `git clean -fd`
2. Confirme o status: `git status`
3. Faça commit e push para a branch principal
4. O Railway dispara o deploy automaticamente a cada push

## ✅ Pós-deploy
```bash
# Logs dos serviços (ajuste o nome do service)
railway logs --service locadora-backend
railway logs --service locadora-frontend

# Testar health-check
curl https://seu-backend.railway.app/health
```

## 🗄️ Banco de dados
- Utilize `npm run prisma:migrate` para aplicar migrations durante o deploy
- `npm run prisma:generate` garante que o cliente Prisma esteja sincronizado
- Seeds podem ser executados via script personalizado, conforme necessidade
