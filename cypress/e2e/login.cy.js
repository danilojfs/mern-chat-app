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

  afterEach(function () {
    const nomeCaso = this.currentTest?.title
      ? this.currentTest.title.replace(/[^a-zA-Z0-9_-]+/g, "_")
      : "login-teste";

    cy.screenshot(nomeCaso);
  });

  // ==========================================
  // 1. LOGIN VÁLIDO (CT-17 e CT-20)
  // ==========================================
  it("CT01 - Deve realizar login com credenciais válidas", () => {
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

  // ==========================================
  // 2. EMAIL NÃO CADASTRADO (CT-18)
  // ==========================================
  it("CT02 - Deve impedir login com email não cadastrado", () => {
    preencherFormulario({
      email: `inexistente.${Date.now()}@example.com`,
      password: usuarioValido.password
    });

    cy.get('[data-cy="login-button"]').click();

    esperarMensagem("Invalid Email or Password");
    cy.location("pathname").should("eq", "/");
  });

  // ==========================================
  // 3. SENHA INCORRETA (CT-19)
  // ==========================================
  it("CT03 - Deve impedir login com senha incorreta", () => {
    preencherFormulario({
      email: usuarioValido.email,
      password: "SenhaIncorreta999"
    });

    cy.get('[data-cy="login-button"]').click();

    esperarMensagem("Invalid Email or Password");
    cy.location("pathname").should("eq", "/");
  });

  // ==========================================
  // 4. TRANSIÇÃO PARA O CHAT (CT-20)
  // ==========================================
  it("CT04 - Deve redirecionar para a tela de chats após login", () => {
    preencherFormulario();

    cy.get('[data-cy="login-button"]').click();

    esperarMensagem("Login Successful");
    cy.location("pathname", { timeout: 10000 }).should("eq", "/chats");
  });

  // ==========================================
  // 5. LOGOUT (CT-21 e CT-22)
  // ==========================================
  it("CT05 - Deve realizar logout e impedir acesso autenticado sem sessão", () => {
    preencherFormulario();
    cy.get('[data-cy="login-button"]').click();

    esperarMensagem("Login Successful");
    cy.location("pathname", { timeout: 10000 }).should("eq", "/chats");

    cy.window().then((win) => {
      expect(win.localStorage.getItem("userInfo")).to.exist;
    });

    cy.get('[data-cy="profile-menu"]').click();
    cy.get('[data-cy="logout-button"]').click();

    cy.location("pathname", { timeout: 10000 }).should("eq", "/");
    cy.window().then((win) => {
      expect(win.localStorage.getItem("userInfo")).to.be.null;
    });

    cy.visit("/chats");
    cy.location("pathname", { timeout: 10000 }).should("not.eq", "/chats");
  });
});