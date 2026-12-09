"""
Endpoints de conversa individual (1:1):
    POST /api/chat   cria ou recupera a conversa com outro usuário
    GET  /api/chat   lista as conversas do usuário autenticado
"""

from conftest import ids_de


def test_ct_api_12_criar_conversa_individual_retorna_200(api, usuario, outro_usuario):
    resposta = api.post("/api/chat", token=usuario["token"], json={"userId": outro_usuario["_id"]})

    assert resposta.status_code == 200
    chat = resposta.json()
    assert chat["_id"]
    assert chat["isGroupChat"] is False
    assert sorted(ids_de(chat["users"])) == sorted([usuario["_id"], outro_usuario["_id"]])
    # Os usuários vêm populados, mas sem a senha
    for membro in chat["users"]:
        assert "password" not in membro
        assert membro["email"]


def test_ct_api_13_acessar_conversa_existente_nao_duplica(api, usuario, outro_usuario, chat_individual):
    # Mesmo par de usuários, iniciando pelo outro lado
    resposta = api.post("/api/chat", token=outro_usuario["token"], json={"userId": usuario["_id"]})

    assert resposta.status_code == 200
    assert resposta.json()["_id"] == chat_individual["_id"]


def test_ct_api_14_criar_conversa_sem_user_id_retorna_400(api, usuario):
    resposta = api.post("/api/chat", token=usuario["token"], json={})

    assert resposta.status_code == 400


def test_ct_api_15_listar_conversas_inclui_a_conversa_criada(api, usuario, chat_individual):
    resposta = api.get("/api/chat", token=usuario["token"])

    assert resposta.status_code == 200
    conversas = resposta.json()
    assert isinstance(conversas, list)
    assert chat_individual["_id"] in [c["_id"] for c in conversas]
    for conversa in conversas:
        assert usuario["_id"] in ids_de(conversa["users"])


def test_ct_api_16_listar_conversas_sem_token_retorna_401(api):
    resposta = api.get("/api/chat")

    assert resposta.status_code == 401
    assert resposta.json()["message"] == "Not authorized, no token"
