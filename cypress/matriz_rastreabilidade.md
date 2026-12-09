# Matriz de Rastreabilidade – Testes Automatizados


Esta matriz relaciona os testes automatizados em **Cypress** (executados contra a aplicação real **Talk-A-Tive**) aos casos de teste manuais da **Entrega 1** e aos respectivos requisitos, bem como aos requisitos do fluxo de **troca de mensagens** (casos novos adicionados na etapa de automação).

## 1. Suíte de Cadastro de Usuários

| Suíte | ID Automatizado | Descrição Resumida do Teste | Origem / Vínculo | Requisito Relacionado | Resultado | Relatório |
|---|---|---|---|---|---|---|
| Cadastro | CT-CAD-01 | Realizar cadastro com dados válidos. | CT-01 (Entrega 1) | Cadastro de novos usuários | SUCESSO | Preenche os campos de nome, e-mail, senha e confirmação com dados válidos. Verifica se o cadastro é concluído com sucesso, se a mensagem de confirmação é apresentada e se ocorre o redirecionamento para a página de conversas. |
| Cadastro | CT-CAD-07 | Impedir cadastro com e-mail fora do formato padrão. | CT-07 (Entrega 1) | Validação do formato do e-mail | FRACASSO (BUG-01) | Informa um endereço de e-mail em formato inválido e tenta realizar o cadastro. Verifica se a aplicação impede a operação e apresenta uma mensagem de validação. |
| Cadastro | CT-CAD-08 | Impedir cadastro com e-mail já cadastrado. | CT-08 (Entrega 1) | Unicidade do e-mail | SUCESSO | Realiza previamente o cadastro de um usuário pela API e tenta cadastrar outro usuário utilizando o mesmo e-mail. Verifica se a aplicação rejeita o cadastro duplicado e apresenta a mensagem correspondente. |
| Cadastro | CT-CAD-10 | Impedir cadastro com senha abaixo do tamanho mínimo. | CT-10 (Entrega 1) | Validação do tamanho mínimo da senha | FRACASSO (BUG-03) | Preenche o formulário com uma senha de cinco caracteres e verifica se o sistema impede o cadastro, apresentando a mensagem que exige pelo menos seis caracteres. |
| Cadastro | CT-CAD-13 | Impedir cadastro com senha sem letras. | CT-13 (Entrega 1) | Validação da composição da senha | SUCESSO | Informa uma senha composta exclusivamente por números. Verifica se a aplicação rejeita a senha e apresenta a mensagem exigindo letras e números. |
| Cadastro | CT-CAD-14 | Impedir cadastro com senha sem números. | CT-14 (Entrega 1) | Validação da composição da senha | SUCESSO | Informa uma senha composta exclusivamente por letras. Verifica se a aplicação rejeita a senha e apresenta a mensagem exigindo letras e números. |
| Cadastro | CT-CAD-15 | Impedir cadastro com senhas diferentes. | CT-15 (Entrega 1) | Confirmação de senha | SUCESSO | Preenche os campos de senha e confirmação com valores diferentes. Verifica se o sistema impede o cadastro e apresenta uma mensagem informando que as senhas não correspondem. |

## 2. Suíte de Login de Usuários

| Suíte | ID Automatizado | Descrição Resumida do Teste | Origem / Vínculo | Requisito Relacionado | Resultado | Relatório |
|---|---|---|---|---|---|---|
| Login | CT-LOG-01 | Realizar login com credenciais válidas. | CT-17 e CT-20 (Entrega 1) | Autenticação de usuários | SUCESSO | Preenche os campos de e-mail e senha com credenciais válidas. Verifica se a autenticação é realizada, se a mensagem de sucesso é apresentada, se ocorre o redirecionamento para a página de conversas e se os dados de autenticação são armazenados no localStorage. |
| Login | CT-LOG-02 | Impedir login com e-mail não cadastrado. | CT-18 (Entrega 1) | Validação das credenciais de acesso | SUCESSO | Informa um endereço de e-mail inexistente no sistema e tenta realizar o login. Verifica se a aplicação impede o acesso e apresenta uma mensagem de erro informando que as credenciais são inválidas. |
| Login | CT-LOG-03 | Impedir login com senha incorreta. | CT-19 (Entrega 1) | Validação das credenciais de acesso | SUCESSO | Utiliza um e-mail cadastrado acompanhado de uma senha incorreta. Verifica se a aplicação rejeita a autenticação e apresenta a mensagem correspondente. |

