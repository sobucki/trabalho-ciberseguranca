# Segurança da aplicação Running Coach

Verificação realizada em 19/11/2026, com Node 24 e imagens `node:24-alpine` e nginx. Aplicação local em <http://127.0.0.1:8443>. Todos os nomes, contatos e indicadores de saúde usados na demonstração são fictícios.

## Evidências e comparação antes/depois

O inventário original foi preservado em [`../capturas/antes/00-inventario-antes.txt`](../capturas/antes/00-inventario-antes.txt), acompanhado do print da interface sem autenticação. As respostas reais posteriores estão em [`evidencias/depois/00-http.txt`](evidencias/depois/00-http.txt); senhas, hashes e valores dos cookies foram removidos da evidência.

| Item | Antes: evidência | Depois: evidência concreta |
| --- | --- | --- |
| Autenticação após a VPN | `curl -i .../api/students` sem credencial devolvia `500`, com `{"error":"TypeError: fetch failed"}`; nenhuma ocorrência de autenticação no `src/`. | A mesma chamada sem cookie devolve `401 {"error":"Autenticação necessária."}`. As sete famílias de recursos exigem sessão no aplicativo efetivamente montado em `src/app.ts`. |
| Autorização por papel | Nenhuma verificação de `User.role`. | Professor autenticado listou quatro fichas próprias durante o teste; `student` listou apenas Ana Exemplo. `POST /api/students` como aluno devolveu `403 {"error":"Acesso não permitido."}`. Os testes cobrem também PUT/DELETE, avaliações e treinos. |
| Isolamento por vínculo | IDs de alunos e avaliações não tinham restrição por proprietário. | `accessPolicy` calcula os alunos a partir de `student.user_id` ou `student.professor_id`. O teste com dois professores retorna `404` em GET/PUT/DELETE de aluno alheio; criar treino ou avaliação para aluno alheio retorna `403`. Trocar `professor_id` na edição da ficha retorna `400`. |
| Senhas e exposição de credenciais | Não havia senha nem armazenamento de credenciais. | `User.password_hash` usa Argon2id. Uma varredura real de oito respostas autenticadas não encontrou `password_hash`; `protectResponses` remove campos de credenciais recursivamente, inclusive em `/api/users/:id` e `/api/auth/me`. |
| Sessão e logout | Nenhum cookie de sessão; interface acessível diretamente. | Login devolveu `Set-Cookie: gym_session=[REMOVIDO]; Max-Age=900; Path=/api; HttpOnly; SameSite=Strict`. JWT HS256 com emissor e audiência fixos, expiração de 15 minutos e segredo exclusivo de ambiente. Logout retorna `204` e a reutilização do cookie retorna `401`. |
| CORS | `app.use(cors())` e `Access-Control-Allow-Origin: *` na captura original. | Middleware e dependência CORS removidos. Na resposta HTTP real, `Access-Control-Allow-Origin` está ausente. Front e `/api` são servidos pela mesma origem no nginx. |
| Vazamento de exceções | Inventário identificou 30 handlers com `(error as Error).message`; resposta real expunha `TypeError: fetch failed`. | Os 30 caminhos encaminham a exceção ao tratador central. `tests/routeErrors.test.ts` injeta falhas nos cinco métodos de cada um dos seis roteadores legados e observa `500 {"error":"Erro interno. Tente novamente."}` em todos. |
| Cabeçalhos | `X-Powered-By: Express` exposto e sem Helmet. | `disable('x-powered-by')` e Helmet. Resposta real contém `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN` e `Cache-Control: no-store`; não contém `X-Powered-By`. |
| Validação | Inventário: 0 de 7 arquivos de rota validavam os corpos; DTOs de usuários isolados não protegiam os demais recursos. | O middleware de acesso valida com Zod antes dos handlers de alunos, avaliações, treinos, eventos e participantes. `POST /api/students {}` devolveu `400 {"error":"Dados inválidos.","fields":[{"field":"name","message":"Valor inválido."}]}`. Campo extra `password_hash`, e-mail inválido, medidas fora da faixa e array inválido também são rejeitados em teste. Escrita direta em usuários/professores é negada com `403`. |
| Tentativas de login | Sem limitador. | Sequência HTTP observada: `[401,401,401,401,401,429]`, com `Retry-After: 900`. Contadores limitam cinco tentativas por conta e 15 por IP em 15 minutos. Testes também trocam o e-mail para verificar o limite por IP e avançam o relógio para verificar a expiração. |
| Enumeração de contas | Não existia login. | E-mail ausente e senha errada devolvem o mesmo `401 {"error":"E-mail ou senha inválidos."}`. Conta inexistente também verifica um hash Argon2id de descarte. |
| Logs e dados sensíveis | Erros internos eram devolvidos diretamente ao cliente. | Nenhum middleware registra corpo, senha, cookie ou JWT. O tratador registra tipo e quadros da pilha, descartando mensagens arbitrárias que possam conter credenciais ou histórico de saúde. Um teste injeta segredo na mensagem e verifica sua ausência tanto na resposta quanto no log. A única exceção explícita é a senha gerada pelo seed, exibida uma vez para entrega inicial. |
| Armazenamento e execução sem internet | Cliente Supabase lançava no import sem variáveis; placeholders causavam `fetch failed` em qualquer acesso real. | `src/services/supabase.ts` reexporta o armazém SQLite local; os sete DAOs e o repositório consumidor permaneceram sem alterações. Nenhuma conta externa é necessária em execução; as dependências de Supabase/CORS foram removidas. |
| IDs, datas e ausência de linha | Defaults dependiam do Postgres; `.single()` no PostgREST usa `PGRST116` quando não encontra linha. | O armazém gera UUID e `created_at`. Para zero linhas, retorna `{data:null,error:null}` deliberadamente, permitindo o `404` pretendido pelas rotas. A divergência está comentada em `src/services/localStore.ts` e é testada nas sete tabelas. |
| Persistência | Não havia banco funcional. | Volume `dados-api:/app/data` e `DATABASE_PATH=/app/data/gym.sqlite`. A ficha criada e editada **pela interface**, com peso alterado de 70 para 71, foi recuperada com `200` e o mesmo ID após `docker compose restart`. A sessão também sobreviveu. SQLite usa WAL, parâmetros SQL e arquivo com permissão `0600`; o diretório inicial do volume pertence ao usuário `node`. |
| Interface funcional | `/alunos` mostrava `Hello from About!`; dashboard com números fixos e cartões de treino vazios. | Listagem, criação, edição, exclusão com diálogo, carregamento, erro e sucesso usam `fetch` e o banco real. Dashboard mostra contagens, treinos e avaliações autorizados. `Avatar.Root`/`Avatar.Fallback` do Chakra 3 exibe iniciais locais, sem depender de fotos externas. |
| Proteção de navegação | Não havia login, redirecionamento ou saída. | `/login` funciona; acesso a `/alunos` sem sessão redireciona ao login. A sidebar oferece “Alunos” para professor e “Meus dados” para aluno, além de “Sair”. Novo/editar/excluir só aparecem para professor. A API mantém as verificações independentemente da interface. |
| Carga inicial | Não havia dados locais utilizáveis. | Seed cria um professor, três alunos, três treinos e três avaliações fictícias. Segunda execução preserva registros e não imprime novas senhas. Testes cobrem senha de ambiente e geração aleatória. |

