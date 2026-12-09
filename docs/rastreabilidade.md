# Matriz de Rastreabilidade — Talk-A-Tive

Esta matriz relaciona todos os testes funcionais automatizados (**UI com Cypress** e **API com pytest + requests**) aos casos de teste manuais da **Entrega 1** (`CT-01` a `CT-27`) e aos requisitos do sistema. Casos que cobrem funcionalidades fora do escopo da Entrega 1 (busca de usuários, conversas, grupos e mensagens) são marcados como **Novo** e vinculados ao respectivo requisito.

## Requisitos de Referência

| ID | Descrição | Origem |
|---|---|---|
| RQ01 | Cadastrar usuário com nome, e-mail, senha e confirmação de senha | Entrega 1 |
| RQ02 | Campo Nome obrigatório, mínimo de 3 caracteres | Entrega 1 |
| RQ03 | Campo E-mail obrigatório e em formato válido | Entrega 1 |
| RQ04 | Não permitir cadastro com e-mail já existente | Entrega 1 |
| RQ05 | Campo Senha obrigatório, mínimo de 6 caracteres | Entrega 1 |
| RQ06 | Senha deve conter letras e números | Entrega 1 |
| RQ07 | Confirmação de senha obrigatória e igual à senha | Entrega 1 |
| RQ11 | Autenticar usuário com e-mail e senha válidos e devolver token JWT | Entrega 1 |
| RQ12 | Rejeitar login com credenciais inválidas | Entrega 1 |
| RF03 | Buscar outros usuários por nome ou e-mail | Novo (Talk-A-Tive) |
| RF04 | Iniciar (ou reabrir) conversa individual e listar conversas do usuário | Novo (Talk-A-Tive) |
| RF05 | Criar grupo com nome e pelo menos 2 outros membros; criador vira admin | Novo (Talk-A-Tive) |
| RF06 | Admin do grupo pode renomear, adicionar e remover membros | Novo (Talk-A-Tive) |
| RF07 | Enviar mensagem de texto não vazia em uma conversa | Novo (Talk-A-Tive) |
| RF08 | Exibir histórico da conversa na ordem de envio e atualizar última mensagem | Novo (Talk-A-Tive) |
| RNF01 | Rotas protegidas exigem token JWT válido | Novo (Segurança) |
| RNF02 | A API nunca deve devolver a senha (nem o hash) dos usuários | Novo (Segurança) |

---

## 1. Testes de Interface (UI) — `cypress/e2e/` (13 testes)

| ID Automatizado | Arquivo | Descrição | Caso Manual (Entrega 1) | Requisito | Tipo |
|---|---|---|---|---|---|
| CT-CAD-01 | `cadastro.cy.js` | Realizar cadastro válido contra a aplicação real | CT-01 | RQ01 | Sucesso |
| CT-CAD-07 | `cadastro.cy.js` | Impedir cadastro com e-mail fora do formato padrão | CT-07 | RQ03 | Erro / BUG-01 |
| CT-CAD-08 | `cadastro.cy.js` | Impedir cadastro com e-mail já cadastrado | CT-08 | RQ04 | Erro |
| CT-CAD-10 | `cadastro.cy.js` | Impedir cadastro com senha abaixo do mínimo (5 caracteres) | CT-10 | RQ05 | Erro / BUG-03 |
| CT-CAD-13 | `cadastro.cy.js` | Impedir cadastro com senha sem letras | CT-13 | RQ06 | Erro |
| CT-CAD-14 | `cadastro.cy.js` | Impedir cadastro com senha sem números | CT-14 | RQ06 | Erro |
| CT-CAD-15 | `cadastro.cy.js` | Impedir cadastro com senhas diferentes | CT-15 | RQ07 | Erro |
| CT-LOG-01 | `login.cy.js` | Realizar login com credenciais válidas e redirecionar para `/chats` | CT-17, CT-20 | RQ11 | Sucesso |
| CT-LOG-02 | `login.cy.js` | Impedir login com e-mail não cadastrado | CT-18 | RQ12 | Erro |
| CT-LOG-03 | `login.cy.js` | Impedir login com senha incorreta | CT-19 | RQ12 | Erro |
| CT-MSG-01 | `mensagens.cy.js` | Pesquisar usuário pelo nome | **Novo** | RF03 | Sucesso / BUG-04 |
| CT-MSG-02 | `mensagens.cy.js` | Selecionar usuário na busca para iniciar conversa | **Novo** | RF04 | Sucesso / BUG-05 |
| CT-MSG-03 | `mensagens.cy.js` | Enviar mensagem pressionando Enter e exibi-la no chat | **Novo** | RF07, RF08 | Sucesso |

---

## 2. Testes de API — `tests/api/` (33 casos / 38 execuções, 11/11 endpoints)

