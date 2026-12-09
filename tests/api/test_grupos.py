"""
Endpoints de grupo:
    POST /api/chat/group        cria grupo
    PUT  /api/chat/rename       renomeia grupo
    PUT  /api/chat/groupadd     adiciona membro
    PUT  /api/chat/groupremove  remove membro
"""

import json

import pytest

from conftest import ids_de

ID_INEXISTENTE = "000000000000000000000000"  # ObjectId válido que não existe no banco


@pytest.fixture
def membros(criar_usuario):
    return [criar_usuario(), criar_usuario()]


@pytest.fixture
def grupo(usuario, membros, criar_grupo):
    return criar_grupo(usuario, membros, nome="Grupo Original")


# ---------------------------------------------------------------------------
# POST /api/chat/group
# ---------------------------------------------------------------------------

def test_ct_api_17_criar_grupo_valido_retorna_200(api, usuario, membros):
    resposta = api.post(
        "/api/chat/group",
        token=usuario["token"],
        json={"name": "Grupo VV&T", "users": json.dumps(ids_de(membros))},
    )

    assert resposta.status_code == 200
    grupo = resposta.json()
    assert grupo["isGroupChat"] is True
    assert grupo["chatName"] == "Grupo VV&T"
    assert grupo["groupAdmin"]["_id"] == usuario["_id"]
    # Os 2 membros informados + o criador
    assert sorted(ids_de(grupo["users"])) == sorted(ids_de(membros) + [usuario["_id"]])


def test_ct_api_18_criar_grupo_com_menos_de_2_membros_retorna_400(api, usuario, outro_usuario):
    resposta = api.post(
        "/api/chat/group",
        token=usuario["token"],
        json={"name": "Grupo Pequeno", "users": json.dumps([outro_usuario["_id"]])},
    )

    assert resposta.status_code == 400
    assert "More than 2 users are required to form a group chat" in resposta.text


@pytest.mark.parametrize("campo_ausente", ["name", "users"], ids=["sem-nome", "sem-membros"])
def test_ct_api_19_criar_grupo_com_campo_ausente_retorna_400(api, usuario, membros, campo_ausente):
    dados = {"name": "Grupo Incompleto", "users": json.dumps(ids_de(membros))}
    del dados[campo_ausente]

    resposta = api.post("/api/chat/group", token=usuario["token"], json=dados)

    assert resposta.status_code == 400
    assert resposta.json()["message"] == "Please Fill all the Fields"


# ---------------------------------------------------------------------------
# PUT /api/chat/rename
# ---------------------------------------------------------------------------

def test_ct_api_20_renomear_grupo_retorna_200_com_novo_nome(api, usuario, grupo):
    resposta = api.put(
        "/api/chat/rename",
        token=usuario["token"],
        json={"chatId": grupo["_id"], "chatName": "Grupo Renomeado"},
    )

    assert resposta.status_code == 200
    assert resposta.json()["_id"] == grupo["_id"]
    assert resposta.json()["chatName"] == "Grupo Renomeado"


def test_ct_api_21_renomear_grupo_inexistente_retorna_404(api, usuario):
    resposta = api.put(
        "/api/chat/rename",
        token=usuario["token"],
        json={"chatId": ID_INEXISTENTE, "chatName": "Nao Existe"},
    )

    assert resposta.status_code == 404
    assert resposta.json()["message"] == "Chat Not Found"


# ---------------------------------------------------------------------------
# PUT /api/chat/groupadd e /api/chat/groupremove
# ---------------------------------------------------------------------------

def test_ct_api_22_adicionar_membro_ao_grupo(api, usuario, grupo, criar_usuario):
    novo = criar_usuario()

    resposta = api.put(
        "/api/chat/groupadd",
        token=usuario["token"],
        json={"chatId": grupo["_id"], "userId": novo["_id"]},
    )

    assert resposta.status_code == 200
    assert novo["_id"] in ids_de(resposta.json()["users"])
    assert len(resposta.json()["users"]) == len(grupo["users"]) + 1


def test_ct_api_23_remover_membro_do_grupo(api, usuario, grupo, membros):
    removido = membros[0]

    resposta = api.put(
        "/api/chat/groupremove",
        token=usuario["token"],
        json={"chatId": grupo["_id"], "userId": removido["_id"]},
    )

    assert resposta.status_code == 200
    assert removido["_id"] not in ids_de(resposta.json()["users"])
    assert len(resposta.json()["users"]) == len(grupo["users"]) - 1


def test_ct_api_24_adicionar_membro_em_grupo_inexistente_retorna_404(api, usuario, outro_usuario):
    resposta = api.put(
        "/api/chat/groupadd",
        token=usuario["token"],
        json={"chatId": ID_INEXISTENTE, "userId": outro_usuario["_id"]},
    )

    assert resposta.status_code == 404
    assert resposta.json()["message"] == "Chat Not Found"


@pytest.mark.xfail(
    strict=True,
    reason="DEFEITO: /api/chat/groupadd usa $push e aceita o mesmo membro duas vezes.",
)
def test_ct_api_25_adicionar_membro_que_ja_esta_no_grupo_nao_duplica(api, usuario, grupo, membros):
    resposta = api.put(
        "/api/chat/groupadd",
        token=usuario["token"],
        json={"chatId": grupo["_id"], "userId": membros[0]["_id"]},
    )

    ids = ids_de(resposta.json()["users"])
    assert ids.count(membros[0]["_id"]) == 1


@pytest.mark.xfail(
    strict=True,
    reason="DEFEITO: a API não verifica se quem remove é o admin do grupo "
    "(o controller tem só o comentário 'check if the requester is admin').",
)
def test_ct_api_26_membro_que_nao_e_admin_nao_pode_remover_outro(api, grupo, membros):
    nao_admin, alvo = membros

    resposta = api.put(
        "/api/chat/groupremove",
        token=nao_admin["token"],
        json={"chatId": grupo["_id"], "userId": alvo["_id"]},
    )

    assert resposta.status_code in (401, 403)
