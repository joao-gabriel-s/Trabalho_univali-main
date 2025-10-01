.PHONY: help test-local start-local stop-local clean-local logs-local build-local pdf

help:
@echo "Comandos disponíveis:"
@echo "  make test-local     - Testar backend (type-check)"
@echo "  make start-local    - Iniciar ambiente local (frontend + backend + banco)"
@echo "  make stop-local     - Parar ambiente local"
@echo "  make clean-local    - Limpar containers e volumes"
@echo "  make logs-local     - Acompanhar logs"
@echo "  make build-local    - Rebuild das imagens"

start-local:
@echo "🚀 Iniciando Locadora de Carros..."
@docker-compose -f docker-compose.local.yml up -d

stop-local:
@echo "🛑 Parando serviços..."
@docker-compose -f docker-compose.local.yml down

clean-local:
@echo "🧹 Limpando containers e volumes..."
@docker-compose -f docker-compose.local.yml down -v

logs-local:
@docker-compose -f docker-compose.local.yml logs -f

test-local:
@echo "🧪 Verificando backend..."
@cd backend && npm install && npm run lint

build-local:
@docker-compose -f docker-compose.local.yml build --no-cache

pdf:
@pandoc docs/trabalho.md -o docs/trabalho.pdf --standalone
