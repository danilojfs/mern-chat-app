describe("Casos de Teste - Troca de Mensagens", () => {
  const apiUrl = "http://localhost:5000";

  const remetente = {
    name: "Remetente QA",
    email: "remetente.qa@example.com",
    password: "Password123"
  };

  const destinatario = {
    name: "Destinatario QA",
    email: "destinatario.qa@example.com",
    password: "Password123"
  };

  const prepararMassaUsuarios = () => {
    [remetente, destinatario].forEach((usuario) => {
      cy.request({
        method: "POST",
        url: `${apiUrl}/api/user`,
        failOnStatusCode: false,
        body: {
          name: usuario.name,
          email: usuario.email,
          password: usuario.password
        }
      }).its("status").should("be.oneOf", [200, 201, 400]);
    });
  };

  const realizarLogin = () => {
    cy.visit("/", {
      onBeforeLoad(win) {
        win.localStorage.removeItem("userInfo");
      }
    });

    cy.get('[data-cy="login-tab"]').click();
    cy.get('[data-cy="login-email"]').clear().type(remetente.email);
    cy.get('[data-cy="login-password"]').clear().type(remetente.password);
    cy.get('[data-cy="login-button"]').click();

    cy.location("pathname", { timeout: 10000 }).should("eq", "/chats");
  };

  const abrirConversaPelaBusca = () => {
    cy.get('[data-cy="search-user-trigger"]').click();

    cy.get('[data-cy="search-user-input"]')
      .should("be.visible")
      .clear()
      .type(destinatario.name);

    cy.get('[data-cy="search-user-button"]').click();

    cy.contains('[data-cy="user-result"]', destinatario.name)
      .should("be.visible")
      .and("contain", destinatario.email)
      .click();

    cy.get('[data-cy="message-input"]').should("be.visible");
  };

  const prepararConversa = () => {
    cy.window().then((window) => {
      const userInfo = JSON.parse(window.localStorage.getItem("userInfo"));
      expect(userInfo, "userInfo no localStorage").to.exist;
      expect(userInfo.token, "token de autenticação").to.be.a("string").and.not.be.empty;

      cy.request({
        method: "GET",
        url: `${apiUrl}/api/user`,
        qs: { search: destinatario.email },
        headers: { Authorization: `Bearer ${userInfo.token}` }
      }).then((response) => {
        expect(response.status).to.equal(200);

        const usuarioDestino = response.body.find(
          (usuario) => usuario.email === destinatario.email
        );
        expect(usuarioDestino, "usuário destinatário encontrado na API").to.exist;

        cy.request({
          method: "POST",
          url: `${apiUrl}/api/chat`,
          headers: { Authorization: `Bearer ${userInfo.token}` },
          body: { userId: usuarioDestino._id }
        }).then((chatResponse) => {
          expect(chatResponse.status).to.be.oneOf([200, 201]);
        });
      });
    });
  };

  const abrirConversaPreparada = () => {
    prepararConversa();
    cy.reload();

    cy.get('[data-cy="chat-item"]', { timeout: 10000 }).should("exist");
    cy.contains('[data-cy="chat-item"]', destinatario.name).click();
    cy.get('[data-cy="message-input"]').should("be.visible");
  };

  before(() => {
    prepararMassaUsuarios();
  });

  it("CT-MSG-01 - Pesquisar usuário pelo nome", () => {
    realizarLogin();

    cy.get('[data-cy="search-user-trigger"]').click();
    cy.get('[data-cy="search-user-input"]')
      .should("be.visible")
      .type(destinatario.name);
    cy.get('[data-cy="search-user-button"]').click();

    cy.contains('[data-cy="user-result"]', destinatario.name)
      .should("be.visible")
      .and("contain", destinatario.email);
  });

  it("CT-MSG-02 - Selecionar usuário para iniciar conversa", () => {
    realizarLogin();
    abrirConversaPelaBusca();
    cy.get('[data-cy="message-input"]').should("be.visible");
  });

  it("CT-MSG-03 - Enviar mensagem pressionando Enter", () => {
    realizarLogin();
    abrirConversaPreparada();

    const mensagem = `Mensagem de teste ${Date.now()}`;

    cy.get('[data-cy="message-input"]')
      .type(mensagem)
      .type("{enter}");

    cy.contains('[data-cy="message-item"]', mensagem, { timeout: 10000 })
      .should("be.visible");
  });
});