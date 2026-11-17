import type { Page } from "../types";

export const PAGE_PATHS: Record<Page, string> = {
  home: "/",
  comunidade: "/comunidade",
  "post-detalhes": "/comunidade/post_1",
  explorar: "/explorar",
  "vaga-detalhes": "/vagas/job_1",
  notificacoes: "/notificacoes",
  login: "/login",
  cadastro: "/cadastro",
  "cadastro-empresa": "/cadastro-empresa",
  perfil: "/perfil",
  vaga: "/vaga",
  empresa: "/empresa",
  empresas: "/empresas",
  "empresa-detalhes": "/empresas/1",
  mensagens: "/mensagens",
};

export const PATH_TO_PAGE: Record<string, Page> = {
  "/": "home",
  "/comunidade": "comunidade",
  "/explorar": "explorar",
  "/notificacoes": "notificacoes",
  "/login": "login",
  "/cadastro": "cadastro",
  "/cadastro-empresa": "cadastro-empresa",
  "/perfil": "perfil",
  "/vaga": "vaga",
  "/empresa": "empresa",
  "/empresas": "empresas",
  "/mensagens": "mensagens",
};
