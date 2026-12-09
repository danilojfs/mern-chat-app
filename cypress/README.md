# Testes de Interface (UI) — Talk-A-Tive

Suíte de testes automatizados de interface (E2E) com **Cypress** executada contra a aplicação real **Talk-A-Tive** (`mern-chat-app`).

## Pré-requisitos

Antes de executar os testes, garanta que o ambiente tenha:

* **Node.js** (versão 18 ou superior recomendada) e **npm** instalados
* **MongoDB** em execução e acessível pela API do backend
* **Backend da aplicação** (API Node.js/Express) em execução em `http://localhost:5000`
* **Frontend da aplicação** em execução em `http://localhost:3000`
* **Navegador compatível** com o Cypress instalado (ex.: Chrome, Edge ou Electron)

> **Nota sobre execução e endereços locais:** Os testes rodam contra a aplicação real em execução (sem mock das respostas de autenticação/cadastro) e utilizam os endereços locais padrão (`localhost`) sem dependência de `Cypress.env("apiUrl")`. Quando necessário, os próprios scripts preparam os dados de teste via interface ou chamadas HTTP diretas à API local, sem exigir cadastro manual prévio no banco.

## Instalação

1. Clone este repositório de testes e acesse a pasta do projeto:

```bash
git clone https://github.com/danilojfs/mern-chat-app
cd mern-chat-app-topicos4
```

2. Instale as dependências do projeto:

```bash
npm install
```

3. Verifique se o `baseUrl` do arquivo `cypress.config.js` está apontando para o endereço local do frontend (`http://localhost:3000`):

```javascript
const { defineConfig } = require("cypress");

module.exports = defineConfig({
  e2e: {
    baseUrl: "http://localhost:3000"
  }
});
```

## Como executar cada suíte

Certifique-se de que **MongoDB**, **backend** (`http://localhost:5000`) e **frontend** (`http://localhost:3000`) estejam ativos antes de rodar os comandos abaixo.

### 1. Suíte de Cadastro
```bash
npm run test:cadastro
```
*(Ou diretamente via Cypress: `npx cypress run --spec "cypress/e2e/cadastro.cy.js"`)*

### 2. Suíte de Login e Logout
```bash
npm run test:login
```
*(Ou diretamente via Cypress: `npx cypress run --spec "cypress/e2e/login.cy.js"`)*

### 3. Suíte de Troca de Mensagens
```bash
npm run test:mensagens
```
*(Ou diretamente via Cypress: `npx cypress run --spec "cypress/e2e/mensagens.cy.js"`)*

### Executar todas as suítes em sequência
```bash
npm run test:all
```

### Abrir a interface interativa do Cypress (opcional)
```bash
npm run cy:open
```

## Rastreabilidade

A matriz completa de rastreabilidade (ligando os testes automatizados aos casos de teste da Entrega 1 e aos requisitos do sistema) está disponível em [`rastreabilidade.md`](./rastreabilidade.md) (ou na seção correspondente da documentação da entrega).

## Evidências de execução

Os relatórios e/ou capturas de tela da execução das suítes ficam armazenados em `<CAMINHO_DO_RELATORIO_OU_PRINTS>` (ex.: `cypress/screenshots` ou `cypress/reports`).