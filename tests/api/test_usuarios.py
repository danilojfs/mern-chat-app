"""
Endpoints de usuário:
    POST /api/user         cadastro
    POST /api/user/login   autenticação
    GET  /api/user?search= busca de usuários (protegido)
"""

import pytest

from conftest import SENHA_PADRAO, identificador_unico


# ---------------------------------------------------------------------------
# POST /api/user — cadastro
# ---------------------------------------------------------------------------

def test_ct_api_01_cadastro_valido_retorna_201_e_token(api):
    uid = identificador_unico()
    dados = {"name": "Usuario Api", "email": f"cad.{uid}@teste.com", "password": SENHA_PADRAO}

    resposta = api.post("/api/user", json=dados)

    assert resposta.status_code == 201
    corpo = resposta.json()
    assert corpo["_id"]
    assert corpo["name"] == dados["name"]
    assert corpo["email"] == dados["email"]
    assert corpo["isAdmin"] is False
    assert corpo["pic"].startswith("http")  # foto padrão
    assert isinstance(corpo["token"], str) and corpo["token"].count(".") == 2  # JWT
    assert "password" not in corpo


@pytest.mark.parametrize(
    "campo_ausente", ["name", "email", "password"], ids=["sem-nome", "sem-email", "sem-senha"]
)
def test_ct_api_02_cadastro_com_campo_obrigatorio_ausente_retorna_400(api, campo_ausente):
    uid = identificador_unico()
    dados = {"name": "Usuario Api", "email": f"cad.{uid}@teste.com", "password": SENHA_PADRAO}
    del dados[campo_ausente]

    resposta = api.post("/api/user", json=dados)

    assert resposta.status_code == 400
    assert resposta.json()["message"] == "Please Enter all the Fields"


def test_ct_api_03_cadastro_com_email_duplicado_retorna_400(api, usuario):
    dados = {"name": "Outro Nome", "email": usuario["email"], "password": SENHA_PADRAO}

    resposta = api.post("/api/user", json=dados)

    assert resposta.status_code == 400
    assert resposta.json()["message"] == "User already exists"


# ---------------------------------------------------------------------------
# POST /api/user/login — autenticação
# ---------------------------------------------------------------------------

def test_ct_api_04_login_valido_retorna_200_e_token(api, usuario):
    resposta = api.post(
        "/api/user/login", json={"email": usuario["email"], "password": usuario["password"]}
    )

    assert resposta.status_code == 200
    corpo = resposta.json()
    assert corpo["_id"] == usuario["_id"]
    assert corpo["email"] == usuario["email"]
    assert corpo["name"] == usuario["name"]
    assert corpo["token"]
    assert "password" not in corpo


def test_ct_api_05_login_com_senha_incorreta_retorna_401(api, usuario):
    resposta = api.post(
        "/api/user/login", json={"email": usuario["email"], "password": "SenhaErrada123"}
    )

    assert resposta.status_code == 401
    assert resposta.json()["message"] == "Invalid Email or Password"
    assert "token" not in resposta.json()


def test_ct_api_06_login_com_email_nao_cadastrado_retorna_401(api):
    resposta = api.post(
        "/api/user/login",
        json={"email": f"naoexiste.{identificador_unico()}@teste.com", "password": SENHA_PADRAO},
    )

    assert resposta.status_code == 401
    # A API não diferencia e-mail inexistente de senha errada (boa prática de segurança)
    assert resposta.json()["message"] == "Invalid Email or Password"


# ---------------------------------------------------------------------------
# GET /api/user?search= — busca de usuários
# ---------------------------------------------------------------------------

def test_ct_api_07_busca_por_nome_retorna_usuario_e_exclui_o_solicitante(api, criar_usuario):
    uid = identificador_unico()
    solicitante = criar_usuario(nome=f"Busca {uid} Solicitante")
    alvo = criar_usuario(nome=f"Busca {uid} Alvo")

    resposta = api.get("/api/user", token=solicitante["token"], params={"search": f"Busca {uid}"})

    assert resposta.status_code == 200
    encontrados = resposta.json()
    ids = [u["_id"] for u in encontrados]
    assert alvo["_id"] in ids
    assert solicitante["_id"] not in ids  # o próprio usuário não aparece na busca


def test_ct_api_08_busca_por_email_ignora_maiusculas(api, usuario, outro_usuario):
    termo = outro_usuario["email"].upper()

    resposta = api.get("/api/user", token=usuario["token"], params={"search": termo})

    assert resposta.status_code == 200
    assert [u["email"] for u in resposta.json()] == [outro_usuario["email"]]


@pytest.mark.xfail(
    strict=True,
    reason="DEFEITO: GET /api/user devolve o hash da senha (campo 'password') de cada usuário.",
)
def test_ct_api_09_busca_nao_deve_expor_hash_da_senha(api, usuario, outro_usuario):
    resposta = api.get("/api/user", token=usuario["token"], params={"search": outro_usuario["email"]})

    assert resposta.status_code == 200
    for encontrado in resposta.json():
        assert "password" not in encontrado


def test_ct_api_10_busca_sem_token_retorna_401(api):
    resposta = api.get("/api/user", params={"search": "qualquer"})

    assert resposta.status_code == 401
    assert resposta.json()["message"] == "Not authorized, no token"


def test_ct_api_11_busca_com_token_invalido_retorna_401(api):
    resposta = api.get("/api/user", token="token.invalido.123", params={"search": "qualquer"})

    assert resposta.status_code == 401
    assert resposta.json()["message"] == "Not authorized, token failed"
