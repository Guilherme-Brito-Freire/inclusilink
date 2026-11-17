# 🚀 Guia de Deploy - InclusiLink (com Caddy, sslip.io e Vercel)

Este guia orienta o deploy completo da aplicação em produção:
- **Frontend Web (`inclusilink-front`):** Hospedado na **Vercel** com resolução automática de rotas SPA e variáveis de ambiente dinâmicas.
- **Backend Spring Boot + Postgres + MinIO + Caddy:** Hospedado no servidor **Rocky Linux 10**, com deploy automatizado via **GitHub Actions**.
- **SSL / HTTPS Automático (`sslip.io` + Caddy):** Permite que a Vercel (que roda obrigatoriamente sob HTTPS) se conecte ao Backend e aos WebSockets sem erro de *Mixed Content*.
- **Mobile Flutter:** Compilado localmente pela equipe.

---

## 🔒 Por que Caddy + sslip.io?

A Vercel roda 100% sob **HTTPS** (`https://inclusilink.vercel.app`).
Navegadores modernos bloqueiam requisições de sites HTTPS para backends HTTP não criptografados (*Mixed Content*).

O **`sslip.io`** é um serviço gratuito de DNS wildcard que resolve qualquer endereço IP automaticamente:
- Se o IP público do seu servidor Rocky Linux for `198.51.100.25`, o domínio `198.51.100.25.sslip.io` resolve diretamente para ele sem precisar registrar domínio!
- O **Caddy** escuta nas portas 80 e 443, emite certificados SSL gratuitos e oficiais via **Let's Encrypt / ZeroSSL** automaticamente para o endereço `198.51.100.25.sslip.io`, e redireciona todo o tráfego HTTP para HTTPS.
- Além disso, o Caddy faz o proxy reverso transparente dos WebSockets (`wss://`), permitindo que o Chat funcione em tempo real com a Vercel.

---

## 1. Preparação do Servidor Rocky Linux 10

Conecte no seu servidor Rocky Linux 10 via SSH:

```bash
ssh rocky@IP_DO_SEU_SERVIDOR
```

### Passo 1.1: Executar o Script de Preparação
O script [setup-rockylinux10.sh](file:///home/gzin/repositories/inclusilink/scripts/setup-rockylinux10.sh) instala o Docker CE, Docker Compose plugin, Git, Python 3 e configura o Firewall com as portas necessárias (`80`, `443`, `8080`, `9000`, `9001` e `22`):

```bash
# Execute como root ou sudo:
sudo bash scripts/setup-rockylinux10.sh
```

### Passo 1.2: Clonar o Projeto e Criar o `.env` de Produção
```bash
sudo mkdir -p /opt/inclusilink
sudo chown -R $USER:$USER /opt/inclusilink

# Clone inicial do projeto
git clone https://github.com/Guilherme-Brito-Freire/inclusilink.git /opt/inclusilink
cd /opt/inclusilink

# Crie o .env com seu IP real:
cp .env.example .env
nano .env
```

**Principais variáveis a configurar no `.env` do servidor:**
```env
# Insira o IP público do seu servidor Rocky Linux:
SERVER_IP=198.51.100.25

# (Opcional) E-mail para avisos da Let's Encrypt (pode ser seu Gmail pessoal ou deixar vazio):
ACME_EMAIL=seu-email@gmail.com

# Senhas do Postgres e chave JWT:
DB_PASSWORD=SuaSenhaForteBanco123!
JWT_SECRET=SuaChaveSecretaComMaisDe32CaracteresAleatorios!
```

---

## 2. Frontend na Vercel

### Configuração no Painel da Vercel
1. Conecte o repositório GitHub no dashboard da Vercel.
2. Em **Project Settings -> General**:
   - **Root Directory:** selecione `inclusilink-front` (ou deixe na raiz se preferir, pois o [vercel.json](file:///home/gzin/repositories/inclusilink/vercel.json) já está preparado).
   - **Framework Preset:** `Vite`.
   - **Build Command:** `pnpm run build` (ou `npm run build`).
   - **Output Directory:** `dist`.
3. Em **Project Settings -> Environment Variables**:
   - Crie a variável com o endereço HTTPS seguro fornecido pelo Caddy + sslip.io:
     ```env
     VITE_API_URL = https://SEU_IP_DO_ROCKY.sslip.io
     ```
     *(Exemplo: `https://198.51.100.25.sslip.io`)*
4. Faça o deploy! O arquivo [vercel.json](file:///home/gzin/repositories/inclusilink/inclusilink-front/vercel.json) garante que todas as rotas SPA como `/comunidade`, `/mensagens` e `/vagas/:id` funcionem perfeitamente sem erro 404.

---

## 3. Configurar GitHub Actions (Deploy Automático do Backend)

No repositório do GitHub, acesse **Settings -> Secrets and variables -> Actions** e adicione:

| Secret | Descrição | Exemplo |
| :--- | :--- | :--- |
| `SERVER_HOST` | IP público do seu servidor Rocky Linux | `198.51.100.25` |
| `SERVER_USER` | Usuário SSH do servidor | `rocky` (ou `root`) |
| `SERVER_SSH_KEY` | Chave privada SSH para acesso sem senha | `-----BEGIN OPENSSH PRIVATE KEY...` |
| `SERVER_PASSWORD` | *(Opcional)* Senha SSH caso não utilize chave | `minhasenha` |
| `SERVER_PORT` | *(Opcional)* Porta SSH (padrão é 22) | `22` |
| `SERVER_DEPLOY_PATH` | Diretório onde o projeto fica no servidor | `/opt/inclusilink` |

### Como o Deploy Funciona:
1. Sempre que houver um `push` na branch `main` ou `unify` alterando arquivos do backend, Caddy ou compose, o workflow [.github/workflows/deploy-backend.yml](file:///home/gzin/repositories/inclusilink/.github/workflows/deploy-backend.yml) será disparado.
2. O GitHub Actions valida a compilação do Spring Boot.
3. Conecta no servidor Rocky Linux via SSH e executa o script [scripts/deploy-backend.sh](file:///home/gzin/repositories/inclusilink/scripts/deploy-backend.sh).
4. O script atualiza o código com `git pull` e sobe os containers (`Postgres`, `MinIO`, `Backend Spring Boot` e `Caddy Reverse Proxy com SSL`).
5. Você também pode disparar o deploy manualmente a qualquer momento pela aba **Actions -> Deploy Backend -> Run workflow**.

---

## 4. Mobile (Compilação Local)
O app Flutter continuará sendo compilado na sua máquina normalmente:
- Se for testar no emulador Android local: `10.0.2.2:8080`.
- Se for testar com o servidor de produção seguro: aponte `ApiConfig.baseUrl` para `https://SEU_IP.sslip.io` ou `http://SEU_IP:8080`.
- Se for testar com o backend de produção no servidor Rocky Linux: ajuste a URL em [api_config.dart](file:///home/gzin/repositories/inclusilink/mobile/lib/core/api/api_config.dart) para `http://IP_DO_SERVIDOR:8080`.