## 3. Suíte de Troca de Mensagens

| Suíte | ID Automatizado | Descrição Resumida do Teste | Origem / Vínculo | Requisito Relacionado | Resultado | Relatório |
|---|---|---|---|---|---|---|
| Mensagens | CT-MSG-01 | Pesquisar usuário pelo nome. | Caso novo (sem equivalente na Entrega 1) | RF-MSG-01 – Pesquisa de usuários | FRACASSO (BUG-04) | Realiza login e utiliza o campo de pesquisa para localizar um usuário pelo nome. Verifica se o resultado é apresentado na interface com o nome e o e-mail correspondentes. |
| Mensagens | CT-MSG-02 | Selecionar usuário para iniciar conversa. | Caso novo (sem equivalente na Entrega 1) | RF-MSG-02 – Abrir conversa | FRACASSO (BUG-05) | Pesquisa o destinatário, seleciona o resultado apresentado e verifica se a conversa individual é aberta, disponibilizando o campo de digitação de mensagens. |
| Mensagens | CT-MSG-03 | Enviar mensagem pressionando Enter. | Caso novo (sem equivalente na Entrega 1) | RF-MSG-04 – Enviar mensagem; RF-MSG-05 – Exibir mensagem enviada | SUCESSO | Prepara uma conversa individual por meio da API, acessa a conversa pela interface e envia uma mensagem utilizando a tecla Enter. Verifica se o conteúdo enviado aparece corretamente na interface do remetente. |

## 4. Descrição dos Bugs Encontrados

| Bug | Caso(s) de Teste Relacionado(s) | Descrição |
|---|---|---|
| BUG-01 | CT-CAD-07 | A aplicação não realiza a validação do formato do e-mail no formulário de cadastro. Ao informar um endereço sem o caractere "@", o sistema deveria impedir a criação da conta e exibir uma mensagem de validação; contudo, o cadastro é aceito normalmente com o e-mail em formato inválido. |
| BUG-03 | CT-CAD-10 | A aplicação permite a criação de uma conta utilizando uma senha com apenas cinco caracteres, mesmo que o requisito estabeleça um tamanho mínimo de seis caracteres. O sistema deveria impedir o cadastro e apresentar uma mensagem informando o tamanho mínimo exigido; contudo, a conta é criada normalmente, indicando uma falha na validação do tamanho da senha. |
| BUG-04 | CT-MSG-01 | Ao realizar uma pesquisa de usuários pelo nome, a aplicação apresenta informações incorretas no resultado da busca. Em vez de exibir os dados do usuário pesquisado, a interface apresenta o nome e o e-mail do próprio usuário autenticado (remetente), comprometendo a identificação do destinatário. |
| BUG-05 | CT-MSG-02 | Ao selecionar um usuário nos resultados da pesquisa para iniciar uma conversa, a aplicação não identifica corretamente o destinatário, devido à apresentação incorreta dos dados do usuário na interface de busca. Esse comportamento compromete o fluxo de seleção do contato e a abertura da conversa com o usuário desejado. |

## Resumo dos Resultados

| Suíte | Total | Sucesso | Fracasso |
|---|---|---|---|
| Cadastro | 7 | 5 | 2 (BUG-01, BUG-03) |
| Login | 3 | 3 | 0 |
| Mensagens | 3 | 1 | 2 (BUG-04, BUG-05) |
| **Total** | **13** | **9** | **4** |
