# Prompt para o Codex — autenticação com perfis e CRUD no gym-app

> Copie daqui para baixo.

---

## Contexto

Você vai trabalhar no repositório `trabalho-ciberseguranca`. Ele contém, em `gym-app/`, uma aplicação de gestão de atletas de corrida (backend Express + TypeScript, front React + Vite) que será usada como o **"ativo crítico"** de um trabalho acadêmico de cibersegurança: uma aplicação protegida por VPN, acessível só por dentro do túnel.

Hoje a aplicação é uma casca bonita: a interface mostra dados fixos no código, o backend tem sete CRUDs de API que não são chamados por ninguém, e **não existe autenticação**.

Sua tarefa é transformá-la numa aplicação funcional de verdade, com **login e dois perfis de acesso** e **pelo menos um CRUD completo ponta a ponta** (interface → API → banco).

Isso não é enfeite: o relatório do trabalho vai argumentar que, no modelo Zero Trust, estar dentro da rede não basta — é preciso autenticar e autorizar mesmo depois de atravessar a VPN. A aplicação precisa demonstrar isso.

---

## A regra do antes e depois

O trabalho vai contar uma história: **como a aplicação estava, e como ficou**. O estado atual já foi medido e guardado em `capturas/antes/`, e é este:

| | Antes (hoje) |
| --- | --- |
| Autenticação | **nenhuma** — zero ocorrências de `auth`, `token`, `jwt`, `password` ou `session` em todo o `src/` |
| Autorização | nenhuma — não há papéis aplicados em lugar algum |
| CORS | `app.use(cors())`, liberado para `*` |
| Validação de entrada | **0 de 7** arquivos de rota validam; o zod só existe nos DTOs do módulo `users` |
| Tratamento de erro | **30 handlers** devolvem `(error as Error).message` ao cliente |
| Cabeçalhos | sem `helmet`, `X-Powered-By: Express` exposto |
| Limite de tentativas | nenhum |
| Transporte | HTTP puro |
| Dado em risco | `medical_history`, `emergency_contact_phone`, `vo2max`, `fat_percentage` — dado pessoal e de saúde |

Uma única requisição resume o problema:

```
$ curl -i http://127.0.0.1:8443/api/students      # sem credencial alguma
HTTP/1.1 500 Internal Server Error                ← não é 401: a rota não pede nada
X-Powered-By: Express                             ← fingerprinting
Access-Control-Allow-Origin: *                    ← CORS liberado
{"error":"TypeError: fetch failed"}               ← erro interno vazado
```

**Para cada item que você corrigir, registre o antes e o depois** com a evidência concreta (a resposta HTTP, o trecho de código, o comportamento). Isso não é burocracia: é o material do relatório.

---

## Onde você está

```
trabalho-ciberseguranca/
├── compose.yaml            # sobe tudo; NÃO altere a semântica de publicação de porta
├── docker/
│   ├── Dockerfile.api      # build multi-estágio do backend
│   ├── Dockerfile.web      # build do front + nginx (serve estáticos e faz proxy de /api)
│   └── nginx.conf
├── .env / .env.example     # .env NÃO é versionado
└── gym-app/
    ├── backend/            # Express 5, TypeScript 5.8, Node 24
    └── web/                # Vite 7, React 19, Chakra UI 3, TanStack Router
```

Para rodar:

```bash
docker compose up -d        # aplicação em http://127.0.0.1:8443
docker compose logs -f api
```

Localmente, sem Docker:

```bash
cd gym-app/backend && npm ci && npx jest     # 21 suítes, 112 testes
cd gym-app/web && npm ci && npm run build
```

---

## O que já existe no backend

Arquitetura em camadas: `routes/` → `services/` → `daos/`. Sete recursos, todos com CRUD completo:

`/api/users`, `/api/professors`, `/api/students`, `/api/events`, `/api/event-participants`, `/api/physical-assessments`, `/api/trainings`

Os modelos estão em `gym-app/backend/src/models/`. Os relevantes:

```ts
User    { id, created_at, name, email, role: 'professor' | 'student' }
Student { id, user_id, professor_id?, name, birthdate?, gender?, height?, weight?,
          goal?, blood_type?, shirt_size?, training_frequency?, preferred_days?,
          time_slots?, emergency_contact_name?, emergency_contact_phone?,
          medical_history? }
Professor { id, user_id, cref_number, phone }
PhysicalAssessment { id, student_id, date, cooper_distance?, cooper_time?, vo2max?,
                     fat_percentage?, muscle_mass?, body_fat_mass?, flexibility_score?,
                     strength_score?, notes? }
```