A publicação continua exatamente `"${PUBLISH_IP:-127.0.0.1}:${PUBLISH_PORT:-8443}:80"`. `docker compose ps` confirmou `127.0.0.1:8443->80/tcp` no nginx e somente `3000/tcp` interno na API, sem `ports` nela.

## Por que os controles existem

A VPN controla **como alcançar a aplicação**, mas não determina **quem pode ler cada prontuário ou alterar uma ficha**. Uma credencial VPN comprometida, uma máquina já conectada ou outro usuário legítimo do túnel não devem receber os dados de todos os atletas. Autenticação e autorização na aplicação aplicam o princípio Zero Trust depois da entrada na rede.

A sessão identifica a conta; a autorização consulta o papel atual e os vínculos no banco a cada requisição. O ID fornecido pelo cliente nunca basta para conceder acesso. O `404` para registros fora do escopo evita confirmar a existência de fichas de outro professor; o `403` expressa a proibição de escrita por alunos.

Cookies HttpOnly evitam que JavaScript leia a sessão. SameSite=Strict reduz o envio involuntário do cookie em requisições originadas em outro site; a origem única dispensa CORS. Essas medidas não substituem prevenção de XSS: o token pode ficar inacessível ao script e ainda assim um script malicioso poderia executar ações na sessão.

O JWT aceita somente HS256 e verifica emissor, audiência e expiração. Seu `jti` precisa corresponder a uma sessão ativa no SQLite: apagar a sessão no logout revoga o token, inclusive após reinícios. O papel é obtido do banco, não de uma informação editável do front. `JWT_SECRET` precisa ter ao menos 32 bytes; a configuração local recebeu um segredo aleatório, não versionado.

