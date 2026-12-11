# Vacina Já — Frontend (Web)

Interface web do sistema **Vacina Já** (gestão de vacinação, contexto Angola/MINSA).

- **Stack:** React 19 + Vite + TypeScript + Tailwind CSS
- **Deploy alvo:** Vercel
- **Backend:** consome a API do repositório `vacinaja-BackEnde` (Render)

## O que inclui

- **Site público (corporativo):** página inicial institucional (`/`)
- **Consulta pública do cartão por BI:** `/consultar` (sem login)
- **Aplicação interna (área reservada):** `/app` (login)
- **Cartão de vacinação visual:** impressão/PDF (A4 paisagem) com histórico real
- **Módulos:** Dashboard, Pacientes, Vacinação, Stock, Relatórios, Alertas, Definições, Perfil

## Rotas

| Rota | Acesso | Descrição |
|---|---|---|
| `/` | público | Site institucional (landing) |
| `/consultar` | público | Consulta do cartão de vacinação por BI |
| `/app` | reservado | Login e aplicação interna |
| `/entrar` | reservado | Alias para `/app` |

## Requisitos

- Node.js 20+

## Executar localmente

```bash
npm install
cp .env.example .env
# editar .env com a URL do backend
npm run dev
```

- App: `http://localhost:5173`
- Build: `npm run build`
- Typecheck: `npm run lint`

## Variáveis de ambiente

Cria um `.env` (ou configura na Vercel):

```env
VITE_API_BASE_URL=http://localhost:3001
```

| Variável | Obrigatória | Descrição |
|---|---:|---|
| `VITE_API_BASE_URL` | sim (produção) | URL pública do backend (Render), **sem barra final**. Ex.: `https://sua-api.onrender.com` |

> **Importante:** variáveis `VITE_*` são aplicadas no **build**. Se alterar na Vercel, é necessário **Redeploy**.
>
> Sem `VITE_API_BASE_URL`, o frontend entra em modo local/offline (apenas demonstração). Em produção, configure sempre a URL da API.

## Deploy na Vercel (passo a passo)

1. Na Vercel, clica **Add New… → Project** e importa o repositório `vacina-ja`.
2. Configura o projeto:
   - **Framework Preset:** Vite
   - **Root Directory:** `.` (raiz do repo) / ou `frontend` se usar monorepo
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Em **Environment Variables**, adiciona:
   - `VITE_API_BASE_URL` = `https://SUA-API.onrender.com`
4. Clica **Deploy**.
5. Depois do deploy, copia o domínio da Vercel (ex.: `https://vacina-ja.vercel.app`) e configura no backend (Render):
   - `CORS_ORIGIN=https://vacina-ja.vercel.app`
6. Se alterares `VITE_API_BASE_URL` depois, faz **Redeploy**.

O ficheiro `vercel.json` já inclui rewrite SPA (`/* -> /index.html`) para as rotas `/consultar` e `/app` funcionarem corretamente.

## Backend (Render) — resumo de ligação

O frontend espera um backend com:
- `GET /api/health`
- autenticação via header `x-user-id`
- consulta pública `GET /api/public/cartao/:bi`

No backend (Render), define:
- `CORS_ORIGIN` com o domínio real da Vercel
- `DATABASE_PATH=/var/data/vacina_ja.db` (com Disk)

## Credenciais padrão (ambiente inicial)

- `admin` / `admin123` (ou o valor definido em `ADMIN_DEFAULT_PASSWORD` no backend)
- `enfermeiro` / `pav123` (ou o valor definido em `ENFERMEIRO_DEFAULT_PASSWORD` no backend)

> Altere as passwords padrão em produção.

## Validação de BI (frontend)

O frontend valida o BI no formato angolano antes de consultar/registar:
- `9 dígitos + 2 letras maiúsculas + 3 dígitos` (14 caracteres)
- Exemplo: `006151112LA041`

A validação final e as regras de negócio são aplicadas pelo backend.
