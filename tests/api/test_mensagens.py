"""
Endpoints de mensagens:
    POST /api/message           envia mensagem
    GET  /api/message/:chatId   lista as mensagens de uma conversa
"""

import pytest

from conftest import identificador_unico


def enviar(api, remetente, chat_id, conteudo):
    return api.post(
        "/api/message", token=remetente["token"], json={"chatId": chat_id, "content": conteudo}
    )


def test_ct_api_27_enviar_mensagem_retorna_200(api, usuario, chat_individual):
    conteudo = f"Mensagem de teste {identificador_unico()}"

    resposta = enviar(api, usuario, chat_individual["_id"], conteudo)

    assert resposta.status_code == 200
    mensagem = resposta.json()
    assert mensagem["_id"]
    assert mensagem["content"] == conteudo
    assert mensagem["sender"]["_id"] == usuario["_id"]
    assert mensagem["sender"]["name"] == usuario["name"]
    assert mensagem["chat"]["_id"] == chat_individual["_id"]


@pytest.mark.parametrize(
    "dados",
    [{"content": ""}, {"content": None}, {}],
    ids=["conteudo-vazio", "conteudo-nulo", "sem-conteudo"],
)
def test_ct_api_28_enviar_mensagem_vazia_retorna_400(api, usuario, chat_individual, dados):
    resposta = api.post(
        "/api/message", token=usuario["token"], json={"chatId": chat_individual["_id"], **dados}
    )

    assert resposta.status_code == 400

    # Nada foi gravado na conversa
    historico = api.get(f"/api/message/{chat_individual['_id']}", token=usuario["token"])
    assert historico.json() == []


def test_ct_api_29_enviar_mensagem_sem_chat_id_retorna_400(api, usuario):
    resposta = api.post("/api/message", token=usuario["token"], json={"content": "Oi"})

    assert resposta.status_code == 400


def test_ct_api_30_enviar_mensagem_sem_token_retorna_401(api, chat_individual):
    resposta = api.post("/api/message", json={"chatId": chat_individual["_id"], "content": "Oi"})

    assert resposta.status_code == 401
    assert resposta.json()["message"] == "Not authorized, no token"


def test_ct_api_31_listar_mensagens_na_ordem_de_envio(api, usuario, outro_usuario, chat_individual):
    uid = identificador_unico()
    enviadas = [
        (usuario, f"Primeira mensagem {uid}"),
        (outro_usuario, f"Segunda mensagem {uid}"),
        (usuario, f"Terceira mensagem {uid}"),
    ]
    for remetente, conteudo in enviadas:
        assert enviar(api, remetente, chat_individual["_id"], conteudo).status_code == 200

    resposta = api.get(f"/api/message/{chat_individual['_id']}", token=outro_usuario["token"])

    assert resposta.status_code == 200
    mensagens = resposta.json()
    assert [m["content"] for m in mensagens] == [c for _, c in enviadas]
    assert [m["sender"]["_id"] for m in mensagens] == [r["_id"] for r, _ in enviadas]


def test_ct_api_32_listar_mensagens_com_chat_id_invalido_retorna_400(api, usuario):
    resposta = api.get("/api/message/id-invalido", token=usuario["token"])

    assert resposta.status_code == 400
    assert "Cast to ObjectId failed" in resposta.json()["message"]


def test_ct_api_33_envio_atualiza_ultima_mensagem_da_conversa(api, usuario, outro_usuario, chat_individual):
    conteudo = f"Ultima mensagem {identificador_unico()}"
    enviada = enviar(api, usuario, chat_individual["_id"], conteudo).json()

    resposta = api.get("/api/chat", token=outro_usuario["token"])

    assert resposta.status_code == 200
    conversa = next(c for c in resposta.json() if c["_id"] == chat_individual["_id"])
    assert conversa["latestMessage"]["_id"] == enviada["_id"]
    assert conversa["latestMessage"]["content"] == conteudo
    assert conversa["latestMessage"]["sender"]["_id"] == usuario["_id"]
