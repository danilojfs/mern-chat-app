describe("Casos de Teste - Login de Usuários", () => {
  const apiUrl = "http://localhost:5000";

  const usuarioValido = {
    name: "Usuario Login QA",
    email: "usuario.login.qa@example.com",
    password: "Password123"
  };

  const garantirUsuarioExistente = () => {
    cy.request({
      method: "POST",
      url: `${apiUrl}/api/user`,
      failOnStatusCode: false,
      body: {
        name: usuarioValido.name,
        email: usuarioValido.email,
        password: usuarioValido.password
      }
    }).its("status").should("be.oneOf", [200, 201, 400]);
  };

  const preencherFormulario = ({
    email = usuarioValido.email,
    password = usuarioValido.password
  } = {}) => {
    if (email !== null) {
      cy.get('[data-cy="login-email"]').clear().type(email);
    }

    if (password !== null) {
      cy.get('[data-cy="login-password"]').clear().type(password);
    }
  };

  const esperarMensagem = (mensagem) => {
    cy.contains(mensagem, { timeout: 10000 }).should("be.visible");
  };

  before(() => {
    garantirUsuarioExistente();
  });

  beforeEach(() => {
    cy.visit("/", {
      onBeforeLoad(win) {
        win.localStorage.removeItem("userInfo");
      }
    });

    cy.get('[data-cy="login-tab"]').click();
  });

  it("CT-LOG-01 - Deve realizar login com credenciais válidas", () => {
    preencherFormulario();

    cy.get('[data-cy="login-button"]').click();

    esperarMensagem("Login Successful");
    cy.location("pathname", { timeout: 10000 }).should("eq", "/chats");

    cy.window().then((win) => {
      const user = JSON.parse(win.localStorage.getItem("userInfo"));
      expect(user).to.exist;
      expect(user.email).to.equal(usuarioValido.email);
      expect(user.token).to.be.a("string").and.not.be.empty;
    });
  });

  it("CT-LOG-02 - Deve impedir login com email não cadastrado", () => {
    preencherFormulario({
      email: `inexistente.${Date.now()}@example.com`,
      password: usuarioValido.password
    });

    cy.get('[data-cy="login-button"]').click();

    esperarMensagem("Invalid Email or Password");
    cy.location("pathname").should("eq", "/");
  });

  it("CT-LOG-03 - Deve impedir login com senha incorreta", () => {
    preencherFormulario({
      email: usuarioValido.email,
      password: "SenhaIncorreta999"
    });

    cy.get('[data-cy="login-button"]').click();

    esperarMensagem("Invalid Email or Password");
    cy.location("pathname").should("eq", "/");
  });
});