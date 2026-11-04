# Documentação do Diagrama de Classes - InclusiLink

Este documento descreve a modelagem orientada a objetos do sistema **InclusiLink**, baseada no diagrama conceitual disponível em [`classDiagram.jpeg`](./classDiagram.jpeg).

---

## 1. Visão Geral do Diagrama

Abaixo está a representação visual do modelo em formato **Mermaid**:

```mermaid
classDiagram
    direction LR

    class Usuario {
        +String email
        +String senha
        +String nome
        +String cpf
        +String CV
        +String acesso
        +Entrar()
        +Sair()
    }

    class Empresa {
        +String email
        +String senha
        +String nome
        +String CNPJ
        +String acesso
        +Entrar()
        +Sair()
    }

    class Vaga {
        +String nome
        +String tipo
        +String tipo_de_deficiencia
        +Date data_de_inicio
        +Date data_de_expiracao
        +String local
        +candidatarAluno()
    }

    class Feed {
        +String tendencia
        +mostrar()
        +gerar()
    }

    class Posts {
        +String nome
        +String descricao
        +String conteudo
        +int curtidas
    }

    class Chat {
        +Usuario usuario_1
        +Usuario usuario_2
        +String status
    }

    class Mensagem {
        +String conteudo
    }

    Usuario --> Chat : participa de
    Chat --> Mensagem : contém
    Usuario --> Posts : cria
    Usuario --> Feed : consome
    Feed --> Posts : agrega e exibe
    Usuario --> Vaga : candidata-se em
    Empresa --> Vaga : publica e gerencia
```

---

## 2. Descrição Detalhada das Classes

### 2.1. `Usuário` (Candidato / Aluno)
Representa o usuário final da plataforma (candidato com deficiência ou estudante buscando oportunidades e networking).

* **Papel no Domínio**: Gerenciar a conta do candidato, seu perfil profissional, currículo (CV) e servir como ator principal nas interações de chat, postagens e candidaturas.

| Atributo | Visibilidade | Tipo Sugerido | Descrição |
| :--- | :---: | :--- | :--- |
| `email` | `+` (Público) | `String` | E-mail cadastrado do usuário, utilizado para autenticação e notificações. |
| `senha` | `+` (Público) | `String` | Hash seguro da senha de acesso (armazenada com BCrypt). |
| `nome` | `+` (Público) | `String` | Nome completo do usuário. |
| `cpf` | `+` (Público) | `String` | Cadastro de Pessoa Física com validação numérica. |
| `CV` | `+` (Público) | `String` (URL/Texto) | Dados do currículo do candidato ou link para anexo. |
| `acesso` | `+` (Público) | `RoleName` (Enum) | Nível de permissão/papel no sistema (ex.: `ROLE_CUSTOMER`, `ROLE_ADMIN`). |

| Método | Visibilidade | Retorno | Descrição |
| :--- | :---: | :--- | :--- |
| `Entrar()` | `+` | `void` / `AuthResponse` | Realiza autenticação no sistema gerando a sessão ou token JWT. |
| `Sair()` | `+` | `void` | Finaliza a sessão ativa do usuário. |

* **Relacionamentos**:
  * **1 : N com `Posts`**: O usuário pode publicar diversas postagens.
  * **1 : N com `Chat`**: O usuário pode participar de múltiplas conversas (como `usuario 1` ou `usuario 2`).
  * **1 : N com `Vaga`**: O usuário pode se candidatar a diversas vagas de emprego.
  * **1 : 1 com `Feed`**: O usuário consome seu feed personalizado de publicações.

---

### 2.2. `Empresa`
Representa as organizações empregadoras parceiras que divulgam oportunidades inclusivas na plataforma.

* **Papel no Domínio**: Gerenciar a conta institucional da empresa, publicar e administrar vagas de emprego afirmativas.

| Atributo | Visibilidade | Tipo Sugerido | Descrição |
| :--- | :---: | :--- | :--- |
| `email` | `+` (Público) | `String` | E-mail corporativo para contato e login da empresa. |
| `senha` | `+` (Público) | `String` | Senha criptografada da conta corporativa. |
| `nome` | `+` (Público) | `String` | Razão social ou nome fantasia da organização. |
| `CNPJ` | `+` (Público) | `String` | Cadastro Nacional da Pessoa Jurídica com validação fiscal. |
| `acesso` | `+` (Público) | `RoleName` (Enum) | Nível de acesso corporativo (ex.: `ROLE_COMPANY`). |

| Método | Visibilidade | Retorno | Descrição |
| :--- | :---: | :--- | :--- |
| `Entrar()` | `+` | `void` / `AuthResponse` | Autentica a empresa e inicia sua sessão de trabalho. |
| `Sair()` | `+` | `void` | Finaliza a sessão corporativa. |

* **Relacionamentos**:
  * **1 : N com `Vaga`**: Uma empresa é responsável pela criação, atualização e encerramento de múltiplas vagas de trabalho.

---

### 2.3. `Vaga`
Representa uma vaga de trabalho afirmativa para pessoas com deficiência disponibilizada por uma empresa.

* **Papel no Domínio**: Armazenar os requisitos e especificações da oportunidade profissional, permitindo que candidatos se inscrevam.

