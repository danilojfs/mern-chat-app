
describe("Casos de Teste - Login de Usuários", () => {

    const preencherFormulario = ({
        email = "teste@email.com",
        password = "Abc123"
    } = {}) => {

        if (email !== null) {
            cy.get('[data-cy="login-email"]').type(email);
        }

        if (password !== null) {
            cy.get('[data-cy="login-password"]').type(password);
        }

    };

    const esperarMensagem = (mensagem) => {
        cy.contains(mensagem).should("be.visible");
    };

    const simularLoginSucesso = () => {
        cy.intercept("POST", "**/api/user/login", {
            statusCode: 200,
            body: {
                _id: "123456",
                name: "Guilherme",
                email: "teste@email.com",
                isAdmin: false,
                pic: "imagem-teste.jpg",
                token: "token-teste"
            }
        }).as("login");
    };

    beforeEach(() => {
        cy.visit("/", {
            onBeforeLoad(win) {
                win.localStorage.removeItem("userInfo");
            }
        });

        cy.get('[data-cy="login-tab"]').click();
    });


    // ==========================================
    // 1. LOGIN VÁLIDO
    // ==========================================

    it("CT01 - Deve realizar login com credenciais válidas", () => {

        simularLoginSucesso();

        preencherFormulario();

        cy.get('[data-cy="login-button"]').click();

        cy.wait("@login");

        cy.window().then((win) => {
            const user = JSON.parse(win.localStorage.getItem("userInfo"));

            expect(user).to.exist;
            expect(user.email).to.equal("teste@email.com");
            expect(user.token).to.equal("token-teste");
        });

    });


    // ==========================================
    // 2. EMAIL NÃO CADASTRADO
    // ==========================================

    it("CT02 - Deve impedir login com email não cadastrado", () => {

        cy.intercept("POST", "**/api/user/login", {
            statusCode: 401,
            body: {
                message: "User does not exist"
            }
        }).as("login");

        preencherFormulario({
            email: "naocadastrado@email.com"
        });

        cy.get('[data-cy="login-button"]').click();

        cy.wait("@login");

        esperarMensagem("User does not exist");

        cy.location("pathname").should("not.eq", "/chats");

    });


    // ==========================================
    // 3. SENHA INCORRETA
    // ==========================================

    it("CT03 - Deve impedir login com senha incorreta", () => {

        cy.intercept("POST", "**/api/user/login", {
            statusCode: 401,
            body: {
                message: "Invalid Email or Password"
            }
        }).as("login");

        preencherFormulario({
            email: "teste@email.com",
            password: "SenhaErrada123"
        });

        cy.get('[data-cy="login-button"]').click();

        cy.wait("@login");

        esperarMensagem("Invalid Email or Password");

        cy.location("pathname").should("not.eq", "/chats");

    });


    // ==========================================
    // 4. TRANSIÇÃO PARA O CHAT
    // ==========================================

    it("CT04 - Deve redirecionar para a tela de chats após login", () => {

        simularLoginSucesso();

        preencherFormulario();

        cy.get('[data-cy="login-button"]').click();

        cy.wait("@login");

        cy.location("pathname").should("eq", "/chats");

    });


    it("CT05 - Deve realizar logout após login bem-sucedido", () => {

    // Simula uma resposta de login bem-sucedido
    simularLoginSucesso();

    preencherFormulario();

    // Realiza o login
    cy.get('[data-cy="login-button"]').click();

    cy.wait("@login");

    // Verifica se foi redirecionado para os chats
    cy.location("pathname").should("eq", "/chats");

    // Verifica se os dados do usuário foram armazenados
    cy.window().then((win) => {
        expect(win.localStorage.getItem("userInfo")).to.exist;
    });

    // Abre o menu do perfil
    cy.get('[data-cy="profile-menu"]').click();

    // Clica no botão de logout
    cy.get('[data-cy="logout-button"]').click();

    // Verifica se retornou para a página inicial
    cy.location("pathname").should("eq", "/");

    // Verifica se os dados do usuário foram removidos
    cy.window().then((win) => {
        expect(win.localStorage.getItem("userInfo")).to.be.null;
    });

    });

});
