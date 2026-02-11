#!/usr/bin/env python3
"""Desktop shell do CECOM-SAB usando PySide6 + QWebEngineView.

Carrega o frontend React preferencialmente via HTTP (dev/prod server)
ou, em fallback, via `file://` apontando para um build local.
"""

from __future__ import annotations

import argparse
import sys
import urllib.error
import urllib.request
from pathlib import Path

from PySide6.QtCore import QTimer, QUrl
from PySide6.QtWidgets import QApplication, QMainWindow, QMessageBox, QStatusBar
from PySide6.QtWebEngineWidgets import QWebEngineView

DEFAULT_HOST = "127.0.0.1"
DEFAULT_PORT = 4173
DEFAULT_HTTP_TIMEOUT = 1.5


class MainWindow(QMainWindow):
    def __init__(self, start_url: QUrl, title: str = "CECOM - Sistema de Acidentes Biológicos") -> None:
        super().__init__()
        self.setWindowTitle(title)
        self.resize(1440, 900)

        self.webview = QWebEngineView(self)
        self.setCentralWidget(self.webview)

        self.status = QStatusBar(self)
        self.setStatusBar(self.status)
        self.status.showMessage("Carregando aplicação...")

        self.webview.loadStarted.connect(lambda: self.status.showMessage("Carregando frontend React..."))
        self.webview.loadProgress.connect(lambda value: self.status.showMessage(f"Carregando... {value}%"))
        self.webview.loadFinished.connect(self._on_load_finished)

        self.webview.setUrl(start_url)

    def _on_load_finished(self, ok: bool) -> None:
        if ok:
            self.status.showMessage("Aplicação pronta.")
            return

        self.status.showMessage("Falha ao carregar frontend.")
        QMessageBox.critical(
            self,
            "Erro ao carregar",
            "Não foi possível carregar o frontend React. "
            "Verifique se o servidor está ativo ou se o caminho de build está correto.",
        )


def http_url_if_reachable(host: str, port: int, timeout: float) -> QUrl | None:
    candidate = f"http://{host}:{port}"
    try:
        with urllib.request.urlopen(candidate, timeout=timeout):
            return QUrl(candidate)
    except (urllib.error.URLError, TimeoutError, ConnectionError):
        return None


def file_url_if_exists(build_dir: Path) -> QUrl | None:
    index_file = build_dir / "index.html"
    if index_file.exists():
        return QUrl.fromLocalFile(str(index_file.resolve()))
    return None


def resolve_start_url(host: str, port: int, build_dir: Path, timeout: float) -> QUrl:
    http_url = http_url_if_reachable(host, port, timeout)
    if http_url is not None:
        return http_url

    file_url = file_url_if_exists(build_dir)
    if file_url is not None:
        return file_url

    raise FileNotFoundError(
        "Nenhuma origem do frontend disponível: "
        f"HTTP em http://{host}:{port} inacessível e arquivo {build_dir / 'index.html'} inexistente."
    )


def parse_args(argv: list[str]) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Shell desktop do CECOM-SAB")
    parser.add_argument("--host", default=DEFAULT_HOST, help="Host do frontend HTTP")
    parser.add_argument("--port", type=int, default=DEFAULT_PORT, help="Porta do frontend HTTP")
    parser.add_argument(
        "--build-dir",
        default="dist",
        help="Diretório do build React para fallback local (deve conter index.html)",
    )
    parser.add_argument(
        "--http-timeout",
        type=float,
        default=DEFAULT_HTTP_TIMEOUT,
        help="Timeout (s) para validar se o frontend HTTP está acessível",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv or sys.argv[1:])
    build_dir = Path(args.build_dir)

    try:
        start_url = resolve_start_url(args.host, args.port, build_dir, args.http_timeout)
    except FileNotFoundError as exc:
        print(f"[ERRO] {exc}", file=sys.stderr)
        return 1

    app = QApplication(sys.argv)
    window = MainWindow(start_url=start_url)
    window.show()

    # Atualiza barra de status com a URL escolhida após iniciar o loop de eventos.
    QTimer.singleShot(250, lambda: window.status.showMessage(f"Origem carregada: {start_url.toString()}"))

    return app.exec()


if __name__ == "__main__":
    raise SystemExit(main())
