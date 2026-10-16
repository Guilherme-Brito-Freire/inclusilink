#!/usr/bin/env python3
from pathlib import Path
import shutil
import subprocess
import sys


def main() -> None:
    root_dir = Path(__file__).resolve().parent
    frontend_dir = root_dir / "inclusilink-front"
    dist_dir = frontend_dir / "dist"
    static_dir = root_dir / "backend" / "src" / "main" / "resources" / "static"

    pkg_manager = shutil.which("pnpm") or shutil.which("npm")
    if not pkg_manager:
        print("Erro: 'pnpm' ou 'npm' não encontrado no PATH.", file=sys.stderr)
        sys.exit(1)

    if not (frontend_dir / "node_modules").exists():
        print("Instalando dependências do frontend...")
        subprocess.run([pkg_manager, "install"], cwd=frontend_dir, check=True)

    print("Executando build do React (inclusilink-front)...")
    subprocess.run([pkg_manager, "run", "build"], cwd=frontend_dir, check=True)

    if not dist_dir.exists():
        print(f"Erro: diretório de saída '{dist_dir}' não foi encontrado após o build.", file=sys.stderr)
        sys.exit(1)

    print(f"Copiando arquivos de '{dist_dir}' para '{static_dir}'...")
    if static_dir.exists():
        shutil.rmtree(static_dir)

    shutil.copytree(dist_dir, static_dir)
    print("Build concluído com sucesso! Arquivos estáticos atualizados no backend.")


if __name__ == "__main__":
    main()