Há também um módulo hexagonal em `src/modules/users/` (controller, DTOs com zod, use-cases, repositório por interface, DI com `tsyringe`). Siga esse padrão se precisar criar módulo novo; ele está documentado em `gym-app/backend/AGENTS.md`.

**O perfil já existe no modelo.** `User.role` é `'professor' | 'student'`. Use isso — não invente papéis novos.

---

## A decisão que bloqueia tudo: a camada de dados

Hoje **todo DAO fala com o Supabase**, e `src/services/supabase.ts` **lança no próprio import** se `SUPABASE_URL` / `SUPABASE_ANON_KEY` estiverem ausentes:

```ts
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Supabase URL and Anon Key must be defined in .env file");
}
```

Com os valores de placeholder do `.env`, a API sobe mas **toda rota de dados devolve `{"error":"TypeError: fetch failed"}`**. Não há banco nenhum funcionando.

**Resolva isto substituindo o cliente Supabase por um armazém local**, e não apontando para um Supabase real: a aplicação precisa funcionar dentro de um túnel VPN, numa demonstração ao vivo, sem depender de internet nem de conta de terceiro.

O contrato é pequeno e já está escrito — veja `gym-app/backend/tests/__mocks__/supabase.ts`, que é literalmente a especificação. Os DAOs usam **cinco cadeias**, idênticas nas sete tabelas:

```ts
from(T).insert(obj).select().single()                 // -> { data, error }
from(T).select('*')                                   // -> { data, error }
from(T).select('*').eq('id', id).single()             // -> { data, error }
from(T).update(obj).eq('id', id).select().single()    // -> { data, error }
from(T).delete().eq('id', id)                         // -> { error }
```

Escreva um módulo que exporte um objeto com essa mesma forma e troque o conteúdo de `src/services/supabase.ts` para reexportá-lo. **Não altere os DAOs** — os oito arquivos que importam `{ supabase }` devem continuar como estão, e os 112 testes existentes (que mockam esse módulo) devem continuar passando.

Sugestão de armazenamento: **`node:sqlite`**, nativo no Node 24, sem dependência nova. Verificado: funciona sem flag experimental. Uma tabela por entidade com `(id TEXT PRIMARY KEY, doc TEXT)` guardando o registro em JSON resolve de graça os campos opcionais e os arrays (`Student.preferred_days`). O caminho do arquivo deve ser configurável por variável de ambiente, e o banco precisa persistir entre reinícios do container (volume no compose).

**Duas armadilhas:**

1. O Postgres preenchia `id` (`gen_random_uuid()`) e `created_at` (`now()`) por DEFAULT. Sem ele, quem preenche é o armazém.
2. No PostgREST, `.single()` sobre zero linhas devolve **erro** (`PGRST116`). Como todo DAO faz `if (error) throw error`, buscar um id inexistente viraria HTTP 500 — mas as rotas foram escritas esperando o contrário (`studentRoutes.ts` faz `if (student) ... else res.status(404)`). Faça zero linhas devolver `{ data: null, error: null }`, para o 404 que o autor das rotas pretendia realmente acontecer, e **documente essa divergência em comentário**.

`gym-app/backend/schema.sql` descreve o schema, mas avisa no cabeçalho que **não** é feito para ser executado — use-o como referência de campos, não como DDL.

---

## O que construir

### 1. Autenticação

- Campo de senha no usuário (`password_hash`), que **nunca** é devolvido por nenhuma rota.
- **Hash com custo.** Prefira Argon2id via `@node-rs/argon2` (traz binários prontos, não precisa de compilador). Se ele não instalar na imagem Alpine, caia para `scrypt` do `node:crypto`, que é nativo e também é memória-dura — e **documente a escolha em comentário**, porque ela vai para o relatório. Não use SHA-256 puro nem MD5 em hipótese alguma.
- `POST /api/auth/login` recebendo e-mail e senha, `POST /api/auth/logout`, `GET /api/auth/me`.
- Sessão por **JWT**, com expiração curta, assinado por segredo lido de variável de ambiente (nunca fixo no código, nunca commitado).
- O token vai em **cookie `httpOnly`, `SameSite=Strict`**, não em `localStorage` — front e API compartilham a mesma origem através do nginx, então o cookie funciona sem CORS. Justifique a escolha em comentário.
- Respostas de login erradas não devem revelar se o e-mail existe.

