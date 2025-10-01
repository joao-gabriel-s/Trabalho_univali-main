# Locadora de Carros

Sistema completo para gestão de locadora de veículos, desenvolvido para o Fórum Temático da disciplina de Engenharia de Software (UNIVALI).

## 🚗 Visão Geral
- Backend Node.js + Express + Prisma com autenticação JWT e validações de negócio
- Frontend React + Vite com telas de CRUD para todas as entidades
- Banco PostgreSQL com relacionamentos e restrições de integridade
- Documentação consolidada.

## 📦 Estrutura do Projeto
```
.
├── backend/                # API REST em Node.js + TypeScript
│   ├── src/
│   │   ├── routes/         # Rotas CRUD (marcas, modelos, carros, usuários, locações)
│   │   ├── middleware/     # Middleware JWT
│   │   └── index.ts        # Inicialização do servidor
│   ├── prisma/             # Schema e cliente Prisma
│   └── Dockerfile
├── frontend/               # Vite + React + TypeScript
│   ├── src/                # Componentes, páginas e hooks
│   └── Dockerfile
├── docs/                   # Documentação do trabalho e conversão para PDF
├── docker-compose.yml      # Ambiente completo (frontend + backend + banco)
└── .github/workflows/      # Workflow para gerar PDF automaticamente
```

## ✅ Funcionalidades Obrigatórias
- Controle de **Marcas**, **Modelos**, **Carros**, **Usuários** e **Locações** com rotas REST protegidas por JWT
- Senhas de usuários armazenadas com hash seguro (`bcrypt`)
- Validação de disponibilidade do carro durante o cadastro/edição de locações
- Telas React para login/cadastro e CRUD de todas as entidades

## 🔐 Autenticação
- `POST /auth/register` – cria usuário e retorna token JWT
- `POST /auth/login` – autentica usuário e retorna token
- Rotas `/marcas`, `/modelos`, `/carros`, `/usuarios` e `/locacoes` exigem header `Authorization: Bearer <token>`

## 🐳 Executando com Docker Compose
```bash
docker-compose up --build
```
- Frontend disponível em http://localhost:5173
- Backend disponível em http://localhost:4000
- Banco PostgreSQL exposto em localhost:5432 (usuário `postgres`, senha `postgres`)

Para desenvolvimento com hot reload:
```bash
make start-local
# ou
./dev.sh full
```

Parar os serviços:
```bash
make stop-local
# ou
./dev.sh stop
```

## 🔄 Migrações do Banco
As migrações Prisma são aplicadas automaticamente ao subir o container do backend. Para gerar o cliente manualmente:
```bash
cd backend
npm install
npm run prisma:generate
```

## 🧪 Testes/Verificações
```bash
cd backend
npm run lint
```

## 🔑 Variáveis de Ambiente
Copie os arquivos de exemplo e ajuste conforme necessário:
```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

## 📄 Licença
Uso acadêmico para a disciplina de Engenharia de Software (UNIVALI).