| ID Automatizado | Arquivo | Endpoint | Caso Manual (Entrega 1) | Requisito | Tipo |
|---|---|---|---|---|---|
| CT-API-01 | `test_usuarios.py` | `POST /api/user` | CT-01 | RQ01 | Sucesso |
| CT-API-02 | `test_usuarios.py` | `POST /api/user` | CT-02, CT-06, CT-09 | RQ01, RQ02, RQ03, RQ05 | Erro |
| CT-API-03 | `test_usuarios.py` | `POST /api/user` | CT-08 | RQ04 | Erro |
| CT-API-04 | `test_usuarios.py` | `POST /api/user/login` | CT-17, CT-20 | RQ11 | Sucesso |
| CT-API-05 | `test_usuarios.py` | `POST /api/user/login` | CT-19 | RQ12 | Erro |
| CT-API-06 | `test_usuarios.py` | `POST /api/user/login` | CT-18 | RQ12 | Erro |
| CT-API-07 | `test_usuarios.py` | `GET /api/user?search=` | **Novo** (ref. CT-MSG-01) | RF03 | Sucesso |
| CT-API-08 | `test_usuarios.py` | `GET /api/user?search=` | **Novo** | RF03 | Sucesso |
| CT-API-09 | `test_usuarios.py` | `GET /api/user?search=` | **Novo** | RNF02 | Defeito (`xfail`) |
| CT-API-10 | `test_usuarios.py` | `GET /api/user` | **Novo** | RNF01 | Erro |
| CT-API-11 | `test_usuarios.py` | `GET /api/user` | **Novo** | RNF01 | Erro |
| CT-API-12 | `test_chats.py` | `POST /api/chat` | **Novo** (ref. CT-MSG-02) | RF04 | Sucesso |
| CT-API-13 | `test_chats.py` | `POST /api/chat` | **Novo** | RF04 | Sucesso |
| CT-API-14 | `test_chats.py` | `POST /api/chat` | **Novo** | RF04 | Erro |
| CT-API-15 | `test_chats.py` | `GET /api/chat` | **Novo** | RF04 | Sucesso |
| CT-API-16 | `test_chats.py` | `GET /api/chat` | **Novo** | RNF01 | Erro |
| CT-API-17 | `test_grupos.py` | `POST /api/chat/group` | **Novo** | RF05 | Sucesso |
| CT-API-18 | `test_grupos.py` | `POST /api/chat/group` | **Novo** | RF05 | Erro |
| CT-API-19 | `test_grupos.py` | `POST /api/chat/group` | **Novo** | RF05 | Erro |
| CT-API-20 | `test_grupos.py` | `PUT /api/chat/rename` | **Novo** | RF06 | Sucesso |
| CT-API-21 | `test_grupos.py` | `PUT /api/chat/rename` | **Novo** | RF06 | Erro |
| CT-API-22 | `test_grupos.py` | `PUT /api/chat/groupadd` | **Novo** | RF06 | Sucesso |
| CT-API-23 | `test_grupos.py` | `PUT /api/chat/groupremove` | **Novo** | RF06 | Sucesso |
| CT-API-24 | `test_grupos.py` | `PUT /api/chat/groupadd` | **Novo** | RF06 | Erro |
| CT-API-25 | `test_grupos.py` | `PUT /api/chat/groupadd` | **Novo** | RF06 | Defeito (`xfail`) |
| CT-API-26 | `test_grupos.py` | `PUT /api/chat/groupremove` | **Novo** | RF06 | Defeito (`xfail`) |
| CT-API-27 | `test_mensagens.py` | `POST /api/message` | **Novo** (ref. CT-MSG-03) | RF07 | Sucesso |
| CT-API-28 | `test_mensagens.py` | `POST /api/message` | **Novo** | RF07 | Erro |
| CT-API-29 | `test_mensagens.py` | `POST /api/message` | **Novo** | RF07 | Erro |
| CT-API-30 | `test_mensagens.py` | `POST /api/message` | **Novo** | RNF01 | Erro |
| CT-API-31 | `test_mensagens.py` | `GET /api/message/:chatId` | **Novo** | RF08 | Sucesso |
| CT-API-32 | `test_mensagens.py` | `GET /api/message/:chatId` | **Novo** | RF08 | Erro |
| CT-API-33 | `test_mensagens.py` | `GET /api/chat` | **Novo** | RF08 | Sucesso |

---

## 3. Defeitos Reais Identificados pelas Suítes

### Defeitos na Interface (UI)
* **BUG-01 (`CT-CAD-07`):** O formulário de cadastro não valida o formato do e-mail e aceita endereços sem `@`.
* **BUG-03 (`CT-CAD-10`):** O formulário de cadastro permite criar conta com senha de 5 caracteres, descumprindo o mínimo exigido de 6 caracteres.
* **BUG-04 e BUG-05 (`CT-MSG-01` e `CT-MSG-02`):** O componente `UserListItem.js` exibe os dados do usuário logado (`ChatState()`) em vez da prop `user` retornada pela busca, impedindo identificar e selecionar o destinatário pesquisado na interface.

### Defeitos na API (marcados com `pytest.mark.xfail(strict=True)`)
* **`CT-API-09` (`GET /api/user?search=`):** A resposta expõe o hash da senha (`password`) de cada usuário encontrado.
* **`CT-API-25` (`PUT /api/chat/groupadd`):** Adicionar um membro já presente no grupo duplica o registro (uso de `$push` em vez de `$addToSet`).
* **`CT-API-26` (`PUT /api/chat/groupremove`):** Qualquer membro consegue remover outro; o controller não verifica se o solicitante é o admin do grupo.