### 2. Dois perfis, com autorizações diferentes de verdade

Use o `User.role` que já existe:

| | `professor` | `student` |
| --- | --- | --- |
| Listar alunos | todos os seus | só o próprio registro |
| Criar / editar / excluir aluno | sim | não (403) |
| Ver avaliações físicas | de seus alunos | só as próprias |
| Criar avaliação / treino | sim | não (403) |

O middleware de autorização tem que ser **testado**, inclusive o caminho negativo: um `student` chamando uma rota de `professor` recebe **403**, e isso precisa ter teste.

### 3. Pelo menos um CRUD completo pela interface

**Alunos** é o natural: a rota `web/src/routes/alunos.tsx` existe e hoje retorna literalmente `Hello from About!`.

Entregue: listagem, criação, edição e exclusão, com confirmação antes de excluir, estados de carregando e de erro visíveis, e validação de formulário. O front precisa de um cliente HTTP — hoje **não existe nenhuma chamada de API no `web/`**. Crie uma camada de serviço enxuta (`fetch` nativo basta; não instale Axios se não precisar).

### 4. Tela de login e proteção de rotas

Rota de login; quem não está autenticado é redirecionado para ela; a sidebar esconde o que o perfil não pode acessar; e há um jeito visível de sair.

### 5. Endurecimento do que já existe

Além de construir o que falta, corrija o que está errado. Cada item abaixo saiu do inventário acima e tem evidência guardada:

- **CORS.** `app.use(cors())` libera qualquer origem. Como front e API compartilham a origem pelo nginx, o CORS pode simplesmente **sair**. Se mantiver, restrinja a uma lista explícita.
- **Vazamento de erro.** Os 30 handlers que fazem `res.json({ error: (error as Error).message })` entregam detalhe interno a quem chamou. Troque por um tratador de erro central: mensagem genérica e código de status para o cliente, detalhe completo só no log do servidor.
- **Cabeçalhos.** `disable('x-powered-by')` e `helmet` (puro JS, sem dependência nativa).
- **Validação de entrada.** Os sete CRUDs aceitam qualquer corpo. Valide com zod, que já é dependência do projeto. Pelo menos no recurso do CRUD completo que você entregar.
- **Limite de tentativas no login.** Um limitador simples por IP e por conta, para o login não ser oráculo de força bruta. Não precisa de Redis; em memória basta e deve ser dito que basta por ser instância única.
- **Dado sensível no log.** Garanta que senha, hash e token nunca apareçam em log nenhum.

Não vá além disso. HTTPS fica fora: o túnel VPN e o certificado do servidor são tratados em outra etapa do trabalho, fora da aplicação.

### 6. Carga inicial de dados

Um script de seed que cria um professor e alguns alunos com dados plausíveis.

- Os dados são **fictícios** e devem ser óbvios como tais. Este repositório vai ser entregue; não coloque dado pessoal ou de saúde real.
- A senha inicial vem de variável de ambiente ou é gerada e impressa uma vez na saída do script. **Não deixe senha fixa no código nem no `.env.example`.**
- Rodar o seed duas vezes não pode duplicar registros.

---

## Restrições

- **Node 24.** Não baixe a versão.
- **Nada de dependência nativa que precise de compilador.** O build roda em `node:24-alpine`. Se um pacote exigir `node-gyp`, escolha outro.
- `docker compose up -d` tem que continuar funcionando, e o banco precisa sobreviver a `docker compose restart`.
- **Não mexa na semântica de publicação de porta do `compose.yaml`.** A linha `"${PUBLISH_IP:-127.0.0.1}:${PUBLISH_PORT:-8443}:80"` é um controle de segurança deliberado: o padrão do Docker publicaria em `0.0.0.0`, e este trabalho precisa provar o contrário. O serviço `api` **não deve ganhar `ports`** — ele é alcançável só pelo nginx.
- Nada de segredo versionado. `.env` está no `.gitignore`; mantenha assim.
- Comentários e mensagens em português, como no resto do repositório. Comente o **porquê**, não o **o quê**.

---

## Armadilhas já conhecidas deste repositório

Estas custaram tempo. Não as redescubra:

