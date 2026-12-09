# Matriz de Rastreabilidade — Testes de Interface (UI)

Esta matriz relaciona os testes automatizados em **Cypress** (executados contra a aplicação real **Talk-A-Tive**) aos casos de teste manuais da **Entrega 1** e aos respectivos requisitos, bem como aos requisitos do fluxo de **troca de mensagens** (casos novos adicionados na etapa de automação).

## Observações de Escopo e Rastreabilidade

* **Casos da Entrega 1 sem automação de foto de perfil:** Os casos `CT-23`, `CT-24` e `CT-25` (validação de tamanho de foto de perfil de 4,99 MB, 5 MB e 5,01 MB — requisito `RQ08`) foram excluídos da automação conforme definido para a etapa atual.
* **Execução contra a aplicação real:** Os testes rodam contra a aplicação real (sem mock das rotas de cadastro/login), refletindo o comportamento real do sistema — incluindo cenários associados a defeitos documentados na Entrega 1 (`BUG-01`, `BUG-02` e `BUG-03`).
* **Casos novos de troca de mensagens:** Como o fluxo de mensagens não integrava o escopo da Entrega 1, os testes `CT-MSG-01` a `CT-MSG-05` são rastreados pelos requisitos funcionais correspondentes (`RF-MSG-01` a `RF-MSG-05`).

---

## Tabela de Rastreabilidade

