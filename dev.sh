#!/bin/bash

echo "🚀 Locadora de Carros - Ambiente de Desenvolvimento"
echo "===================================================="

show_help() {
    echo "Uso: ./dev.sh [comando]"
    echo ""
    echo "Comandos disponíveis:"
    echo "  start     - Iniciar backend em desenvolvimento"
    echo "  test      - Rodar verificação do backend"
    echo "  frontend  - Iniciar frontend em desenvolvimento"
    echo "  full      - Iniciar backend + frontend"
    echo "  stop      - Parar todos os serviços locais"
    echo "  help      - Mostrar esta ajuda"
    echo ""
    echo "Exemplos:"
    echo "  ./dev.sh start     # Iniciar apenas backend"
    echo "  ./dev.sh full      # Iniciar backend + frontend"
}

start_backend() {
    echo "🔧 Iniciando backend..."
    cd backend && ./start.dev.sh
}

test_backend() {
    echo "🧪 Verificando backend..."
    cd backend && ./test.dev.sh
}

start_frontend() {
    echo "🎨 Iniciando frontend..."
    cd frontend && npm run dev
}

start_full() {
    echo "🚀 Iniciando ambiente completo..."
    echo "   Backend: http://localhost:4000"
    echo "   Frontend: http://localhost:5173"
    echo ""
    cd backend && ./start.dev.sh &
    BACKEND_PID=$!
    sleep 5
    cd ../frontend && npm run dev &
    FRONTEND_PID=$!
    echo "✅ Serviços iniciados!"
    echo "   Backend PID: $BACKEND_PID"
    echo "   Frontend PID: $FRONTEND_PID"
    echo ""
    echo "💡 Para parar: ./dev.sh stop"
    wait
}

stop_services() {
    echo "🛑 Parando serviços..."
    if lsof -Pi :4000 -sTCP:LISTEN -t >/dev/null ; then
        echo "   Parando backend (porta 4000)..."
        kill -9 $(lsof -ti:4000) 2>/dev/null || true
    fi
    if lsof -Pi :5173 -sTCP:LISTEN -t >/dev/null ; then
        echo "   Parando frontend (porta 5173)..."
        kill -9 $(lsof -ti:5173) 2>/dev/null || true
    fi
    echo "✅ Serviços parados!"
}

case "$1" in
    "start")
        start_backend
        ;;
    "test")
        test_backend
        ;;
    "frontend")
        start_frontend
        ;;
    "full")
        start_full
        ;;
    "stop")
        stop_services
        ;;
    "help"|"")
        show_help
        ;;
    *)
        echo "❌ Comando inválido: $1"
        echo ""
        show_help
        exit 1
        ;;
esac