Validação e schemas estritos rejeitam formatos incorretos e campos de privilégio antes de persistir. A ficha é sempre associada ao professor autenticado. O cadastro de identidade e ficha pelo formulário é transacional; excluir uma ficha remove treinos, avaliações e participações relacionados em uma transação SQLite. Uma URL inexistente não executa essa cascata.

Cabeçalhos reduzem interpretação incorreta de conteúdo e exposição de detalhes do servidor. Mensagens genéricas impedem que falhas revelem infraestrutura ou dados pessoais. `Cache-Control: no-store` evita armazenar respostas clínicas e credenciais de sessão em caches HTTP.

Os limites por IP e por conta dificultam força bruta e tentativas distribuídas entre e-mails. Ambos contam tentativas, inclusive logins corretos, durante a janela. Os contadores são adequados à **instância única** deste Compose; reiniciar a API zera esses contadores, mas não apaga usuários, fichas ou sessões.

## Hash de senha

Foi usado `@node-rs/argon2`, com **Argon2id**, `memoryCost=65536` KiB (**64 MiB**), `timeCost=3`, `parallelism=1` e saída de 32 bytes, com salt aleatório gerado pela biblioteca. O formato armazenado começa com `$argon2id$v=19$m=65536,t=3,p=1$`.

A memória e as passagens aumentam o custo de testar senhas após eventual cópia do banco. O pacote fornece binários prontos, incluindo musl; o build e o seed foram executados com sucesso em `node:24-alpine`, sem `node-gyp` ou compilador. Não foi necessário recorrer a scrypt. O custo e a escolha estão comentados em `src/modules/auth/password.ts`.

## Configuração, seed e acesso

Em um checkout novo, copie `.env.example` para `.env`, sem sobrescrever um `.env` já configurado. Gere um segredo e cole **somente no arquivo local**:

