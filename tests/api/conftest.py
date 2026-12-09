"""
Configuração compartilhada da suíte de testes de API (pytest + requests).

A suíte roda contra o backend real (Express + MongoDB). Cada teste cria os
próprios usuários com e-mail único, então não depende de dados pré-cadastrados
e pode ser executada várias vezes seguidas sem limpar o banco.

Variável de ambiente opcional:
    API_URL  URL base do backend (padrão: http://localhost:5000)
"""

import json
import os
import uuid

import pytest
import requests

BASE_URL = os.getenv("API_URL", "http://localhost:5000").rstrip("/")
TIMEOUT = 15
SENHA_PADRAO = "Abc123"


class ApiClient:
    """Cliente HTTP fino que monta a URL e o cabeçalho Bearer."""

    def __init__(self, base_url):
        self.base_url = base_url
        self.session = requests.Session()

    def request(self, method, path, token=None, **kwargs):
        headers = kwargs.pop("headers", {}) or {}
        if token:
            headers["Authorization"] = f"Bearer {token}"
        return self.session.request(
            method, f"{self.base_url}{path}", headers=headers, timeout=TIMEOUT, **kwargs
        )

    def get(self, path, **kwargs):
        return self.request("GET", path, **kwargs)

    def post(self, path, **kwargs):
        return self.request("POST", path, **kwargs)

    def put(self, path, **kwargs):
        return self.request("PUT", path, **kwargs)


def identificador_unico():
    return uuid.uuid4().hex[:10]


@pytest.fixture(scope="session")
def api():
    """Verifica se o backend está no ar antes de rodar qualquer teste."""
    try:
        requests.get(f"{BASE_URL}/", timeout=5)
    except requests.exceptions.ConnectionError:
        pytest.exit(
            f"Backend não acessível em {BASE_URL}. "
            "Suba o servidor com 'npm run start' (ver README) e rode de novo.",
            returncode=3,
        )
    return ApiClient(BASE_URL)


@pytest.fixture
def criar_usuario(api):
    """Fábrica que cadastra um usuário novo via POST /api/user.

    Retorna um dict com _id, name, email, password e token.
    """

    def _criar(nome=None):
        uid = identificador_unico()
        dados = {
            "name": nome or f"Api Teste {uid}",
            "email": f"api.{uid}@teste.com",
            "password": SENHA_PADRAO,
        }
        resposta = api.post("/api/user", json=dados)
        assert resposta.status_code == 201, resposta.text
        corpo = resposta.json()
        corpo["password"] = dados["password"]
        return corpo

    return _criar


@pytest.fixture
def usuario(criar_usuario):
    return criar_usuario()


@pytest.fixture
def outro_usuario(criar_usuario):
    return criar_usuario()


@pytest.fixture
def chat_individual(api, usuario, outro_usuario):
    """Conversa 1:1 entre `usuario` e `outro_usuario`."""
    resposta = api.post(
        "/api/chat", token=usuario["token"], json={"userId": outro_usuario["_id"]}
    )
    assert resposta.status_code == 200, resposta.text
    return resposta.json()


@pytest.fixture
def criar_grupo(api):
    """Fábrica que cria um grupo via POST /api/chat/group."""

    def _criar(admin, membros, nome=None):
        resposta = api.post(
            "/api/chat/group",
            token=admin["token"],
            json={
                "name": nome or f"Grupo {identificador_unico()}",
                # O backend faz JSON.parse(users), igual ao frontend envia
                "users": json.dumps([m["_id"] for m in membros]),
            },
        )
        assert resposta.status_code == 200, resposta.text
        return resposta.json()

    return _criar


def ids_de(usuarios):
    """Extrai os _id de uma lista de usuários populados."""
    return [u["_id"] for u in usuarios]


@pytest.hookimpl(optionalhook=True)
def pytest_html_report_title(report):
    report.title = "Talk-A-Tive — Testes Funcionais de API"
