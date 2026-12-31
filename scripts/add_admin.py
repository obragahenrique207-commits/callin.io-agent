"""Cria um administrador novo no terminal da máquina do backend."""
from getpass import getpass
import sqlite3
from app.db import initialize
from app.sessions import add_operator

if __name__ == "__main__":
    initialize()
    name = input("Novo administrador: ").strip()
    password = getpass("Senha privada (12 a 128 caracteres): ")
    if password != getpass("Confirme a senha: "):
        raise SystemExit("Senhas diferentes.")
    try:
        add_operator(name, password, administrator=True)
    except (ValueError, sqlite3.IntegrityError) as exc:
        raise SystemExit("Use nome novo (2 a 40 caracteres) e senha de 12 a 128 caracteres.") from exc
    print("Administrador criado. Entre no console com sua conta.")
