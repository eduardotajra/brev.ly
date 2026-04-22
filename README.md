# Brev.ly 🔗

Aplicação fullstack para encurtamento, gerenciamento e relatório de links.

## 📁 Estrutura do monorepo

```
brevly/
├── server/   # Backend (Fastify + Drizzle + Postgres) + DevOps (Dockerfile)
└── web/      # Frontend (React + Vite + Tailwind)
```

## 🚀 Como rodar

### 1) Pré-requisitos

- Node.js 20+
- Docker (opcional, pro Postgres local)
- Conta Cloudflare R2 com bucket público (pra exportação de CSV)

### 2) Postgres (via Docker)

```bash
cd server
docker compose up -d
```

Isso sobe um Postgres em `localhost:5432` com usuário/senha `docker` e database `brevly`.

### 3) Backend

```bash
cd server
cp .env.example .env
# preencha as credenciais do Cloudflare R2 no .env

npm install
npm run db:generate   # gera a migration SQL a partir do schema
npm run db:migrate    # aplica as migrations no banco
npm run dev           # http://localhost:3333
```

### 4) Frontend

```bash
cd web
cp .env.example .env
npm install
npm run dev           # http://localhost:5173
```

## 🗄️ Banco de dados

Schema único (`server/src/db/schema.ts`):

| Coluna         | Tipo        | Nota                          |
| -------------- | ----------- | ----------------------------- |
| `short_url`    | `text` PK   | identificador único do link   |
| `original_url` | `text`      | URL de destino                |
| `access_count` | `integer`   | default 0, incrementado atomicamente |
| `created_at`   | `timestamptz` | default `now()`             |

Decisão: `short_url` é a PK diretamente (consistente com a escolha de usar a URL encurtada como identificador nas operações da API).

## 🔌 API

Base URL: `http://localhost:3333`

| Método   | Rota                          | Descrição                             |
| -------- | ----------------------------- | ------------------------------------- |
| `GET`    | `/health`                     | healthcheck                           |
| `POST`   | `/links`                      | cria link (valida formato e duplicata) |
| `GET`    | `/links`                      | lista todos os links                  |
| `GET`    | `/links/:shortUrl`            | obtém dados do link                   |
| `PATCH`  | `/links/:shortUrl/access`     | incrementa contador (atomic)          |
| `DELETE` | `/links/:shortUrl`            | deleta link                           |
| `POST`   | `/links/exports`              | gera CSV no R2, retorna `{ url }`     |

### Exemplos com `curl`

```bash
# criar
curl -X POST http://localhost:3333/links \
  -H "Content-Type: application/json" \
  -d '{"originalUrl":"https://rocketseat.com.br","shortUrl":"rs"}'

# listar
curl http://localhost:3333/links

# incrementar acesso
curl -X PATCH http://localhost:3333/links/rs/access

# deletar
curl -X DELETE http://localhost:3333/links/rs

# exportar CSV
curl -X POST http://localhost:3333/links/exports
```

### Regras de validação

- `originalUrl`: precisa ser uma URL válida (`z.string().url()`)
- `shortUrl`: regex `/^[a-zA-Z0-9_-]+$/`, entre 3 e 60 caracteres
- Retorna **409 Conflict** se `shortUrl` já existe
- Retorna **404 Not Found** nas operações em links inexistentes
- Retorna **400 Bad Request** com `issues` do Zod em validação inválida

## 📊 Exportação de CSV (performático)

A rota `POST /links/exports` foi implementada com streaming ponta-a-ponta para não carregar tudo em memória:

1. **Cursor no Postgres** em batches de 1000 linhas (`postgres-js .cursor()`)
2. **csv-stringify** em modo stream com BOM habilitado (Excel renderiza acentos)
3. **Multipart upload** pro R2 via `@aws-sdk/lib-storage`
4. Nome do arquivo: `randomUUID().csv` (aleatório e único)
5. Retorna a URL pública: `${CLOUDFLARE_PUBLIC_URL}/${filename}`

Colunas do CSV: `URL Original`, `URL Encurtada`, `Acessos`, `Criado em`.

## 🐳 Docker

Imagem gerada pelo `server/Dockerfile`:
- Multi-stage (build + runtime separados)
- Base `node:20-alpine`
- `npm ci` com cache-friendly COPY
- `npm prune --omit=dev` após build
- Roda como usuário não-root `app`
- Expõe porta `3333`

```bash
cd server
docker build -t brevly-server .
docker run -p 3333:3333 --env-file .env brevly-server
```

## 🎨 Frontend

Stack:
- React 18 + Vite + TypeScript
- TailwindCSS (mobile-first)
- React Router v6 (SPA)
- React Query v5 (data fetching + cache + invalidação)
- React Hook Form + Zod (validação isomórfica)
- Axios, Sonner (toasts), Phosphor Icons

Páginas:
- `/` — Formulário de criação + listagem com empty state, loading, copiar, deletar, baixar CSV
- `/not-found` — Página 404 (rota explícita pra permitir navegação programática)
- `/:shortUrl` — Redireciona após incrementar `access_count`. Se 404, vai pro `/not-found`.
- `*` — Também cai no NotFound

## 🔐 Variáveis de ambiente

### `server/.env`

```env
PORT=3333
DATABASE_URL="postgresql://docker:docker@localhost:5432/brevly"

CLOUDFLARE_ACCOUNT_ID=""
CLOUDFLARE_ACCESS_KEY_ID=""
CLOUDFLARE_SECRET_ACCESS_KEY=""
CLOUDFLARE_BUCKET=""
CLOUDFLARE_PUBLIC_URL=""
```

### `web/.env`

```env
VITE_FRONTEND_URL="http://localhost:5173"
VITE_BACKEND_URL="http://localhost:3333"
```

## 📝 Scripts úteis

### Backend

```bash
npm run dev          # tsx watch
npm run build        # tsup build pra dist/
npm start            # node dist/server.js
npm run db:generate  # drizzle-kit generate (schema → SQL)
npm run db:migrate   # aplica migrations no banco
npm run db:studio    # abre o Drizzle Studio
```

### Frontend

```bash
npm run dev      # vite dev
npm run build    # build de produção
npm run preview  # preview do build
```

## ✅ Checklist do desafio

**Backend**
- [x] Criar link com validação de formato e duplicata
- [x] Deletar link
- [x] Obter URL original por short_url
- [x] Listar todas as URLs
- [x] Incrementar contador de acessos (atomic)
- [x] Exportar CSV via CDN (R2), nome aleatório único, listagem performática
- [x] Postgres + Drizzle + Fastify + TypeScript
- [x] `.env.example`, script `db:migrate`, Dockerfile, CORS

**Frontend**
- [x] SPA com Vite + React + TypeScript
- [x] 3 páginas: home, redirect `/:shortUrl`, not-found
- [x] Criar / listar / deletar / incrementar / baixar CSV
- [x] Empty state, loading, bloqueio de ações
- [x] Responsivo mobile-first
- [x] `.env.example` com `VITE_FRONTEND_URL` e `VITE_BACKEND_URL`
