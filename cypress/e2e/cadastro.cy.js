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

    afterEach(function () {
    const nomeCaso = this.currentTest?.title
        ? this.currentTest.title.replace(/[^a-zA-Z0-9_-]+/g, "_")
        : "cadastro-teste";

    cy.screenshot(nomeCaso);
    });

    // ==========================================
    // 1. CADASTRO VÁLIDO (CT-01)
    // ==========================================
    it("CT01 - Deve realizar cadastro válido contra a aplicação real", () => {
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

    // ==========================================
    // 2. VALIDAÇÃO DO NOME (CT-02 a CT-05)
    // ==========================================
    it("CT02 - Deve impedir cadastro com nome em branco", () => {
    preencherFormulario({ name: null });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Please Fill all the Fields");
    cy.location("pathname").should("eq", "/");
    });

    it("CT03 - Deve impedir nome com menos de 3 caracteres", () => {
    preencherFormulario({ name: "Jo" });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Name must have at least 3 characters");
    cy.location("pathname").should("eq", "/");
    });

    it("CT04 - Deve aceitar nome com exatamente 3 caracteres", () => {
    preencherFormulario({
        name: "Ana",
        email: gerarEmailUnico("ct04"),
        password: "Password123",
        confirmPassword: "Password123"
    });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Registration Successful");
    cy.location("pathname", { timeout: 10000 }).should("eq", "/chats");
    });

    it("CT05 - Deve aceitar nome acima de 3 caracteres", () => {
    preencherFormulario({
        name: "Guilherme",
        email: gerarEmailUnico("ct05"),
        password: "Password123",
        confirmPassword: "Password123"
    });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Registration Successful");
    cy.location("pathname", { timeout: 10000 }).should("eq", "/chats");
    });

    // ==========================================
    // 3. VALIDAÇÃO DO EMAIL (CT-06 a CT-08)
    // ==========================================
    it("CT06 - Deve impedir cadastro com email em branco", () => {
    preencherFormulario({ email: null });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Please Fill all the Fields");
    cy.location("pathname").should("eq", "/");
    });

    it("CT07 - Deve impedir cadastro com email fora do formato padrão", () => {
    preencherFormulario({
        name: "Maria Teste",
        email: "mariateste.com",
        password: "Password123",
        confirmPassword: "Password123"
    });

    cy.get('[data-cy="signup-button"]').click();

    cy.location("pathname").should("eq", "/");
    cy.contains(/valid email|invalid email/i).should("be.visible");
    });

    it("CT08 - Deve impedir cadastro com email já cadastrado", () => {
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

    // ==========================================
    // 4. VALIDAÇÃO DA SENHA (CT-09 a CT-14)
    // ==========================================
    it("CT09 - Deve impedir cadastro com senha em branco", () => {
    preencherFormulario({ password: null, confirmPassword: null });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Please Fill all the Fields");
    cy.location("pathname").should("eq", "/");
    });

    it("CT10 - Deve impedir cadastro com senha abaixo do tamanho mínimo (5 chars)", () => {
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

    it("CT11 - Deve aceitar senha com exatamente 6 caracteres", () => {
    preencherFormulario({
        name: "Ruan Teste",
        email: gerarEmailUnico("ct11"),
        password: "ruan12",
        confirmPassword: "ruan12"
    });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Registration Successful");
    cy.location("pathname", { timeout: 10000 }).should("eq", "/chats");
    });

    it("CT12 - Deve aceitar senha acima do tamanho mínimo (7 chars)", () => {
    preencherFormulario({
        name: "Lucas Teste",
        email: gerarEmailUnico("ct12"),
        password: "lucas34",
        confirmPassword: "lucas34"
    });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Registration Successful");
    cy.location("pathname", { timeout: 10000 }).should("eq", "/chats");
    });

    it("CT13 - Deve impedir senha sem letras", () => {
    preencherFormulario({
        email: gerarEmailUnico("ct13"),
        password: "123456",
        confirmPassword: "123456"
    });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Password must contain letters and numbers");
    cy.location("pathname").should("eq", "/");
    });

    it("CT14 - Deve impedir senha sem números", () => {
    preencherFormulario({
        email: gerarEmailUnico("ct14"),
        password: "abcdef",
        confirmPassword: "abcdef"
    });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Password must contain letters and numbers");
    cy.location("pathname").should("eq", "/");
    });

    // ==========================================
    // 5. CONFIRMAÇÃO DE SENHA, VISIBILIDADE E TRANSIÇÃO (CT-15, CT-16, CT-26, CT-27)
    // ==========================================
    it("CT15 - Deve impedir cadastro com senhas diferentes", () => {
    preencherFormulario({
        email: gerarEmailUnico("ct15"),
        password: "Password123",
        confirmPassword: "Password456"
    });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Passwords Do Not Match");
    cy.location("pathname").should("eq", "/");
    });

    it("CT16 - Deve verificar transição de estado após cadastro válido", () => {
    const email = gerarEmailUnico("ct16");

    preencherFormulario({
        name: "Marcos Teste",
        email,
        password: "Password123",
        confirmPassword: "Password123"
    });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Registration Successful");
    cy.window().then((win) => {
        expect(win.localStorage.getItem("userInfo")).to.exist;
    });
    cy.location("pathname", { timeout: 10000 }).should("eq", "/chats");
    });

    it("CT26 - Deve exibir e ocultar a senha e a confirmação mantendo o valor", () => {
    const senhaTeste = "john4545";

    preencherFormulario({
    name: "John Teste",
    email: gerarEmailUnico("ct26"),
    password: senhaTeste,
    confirmPassword: senhaTeste
    });

    // Estado inicial: ambos mascarados (type="password")
    cy.get('[data-cy="signup-password"]')
    .should("have.attr", "type", "password")
    .and("have.value", senhaTeste);

    cy.get('[data-cy="signup-confirm-password"]')
    .should("have.attr", "type", "password")
    .and("have.value", senhaTeste);

    // Ao clicar no botão de exibir/ocultar, ambos passam para visível (type="text")
    cy.get('[data-cy="toggle-password-visibility"]').first().click();

    cy.get('[data-cy="signup-password"]')
    .should("have.attr", "type", "text")
    .and("have.value", senhaTeste);

    cy.get('[data-cy="signup-confirm-password"]')
    .should("have.attr", "type", "text")
    .and("have.value", senhaTeste);

    // Ao clicar novamente, ambos voltam a ficar mascarados (type="password")
    cy.get('[data-cy="toggle-password-visibility"]').first().click();

    cy.get('[data-cy="signup-password"]')
    .should("have.attr", "type", "password")
    .and("have.value", senhaTeste);

    cy.get('[data-cy="signup-confirm-password"]')
    .should("have.attr", "type", "password")
    .and("have.value", senhaTeste);
    });

    it("CT27 - Deve impedir cadastro com confirmação de senha em branco", () => {
    preencherFormulario({
        email: gerarEmailUnico("ct27"),
        password: "Password123",
        confirmPassword: null
    });

    cy.get('[data-cy="signup-button"]').click();

    esperarMensagem("Please Fill all the Fields");
    cy.location("pathname").should("eq", "/");
    });
});