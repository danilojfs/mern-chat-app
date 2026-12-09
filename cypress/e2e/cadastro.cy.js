describe("Casos de Teste - Cadastro de Usuários", () => {
    const apiUrl = "http://localhost:5000";

    const gerarEmailUnico = (prefixo = "usuario") =>
    `${prefixo}.${Date.now()}.${Math.floor(Math.random() * 1000)}@example.com`;

    const preencherFormulario = ({
    name = "Guilherme Teste",
    email = gerarEmailUnico("cadastro"),
    password = "Password123",
    confirmPassword = password
    } = {}) => {
    if (name !== null) {
        cy.get('[data-cy="signup-name"]').clear().type(name);
    }

    if (email !== null) {
        cy.get('[data-cy="signup-email"]').clear().type(email);
    }

    if (password !== null) {
        cy.get('[data-cy="signup-password"]').clear().type(password);
    }

    if (confirmPassword !== null) {
        cy.get('[data-cy="signup-confirm-password"]').clear().type(confirmPassword);
    }
    };

    const esperarMensagem = (mensagem) => {
    cy.contains(mensagem, { timeout: 10000 }).should("be.visible");
    };

    beforeEach(() => {
    cy.visit("/", {
        onBeforeLoad(win) {
        win.localStorage.removeItem("userInfo");
        }
    });

    cy.get('[data-cy="signup-tab"]').click();
    });

    it("CT-CAD-01 - Deve realizar cadastro válido contra a aplicação real", () => {
    const email = gerarEmailUnico("ct01");

    preencherFormulario({
        name: "João Teste",
        email,
        password: "joaoteste123",
        confirmPassword: "joaoteste123"
    });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Registration Successful");
    cy.location("pathname", { timeout: 10000 }).should("eq", "/chats");
    });

    it("CT-CAD-07 - Deve impedir cadastro com email fora do formato padrão", () => {
    preencherFormulario({
        name: "Maria Teste",
        email: `${Date.now()}.com`,
        password: "Password123",
        confirmPassword: "Password123"
    });

    cy.get('[data-cy="signup-button"]').click();

    cy.location("pathname").should("eq", "/");
    cy.contains(/valid email|invalid email/i).should("be.visible");
    });

    it("CT-CAD-08 - Deve impedir cadastro com email já cadastrado", () => {
    const email = gerarEmailUnico("duplicado");

    cy.request({
        method: "POST",
        url: `${apiUrl}/api/user`,
        failOnStatusCode: false,
        body: {
        name: "Usuario Base",
        email,
        password: "Password123"
        }
    }).its("status").should("be.oneOf", [200, 201]);

    preencherFormulario({
        name: "Outro Usuario",
        email,
        password: "Password123",
        confirmPassword: "Password123"
    });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("User already exists");
    cy.location("pathname").should("eq", "/");
    });

    it("CT-CAD-10 - Deve impedir cadastro com senha abaixo do tamanho mínimo (5 caracteres)", () => {
    preencherFormulario({
        name: "Carlos Teste",
        email: gerarEmailUnico("ct10"),
        password: "c1234",
        confirmPassword: "c1234"
    });

    cy.get('[data-cy="signup-button"]').click();

    cy.location("pathname").should("eq", "/");
    cy.contains(/at least 6 characters/i).should("be.visible");
    });

    it("CT-CAD-13 - Deve impedir senha sem letras", () => {
    preencherFormulario({
        email: gerarEmailUnico("ct13"),
        password: "123456",
        confirmPassword: "123456"
    });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Password must contain letters and numbers");
    cy.location("pathname").should("eq", "/");
    });

    it("CT-CAD-14 - Deve impedir senha sem números", () => {
    preencherFormulario({
        email: gerarEmailUnico("ct14"),
        password: "abcdef",
        confirmPassword: "abcdef"
    });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Password must contain letters and numbers");
    cy.location("pathname").should("eq", "/");
    });

    it("CT-CAD-15 - Deve impedir cadastro com senhas diferentes", () => {
    preencherFormulario({
        email: gerarEmailUnico("ct15"),
        password: "Password123",
        confirmPassword: "Password456"
    });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Passwords Do Not Match");
    cy.location("pathname").should("eq", "/");
    });

});