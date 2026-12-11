# Vacina Já — Frontend (Web)

Interface React 19 + Vite + Tailwind para o sistema **Vacina Já** (MINSA/Angola).
Consome a API do backend (pasta `backend/`, deploy no Render). Esta pasta é a **única** necessária para o frontend na Vercel.

## Executar localmente

```bash
npm install
copy .env.example .env
# editar VITE_API_BASE_URL para a API local ou Render
npm run dev
```

- App local: `http://localhost:5173`
- Build: `npm run build` → pasta `dist`
- Verificação de tipos: `npm run lint` (`tsc --noEmit`)

## Variáveis de ambiente

| Variável | Descrição |
| --- | --- |
| `VITE_API_BASE_URL` | URL pública do backend, sem barra final. Ex.: `https://vacina-ja-api.onrender.com`. |

> Sem `VITE_API_BASE_URL`, a aplicação entra em **modo offline/localStorage** (apenas demonstração).
> Com `VITE_API_BASE_URL` definido, todos os dados vêm da API e os erros são mostrados ao utilizador
> (não há sucesso falso quando o servidor está indisponível).

## Deploy na Vercel

1. Importe o repositório e defina **Root Directory** = `frontend`.
2. Framework: **Vite** (detetado automaticamente).
3. Build Command: `npm run build`
4. Output Directory: `dist`
5. Environment Variables:
   - `VITE_API_BASE_URL=https://SUA-API.onrender.com`
6. O `vercel.json` incluído já configura o rewrite SPA (`/* → /index.html`) e cabeçalhos de segurança.

Depois de alterar `VITE_API_BASE_URL`, faça **Redeploy** (as variáveis Vite são incorporadas no build).

## Funcionalidades

- **Login / Registo / Primeiro Acesso / Recuperação de password** (via API).
- **Pacientes**: cadastro com validação estrita do BI angolano, pesquisa por nome/BI,
  consulta automática de BI/NIF ("Consultar BI") com preenchimento de nome, nascimento, sexo,
  província, localidade e contacto; edição, eliminação e histórico.
- **Vacinação**: pesquisa de paciente, calendário PAV/MINSA, bloqueio de vacinas de gravidez
  para homens e crianças, bloqueio de Rotavírus fora do prazo, BCG ≥ 1 ano, etc.
- **Stock**: entrada por frascos/lote/validade, histórico, saídas/desperdício e alertas.
- **Painel**: estatísticas reais, vacinações do dia e stock calculados no servidor.
- **Alertas**: stock zero/baixo, validade próxima e frascos abertos expirados (servidor).
- **Relatórios**: diário, mensal, histórico por paciente, saídas/desperdício e cobertura,
  com impressão e exportação PDF.
- **Definições**: gestão de utilizadores (admin) e perfil.

## Regras do BI angolano no frontend

O ficheiro `src/utils/angola.ts` implementa a mesma regra do backend:

- 14 caracteres = `9 dígitos + 2 letras MAIÚSCULAS da província + 3 dígitos`.
- Exemplo válido: `006151112LA041`.
- Letras minúsculas, espaços, hífens, acentos ou símbolos são rejeitados com
  “Número do bilhete incorrecto”.

## Segurança

- O frontend envia o cabeçalho `x-user-id` com o utilizador autenticado.
- Nunca coloque `NIF_LOOKUP_API_KEY` nem outras chaves secretas no frontend; ficam apenas no Render.