| Suíte | ID Teste Automatizado | Descrição do Teste Automatizado | Vínculo (Entrega 1 ou Novo) | Requisito | Observações |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Cadastro (`cadastro.cy.js`) | `CT01` | Realizar cadastro válido contra a aplicação real | `CT-01` (Entrega 1) | `RQ01` | Execução real sem mock; valida mensagem e redirecionamento para `/chats` |
| Cadastro (`cadastro.cy.js`) | `CT02` | Impedir cadastro com nome em branco | `CT-02` (Entrega 1) | `RQ02` | Valida `"Please Fill all the Fields"` e permanência em `/` |
| Cadastro (`cadastro.cy.js`) | `CT03` | Impedir nome com menos de 3 caracteres (`"Jo"`) | `CT-03` (Entrega 1) | `RQ02` | Valida limite inferior inválido (2 caracteres) |
| Cadastro (`cadastro.cy.js`) | `CT04` | Aceitar nome com exatamente 3 caracteres (`"Ana"`) | `CT-04` (Entrega 1) | `RQ01`, `RQ02` | Valida valor limite mínimo válido (3 caracteres) |
| Cadastro (`cadastro.cy.js`) | `CT05` | Aceitar nome acima de 3 caracteres (`"Guilherme"`) | `CT-05` (Entrega 1) | `RQ01`, `RQ02` | Valida valor acima do limite mínimo |
| Cadastro (`cadastro.cy.js`) | `CT06` | Impedir cadastro com e-mail em branco | `CT-06` (Entrega 1) | `RQ03` | Valida obrigatoriedade do campo e-mail |
| Cadastro (`cadastro.cy.js`) | `CT07` | Impedir cadastro com e-mail fora do formato padrão (`"mariateste.com"`) | `CT-07` (Entrega 1) | `RQ03` | Associado ao `BUG-01` da Entrega 1 |
| Cadastro (`cadastro.cy.js`) | `CT08` | Impedir cadastro com e-mail já cadastrado | `CT-08` (Entrega 1) | `RQ04` | Pré-condição criada via API (`POST /api/user`) antes do cadastro via UI |
| Cadastro (`cadastro.cy.js`) | `CT09` | Impedir cadastro com senha em branco | `CT-09` (Entrega 1) | `RQ05` | Valida obrigatoriedade do campo senha |
| Cadastro (`cadastro.cy.js`) | `CT10` | Impedir cadastro com senha abaixo do mínimo (`"c1234"`, 5 caracteres) | `CT-10` (Entrega 1) | `RQ05` | Associado ao `BUG-03` da Entrega 1 |
| Cadastro (`cadastro.cy.js`) | `CT11` | Aceitar senha com exatamente 6 caracteres (`"ruan12"`) | `CT-11` (Entrega 1) | `RQ01`, `RQ05` | Valida valor limite mínimo válido (6 caracteres) |
| Cadastro (`cadastro.cy.js`) | `CT12` | Aceitar senha acima do tamanho mínimo (`"lucas34"`, 7 caracteres) | `CT-12` (Entrega 1) | `RQ01`, `RQ05` | Valida valor acima do limite mínimo |
| Cadastro (`cadastro.cy.js`) | `CT13` | Impedir senha sem letras (`"123456"`) | `CT-13` (Entrega 1) | `RQ06` | Valida exigência de letras e números na senha |
| Cadastro (`cadastro.cy.js`) | `CT14` | Impedir senha sem números (`"abcdef"`) | `CT-14` (Entrega 1) | `RQ06` | Valida exigência de letras e números na senha |
| Cadastro (`cadastro.cy.js`) | `CT15` | Impedir cadastro com senhas diferentes | `CT-15` (Entrega 1) | `RQ07` | Valida `"Passwords Do Not Match"` |
| Cadastro (`cadastro.cy.js`) | `CT16` | Verificar transição de estado após cadastro válido | `CT-16` (Entrega 1) | `RQ01`, `RQ09` | Associado ao `BUG-02` da Entrega 1 (redirecionamento para `/chats`) |
| Cadastro (`cadastro.cy.js`) | `CT26` | Exibir e ocultar senha/confirmação mantendo o valor digitado | `CT-26` (Entrega 1) | `RQ10` | Usa `data-cy="toggle-password-visibility"` alternando `type` entre `password` e `text` |
| Cadastro (`cadastro.cy.js`) | `CT27` | Impedir cadastro com confirmação de senha em branco | `CT-27` (Entrega 1) | `RQ07` | Valida `"Please Fill all the Fields"` quando confirmação fica vazia |
| Login (`login.cy.js`) | `CT01` | Realizar login com credenciais válidas e persistir sessão | `CT-17`, `CT-20` (Entrega 1) | `RQ11` | Valida redirecionamento para `/chats` e dados em `localStorage.userInfo` |
| Login (`login.cy.js`) | `CT02` | Impedir login com e-mail não cadastrado | `CT-18` (Entrega 1) | `RQ12` | Valida `"Invalid Email or Password"` e permanência em `/` |
| Login (`login.cy.js`) | `CT03` | Impedir login com senha incorreta | `CT-19` (Entrega 1) | `RQ12` | Valida rejeição de credencial inválida |
| Login (`login.cy.js`) | `CT04` | Redirecionar para a tela de chats (`/chats`) após login válido | `CT-20` (Entrega 1) | `RQ11` | Verifica transição de estado autenticado e rota `/chats` |
| Login (`login.cy.js`) | `CT05` | Realizar logout, limpar sessão e bloquear acesso a `/chats` | `CT-21`, `CT-22` (Entrega 1) | `RQ13` | Verifica remoção de `userInfo`, retorno a `/` e bloqueio ao acessar `/chats` |
| Mensagens (`mensagens.cy.js`) | `CT-MSG-01` | Pesquisar usuário pelo nome para iniciar conversa | Caso novo | `RF-MSG-01` | Buscar usuários na interface de chat |
| Mensagens (`mensagens.cy.js`) | `CT-MSG-02` | Selecionar usuário encontrado para abrir conversa | Caso novo | `RF-MSG-02` | Iniciar/abrir conversa individual com o usuário selecionado |
| Mensagens (`mensagens.cy.js`) | `CT-MSG-03` | Enviar mensagem pressionando `Enter` e exibir na conversa | Caso novo | `RF-MSG-03` | Enviar mensagem de texto e confirmar exibição na lista de mensagens |
| Mensagens (`mensagens.cy.js`) | `CT-MSG-04` | Impedir envio de mensagem vazia ao pressionar `Enter` | Caso novo | `RF-MSG-04` | Garantir que mensagem vazia não seja enviada nem adicionada ao histórico |
| Mensagens (`mensagens.cy.js`) | `CT-MSG-05` | Enviar várias mensagens consecutivas preservando a ordem | Caso novo | `RF-MSG-05` | Verificar exibição sequencial na ordem de envio |