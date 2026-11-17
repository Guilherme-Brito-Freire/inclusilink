#!/usr/bin/env bash
# ==============================================================================
# InclusiLink - Script de Preparação do Servidor Rocky Linux 10
# ==============================================================================
# Execute como root ou com sudo para instalar Docker, Git e configurar o firewall:
#   sudo bash scripts/setup-rockylinux10.sh
# ==============================================================================

set -Eeuo pipefail

echo "=================================================="
echo "🐧 Preparando Servidor Rocky Linux 10 para InclusiLink"
echo "=================================================="

# Verifica se está executando como root
if [ "$EUID" -ne 0 ]; then
    echo "❌ Por favor, execute este script como root ou com sudo."
    exit 1
fi

REAL_USER="${SUDO_USER:-$USER}"

echo "1. Atualizando pacotes do sistema e instalando utilitários básicos..."
dnf update -y
dnf install -y dnf-plugins-core git curl wget tar python3 python3-pip firewalld

echo "2. Configurando repositório oficial do Docker CE..."
dnf config-manager --add-repo https://download.docker.com/linux/centos/docker-ce.repo || true

echo "3. Instalando Docker CE, CLI e Docker Compose Plugin..."
dnf install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

echo "4. Habilitando e iniciando o serviço Docker..."
systemctl daemon-reload
systemctl enable --now docker

echo "5. Adicionando o usuário '${REAL_USER}' ao grupo docker..."
usermod -aG docker "${REAL_USER}"

echo "6. Configurando regras de Firewall (firewalld)..."
systemctl enable --now firewalld

# Portas necessárias:
# 80/tcp:  HTTP (Desafio Let's Encrypt / redirecionamento HTTPS do Caddy)
# 443/tcp: HTTPS (Caddy Proxy Reverso com certificado sslip.io)
# 443/udp: HTTP/3 (QUIC)
# 8080:    Backend Spring Boot API e WebSockets
# 9000:    MinIO S3 API (Storage de Avatares e Arquivos)
# 9001:    MinIO Console Web
# 22:      SSH
firewall-cmd --permanent --add-port=22/tcp || true
firewall-cmd --permanent --add-port=80/tcp
firewall-cmd --permanent --add-port=443/tcp
firewall-cmd --permanent --add-port=443/udp
firewall-cmd --permanent --add-port=8080/tcp
firewall-cmd --permanent --add-port=9000/tcp
firewall-cmd --permanent --add-port=9001/tcp
firewall-cmd --reload

echo "7. Criando diretório de deploy padrão em /opt/inclusilink..."
mkdir -p /opt/inclusilink
chown -R "${REAL_USER}:${REAL_USER}" /opt/inclusilink

echo "=================================================="
echo "✅ Servidor Rocky Linux 10 pronto para receber deploys!"
echo ""
echo "📌 Próximos passos recomendados:"
echo "   1. Faça logout e login novamente para aplicar o grupo docker ao seu usuário: exit"
echo "   2. Clone o repositório em /opt/inclusilink se ainda não o fez:"
echo "      git clone https://github.com/Guilherme-Brito-Freire/inclusilink.git /opt/inclusilink"
echo "   3. Crie o arquivo .env em /opt/inclusilink/.env com as credenciais de produção."
echo "   4. Configure os Secrets no GitHub para ativar o deploy automático."
echo "=================================================="
