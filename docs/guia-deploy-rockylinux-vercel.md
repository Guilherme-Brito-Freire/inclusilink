# 🚀 Guia de Deploy - InclusiLink

Este guia orienta o deploy completo da aplicação:
- **Frontend Web (`inclusilink-front`):** Hospedado na **Vercel** com resolução automática de rotas SPA e variáveis de ambiente dinâmicas.
- **Backend Spring Boot + Postgres + MinIO:** Hospedado no servidor **Rocky Linux 10**, com deploy automatizado via **GitHub Actions**.
- **Mobile Flutter:** Compilado localmente pela equipe.

---

## 1. Frontend na Vercel

### Configuração no Painel da Vercel
1. Conecte o repositório GitHub no dashboard da Vercel.
2. Em **Project Settings -> General**:
   - **Root Directory:** selecione `inclusilink-front` (ou deixe na raiz se preferir, pois o [vercel.json](file:///home/gzin/repositories/inclusilink/vercel.json) já está preparado).
   - **Framework Preset:** `Vite`.
   - **Build Command:** `pnpm run build` (ou `npm run build`).
   - **Output Directory:** `dist`.
3. Em **Project Settings -> Environment Variables**:
   - Crie a variável:
     ```env
     VITE_API_URL = http://IP_DO_SEU_SERVIDOR_ROCKY:8080
     ```
     *(Se tiver domínio com SSL, ex: `https://api.inclusilink.com.br`)*
4. Faça o deploy! O arquivo [vercel.json](file:///home/gzin/repositories/inclusilink/inclusilink-front/vercel.json) configurado garante que rotas como `/comunidade`, `/mensagens` e `/vagas/:id` funcionem sem erro 404 ao atualizar a página.

---

## 2. Preparação do Servidor Rocky Linux 10

Conecte no seu servidor Rocky Linux 10 via SSH:

```bash
ssh rocky@IP_DO_SEU_SERVIDOR
```

### Passo 2.1: Executar o Script de Preparação
Criamos o script automatizado [setup-rockylinux10.sh](file:///home/gzin/repositories/inclusilink/scripts/setup-rockylinux10.sh) que instala o Docker CE, Docker Compose plugin, Git, Python 3 e configura o Firewall:

```bash
# Baixe ou clone o script no servidor e execute como root:
sudo bash scripts/setup-rockylinux10.sh
```

*(Ou execute os comandos manuais caso prefira)*:
```bash
sudo dnf update -y
sudo dnf config-manager --add-repo https://download.docker.com/linux/centos/docker-ce.repo
sudo dnf install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin git firewalld
sudo systemctl enable --now docker
sudo usermod -aG docker $USER

# Libera as portas no firewall do Rocky Linux
sudo firewall-cmd --permanent --add-port=8080/tcp
sudo firewall-cmd --permanent --add-port=9000/tcp
sudo firewall-cmd --permanent --add-port=9001/tcp
sudo firewall-cmd --reload
```

### Passo 2.2: Criar o Diretório e o `.env` de Produção
```bash
sudo mkdir -p /opt/inclusilink
sudo chown -R $USER:$USER /opt/inclusilink

# Clone inicial do projeto
git clone https://github.com/Guilherme-Brito-Freire/inclusilink.git /opt/inclusilink
cd /opt/inclusilink

# Crie o .env com suas senhas reais:
cp .env.example .env
nano .env
```

---

## 3. Configurar GitHub Actions (Deploy Automático)

No repositório do GitHub, acesse **Settings -> Secrets and variables -> Actions** e adicione os seguintes Secrets:

| Secret | Descrição | Exemplo |
| :--- | :--- | :--- |
| `SERVER_HOST` | IP público ou domínio do seu servidor Rocky Linux | `198.51.100.25` |
| `SERVER_USER` | Usuário SSH do servidor | `rocky` (ou `root`) |
| `SERVER_SSH_KEY` | Chave privada SSH para acesso sem senha | `-----BEGIN OPENSSH PRIVATE KEY...` |
| `SERVER_PASSWORD` | *(Opcional)* Senha SSH caso não utilize chave | `minhasenha` |
| `SERVER_PORT` | *(Opcional)* Porta SSH (padrão é 22) | `22` |
| `SERVER_DEPLOY_PATH` | Diretório onde o projeto fica no servidor | `/opt/inclusilink` |

### Como o Deploy Funciona:
1. Sempre que houver um `push` na branch `main` ou `unify` alterando arquivos do backend, o workflow [.github/workflows/deploy-backend.yml](file:///home/gzin/repositories/inclusilink/.github/workflows/deploy-backend.yml) será disparado.
2. O GitHub Actions valida a compilação do Spring Boot.
3. Conecta no servidor Rocky Linux via SSH e executa o script [scripts/deploy-backend.sh](file:///home/gzin/repositories/inclusilink/scripts/deploy-backend.sh).
4. O script atualiza o código com `git pull`, reconstrói o container com `docker compose up -d --build` e realiza healthcheck na porta `8080`.
5. Você também pode disparar o deploy manualmente a qualquer momento pela aba **Actions -> Deploy Backend -> Run workflow**.

---

## 4. Mobile (Compilação Local)
O app Flutter continuará sendo compilado na sua máquina normalmente:
- Se for testar no emulador: `ApiConfig.baseUrl` utiliza `10.0.2.2:8080`.
- Se for testar com o backend de produção no servidor Rocky Linux: ajuste a URL em [api_config.dart](file:///home/gzin/repositories/inclusilink/mobile/lib/core/api/api_config.dart) para `http://IP_DO_SERVIDOR:8080`.
