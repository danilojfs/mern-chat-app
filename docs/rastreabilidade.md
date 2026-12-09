# Matriz de Rastreabilidade

Liga cada teste automatizado ao caso de teste manual da Entrega 1 que ele implementa. Quando o teste cobre algo que não tinha caso manual, a linha aponta para o **requisito** e é marcada como **Novo**.

## Requisitos de referência

Derivados das funcionalidades do Talk-A-Tive (README original) e do código do backend.

| ID | Requisito |
|---|---|
| RF01 | Cadastrar usuário com nome, e-mail e senha; e-mail é único |
| RF02 | Autenticar usuário com e-mail e senha e devolver um token JWT |
| RF03 | Buscar outros usuários por nome ou e-mail |
| RF04 | Iniciar (ou reabrir) conversa individual e listar as conversas do usuário |
| RF05 | Criar grupo com nome e pelo menos 2 outros membros; o criador vira admin |
| RF06 | Admin do grupo pode renomear, adicionar e remover membros |
| RF07 | Enviar mensagem de texto não vazia em uma conversa |
| RF08 | Exibir o histórico da conversa na ordem de envio e a última mensagem na lista de conversas |
| RNF01 | Rotas protegidas exigem token JWT válido |
| RNF02 | A API nunca devolve a senha (nem o hash) dos usuários |

## 1. Testes de API — `tests/api/` (pytest + requests)

| Teste automatizado | Arquivo | Endpoint | Caso manual (Entrega 1) / Requisito | Tipo |
|---|---|---|---|---|
| CT-API-01 Cadastro válido → 201 + token | test_usuarios.py | `POST /api/user` | Cadastro CT01 · RF01 | Sucesso |
| CT-API-02 Cadastro sem nome / e-mail / senha → 400 | test_usuarios.py | `POST /api/user` | Cadastro CT02, CT06, CT09 · RF01 | Erro |
| CT-API-03 E-mail duplicado → 400 | test_usuarios.py | `POST /api/user` | Cadastro CT08 · RF01 | Erro |
| CT-API-04 Login válido → 200 + token | test_usuarios.py | `POST /api/user/login` | Login CT01, CT04 · RF02 | Sucesso |
| CT-API-05 Senha incorreta → 401 | test_usuarios.py | `POST /api/user/login` | Login CT03 · RF02 | Erro |
| CT-API-06 E-mail não cadastrado → 401 | test_usuarios.py | `POST /api/user/login` | Login CT02 · RF02 (ver obs. 1) | Erro |
| CT-API-07 Busca por nome exclui o solicitante | test_usuarios.py | `GET /api/user?search=` | CT-MSG-01 · RF03 | Sucesso |
| CT-API-08 Busca por e-mail ignora maiúsculas | test_usuarios.py | `GET /api/user?search=` | **Novo** · RF03 | Sucesso |
| CT-API-09 Busca não expõe hash da senha | test_usuarios.py | `GET /api/user?search=` | **Novo** · RNF02 | Defeito (xfail) |
| CT-API-10 Busca sem token → 401 | test_usuarios.py | `GET /api/user` | **Novo** · RNF01 | Erro |
| CT-API-11 Busca com token inválido → 401 | test_usuarios.py | `GET /api/user` | **Novo** · RNF01 | Erro |
| CT-API-12 Criar conversa individual → 200 | test_chats.py | `POST /api/chat` | CT-MSG-02 · RF04 | Sucesso |
| CT-API-13 Reabrir conversa não duplica | test_chats.py | `POST /api/chat` | **Novo** · RF04 | Sucesso |
| CT-API-14 Conversa sem `userId` → 400 | test_chats.py | `POST /api/chat` | **Novo** · RF04 | Erro |
| CT-API-15 Listar conversas inclui a criada | test_chats.py | `GET /api/chat` | **Novo** · RF04 | Sucesso |
| CT-API-16 Listar conversas sem token → 401 | test_chats.py | `GET /api/chat` | **Novo** · RNF01 | Erro |
| CT-API-17 Criar grupo válido → 200, criador é admin | test_grupos.py | `POST /api/chat/group` | **Novo** · RF05 | Sucesso |
| CT-API-18 Grupo com menos de 2 membros → 400 | test_grupos.py | `POST /api/chat/group` | **Novo** · RF05 | Erro |
| CT-API-19 Grupo sem nome / sem membros → 400 | test_grupos.py | `POST /api/chat/group` | **Novo** · RF05 | Erro |
| CT-API-20 Renomear grupo → 200 | test_grupos.py | `PUT /api/chat/rename` | **Novo** · RF06 | Sucesso |
| CT-API-21 Renomear grupo inexistente → 404 | test_grupos.py | `PUT /api/chat/rename` | **Novo** · RF06 | Erro |
| CT-API-22 Adicionar membro → 200 | test_grupos.py | `PUT /api/chat/groupadd` | **Novo** · RF06 | Sucesso |
| CT-API-23 Remover membro → 200 | test_grupos.py | `PUT /api/chat/groupremove` | **Novo** · RF06 | Sucesso |
| CT-API-24 Adicionar em grupo inexistente → 404 | test_grupos.py | `PUT /api/chat/groupadd` | **Novo** · RF06 | Erro |
| CT-API-25 Adicionar membro repetido não duplica | test_grupos.py | `PUT /api/chat/groupadd` | **Novo** · RF06 | Defeito (xfail) |
| CT-API-26 Não admin não remove membro | test_grupos.py | `PUT /api/chat/groupremove` | **Novo** · RF06 | Defeito (xfail) |
| CT-API-27 Enviar mensagem → 200 | test_mensagens.py | `POST /api/message` | CT-MSG-03 · RF07 | Sucesso |
| CT-API-28 Mensagem vazia / nula / ausente → 400 | test_mensagens.py | `POST /api/message` | CT-MSG-04 · RF07 | Erro |
| CT-API-29 Mensagem sem `chatId` → 400 | test_mensagens.py | `POST /api/message` | **Novo** · RF07 | Erro |
| CT-API-30 Mensagem sem token → 401 | test_mensagens.py | `POST /api/message` | **Novo** · RNF01 | Erro |
| CT-API-31 Histórico na ordem de envio | test_mensagens.py | `GET /api/message/:chatId` | CT-MSG-05 · RF08 | Sucesso |
| CT-API-32 Histórico com `chatId` inválido → 400 | test_mensagens.py | `GET /api/message/:chatId` | **Novo** · RF08 | Erro |
| CT-API-33 Envio atualiza a última mensagem da conversa | test_mensagens.py | `GET /api/chat` | **Novo** · RF08 | Sucesso |