1. **O `node_modules` veio commitado e está incompleto.** O repositório de origem versionava `backend/node_modules` (1588 arquivos). Rode `npm ci` antes de qualquer coisa, ou o Jest falha com "Preset ts-jest not found".
2. **`npx tsc` no projeto inteiro falha.** O `backend/tsconfig.json` tem `rootDir: ./src` e **não declara `include` nem `exclude`**, então o padrão `**/*` arrasta `tests/` e o compilador emite `TS6059`. O `Dockerfile.api` contorna isso copiando apenas `src/`. Se você precisar compilar localmente, limite o escopo.
3. **O `jest.config.js` tem orçamento de cobertura.** Entre os limites há `statements: -100`, que significa **no máximo 100 statements descobertos no projeto todo** — não é porcentagem. Código novo sem teste estoura isso e `npm test` passa a falhar. Teste o que você escrever.
4. **O build do front quebra com variável sem uso.** `tsconfig.app.json` tem `noUnusedLocals` e `noUnusedParameters` em `true`, e `npm run build` roda `tsc -b` antes do Vite.
5. **O Chakra UI v3 mudou a API do `Avatar`.** Em `web/src/components/main-content/main-content.tsx` há um bloco comentado (`HStack` com `Avatar`, nome, tipo e horário) que foi desativado por causa disso; o `.map` ficou com o parâmetro renomeado para `_aluno` só para o build passar, e a seção "Treinos de Hoje" renderiza **três cartões em branco**. Se puder, restaure aquele bloco com a API nova (`Avatar.Root` / `Avatar.Image` / `Avatar.Fallback`) — a tela precisa ficar apresentável, porque vai virar print no relatório.
6. **`web/src/routeTree.gen.ts` é gerado** pelo plugin do TanStack Router. Não edite à mão.
7. **`web/ARCHITECTURE.md` descreve Zustand e gluestack-ui**, que **não** são o que o código usa (é Chakra UI e sem gerenciador de estado). O documento é aspiracional; siga o código.
8. **O contexto de build do Docker é a raiz do repositório**, não `gym-app/`. Os `COPY` dos Dockerfiles precisam do prefixo `gym-app/`.

---

## Critérios de aceite

Tudo abaixo precisa passar:

```bash
cd gym-app/backend && npm ci && npm test       # verde, sem aviso de threshold
cd gym-app/web     && npm ci && npm run build  # sem erro de TypeScript
docker compose build && docker compose up -d   # ambos os containers saudáveis
```

E, funcionalmente:

1. `GET /api/students` **sem autenticação** devolve **401**.
2. Login como `professor` funciona e devolve cookie `httpOnly`.
3. Autenticado como `professor`: criar, listar, editar e excluir aluno pela interface, em `http://127.0.0.1:8443`.
4. Login como `student`: a listagem traz só o próprio registro, e a tentativa de criar aluno devolve **403**.
5. Nenhuma resposta da API contém `password_hash`.
6. `docker compose restart` preserva os dados criados.
7. O banco de dados e o `.env` não aparecem em `git status`.
8. `curl -i` numa rota de dados **não** traz `X-Powered-By`, **não** traz `Access-Control-Allow-Origin: *` e **não** devolve mensagem interna de exceção.
9. Um corpo inválido no CRUD entregue devolve **400** com erro de validação, não 500.
10. Várias tentativas de login erradas em sequência passam a ser recusadas pelo limitador.

Ao final, escreva **`gym-app/SEGURANCA.md`**, que é o insumo direto do relatório. Ele deve conter:

1. Uma **tabela antes/depois**, uma linha por item corrigido, com a evidência concreta dos dois lados — a resposta HTTP, o trecho de código, o comportamento observado. Não escreva "melhorado"; mostre.
2. **Por que cada controle existe**, em uma ou duas frases. Em especial: por que autenticar dentro de uma rede já protegida por VPN não é redundância.
3. A **escolha do algoritmo de hash** e o motivo, incluindo o parâmetro de custo usado.
4. Como rodar o seed e como entrar com cada perfil.
5. **O que ficou de fora e por quê** — seja honesto; limitação reconhecida vale mais que omissão.

---

## O que NÃO fazer

- Não reescreva a aplicação nem troque de framework.
- Não reorganize pastas que não precisam mudar.
- Não adicione Redis, Postgres, Prisma, TypeORM nem qualquer serviço externo — o armazém local resolve.
- Não implemente recuperação de senha, cadastro público, OAuth, refresh token ou MFA. **O MFA é do CloudConnexa, não da aplicação**; duplicá-lo aqui confunde o que o trabalho está demonstrando.
- Não mexa em `docker/`, `compose.yaml`, `PLANO.md` nem em nada fora de `gym-app/`, salvo se for imprescindível — e, nesse caso, diga no resumo o que mudou e por quê.
