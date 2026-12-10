# Relatório de Qualidade — Talk-A-Tive

**Disciplina:** Tópicos Especiais para Computação IV
**Equipe Yanomami:** Danilo Jorge Félix de Souza, Guilherme Pereira Montenegro e Rodolfo Simões Makarem  
**Sistema sob teste:** Talk-A-Tive (`mern-chat-app` — React, Node.js/Express, MongoDB, Socket.io)

---

## 1. Métricas Consolidadas de Execução

| Fase / Suíte | Ferramenta | Escopo | Executados | Aprovados | Reprovados / `xfail` | Taxa de Aprovação |
|---|---|---|---:|---:|---:|---:|
| **Entrega 1 (Manual)** | Execução manual | Cadastro, Login e Sessão | 27 | 24 | 3 reprovados | 88,9% |
| **Entrega 2/3 — UI (E2E)** | Cypress | Cadastro, Login e Troca de Mensagens (3 fluxos) | 13 | 9 | 4 reprovados (bugs reais) | 69,2% |
| **Entrega 2/3 — API** | pytest + requests | 11 de 11 endpoints do backend (33 casos) | 38 | 35 | 3 `xfail` (bugs reais) | 92,1% |
| **Total Automatizado (UI + API)** | Cypress + pytest | Interface + API REST | **51** | **44** | **7 (bugs reais)** | **86,3%** |

### Detalhamento por Suíte Automatizada

* **UI — Cadastro (`cadastro.cy.js`):** 7 testes (5 aprovados, 2 reprovados por defeitos reais).
* **UI — Login (`login.cy.js`):** 3 testes (3 aprovados, 0 reprovados).
* **UI — Mensagens (`mensagens.cy.js`):** 3 testes (1 aprovado, 2 reprovados por defeito real na busca).
* **API — Usuários (`test_usuarios.py`):** 13 execuções (12 aprovadas, 1 `xfail`).
* **API — Conversas 1:1 (`test_chats.py`):** 5 execuções (5 aprovadas, 0 `xfail`).
* **API — Grupos (`test_grupos.py`):** 11 execuções (9 aprovadas, 2 `xfail`).
* **API — Mensagens (`test_mensagens.py`):** 9 execuções (9 aprovadas, 0 `xfail`).

---

## 2. Registro Consolidado de Defeitos

| ID | Camada | Caso(s) de Teste | Severidade | Descrição do Defeito | Status de Correção |
|---|---|---|---|---|---|
| **BUG-01** | UI / Validação | `CT-07`, `CT-CAD-07` | Média | O formulário de cadastro (`Signup.js`) não valida o formato do e-mail e persiste endereços inválidos sem `@`. | **Aberto** (mantido para evidência na suíte automatizada) |
| **BUG-02** | UI / Navegação | `CT-16` | Baixa | Após o cadastro, o sistema autentica automaticamente e redireciona para `/chats` em vez da tela de login. | **Aberto** (divergência de fluxo especificada na Entrega 1) |
| **BUG-03** | UI / Segurança | `CT-10`, `CT-CAD-10` | Média | O formulário de cadastro permite criar conta com senha abaixo do mínimo de 6 caracteres (ex.: 5 caracteres). | **Aberto** (mantido para evidência na suíte automatizada) |
| **BUG-04** | UI / Mensagens | `CT-MSG-01` | Alta | O componente `UserListItem.js` ignora a prop `user` e lê `ChatState()`, exibindo sempre o nome e o e-mail do usuário logado nos resultados de busca. | **Aberto** (identificado pela automação E2E) |
| **BUG-05** | UI / Mensagens | `CT-MSG-02` | Alta | Em decorrência do `BUG-04`, o usuário não consegue identificar nem selecionar o destinatário correto pela interface de busca para iniciar uma conversa. | **Aberto** (bloqueado pelo `BUG-04`) |
| **BUG-API-01** | API / Segurança | `CT-API-09` | **Crítica** | `GET /api/user?search=` retorna o campo `password` (hash bcrypt) de todos os usuários encontrados, expondo credenciais sensíveis na resposta HTTP. | **Aberto** (monitorado com `pytest.mark.xfail(strict=True)`) |
| **BUG-API-02** | API / Integridade | `CT-API-25` | Média | `PUT /api/chat/groupadd` usa `$push` em vez de `$addToSet`, duplicando o mesmo usuário na lista de membros do grupo. | **Aberto** (monitorado com `pytest.mark.xfail(strict=True)`) |
| **BUG-API-03** | API / Autorização | `CT-API-26` | **Alta** | `PUT /api/chat/groupremove` não verifica se o solicitante é o `groupAdmin`, permitindo que qualquer membro comum remova outros participantes do grupo. | **Aberto** (monitorado com `pytest.mark.xfail(strict=True)`) |

---

## 3. Análise Crítica

1. **Complementaridade entre testes de UI e API:** A automação da API revelou defeitos de segurança e autorização críticos (`BUG-API-01` e `BUG-API-03`) que não seriam visíveis apenas pela interface gráfica, enquanto a automação de UI detectou um defeito grave de renderização de componente (`BUG-04` / `BUG-05` em `UserListItem.js`) no qual o endpoint correspondente na API (`GET /api/user?search=`) funcionava corretamente.
2. **Riscos de segurança prioritários:** Os defeitos mais graves do aplicativo "Talk-A-Tive" estão concentrados no backend, com a exposição de hash de senha na busca de usuários (`GET /api/user` sem `.select("-password")`) e ausência de controle de acesso por papel no gerenciamento de grupos (`groupremove`). Em um cenário de produção, esses dois itens deveriam bloquear o deploy imediatamente.
3. **Validação concentrada apenas no cliente:** Regras como formato de e-mail (`BUG-01`) e tamanho mínimo de senha (`BUG-03`) não existem no backend (`userControllers.js` / `userModel.js`), o que significa que mesmo corrigindo o React, requisições diretas à API continuariam persistindo dados inválidos. A correção definitiva deve ocorrer no modelo/controller da API e depois ser espelhada no frontend.
4. **Independência e reprodutibilidade das suítes:** Todas as suítes automatizadas geram a própria massa de dados via API com identificadores únicos, sem esperas fixas (`sleep`), garantindo execução determinística tanto localmente quanto na pipeline de CI/CD.