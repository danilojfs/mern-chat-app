# Talk-A-Tive — Testes Funcionais Automatizados

Entrega Única (2+3) da disciplina **Tópicos Especiais em Computação II – Verificação, Validação e Testes (ESTCMP069)** — UEA/EST.

O sistema sob teste é o **Talk-A-Tive**, um app de chat MERN (React + Node/Express + MongoDB + Socket.io), fork de [piyush-eon/mern-chat-app](https://github.com/piyush-eon/mern-chat-app).

| Suíte | Ferramenta | Onde fica | O que cobre |
|---|---|---|---|
| Interface (UI) | Cypress | `cypress/e2e/` | Cadastro, login/logout e troca de mensagens |
| API | pytest + requests | `tests/api/` | 11 endpoints de usuário, conversa, grupo e mensagem (38 testes) |

- Rastreabilidade: [`docs/rastreabilidade.md`](docs/rastreabilidade.md)
- Evidência de execução da API: `reports/api/relatorio-api.html` (HTML) e `reports/api/junit-api.xml` (JUnit XML)

---

## 1. Pré-requisitos

- **Node.js** 18 ou superior (com npm)
- **Python** 3.10 ou superior (com pip)
- **MongoDB** rodando localmente na porta 27017 (Community Server 5.x–7.x) **ou** uma URI do MongoDB Atlas
- Git

## 2. Instalação

```bash
git clone <url-deste-repositorio>
cd mern-chat-app-feature-testesUI

# Backend + Cypress
npm install

# Frontend
npm install --prefix frontend

# Dependências da suíte de API
pip install -r tests/api/requirements.txt
```

Crie o arquivo `.env` na raiz a partir do modelo:

```bash
cp .env.example .env        # Windows (PowerShell): copy .env.example .env
```

O `.env` precisa ter `PORT=5000`, `MONGO_URI` e `JWT_SECRET`. Os valores do `.env.example` já funcionam com um MongoDB local.

## 3. Subir o sistema

Em um terminal (deixe aberto):

```bash
npm run start               # backend em http://localhost:5000
```

Só para a suíte de UI, em outro terminal:

```bash
npm start --prefix frontend # frontend em http://localhost:3000
```

## 4. Executar as suítes

### 4.1 Testes de API (pytest)

Com o backend no ar:

```bash
npm run test:api
```

Esse comando é um atalho para:

```bash
python -m pytest tests/api --html=reports/api/relatorio-api.html --self-contained-html --junitxml=reports/api/junit-api.xml
```

Se o seu sistema só tiver `python3`, use o comando acima trocando `python` por `python3`.

Para apontar para outro endereço do backend, defina `API_URL` (padrão `http://localhost:5000`):

```bash
API_URL=http://localhost:5000 npm run test:api
```

Os testes criam os próprios usuários, com e-mail único, a cada execução. Não é preciso popular o banco nem limpá-lo entre execuções.

**Resultado esperado:** 35 *passed* e 3 *xfailed*. Os 3 *xfailed* são **defeitos reais encontrados na API** e documentados com `pytest.mark.xfail(strict=True)` (ver seção 5). Se algum deles for corrigido, o teste passa a acusar `XPASS` e a suíte falha, avisando que a marcação deve ser removida.

### 4.2 Testes de interface (Cypress)

Com backend e frontend no ar:

```bash
npm run test:ui             # modo headless (npx cypress run)
npx cypress open            # modo interativo
```

> O arquivo `cypress/e2e/mensagens.cy.js` usa os usuários `remetente@email.com` (senha `teste123`) e `testemsg` (`testemsg@email.com`). Eles precisam existir no banco antes da execução.

## 5. Defeitos encontrados pela suíte de API

| Teste | Endpoint | Defeito |
|---|---|---|
| CT-API-09 | `GET /api/user?search=` | A resposta inclui o hash da senha (`password`) de cada usuário encontrado. |
| CT-API-25 | `PUT /api/chat/groupadd` | Adicionar um membro que já está no grupo duplica o membro (uso de `$push` em vez de `$addToSet`). |
| CT-API-26 | `PUT /api/chat/groupremove` | Qualquer membro consegue remover outro; a API não verifica se quem pede é o admin do grupo. |

## 6. Estrutura

```
tests/api/
├── conftest.py          # cliente HTTP, fixtures (usuários, conversa, grupo)
├── test_usuarios.py     # cadastro, login e busca de usuários
├── test_chats.py        # conversa individual
├── test_grupos.py       # grupo: criar, renomear, adicionar e remover membro
├── test_mensagens.py    # envio e listagem de mensagens
├── pytest.ini
└── requirements.txt
cypress/e2e/             # suíte de UI
docs/rastreabilidade.md  # testes automatizados × casos de teste manuais
reports/api/             # relatórios gerados (HTML e JUnit XML)
```