**Cobertura de endpoints:** 11 de 11 rotas do backend (`/api/user` ×3, `/api/chat` ×6, `/api/message` ×2).

**Observações**

1. Login CT02 (UI) espera a mensagem `User does not exist`, mas a API real responde `Invalid Email or Password` para e-mail inexistente. O teste de UI só passa porque simula a resposta com `cy.intercept`. O CT-API-06 valida o comportamento real.
2. Os 3 testes marcados como *xfail* descrevem o comportamento correto esperado e falham por causa de defeitos do sistema (ver README, seção 5).

## 2. Testes de interface — `cypress/e2e/` (Cypress)

| Teste automatizado | Arquivo | Caso manual (Entrega 1) / Requisito |
|---|---|---|
| Deve cadastrar um novo usuário com sucesso | autenticacao.cy.js | Cadastro CT01 · RF01 |
| Deve impedir cadastro com campos vazios | autenticacao.cy.js | Cadastro CT02, CT06, CT09 · RF01 |
| Deve impedir cadastro com senhas diferentes | autenticacao.cy.js | Cadastro CT15 · RF01 |
| CT01 – Cadastro válido | cadastro.cy.js | Cadastro CT01 · RF01 |
| CT02 – Nome em branco | cadastro.cy.js | Cadastro CT02 · RF01 |
| CT03 – Nome com menos de 3 caracteres | cadastro.cy.js | Cadastro CT03 · RF01 |
| CT04 – Nome com exatamente 3 caracteres | cadastro.cy.js | Cadastro CT04 · RF01 |
| CT05 – Nome acima de 3 caracteres | cadastro.cy.js | Cadastro CT05 · RF01 |
| CT06 – E-mail em branco | cadastro.cy.js | Cadastro CT06 · RF01 |
| CT07 – E-mail com formato inválido | cadastro.cy.js | Cadastro CT07 · RF01 |
| CT08 – E-mail já cadastrado | cadastro.cy.js | Cadastro CT08 · RF01 |
| CT09 – Senha em branco | cadastro.cy.js | Cadastro CT09 · RF01 |
| CT10 – Senha com menos de 6 caracteres | cadastro.cy.js | Cadastro CT10 · RF01 |
| CT11 – Senha com exatamente 6 caracteres | cadastro.cy.js | Cadastro CT11 · RF01 |
| CT12 – Senha acima de 6 caracteres | cadastro.cy.js | Cadastro CT12 · RF01 |
| CT13 – Senha sem letras | cadastro.cy.js | Cadastro CT13 · RF01 |
| CT14 – Senha sem números | cadastro.cy.js | Cadastro CT14 · RF01 |
| CT15 – Senhas diferentes | cadastro.cy.js | Cadastro CT15 · RF01 |
| CT16 – Confirmação de senha em branco | cadastro.cy.js | Cadastro CT16 · RF01 |
| CT01 – Login com credenciais válidas | login.cy.js | Login CT01 · RF02 |
| CT02 – E-mail não cadastrado | login.cy.js | Login CT02 · RF02 |
| CT03 – Senha incorreta | login.cy.js | Login CT03 · RF02 |
| CT04 – Redireciona para chats após login | login.cy.js | Login CT04 · RF02 |
| CT05 – Logout após login | login.cy.js | Login CT05 · RF02 |
| CT-MSG-01 – Pesquisar usuário pelo nome | mensagens.cy.js | CT-MSG-01 · RF03 |
| CT-MSG-02 – Selecionar usuário para iniciar conversa | mensagens.cy.js | CT-MSG-02 · RF04 |
| CT-MSG-03 – Enviar mensagem com Enter | mensagens.cy.js | CT-MSG-03 · RF07 |
| CT-MSG-04 – Tentar enviar mensagem vazia | mensagens.cy.js | CT-MSG-04 · RF07 |
| CT-MSG-05 – Enviar várias mensagens consecutivas | mensagens.cy.js | CT-MSG-05 · RF08 |