| Atributo | Visibilidade | Tipo Sugerido | Descrição |
| :--- | :---: | :--- | :--- |
| `nome` | `+` (Público) | `String` | Título do cargo ou denominação da vaga (ex: "Desenvolvedor Backend Jr"). |
| `tipo` | `+` (Público) | `String` / `Enum` | Modalidade de contratação ou regime (ex: CLT, Estágio, PJ, Remoto, Híbrido, Presencial). |
| `tipo de deficiencia` | `+` (Público) | `String` / `Enum` | Categoria de deficiência atendida/priorizada pela vaga (física, auditiva, visual, intelectual, múltipla, etc.). |
| `data de inicio` | `+` (Público) | `LocalDate` | Data em que a vaga foi aberta ou início previsto das atividades. |
| `data de expiração` | `+` (Público) | `LocalDate` | Prazo limite para envio de candidaturas. |
| `local` | `+` (Público) | `String` | Cidade/Estado ou indicação de regime Home Office. |

| Método | Visibilidade | Retorno | Descrição |
| :--- | :---: | :--- | :--- |
| `canditatarAluno()` | `+` | `void` / `boolean` | Registra a inscrição de um candidato (`Usuário`) na vaga em questão. |

* **Relacionamentos**:
  * **N : 1 com `Empresa`**: Cada vaga pertence a uma empresa anunciante.
  * **N : N com `Usuário`**: Diversos candidatos podem se inscrever na vaga, e um usuário pode se candidatar a várias vagas.

---

### 2.4. `feed` (Feed de Publicações)
Componente de agregação e distribuição de conteúdo na linha do tempo dos usuários.

* **Papel no Domínio**: Reunir, ordenar e exibir as postagens mais relevantes ou em alta para os usuários.

| Atributo | Visibilidade | Tipo Sugerido | Descrição |
| :--- | :---: | :--- | :--- |
| `tendendia` | `+` (Público) | `String` / `List` | Tópicos em alta, tags ou critérios de relevância (trending topics). |

| Método | Visibilidade | Retorno | Descrição |
| :--- | :---: | :--- | :--- |
| `mostrar()` | `+` | `List<Posts>` | Retorna as publicações a serem renderizadas na interface do usuário. |
| `gerar()` | `+` | `void` | Processa o algoritmo de recomendação e compilação do feed personalizado. |

* **Relacionamentos**:
  * **N : 1 com `Usuário`**: Exibido para cada usuário ativo na plataforma.
  * **1 : N com `Posts`**: Agrega uma lista de publicações para exibição ordenada.

---

### 2.5. `Posts`
Representa uma publicação de texto, imagem ou artigo gerada por um usuário na rede social.

* **Papel no Domínio**: Viabilizar o compartilhamento de experiências, dúvidas, eventos e conquistas na comunidade.

| Atributo | Visibilidade | Tipo Sugerido | Descrição |
| :--- | :---: | :--- | :--- |
| `nome` | `+` (Público) | `String` | Título da postagem ou identificador visual do autor. |
| `descrição` | `+` (Público) | `String` | Resumo ou subtítulo explicativo do post. |
| `conteudo` | `+` (Público) | `String` (Text) | Corpo principal do texto ou link de mídia associada. |
| `curtidas` | `+` (Público) | `int` | Contador de interações e reações positivas recebidas pela publicação. |

* **Relacionamentos**:
  * **N : 1 com `Usuário`**: Cada post possui um autor associado.
  * **N : 1 com `feed`**: O post é incluído no fluxo do feed de notícias.

---

### 2.6. `Chat`
Representa uma sessão ou sala de conversa privada entre dois usuários da plataforma.

* **Papel no Domínio**: Possibilitar a comunicação direta entre candidatos, colegas ou recrutadores.

| Atributo | Visibilidade | Tipo Sugerido | Descrição |
| :--- | :---: | :--- | :--- |
| `usuario 1` | `+` (Público) | `Usuario` | Primeiro interlocutor da conversa. |
| `usuario 2` | `+` (Público) | `Usuario` | Segundo interlocutor da conversa. |
| `status` | `+` (Público) | `String` / `Enum` | Estado atual da sala (ex: `ATIVO`, `BLOQUEADO`, `ARQUIVADO`). |

* **Relacionamentos**:
  * **N : 2 com `Usuário`**: Vincula dois usuários participantes.
  * **1 : N com `Mensagem`**: Uma sala de chat mantém o histórico ordenado de todas as mensagens trocadas.

---

### 2.7. `Mensagem`
Representa cada mensagem individual enviada dentro de um chat.

* **Papel no Domínio**: Armazenar o conteúdo textual, remetente e carimbo de tempo da mensagem.

| Atributo | Visibilidade | Tipo Sugerido | Descrição |
| :--- | :---: | :--- | :--- |
| `Conteudo` | `+` (Público) | `String` (Text) | Texto enviado pelo usuário no canal de bate-papo. |

* **Relacionamentos**:
  * **N : 1 com `Chat`**: A mensagem pertence obrigatoriamente a uma sala de chat específica.

---

## 3. Correspondência com o Backend (JPA / Spring Boot)

Atualmente no diretório [`backend/src/main/java/br/edu/fatec/inclusilink/entity/`](../backend/src/main/java/br/edu/fatec/inclusilink/entity/):
- **`UserEntity`**: Já implementa os atributos essenciais de `Usuário` (`email`, `password`, `username`, `cpf`, `role`).
- **`CompanyEntity`**: Já implementa os atributos essenciais de `Empresa` (`name`, `email`, `cnpj`).

### Próximas Entidades a Implementar:
1. `JobEntity` (`tb_job` para a classe `Vaga`).
2. `PostEntity` (`tb_post` para a classe `Posts`).
3. `ChatEntity` (`tb_chat` para a classe `Chat`).
4. `MessageEntity` (`tb_message` para a classe `Mensagem`).
5. `JobApplicationEntity` (tabela associativa para o método `candidatarAluno()`).
