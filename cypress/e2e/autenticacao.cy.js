
describe("Testes de Cadastro - Talk-A-Tive", () => {

  beforeEach(() => {
    // Acessa a aplicação e remove uma sessão anterior
    cy.visit("/", {
      onBeforeLoad(win) {
        win.localStorage.removeItem("userInfo");
      }
    });
  });

  it("Deve cadastrar um novo usuário com sucesso", () => {

    // Acessa a aba de cadastro
    cy.get('[data-cy="signup-tab"]').click();

    // Preenche os campos
    cy.get('[data-cy="signup-name"]')
      .type("Usuario Teste");

    cy.get('[data-cy="signup-email"]')
      .type(`teste${Date.now()}@email.com`);

    cy.get('[data-cy="signup-password"]')
      .type("Senha123!");

    cy.get('[data-cy="signup-confirm-password"]')
      .type("Senha123!");

    // Realiza o cadastro
    cy.get('[data-cy="signup-button"]').click();

    // Verifica o redirecionamento
    cy.location("pathname").should("eq", "/chats");

    // Verifica se o usuário foi armazenado
    cy.window().then((win) => {
      const user = JSON.parse(
        win.localStorage.getItem("userInfo")
      );

      expect(user).to.exist;
      expect(user.name).to.equal("Usuario Teste");
    });

  });

  it("Deve impedir cadastro com campos vazios", () => {

    cy.get('[data-cy="signup-tab"]').click();

    cy.get('[data-cy="signup-button"]').click();

    // Verifica a mensagem de validação
    cy.contains("Please Fill all the Fields")
      .should("be.visible");

  });

  it("Deve impedir cadastro com senhas diferentes", () => {

    cy.get('[data-cy="signup-tab"]').click();

    cy.get('[data-cy="signup-name"]')
      .type("Usuario Teste");

    cy.get('[data-cy="signup-email"]')
      .type(`teste${Date.now()}@email.com`);

    cy.get('[data-cy="signup-password"]')
      .type("Senha123!");

    cy.get('[data-cy="signup-confirm-password"]')
      .type("Senha456!");

    cy.get('[data-cy="signup-button"]').click();

    // Verifica a mensagem de erro
    cy.contains("Passwords Do Not Match")
      .should("be.visible");

    // Verifica que não houve redirecionamento
    cy.location("pathname").should("not.eq", "/chats");

  });

});
