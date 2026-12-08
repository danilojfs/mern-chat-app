
describe("Casos de Teste - Troca de Mensagens", () => {

    // Dados utilizados nos testes
    const remetente = {
    email: "remetente@email.com",
    password: "teste123"
    };

    const destinatario = {
    name: "testeMsg",
    email: "testemsg@email.com"
    };

    // Realiza login do remetente
    const realizarLogin = () => {
    cy.visit("/");

    cy.get('[data-cy="login-tab"]').click();

    cy.get('[data-cy="login-email"]')
        .type(remetente.email);

    cy.get('[data-cy="login-password"]')
        .type(remetente.password);

    cy.get('[data-cy="login-button"]').click();

    cy.url().should("include", "/chats");
    };

    // Pesquisa e abre a conversa com o destinatário
    const abrirConversa = () => {
    cy.get('[data-cy="search-user-trigger"]').click();

    cy.get('[data-cy="search-user-input"]')
        .should("be.visible")
        .clear()
        .type(destinatario.name);

    cy.get('[data-cy="search-user-button"]').click();

    cy.contains(
        '[data-cy="user-result"]',
        destinatario.name
    )
        .should("contain", destinatario.email)
        .click();

    cy.get('[data-cy="message-input"]')
        .should("be.visible");
    };

    const prepararConversa = () => {

    cy.window().then((window) => {

    const userInfo = JSON.parse(
        window.localStorage.getItem("userInfo")
    );

    const token = userInfo.token;

    // Localiza o destinatário pela API
    cy.request({
        method: "GET",
        url: "http://localhost:5000/api/user",
        qs: {
        search: destinatario.email
        },
        headers: {
        Authorization: `Bearer ${token}`
        }
    }).then((response) => {

        expect(response.status).to.equal(200);

        const usuarioDestino = response.body.find(
        (usuario) => usuario.email === destinatario.email
        );

        expect(usuarioDestino).to.exist;

        // Cria ou recupera a conversa individual
        cy.request({
        method: "POST",
        url: "http://localhost:5000/api/chat",
        headers: {
            Authorization: `Bearer ${token}`
        },
        body: {
            userId: usuarioDestino._id
        }
        }).then((chatResponse) => {

        expect(chatResponse.status).to.equal(200);

        });

    });

    });

    };

    const abrirConversaPreparada = () => {

    prepararConversa();

    // Atualiza a página para carregar a conversa criada
    cy.reload();

    // Aguarda o carregamento da lista de conversas
    cy.get('[data-cy="chat-item"]')
    .should("exist");

    // Seleciona a conversa pela interface
    cy.contains(
    '[data-cy="chat-item"]',
    destinatario.name
    ).click();

    // Aguarda o campo de mensagem
    cy.get('[data-cy="message-input"]')
    .should("be.visible");

    };

    // CT-MSG-01
    it("CT-MSG-01 - Pesquisar usuário pelo nome", () => {

    realizarLogin();

    cy.get('[data-cy="search-user-trigger"]').click();

    cy.get('[data-cy="search-user-input"]')
        .should("be.visible")
        .type(destinatario.name);

    cy.get('[data-cy="search-user-button"]').click();

    cy.contains(
        '[data-cy="user-result"]',
        destinatario.name
    )
        .should("be.visible")
        .and("contain", destinatario.email);

    });


    // CT-MSG-02
    it("CT-MSG-02 - Selecionar usuário para iniciar conversa", () => {

    realizarLogin();

    abrirConversa();

    cy.get('[data-cy="message-input"]')
        .should("be.visible");

    });


    // // CT-MSG-03
    // it("CT-MSG-03 - Enviar mensagem pressionando Enter", () => {

    // realizarLogin();

    // abrirConversa();

    // const mensagem = `Mensagem de teste ${Date.now()}`;

    // cy.get('[data-cy="message-input"]')
    //     .type(mensagem)
    //     .type("{enter}");

    // cy.contains(
    //     '[data-cy="message-item"]',
    //     mensagem
    // ).should("be.visible");

    // });


    // // CT-MSG-04
    // it("CT-MSG-04 - Tentar enviar mensagem vazia", () => {

    // realizarLogin();

    // abrirConversa();

    // cy.get('[data-cy="message-item"]').then(($mensagens) => {

    //     const quantidadeInicial = $mensagens.length;

    //     cy.get('[data-cy="message-input"]')
    //     .should("be.empty")
    //     .type("{enter}");

    //     cy.get('[data-cy="message-item"]')
    //     .should("have.length", quantidadeInicial);

    // });

    // });


    // // CT-MSG-05
    // it("CT-MSG-05 - Enviar várias mensagens consecutivas", () => {

    // realizarLogin();

    // abrirConversa();

    // const mensagens = [
    //     `Primeira mensagem ${Date.now()}`,
    //     `Segunda mensagem ${Date.now()}`,
    //     `Terceira mensagem ${Date.now()}`
    // ];

    // mensagens.forEach((mensagem) => {

    //     cy.get('[data-cy="message-input"]')
    //     .type(mensagem)
    //     .type("{enter}");

    //     cy.contains(
    //     '[data-cy="message-item"]',
    //     mensagem
    //     ).should("be.visible");

    // });

    // // Verifica se as mensagens aparecem na ordem de envio
    // cy.get('[data-cy="message-item"]').then(($elementos) => {

    //     const mensagensExibidas = [...$elementos].map((elemento) =>
    //     elemento.innerText
    //     );

    //     const primeira = mensagensExibidas.indexOf(mensagens[0]);
    //     const segunda = mensagensExibidas.indexOf(mensagens[1]);
    //     const terceira = mensagensExibidas.indexOf(mensagens[2]);

    //     expect(primeira).to.be.lessThan(segunda);
    //     expect(segunda).to.be.lessThan(terceira);

    // });

    // });

    it("CT-MSG-03 - Enviar mensagem pressionando Enter", () => {

    realizarLogin();

    abrirConversaPreparada();

    const mensagem = `Mensagem de teste ${Date.now()}`;

    cy.get('[data-cy="message-input"]')
    .type(mensagem)
    .type("{enter}");

    cy.contains(
    '[data-cy="message-item"]',
    mensagem
    ).should("be.visible");

    });



    it("CT-MSG-04 - Tentar enviar mensagem vazia", () => {

    realizarLogin();

    abrirConversaPreparada();

    cy.get('[data-cy="message-item"]').then(($mensagens) => {

    const quantidadeInicial = $mensagens.length;

    cy.get('[data-cy="message-input"]')
    .should("be.empty")
    .type("{enter}");

    cy.get('[data-cy="message-item"]')
    .should("have.length", quantidadeInicial);

    });

    });



    it("CT-MSG-05 - Enviar várias mensagens consecutivas", () => {

    realizarLogin();

    abrirConversaPreparada();

    const identificador = Date.now();

    const mensagens = [
    `Primeira mensagem ${identificador}`,
    `Segunda mensagem ${identificador}`,
    `Terceira mensagem ${identificador}`
    ];

    mensagens.forEach((mensagem) => {

    cy.get('[data-cy="message-input"]')
        .type(mensagem)
        .type("{enter}");

    cy.contains(
        '[data-cy="message-item"]',
        mensagem
    ).should("be.visible");

    });

    cy.get('[data-cy="message-item"]').then(($elementos) => {

    const mensagensExibidas = [...$elementos].map(
        (elemento) => elemento.innerText
    );

    const primeira = mensagensExibidas.indexOf(mensagens[0]);
    const segunda = mensagensExibidas.indexOf(mensagens[1]);
    const terceira = mensagensExibidas.indexOf(mensagens[2]);

    expect(primeira).to.be.lessThan(segunda);
    expect(segunda).to.be.lessThan(terceira);

    });

    });

});