```sh
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Configure `JWT_SECRET` com o resultado. `SEED_PASSWORD` é opcional: se preenchida, precisa ter ao menos 12 caracteres; se vazia, cada conta nova recebe uma senha aleatória diferente, exibida uma única vez na saída do seed. Não existe senha fixa no código ou no exemplo de ambiente. A API recusa iniciar sem um segredo de sessão suficientemente longo.

Na raiz do repositório:

```sh
docker compose build
docker compose up -d --wait
docker compose exec -T api npm run seed
```

Entre em <http://127.0.0.1:8443>:

| Perfil | E-mail |
| --- | --- |
| Professor | `professor@example.test` |
| Aluno Ana | `aluno1@example.test` |
| Aluno Bruno | `aluno2@example.test` |
| Aluno Clara | `aluno3@example.test` |

Use a senha configurada em `SEED_PASSWORD` ao criar as contas ou a senha gerada na primeira execução. Neste ambiente local, foi gerada uma senha aleatória em `SEED_PASSWORD` no `.env` ignorado pelo Git. O seed não muda a senha de contas existentes e não duplica fichas/treinos/avaliações. Alterar `SEED_PASSWORD` depois da primeira execução não redefine senhas.

O professor pode cadastrar uma ficha informando nome e e-mail, editá-la e excluí-la. Uma ficha nova cria uma identidade `student` **sem credencial de login**; não há cadastro público nem senha padrão. Se a identidade de aluno já existe e está sem ficha, ela é reutilizada. Contas com senha para demonstração são as quatro provisionadas pelo seed. A conta permanece após excluir a ficha, mas perde os dados associados; a ficha pode ser recriada pelo mesmo e-mail.

Para executar sem Docker, mantenha Node 24 e carregue explicitamente o `.env` da raiz:

```sh
cd gym-app/backend
npm ci
npm run build
DOTENV_CONFIG_PATH=../../.env npm run seed
DOTENV_CONFIG_PATH=../../.env npm start
```

Em outro terminal, `cd gym-app/web && npm ci && npm run dev`. O Vite encaminha `/api` para `127.0.0.1:3000`, mantendo cookies de mesma origem. O arquivo local padrão é `gym-app/backend/data/gym.sqlite`; `DATABASE_PATH` permite escolher outro caminho. O Compose fixa o caminho dentro do volume. `.env`, o diretório `data/` e arquivos `*.sqlite`/WAL/SHM ficam fora do versionamento. Não use `docker compose down -v` se quiser preservar o volume.

## Verificações e capturas

Foram executados instalação limpa com `npm ci`, testes do backend, compilação TypeScript e build Vite; `docker compose build` e `docker compose up -d --wait` concluíram com os dois containers saudáveis. A versão final tem **25 suítes e 159 testes aprovados**, incluindo os **112 testes originais**, sem reduzir os thresholds. A cobertura de statements é **94,10%**, com **65 statements descobertos**, abaixo do orçamento de 100. A configuração passou a medir apenas `src/**/*.ts`, evitando contar `dist/` como fonte duplicada, e agora inclui os middlewares de segurança antes excluídos pelo padrão `shared/**`.

```sh
cd gym-app/backend && npm ci && npm test
cd ../web && npm ci && npm run build
```

A validação no navegador cobriu login de professor, criação, listagem, edição, reinício com persistência, exclusão confirmada, cancelamento da exclusão, logout e login de aluno com leitura restrita. Os testes HTTP cobrem os caminhos negativos, adulteração e expiração de JWT, cookie revogado, IDs de outro professor, 400/401/403/404/429 e ausência de hashes.

Capturas:

- [`evidencias/depois/01-professor-dashboard.jpg`](evidencias/depois/01-professor-dashboard.jpg): resumo autenticado com dados do banco.
- [`evidencias/depois/02-professor-crud.jpg`](evidencias/depois/02-professor-crud.jpg): ficha criada e editada pela interface.
- [`evidencias/depois/03-confirmacao-exclusao.jpg`](evidencias/depois/03-confirmacao-exclusao.jpg): confirmação antes de excluir.
- [`evidencias/depois/04-exclusao-concluida.jpg`](evidencias/depois/04-exclusao-concluida.jpg): resultado da exclusão.
- [`evidencias/depois/05-aluno-somente-leitura.jpg`](evidencias/depois/05-aluno-somente-leitura.jpg): somente a ficha do aluno e nenhuma ação de escrita.
- [`evidencias/depois/06-login.jpg`](evidencias/depois/06-login.jpg): entrada na aplicação.

## Limites e itens fora do escopo

- **HTTPS não foi implementado.** O transporte continua HTTP nesta etapa, com VPN/certificado tratados separadamente. `COOKIE_SECURE=false` é necessário para esta demonstração HTTP; deve ser `true` quando a origem usar HTTPS. HSTS está desabilitado enquanto não houver TLS. HttpOnly não cifra tráfego.
- **Sem recuperação de senha, cadastro público, OAuth, refresh token ou MFA da aplicação.** O MFA pertence ao CloudConnexa. Após 15 minutos é necessário entrar novamente. Também não existe painel para administrar credenciais ou professores; escrita direta em `/api/users` e `/api/professors` é deliberadamente bloqueada para impedir promoção de papel.
- **CRUD completo na interface apenas para alunos.** Treinos e avaliações têm leitura no dashboard e escrita autorizada/validada pela API; eventos e participantes continuam recursos de API. A sidebar não apresenta atalhos sem implementação.
- **SQLite para demonstração pequena e instância única.** O adaptador implementa as cinco cadeias usadas pelos DAOs, não todo o PostgREST. Os documentos JSON não reproduzem todas as constraints/FKs do schema de referência. O volume não é backup nem criptografia em repouso; recuperação, auditoria persistente, expurgo de sessões vencidas e gestão operacional de dados não foram implementados.
- **Rate limit em memória.** Não é compartilhado entre réplicas e reinicia com o processo. O proxy confiável é exatamente um salto, o nginx deste Compose; publicar a API diretamente exigiria rever essa configuração.
- **Erros do servidor têm detalhes técnicos limitados a tipo/pilha.** Mensagens arbitrárias, corpo, cookies e cabeçalhos de autenticação não são registrados para evitar vazamento de credenciais ou saúde. O seed exibe uma senha gerada apenas na primeira criação, como exigido para acesso inicial; preserve essa saída com cuidado.
- **Build do front tem um aviso de tamanho de chunk do Vite**, sem erro TypeScript ou falha de compilação. Otimização de bundle e atualização geral de dependências não fizeram parte do escopo.

Fora de `gym-app/`, foram necessárias três alterações versionadas: `compose.yaml` ganhou volume e caminho do banco, sem alterar publicação; `docker/Dockerfile.api` passou a preparar o diretório de dados para o usuário sem privilégios; `.env.example` documenta as variáveis novas sem segredos. O `.env` local recebeu apenas valores aleatórios de configuração e permanece ignorado. `PLANO.md`, as capturas anteriores e os DAOs não foram alterados.
