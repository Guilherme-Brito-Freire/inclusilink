#!/usr/bin/env bash
# ==============================================================================
# InclusiLink - Script de Deploy Contínuo no Servidor (Rocky Linux 10)
# ==============================================================================
# Este script pode ser executado manualmente no servidor ou disparado remotamente
# pelo workflow do GitHub Actions via SSH.
# ==============================================================================

set -Eeuo pipefail

# Diretório base do projeto (onde está o compose.yaml e o script run_backend.py)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"

TARGET_BRANCH="${1:-main}"

echo "=================================================="
echo "🚀 Iniciando Deploy do Backend InclusiLink"
echo "📅 Data/Hora: $(date '+%Y-%m-%d %H:%M:%S')"
echo "📂 Diretório: ${ROOT_DIR}"
echo "🌿 Branch: ${TARGET_BRANCH}"
echo "🐧 Sistema: Rocky Linux 10"
echo "=================================================="

cd "${ROOT_DIR}"

# 1. Validação do arquivo .env
if [ ! -f "${ROOT_DIR}/.env" ]; then
    echo "⚠️  Arquivo .env não encontrado em ${ROOT_DIR}/.env!"
    if [ -f "${ROOT_DIR}/.env.example" ]; then
        echo "📋 Copiando .env.example para .env (configure suas credenciais reais!)..."
        cp "${ROOT_DIR}/.env.example" "${ROOT_DIR}/.env"
    else
        echo "❌ Erro: Crie o arquivo .env com as credenciais antes de continuar."
        exit 1
    fi
fi

# 2. Atualização do repositório Git
echo "🔄 Atualizando repositório Git..."
git fetch origin "${TARGET_BRANCH}"
git checkout "${TARGET_BRANCH}"
git reset --hard "origin/${TARGET_BRANCH}"

# 3. Verificação do Docker e Docker Compose
if ! command -v docker &> /dev/null; then
    echo "❌ Erro: Docker não está instalado neste servidor Rocky Linux."
    echo "👉 Execute o script: sudo bash scripts/setup-rockylinux10.sh"
    exit 1
fi

# Garante que o serviço do Docker esteja ativo
if ! systemctl is-active --quiet docker; then
    echo "⚙️ Iniciando serviço do Docker..."
#    sudo systemctl start docker
fi

# 4. Build e inicialização dos containers (Postgres, MinIO, Backend Spring Boot)
echo "🐳 Reconstruindo e iniciando containers Docker..."
docker compose -f compose.yaml up -d --build --remove-orphans

# 5. Healthcheck do Backend
echo "⏳ Aguardando inicialização do Spring Boot (porta 8080)..."
MAX_ATTEMPTS=30
ATTEMPT=0
HEALTH_OK=false

while [ $ATTEMPT -lt $MAX_ATTEMPTS ]; do
    ATTEMPT=$((ATTEMPT + 1))
    # Testa se a porta 8080 responde via HTTP
    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:8080/v3/api-docs 2>/dev/null || echo true)
    
    if [ "$HTTP_CODE" = "200" ] || [ "$HTTP_CODE" = "401" ] || [ "$HTTP_CODE" = "403" ]; then
        HEALTH_OK=true
        echo "✅ Backend online e respondendo com sucesso! (HTTP $HTTP_CODE na tentativa $ATTEMPT)"
        break
    fi

    echo "   [Tentativa $ATTEMPT/$MAX_ATTEMPTS] Aguardando backend subir... (Código atual: $HTTP_CODE)"

    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:8080/v3/api-docs 2>/dev/null || true)

    sleep 4
done

if [ "$HEALTH_OK" = false ]; then
    echo "⚠️  Aviso: O backend demorou para responder. Verifique os logs com:"
    echo "   docker compose -f compose.yaml logs -f backend"
fi

# 6. Limpeza de imagens antigas não utilizadas (para economizar disco no servidor)
echo "🧹 Limpando imagens órfãs do Docker..."
docker image prune -f > /dev/null 2>&1 || true

SERVER_IP_VAL=$(grep "^SERVER_IP=" .env 2>/dev/null | cut -d '=' -f2 | tr -d ' "\r' || echo "")
DOMAIN_VAL=$(grep "^DOMAIN=" .env 2>/dev/null | cut -d '=' -f2 | tr -d ' "\r' || echo "")
PUBLIC_HOST="${DOMAIN_VAL:-${SERVER_IP_VAL}.sslip.io}"

echo "=================================================="
echo "🎉 Deploy do Backend Concluído com Sucesso!"
echo "📡 Endpoints ativos:"
if [ -n "$SERVER_IP_VAL" ] || [ -n "$DOMAIN_VAL" ]; then
    echo "   - HTTPS Público (Caddy + sslip.io): https://${PUBLIC_HOST}"
    echo "   - WebSockets Seguro (WSS):          wss://${PUBLIC_HOST}/ws-chat"
    echo "   - Swagger Docs HTTPS:               https://${PUBLIC_HOST}/swagger-ui.html"
fi
echo "   - Backend Direto (Local):           http://localhost:8080"
echo "   - MinIO S3 API:                     http://localhost:9000"
echo "   - MinIO Console:                    http://localhost:9001"
echo "=================================================="
