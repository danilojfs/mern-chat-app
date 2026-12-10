# Talk-A-Tive — Testes Funcionais Automatizados

[![CI - Testes Automatizados](https://github.com/danilojfs/mern-chat-app/actions/workflows/ci.yml/badge.svg)](https://github.com/danilojfs/mern-chat-app/actions/workflows/ci.yml)

Entrega de Testes Funcionais Automatizados da disciplina **Tópicos Especiais para Computação IV**.

**Equipe Yanomami:** Danilo Jorge Félix de Souza, Guilherme Pereira Montenegro e Rodolfo Simões Makarem.

O sistema sob teste é o **Talk-A-Tive**, um aplicativo de chat MERN (React + Node/Express + MongoDB + Socket.io), fork de [piyush-eon/mern-chat-app](https://github.com/piyush-eon/mern-chat-app).

| Suíte | Ferramenta | Localização | Cobertura |
|---|---|---|---|
| Interface (UI) | Cypress | `cypress/e2e/` | 3 fluxos críticos: Cadastro, Login e Troca de Mensagens (13 testes) |
| API | pytest + requests | `tests/api/` | 11 de 11 endpoints de usuário, conversa, grupo e mensagem (38 execuções) |

- **Matriz de rastreabilidade:** [`docs/rastreabilidade.md`](docs/rastreabilidade.md)
- **Evidências de execução (API):** `reports/api/relatorio-api.html` (HTML) e `reports/api/junit-api.xml` (JUnit XML)
- **Evidências de execução (UI):** `cypress/evidencias_de_execução_TesteUI/`

---

## 1. Pré-requisitos

- **Node.js** 18 ou superior (com `npm`)
- **Python** 3.10 ou superior (com `pip`)
- **MongoDB** rodando localmente na porta `27017` (Community Server ou Docker: `docker run -d --name mongodb-talkative -p 27017:27017 mongo:6`) **ou** uma URI do MongoDB Atlas
- **Git**

## 2. Instalação

Clone o repositório e instale as dependências do backend, frontend, Cypress e suíte Python:

```bash
git clone [https://github.com/danilojfs/mern-chat-app.git](https://github.com/danilojfs/mern-chat-app.git)
cd mern-chat-app

# Backend + Cypress
npm install --include=dev --legacy-peer-deps

# Frontend
npm install --legacy-peer-deps --prefix frontend

# Dependências da suíte de API
pip install -r tests/api/requirements.txt
```

Crie o arquivo `.env` na raiz do projeto a partir do modelo `.env.example`:

```bash
# Linux / macOS
cp .env.example .env

# Windows (PowerShell)
copy .env.example .env
```

O `.env` precisa conter `PORT=5000`, `MONGO_URI` e `JWT_SECRET`. Os valores padrão do `.env.example` já funcionam com o MongoDB local em `mongodb://127.0.0.1:27017/talk-a-tive`.

## 3. Subir o sistema

**Terminal 1 — Backend** (porta `5000`):

```bash
npm run start
```

**Terminal 2 — Frontend** (porta `3000`, necessário apenas para a suíte de UI):

```bash
npm start --prefix frontend
```

> **Nota (Windows com Node 18+):** caso o frontend antigo apresente erro de OpenSSL ao iniciar, execute:
> ```powershell
> $env:NODE_OPTIONS="--openssl-legacy-provider"; npm start --prefix frontend
> ```

## 4. Executar as suítes

Todas as suítes criam automaticamente os próprios usuários via API antes de executar; não é necessário popular ou limpar o banco manualmente entre execuções.

### 4.1 Testes de API (`pytest` + `requests`)

Com o **backend** em execução:

```bash
npm run test:api
```

Esse comando executa:

```bash
python -m pytest tests/api --html=reports/api/relatorio-api.html --self-contained-html --junitxml=reports/api/junit-api.xml
```

*(Em ambientes Linux/macOS sem alias `python`, substitua `python` por `python3` no comando acima. Para apontar para outra URL de backend, defina a variável de ambiente `API_URL`.)*

- **Resultado esperado:** `35 passed, 3 xfailed`. Os 3 `xfailed` correspondem a defeitos reais encontrados na API e marcados com `@pytest.mark.xfail(strict=True)` (detalhes na seção 5).
- **Relatórios gerados:** `reports/api/relatorio-api.html` e `reports/api/junit-api.xml`.

### 4.2 Testes de Interface (`Cypress`)

Com **backend** e **frontend** em execução:

```bash
# Executa todas as suítes de UI em modo headless
npm run test:ui

# Modo interativo (opcional)
npm run cy:open
```

Para executar cada suíte individualmente:

```bash
npm run test:cadastro
npm run test:login
npm run test:mensagens
```

- **Resultado esperado:** `9 passed, 4 failed` (`cadastro.cy.js`: 5 passed / 2 failed; `login.cy.js`: 3 passed / 0 failed; `mensagens.cy.js`: 1 passed / 2 failed). As 4 falhas (`CT-CAD-07`, `CT-CAD-10`, `CT-MSG-01` e `CT-MSG-02`) correspondem a **defeitos reais da aplicação sob teste**, documentados na seção 5 e em [`docs/rastreabilidade.md`](docs/rastreabilidade.md).

## 5. Defeitos Reais Encontrados

### API (`tests/api/`)

| Teste | Endpoint | Defeito |
|---|---|---|
| `CT-API-09` | `GET /api/user?search=` | A resposta expõe o hash da senha (`password`) de cada usuário encontrado. |
| `CT-API-25` | `PUT /api/chat/groupadd` | Adicionar um membro já presente no grupo duplica o registro (uso de `$push` em vez de `$addToSet`). |
| `CT-API-26` | `PUT /api/chat/groupremove` | Qualquer membro consegue remover outro; a API não valida se o solicitante é o admin do grupo. |

### Interface (`cypress/e2e/`)

| Bug | Teste | Defeito |
|---|---|---|
| `BUG-01` | `CT-CAD-07` | O formulário de cadastro não valida o formato do e-mail e aceita endereços sem `@`. |
| `BUG-03` | `CT-CAD-10` | O formulário de cadastro permite criar conta com senha abaixo do mínimo de 6 caracteres (ex.: 5 caracteres). |
| `BUG-04` | `CT-MSG-01` | A busca de usuários exibe o nome e o e-mail do próprio usuário logado em vez do usuário encontrado (`UserListItem.js`). |
| `BUG-05` | `CT-MSG-02` | Em decorrência do `BUG-04`, não é possível identificar e selecionar o destinatário correto pela busca para iniciar a conversa. |

## 6. Estrutura do Repositório

```text
├── backend/                               # API Node.js / Express / MongoDB
├── frontend/                              # Aplicação React
├── cypress/
│   ├── e2e/                               # Suítes de UI (cadastro, login, mensagens)
│   └── evidencias_de_execução_TesteUI/    # Capturas de tela da execução de UI
├── tests/api/                             # Suíte de API (pytest + requests)
├── docs/rastreabilidade.md                # Matriz de rastreabilidade unificada (UI + API)
├── reports/api/                           # Evidências geradas da API (HTML + JUnit XML)
├── .env.example                           # Modelo de variáveis de ambiente
├── package.json                           # Scripts unificados de execução
└── README.md                              # Instruções de instalação e execução
```

## Extras

Os itens extras abaixo foram implementados e documentados conforme os critérios opcionais da entrega:

| Item extra | Bônus | Onde está / Evidência |
|---|---|---|
| **Pipeline de CI/CD** | +0,75 | Workflow configurado em [`.github/workflows/ci.yml`](.github/workflows/ci.yml) executando as suítes de API (`pytest`) e UI (`Cypress`) contra MongoDB em container a cada `push` ou `pull_request`, com badge de status no topo deste README e publicação automática dos relatórios como artefatos na aba **Actions**. |
| **Relatório de qualidade** | +0,50 | Relatório completo em [`docs/relatorio_qualidade.md`](docs/relatorio_qualidade.md) contendo métricas consolidadas (Entrega 1, UI e API), registro de todos os 8 defeitos encontrados com severidade e status de correção, e análise crítica do sistema sob teste. |