#!/usr/bin/env python3
"""
Script para executar apenas o backend do InclusiLink.
Suporta execução via Maven (padrão) ou via Docker Compose.
Garante que o banco PostgreSQL esteja ativo se o Docker estiver disponível.
"""

from pathlib import Path
import argparse
import os
import shutil
import subprocess
import sys


def load_env(env_path: Path) -> dict[str, str]:
    """Carrega variáveis de um arquivo .env simples no os.environ sem sobrescrever existentes."""
    if not env_path.is_file():
        return {}

    loaded = {}
    with open(env_path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            if "=" in line:
                key, val = line.split("=", 1)
                key = key.strip()
                val = val.strip().strip("'\"")
                if key and key not in os.environ:
                    os.environ[key] = val
                    loaded[key] = val
    return loaded


def check_docker_available() -> bool:
    """Verifica se o comando docker está disponível e o daemon ativo."""
    docker_bin = shutil.which("docker")
    if not docker_bin:
        return False
    try:
        res = subprocess.run(
            ["docker", "info"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            timeout=5,
        )
        return res.returncode == 0
    except (subprocess.SubprocessError, OSError):
        return False


def start_postgres_container(root_dir: Path) -> bool:
    """Inicia os containers do PostgreSQL e MinIO via docker compose se ainda não estiverem rodando."""
    print("🐘 Verificando/iniciando PostgreSQL e MinIO via Docker...")
    try:
        subprocess.run(
            ["docker", "compose", "up", "-d", "postgres", "minio"],
            cwd=root_dir,
            check=True,
        )
        print("✅ PostgreSQL e MinIO prontos no Docker!")
        return True
    except subprocess.CalledProcessError as e:
        print(f"⚠️  Aviso: Falha ao iniciar containers (postgres/minio): {e}", file=sys.stderr)
        return False


def run_backend_maven(backend_dir: Path, extra_args: list[str]) -> int:
    """Executa o backend usando o Maven Wrapper (mvnw)."""
    mvnw_name = "mvnw.cmd" if sys.platform == "win32" else "mvnw"
    mvnw_path = backend_dir / mvnw_name

    if not mvnw_path.exists():
        print(f"Erro: Maven Wrapper não encontrado em '{mvnw_path}'.", file=sys.stderr)
        return 1

    cmd = [str(mvnw_path), "spring-boot:run"] + extra_args
    print(f"🚀 Iniciando Spring Boot com Maven: {' '.join(cmd)}")
    print("Pressione Ctrl+C para encerrar o backend.\n" + "-" * 50)

    try:
        proc = subprocess.run(cmd, cwd=backend_dir)
        return proc.returncode
    except KeyboardInterrupt:
        print("\n🛑 Backend interrompido pelo usuário.")
        return 0


def run_backend_docker(root_dir: Path, build: bool) -> int:
    """Executa o backend via Docker Compose."""
    cmd = ["docker", "compose", "up"]
    if build:
        cmd.append("--build")
    cmd.append("backend")

    print(f"🐳 Iniciando backend no Docker: {' '.join(cmd)}")
    print("Pressione Ctrl+C para encerrar o container.\n" + "-" * 50)

    try:
        proc = subprocess.run(cmd, cwd=root_dir)
        return proc.returncode
    except KeyboardInterrupt:
        print("\n🛑 Backend Docker interrompido pelo usuário.")
        return 0


def main() -> None:
    root_dir = Path(__file__).resolve().parent
    backend_dir = root_dir / "backend"
    env_file = root_dir / ".env"

    parser = argparse.ArgumentParser(
        description="Script para rodar apenas o backend do InclusiLink."
    )
    parser.add_argument(
        "--docker",
        action="store_true",
        help="Executa o backend dentro de um container Docker em vez do Maven local.",
    )
    parser.add_argument(
        "--no-build",
        action="store_true",
        help="(Apenas com --docker) Não reconstrói a imagem Docker antes de subir.",
    )
    parser.add_argument(
        "--no-db",
        action="store_true",
        help="Não tenta subir automaticamente o PostgreSQL no Docker.",
    )
    parser.add_argument(
        "extra_args",
        nargs=argparse.REMAINDER,
        help="Argumentos adicionais para repassar ao Maven (ex: -Dspring-boot.run.profiles=dev).",
    )

    args = parser.parse_args()

    if not backend_dir.exists():
        print(f"Erro: Diretório do backend não encontrado em '{backend_dir}'.", file=sys.stderr)
        sys.exit(1)

    # Carrega variáveis de ambiente do .env
    load_env(env_file)

    # Gerenciamento do banco de dados PostgreSQL
    if not args.no_db:
        if check_docker_available():
            start_postgres_container(root_dir)
        else:
            print(
                "⚠️  Docker não detectado ou inativo. "
                "Certifique-se de que o PostgreSQL está rodando em localhost:5432.",
                file=sys.stderr,
            )

    # Execução do Backend
    if args.docker:
        code = run_backend_docker(root_dir, build=not args.no_build)
    else:
        code = run_backend_maven(backend_dir, args.extra_args)

    sys.exit(code)


if __name__ == "__main__":
    main()
