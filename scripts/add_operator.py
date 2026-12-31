"""Cadastro local de operador pelo terminal."""
from getpass import getpass
import sqlite3
from app.db import initialize
from app.team import add_operator

if __name__ == "__main__":
    initialize()
    try:
        add_operator(input("Nome do operador: ").strip(), getpass("Senha individual (mínimo 12 caracteres): "))
    except (ValueError, sqlite3.IntegrityError) as exc:
        raise SystemExit("Cadastro recusado. Confira o nome, a senha e se o operador já existe.") from exc
    print("Operador cadastrado.")
