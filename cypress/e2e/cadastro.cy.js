
describe("Casos de Teste - Cadastro de Usuários", () => {

    const preencherFormulario = ({
    name = "Guilherme",
    email = "teste@email.com",
    password = "Abc123",
    confirmPassword = password
    } = {}) => {

    if (name !== null) {
        cy.get('[data-cy="signup-name"]').type(name);
    }

    if (email !== null) {
        cy.get('[data-cy="signup-email"]').type(email);
    }

    if (password !== null) {
        cy.get('[data-cy="signup-password"]').type(password);
    }

    if (confirmPassword !== null) {
        cy.get('[data-cy="signup-confirm-password"]')
        .type(confirmPassword);
    }

    };

    const esperarMensagem = (mensagem) => {
    cy.contains(mensagem).should("be.visible");
    };

    const simularCadastroSucesso = () => {
    cy.intercept("POST", "**/api/user", {
        statusCode: 200,
        body: {
        _id: "123456",
        name: "Guilherme",
        email: "teste@email.com"
        }
    }).as("cadastro");
    };

    beforeEach(() => {
    cy.visit("/", {
        onBeforeLoad(win) {
        win.localStorage.removeItem("userInfo");
        }
    });

    cy.get('[data-cy="signup-tab"]').click();
    });


    // ==========================================
    // 1. CADASTRO VÁLIDO
    // ==========================================

    it("CT01 - Deve realizar cadastro válido", () => {

    simularCadastroSucesso();

    preencherFormulario();

    cy.get('[data-cy="signup-button"]').click();

    cy.wait("@cadastro");

    cy.location("pathname").should("eq", "/chats");

    });


    // ==========================================
    // 2. VALIDAÇÃO DO NOME
    // ==========================================

    it("CT02 - Deve impedir cadastro com nome em branco", () => {

    preencherFormulario({ name: null });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Please Fill all the Fields");

    });


    it("CT03 - Deve impedir nome com menos de 3 caracteres", () => {

    preencherFormulario({ name: "Al" });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Name must have at least 3 characters");

    });


    it("CT04 - Deve aceitar nome com exatamente 3 caracteres", () => {

    simularCadastroSucesso();

    preencherFormulario({ name: "Ana" });

    cy.get('[data-cy="signup-button"]').click();

    cy.wait("@cadastro");

    cy.location("pathname").should("eq", "/chats");

    });


    it("CT05 - Deve aceitar nome acima de 3 caracteres", () => {

    simularCadastroSucesso();

    preencherFormulario({ name: "Guilherme" });

    cy.get('[data-cy="signup-button"]').click();

    cy.wait("@cadastro");

    cy.location("pathname").should("eq", "/chats");

    });


    // ==========================================
    // 3. VALIDAÇÃO DO EMAIL
    // ==========================================

    it("CT06 - Deve impedir cadastro com email em branco", () => {

    preencherFormulario({ email: null });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Please Fill all the Fields");

    });


    it("CT07 - Deve impedir email com formato inválido", () => {

    preencherFormulario({ email: "emailinvalido.com" });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Please enter a valid email address");

    });


    it("CT08 - Deve impedir cadastro com email já cadastrado", () => {

    const email = `duplicado${Date.now()}@email.com`;

    // Primeiro cadastro: cria o usuário no banco
    preencherFormulario({
        name: "Usuario Teste",
        email: email,
        password: "Abc123",
        confirmPassword: "Abc123"
    });

    cy.get('[data-cy="signup-button"]').click();

    // Aguarda o cadastro e verifica o redirecionamento
    cy.location("pathname").should("eq", "/chats");

    // Remove a sessão para voltar à tela de cadastro
    cy.clearLocalStorage();

    cy.visit("/");

    cy.get('[data-cy="signup-tab"]').click();

    // Segundo cadastro: utiliza o mesmo email
    preencherFormulario({
        name: "Outro Usuario",
        email: email,
        password: "Abc123",
        confirmPassword: "Abc123"
    });

    cy.get('[data-cy="signup-button"]').click();

    // Verifica a mensagem retornada pelo backend
    cy.contains("User already exists")
        .should("be.visible");

    // Verifica que não houve autenticação
    cy.location("pathname").should("not.eq", "/chats");

    });


    // ==========================================
    // 4. VALIDAÇÃO DA SENHA
    // ==========================================

    it("CT09 - Deve impedir cadastro com senha em branco", () => {

    preencherFormulario({ password: null, confirmPassword: null });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Please Fill all the Fields");

    });


    it("CT10 - Deve impedir senha com menos de 6 caracteres", () => {

    preencherFormulario({
        password: "Ab123",
        confirmPassword: "Ab123"
    });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Password must have at least 6 characters");

    });


    it("CT11 - Deve aceitar senha com exatamente 6 caracteres", () => {

    simularCadastroSucesso();

    preencherFormulario({
        password: "Abc123",
        confirmPassword: "Abc123"
    });

    cy.get('[data-cy="signup-button"]').click();

    cy.wait("@cadastro");

    cy.location("pathname").should("eq", "/chats");

    });


    it("CT12 - Deve aceitar senha acima de 6 caracteres", () => {

    simularCadastroSucesso();

    preencherFormulario({
        password: "Abc123456",
        confirmPassword: "Abc123456"
    });

    cy.get('[data-cy="signup-button"]').click();

    cy.wait("@cadastro");

    cy.location("pathname").should("eq", "/chats");

    });


    it("CT13 - Deve impedir senha sem letras", () => {

    preencherFormulario({
        password: "123456",
        confirmPassword: "123456"
    });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Password must contain letters and numbers");

    });


    it("CT14 - Deve impedir senha sem números", () => {

    preencherFormulario({
        password: "abcdef",
        confirmPassword: "abcdef"
    });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Password must contain letters and numbers");

    });


    // ==========================================
    // 5. CONFIRMAÇÃO DA SENHA
    // ==========================================

    it("CT15 - Deve impedir cadastro com senhas diferentes", () => {

    preencherFormulario({
        password: "Abc123",
        confirmPassword: "Abc456"
    });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Passwords Do Not Match");

    cy.location("pathname").should("not.eq", "/chats");

    });

    it("CT16 - Deve impedir cadastro com confirmação de senha em branco", () => {

    preencherFormulario({
        confirmPassword: null
    });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Please Fill all the Fields");

    cy.location("pathname").should("not.eq", "/chats");

    });

});
