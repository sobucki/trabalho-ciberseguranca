# Plano de investigação — Arquitetura Segura de Acesso Remoto com OpenVPN

Trabalho Discente Final 2026/2 · Cibersegurança Aplicada · ITEC/UPF · entrega no Moodle até **10/12** · peso 4

---

## Como vamos trabalhar

Uma etapa por vez. Cada etapa tem:

- **a pergunta** que ela responde — se não há pergunta, não é investigação, é digitação;
- **quem faz** — algumas só você pode fazer (console do CloudConnexa, celular, roteador);
- **como se verifica** — o critério objetivo de que terminou;
- **o que fica** — a evidência que vai para o relatório.

Ao fim de cada etapa eu paro, te mostro o resultado e só sigo com o seu aval. Nada é construído "por garantia" antes da pergunta daquela etapa estar respondida.

**Regra de ouro da ordem:** a etapa que pode inviabilizar o projeto inteiro vem primeiro. Não faz sentido escrever uma linha de código antes de saber se dois clientes VPN conseguem se ver.

*Nota sobre a Etapa 5, que saiu fora de ordem.* A aplicação foi construída antes da Etapa 3, por decisão sua. Não fere a regra: o mecanismo que o trabalho precisa provar — publicação só no endereço do túnel — já estava demonstrado na Etapa 0 e **não depende do que a aplicação faz por dentro**. Se a Etapa 3 falhar, a arquitetura muda; o código continua servindo. O que não pode acontecer é o inverso: adiar a Etapa 3 porque há código para escrever.

---

## O que o enunciado exige

| # | Exigência | Onde é comprovada |
| --- | --- | --- |
| 1 | 3 usuários (Admin, Usuário1, Usuário2) com **MFA obrigatório** | Cap. 1 |
| 2 | Aplicação própria como "ativo crítico" na máquina do Admin | Cap. 3 |
| 3 | A aplicação aceita conexão **só** pelo IP privado do túnel | Cap. 3 |
| 4 | Sem VPN, inacessível; com VPN, os dois usuários acessam | Cap. 3 |
| 5 | **Shield** bloqueando ≥2 categorias + facebook/instagram/tiktok | Cap. 2 |
| 6 | Logs: conexões, falhas de MFA, eventos do Shield | Cap. 4 |
| 7 | Capa, diagrama de arquitetura, 4 capítulos, reflexão Zero Trust | PDF final |

O critério de avaliação penaliza explicitamente evidência incompleta. Então a evidência é coletada **no momento em que a coisa acontece**, não reconstruída de memória no fim.

---

## O que já está verificado

Levantado nesta máquina e na documentação oficial. Não precisamos refazer:

**Ambiente**
- macOS 26.6.2, Apple Silicon. Node 24.21.0 (sob `~/.nvm`), Python 3.12 via pyenv, TeX Live 2026 completo **com abntex2**.
- `nmap` não instalado; o `nc` do macOS tem `-z -v -w -G` e substitui com folga.
- Docker instalado mas **daemon desligado**.
- **Portas 5000 e 7000 já ocupadas** pelo `ControlCenter` (AirPlay Receiver). A porta do trabalho será outra.
- Existem **6 interfaces `utun` sem IPv4 nenhum** (iCloud Private Relay, Wi-Fi Calling). Isso importa: o critério para achar o túnel do CloudConnexa é "utun **com** IPv4 dentro da faixa da WPC", e assim as da Apple se excluem sozinhas. `scutil --nwi` e `ipconfig getifaddr utunN` **não servem** como detector — hoje retornam só `en0` e vazio, respectivamente.
- `/etc/pf.conf` já tem `anchor "com.apple/*"`, o que permite carregar regras próprias **sem editar arquivo de sistema**.
- O Application Firewall está desligado e é por aplicativo, não por porta/interface — `pf` é a ferramenta correta.
- Existe uma **CA própria** da disciplina em `../certificados/` (válida até out/2027) e a CA do professor em `../certificados/autoridade/`.

**Comportamento que muda o projeto**
- `bind()` num IP que não existe falha com `EADDRNOTAVAIL`. Ou seja: dá para fazer a aplicação **se recusar a subir** fora do túnel, e esse log é evidência melhor que um `curl` que falha.
- **O socket zumbi.** Se a VPN cair com a aplicação no ar, o socket de escuta **não morre e não emite erro**: o `lsof` segue mostrando `LISTEN` num IP que já não existe, e a aplicação parece saudável enquanto está inalcançável. Supervisão por "o processo está vivo?" não detecta isso. Quem detecta é comparar o IP bindado com o IP atual do túnel — o que `scripts/tunel.sh --bind PORTA` faz. **E isto não é hipotético:** o `Connection Timeout` da WPC é de **24 h**, então a sessão cai sozinha por configuração, não por acidente.
- O **macOS 15+ exige permissão de Rede Local (TCC)** para o terminal falar na LAN. Se estiver negada, o teste negativo "passa" pelo motivo errado e a conclusão fica inválida. Precisa de um canário para separar as causas.
- **DoH do navegador e iCloud Private Relay furam o Shield**: resolvem DNS fora do túnel e o site bloqueado abre. Têm que ser desligados antes de qualquer captura.

**CloudConnexa, da documentação oficial** (a confirmar no console na Etapa 1)
- Shield = **Domain Filtering** (43 categorias em 8 grupos; níveis Monitor Only, Basic, Safe Browsing, High Productivity, Custom) + **Domain Block List** (um domínio por linha, **já cobre subdomínios**) + **Traffic Filtering** IDS/IPS (9 categorias, severidades Critical/High/Medium; "inspeciona apenas tráfego tunelado").
- `Shield → Metrics` filtra por período, Domain/Traffic e Monitored/Blocked, com breakdown por usuário e **Export All Events to CSV**.
- `Settings → WPC` tem **Topology**, **WPC Subnet** (padrão `100.96.0.0/11`), Default Region. `Settings → DNS` tem **DNS Records**, **Default DNS Suffix**, **DNS Proxy**.
- **DNS Proxy ligado é pré-requisito** tanto dos DNS Records quanto do Domain Filtering.
- **Confirmado no console (26/11):** um "seat" é mesmo *um usuário **ativado** ou um conector* — criar usuário não move o medidor; ele só sobe quando o convite é aceito. `Default Max Devices Per User` é **1**, explícito em `Settings → Users`. Retenção de 7 dias. O trial de 100 seats cai para **5** em 27/11, e o que se perde está listado em `capturas/etapa-2/08-plano-gratuito-perdas.png` — **o Shield não está entre as perdas**. Com 3 usuários + 1 conector a conta fecha em **4 de 5**.

**Sobre a aplicação**
- O `gym-app` (backend Express 5 + TS 5.8; `web/` em Vite 7 + React 19 + Chakra) **instala e compila limpo no Node 24**. Os dois poréns de então — todo DAO falando com **Supabase**, e rotas stub no `web/` — foram resolvidos na Etapa 5. Hoje são **25 suítes / 159 testes** passando, os 112 originais entre eles, com 94,11% de statements cobertos.
- O par `dashboard` + `meme-stock-exchange` é de 2021: a sua investigação prévia (o `investigacao-memes.md`, que não está mais nesta pasta) já comprovou **por execução** que o build do front **falha no Node 24** — `ERR_PACKAGE_PATH_NOT_EXPORTED` no subpath `postcss/lib/tokenize`, por causa do `postcss-safe-parser` 5.0.2 travado no `yarn.lock` —, e que o backend exige PostgreSQL local, S3 e scraping ao vivo contra um site que pode ter mudado de layout.

---

## As etapas

### Etapa 0 — Empacotar a aplicação em Docker ✅
**Pergunta:** a aplicação sobe de forma reproduzível, e onde passa a morar o controle de "só pelo túnel"?

**Resultado:** sobe. `docker compose up -d` levanta dois containers:

- `api` — build multi-estágio, TypeScript compilado, `node:24-alpine`, usuário sem privilégio, **sem porta publicada**: só é alcançável pelo nginx, pela rede interna do compose.
- `web` — interface compilada servida por nginx, que também encaminha `/api` para a API. Isso dá **origem única** (front e API no mesmo endereço e porta), o que dispensa CORS e deixa **uma** superfície para bindar e provar.

**O achado que muda o projeto.** No macOS o Docker roda num VM, e o container **não enxerga as interfaces `utun` do host**. O bind exclusivo deixa de ser responsabilidade do `listen()` da aplicação e passa a ser da publicação de porta do Docker. O padrão do Docker (`-p 8443:80`) publica em `0.0.0.0` — exatamente o oposto do que este trabalho precisa. Por isso o `compose.yaml` torna o endereço explícito e o padrão é o loopback:

```
ports:
  - "${PUBLISH_IP:-127.0.0.1}:${PUBLISH_PORT:-8443}:80"
```

Na etapa da VPN, `PUBLISH_IP` passa a ser o IP do túnel. Nenhum esquecimento consegue expor o serviço na LAN.

**A prova, já feita, sem VPN.** Mesma pilha, mesma rede, mesmo instante; só o endereço de publicação mudou:

| `PUBLISH_IP` | loopback | pela LAN (`192.168.18.191`) | `lsof` no host |
| --- | --- | --- | --- |
| `127.0.0.1` | 200 | **recusado** | `127.0.0.1:8443 (LISTEN)` |
| `0.0.0.0` | 200 | **200** | `*:8443 (LISTEN)` |

Isso atribui a causa **ao bind**, e não ao roteador, ao isolamento de clientes do Wi-Fi ou à permissão de Rede Local do macOS. É o experimento A/B que a Etapa 6 exigiria, antecipado e já respondido.

**Pendências que isto revelou — ambas fechadas na Etapa 5:**

1. ~~**A camada de dados.**~~ Com Supabase de placeholder a API subia, mas `GET /api/students` devolvia `{"error":"TypeError: fetch failed"}`. **Resolvido:** armazém SQLite local, sem nuvem.
2. ~~**Três cartões vazios.**~~ O `web` não compilava: `TS6133` em `main-content.tsx:115`, porque o bloco que usava a variável `aluno` estava **comentado** (um `HStack` com `Avatar`, nome, tipo e horário — comentado quando o Chakra v3 mudou a API do `Avatar`). A correção mínima (`_aluno`) destravou o build e deixou a tela "Treinos de Hoje" com três cartões em branco. **Resolvido:** o bloco voltou com `Avatar.Root`/`Avatar.Fallback` do Chakra 3, exibindo iniciais locais, sem foto externa.

---

### Etapa 1 — Reconhecimento do console, sem configurar nada ✅
**Pergunta:** quais são os números e nomes **reais** do seu CloudConnexa? Hoje estou trabalhando com valores da documentação pública, que podem não ser os do seu plano.

**Quem faz:** você no console; eu monto o roteiro exato de onde clicar e o que anotar.

➡️ **O roteiro está em [`ETAPA-1-RECONHECIMENTO.md`](ETAPA-1-RECONHECIMENTO.md)**, com a tabela a preencher e as capturas a tirar. Ele também corrige três premissas desta seção — em especial, **são 5 seats e não 3**, o que devolve o Host Connector como plano B da Etapa 3, e a instrução sobre o MFA na Etapa 2 está invertida diante da retenção de 7 dias.

**A levantar:** nome do plano e limite de seats; se um conector consome seat; limite de devices por usuário; retenção de logs; valor da **WPC Subnet**; valor de **Topology**; se o **Shield** aparece no menu; se o **DNS Proxy** está ligado.

**Como se verifica:** uma tabela preenchida com os valores do *seu* ambiente.

**O que fica:** prints das telas `Settings → WPC`, `Settings → DNS`, `Shield` e da página de assinatura. Já servem ao Cap. 1.

**Por que primeiro:** a WPC Subnet é o filtro que todo o resto usa para achar o túnel. Se ela não for `100.96.0.0/11`, meus scripts estariam caçando a faixa errada.

---

### Etapa 2 — Os três usuários e o MFA ✅
**Pergunta:** o segundo fator realmente barra o acesso?

**Quem faz:** você cria os usuários e faz o enrollment nos 3 dispositivos; eu preparo a checklist de evidências.

➡️ **O roteiro está em [`ETAPA-2-USUARIOS-MFA.md`](ETAPA-2-USUARIOS-MFA.md).**

**Ponto fino:** desabilitar "trusted devices", senão o segundo fator deixa de ser pedido nos testes seguintes e a evidência fica fraca. Confirmado na documentação: o `Allow Trusted Devices` dispensa o segundo fator por **30 dias**, mais do que todo o prazo restante.

**Ponto fino 2, corrigido:** ~~gerar a falha de MFA logo depois de ativar~~ — com retenção de 7 dias, um evento gerado hoje não existe mais em 10/12. A falha deliberada fica para a janela de **03/12 a 10/12**, e a captura é feita **na mesma sessão** em que o evento é gerado.

**Ponto fino 3, resolvido em 26/11:** o 2FA é um interruptor único para toda a WPC, mas governa só o método **CloudConnexa Username & Password**. A conta do Owner é **Linked Google Account** — a aba `My Account → Security & Privacy` não oferece senha nem segundo fator próprios, apenas remete ao Google. Ligar o interruptor dá TOTP aos dois usuários novos e **não toca no login do Admin**. ~~O risco de lockout~~ não existe.

**A decisão do Cap. 1 (caminho A):** o Admin permanece sendo o Owner, com **MFA federado ao Google**. A evidência fica com duas naturezas, e a cadeia que a sustenta tem três elos: o CloudConnexa delega a autenticação ao Google (provado pela captura da aba Security & Privacy), o Google exige o segundo fator, logo não há entrada que o dispense. É identidade federada com MFA no provedor — material direto para a Reflexão Final.

**Resultado (26/11).** Os três usuários existem no grupo `Default`, o `Two-Factor
Authentication` está `Active` com `Allow Trusted Devices` `Inactive`, e a matriz de
evidências do Cap. 1 está preenchida **nas duas colunas**. A captura canônica do "é exigido"
é o OpenVPN Connect em `DISCONNECTED` ao lado do desafio TOTP no navegador; a do Admin é a
cadeia de cinco telas que termina no callback com `iss=https://accounts.google.com` na barra
de endereço.

**Um desvio que quase custou a Etapa 3:** o primeiro Mac a entrar no túnel foi o Mac mini,
sob o `usuario2`, e não a máquina que hospeda a aplicação. Corrigido sem apagar dispositivo
nenhum — o MacBook Pro entrou sob o Admin, usando a vaga que a remoção do iOS havia
liberado.

**Três descobertas que o roteiro não previa**, todas detalhadas no documento da etapa:

- o grupo `Default` está com **`Connect Auth: On prior auth timeout`** — é por isso que o
  segundo fator não é pedido a cada reconexão, e não por falha nem por trusted devices;
- o Audit Log classifica falhas por **porta de entrada**, não por causa: `Admin Portal`,
  `Client` e `User Portal Login Failure`, sem nenhum tipo específico de MFA. O Cap. 4 deve
  assumir essa limitação;
- **ligar o 2FA não é auditado** — `Entity Type = Settings Configuration` não retorna nada
  nos últimos 7 dias. O log cobre CRUD de entidades e logins, não configuração.

**O que fica:** Cap. 1 inteiro, menos a falha de MFA — janela de 03/12 a 10/12.

---

### Etapa 3 — A pergunta que pode matar o projeto ✅
**Pergunta:** dois Connect Clients conseguem se ver? O Usuário1 alcança o IP de túnel do Admin?

**Resultado (26/11): sim, e por dois caminhos de rede distintos.** O Admin hospeda a
aplicação em `100.96.1.4`. O `usuario2`, do Mac mini (`100.96.1.3`), abriu
`http://100.96.1.4:8443`; o `usuario1`, do iPhone (`100.96.1.2`) **em 5G**, abriu a mesma
URL — e nessa não cabe alegar rede local compartilhada, porque o pacote saiu pela operadora.
Com a VPN desconectada, quinze minutos depois e no mesmo 5G, a URL falha. O par está em
`capturas/etapa-3/`.

**Nenhum Access Group foi gasto.** O `Full Mesh` entregou o que a tela prometia, e é por
isso que a Topology não pode ser alterada daqui em diante. O plano B do Host Connector não
foi necessário.

**Quem faz:** você conecta dois dispositivos; eu digo exatamente o que rodar.

**Pré-requisito descoberto na Etapa 1:** o **Mac não está inscrito** como dispositivo, e a única vaga do Owner está ocupada por um iOS. Sem resolver isso na Etapa 2, não há como conectar ao túnel a máquina que hospeda o ativo — e esta etapa não roda.

**Como se verifica:** `ping` do Usuário1 para o IP de túnel do Admin. Diagnóstico por camada, nessa ordem: `ping` → `nc -vz` → `curl`. Se o `ping` não passa, o problema é política no console, não código.

**O risco caiu muito (Etapa 1, 26/11).** A Topology da sua WPC é **Full Mesh**, e a própria tela declara: *"Full Mesh disables Access groups and allows full access between all connected resources."* Não é prova — prova é o `ping` passando —, mas o risco deixou de ser "a arquitetura pode não se sustentar" e virou "falta executar". Também não precisamos gastar nenhum dos 2 Access Groups, e não há nada a configurar antes de conectar.

**Se falhar:** ajustar Topology/Access Group. ~~Não há saída por Host Connector~~ — há: são **5 seats**, e Admin + Usuário1 + Usuário2 + o conector atual somam 4, sobrando um. O plano B é um Host Connector; o plano C, demonstrar um usuário por vez e documentar a restrição.

**Por que antes do código:** se isso não funcionar, a arquitetura peer-to-peer do enunciado não se sustenta e todo o resto muda.

---

### Etapa 4 — O ativo mínimo: provar o bind, e nada mais ✅
**Pergunta:** um serviço bindado só no IP do túnel fica de fato invisível fora dele?

**Resultado (26/11): sim.** Não foi preciso cair para um servidor mínimo — a própria
aplicação serviu. Com `PUBLISH_IP=100.96.1.4` o `lsof` mostra `TCP 100.96.1.4:8443 (LISTEN)`
e a coleta dá loopback `000`, LAN `000`, túnel `200`, com o canário respondendo `200` pelos
três caminhos no mesmo instante.

**O par de túnel, separado por 24 segundos, é a prova melhor que a etapa pedia.** Variando
só o bind, com a VPN ligada nas duas coletas:

| `PUBLISH_IP` | loopback | LAN | túnel |
| --- | --- | --- | --- |
| `127.0.0.1` | 200 | 000 | **000** |
| `100.96.1.4` | 000 | 000 | **200** |

A primeira linha é o achado menos óbvio do trabalho: **a máquina estava dentro da VPN e a
aplicação continuava inalcançável pelo túnel.** Estar conectado não expõe nada; quem decide
a superfície é o endereço em que o processo escuta. Detalhes em
`evidencias/isolamento/README.md`.

**Quem faz:** eu escrevo; você confere o resultado.

**O que é:** com a Etapa 0 feita, isto encolheu bastante. O mecanismo já está provado em bancada; falta provar **através do túnel**, com `PUBLISH_IP` igual ao IP do túnel e um segundo dispositivo do outro lado. Se algo der errado, aí sim cai-se para um servidor mínimo para isolar a variável.

**Como se verifica:** `lsof` mostrando o socket **só** no IP do túnel e não em `*`; `curl` do próprio Mac pelo IP de LAN sendo recusado; `curl` do Usuário1 pelo túnel respondendo 200.

**Ponto fino:** aqui entra o **canário** — um segundo serviço deliberadamente aberto em `0.0.0.0`. Se o Usuário1 alcança o canário pela LAN e não alcança o nosso, a causa é o bind. Sem o canário, qualquer avaliador pode dizer "você só provou que a rede não passava".

**Ferramentas, prontas e testadas em bancada (26/11):**

| Script | O que faz |
| --- | --- |
| `scripts/tunel.sh` | Acha a `utun` do CloudConnexa pelo IPv4 dentro da faixa da WPC — as seis da Apple não têm IPv4 e se excluem sozinhas. `--detalhe` mostra o descarte de cada uma; `--bind PORTA` compara o IP bindado com o IP atual do túnel e **detecta o socket zumbi**. |
| `scripts/evidencia-isolamento.sh` | Sobe o canário numa porta alta aleatória, testa aplicação e canário contra loopback, LAN e túnel no mesmo instante, grava `lsof` e o inventário das `utun`, e **escreve o próprio veredito**. Derruba o canário no `trap`, inclusive se interrompido. |

A faixa padrão (`100.96.0.0/11`) é um valor que a Etapa 1 ainda vai confirmar; até lá, `WPC_SUBNET=<faixa> ./scripts/tunel.sh` sobrescreve.

Os dois ramos do veredito já foram exercitados sem VPN, trocando só o `PUBLISH_IP`: com `127.0.0.1` dá *isolamento comprovado* (canário 200 pela LAN, aplicação 000); com `0.0.0.0` dá *a aplicação respondeu pela LAN*. O que falta é rodar com o túnel de pé.

---

### Etapa 5 — Trocar o mínimo pela aplicação de verdade ✅ *(em bancada; falta pelo túnel)*
**Pergunta:** o `gym-app` sobe sob as mesmas condições, sem depender de nuvem?

**Resultado:** sobe, e sem nuvem nenhuma. A troca da camada de dados coube em duas linhas — `services/supabase.ts` passou a reexportar um armazém SQLite local (`node:sqlite`, sem dependência nativa) — e **os sete DAOs não foram tocados**: o adaptador implementa as cinco cadeias que eles usam. O banco mora no volume `dados-api`, com arquivo `0600`, e sobrevive a `docker compose restart`.

**O que entrou junto, por decisão sua: o antes e depois de segurança.** A aplicação deixou de ser casca. Hoje tem login com sessão (JWT HS256 em cookie `HttpOnly`/`SameSite=Strict`, 15 min, revogável no logout), dois perfis com escopo por vínculo, CRUD completo de alunos e o endurecimento do que já existia. Tudo medido em `gym-app/SEGURANCA.md`, com evidências em `gym-app/evidencias/depois/` e o estado anterior preservado em `capturas/antes/`.

Conferido por fora, contra a pilha rodando:

| Teste | Antes | Depois |
| --- | --- | --- |
| `GET /api/students` sem credencial | `500` com `TypeError: fetch failed` | **`401`** `Autenticação necessária.` |
| Cabeçalhos | `X-Powered-By`, `Access-Control-Allow-Origin: *` | ambos ausentes; CSP, `nosniff`, `no-store` |
| Aluno lista alunos | n/a | **1 ficha** — a dele |
| Aluno pede ficha alheia | n/a | **`404`** — e não `403`, que confirmaria a existência |
| Aluno cria ficha | n/a | **`403`** |
| Corpo inválido | `500` | **`400`** com o campo |
| 6 logins errados seguidos | n/a | `[401,401,401,401,401,` **`429`** `]`, `Retry-After: 900` |

**Por que isto importa para o relatório.** Não é exigência do enunciado — ele trata a aplicação como o ativo, com a segurança na rede e na identidade. É o que dá substância à **Reflexão Final**: a VPN controla *como chegar*, não *quem pode ler o prontuário de quem*. Com o "antes" preservado em git, o argumento é demonstrado em vez de dissertado.

**Ressalva honesta:** a validação roda **antes** da autorização. Um aluno com corpo inválido recebe `400` com o nome do campo faltante, e só com corpo válido chega ao `403` — quem não pode escrever ainda mapeia o schema. É pequeno, mas se a banca perguntar sobre menor privilégio, a resposta certa é essa.

**O que falta (quase nada).** A tela de **login** já abriu pelo túnel, no Mac mini e no
iPhone — `capturas/etapa-3/`. Resta entrar de fato e capturar a **tela de alunos** carregada
no navegador do Usuário1, pelo túnel. São dois minutos.

O acesso **pelo nome interno** continua pendente, e depende de uma decisão que ainda não foi
tomada: o nome não existe, tudo é por IP. Isso amarra com o DNS Records da WPC e com a
decisão 3 sobre TLS.

---

### Etapa 6 — As provas de isolamento completas
**Pergunta:** a aplicação é inacessível pela LAN **e** pela internet pública?

**Quem faz:** nós dois — eu os scripts, você os testes do celular em 4G e os prints do roteador.

**Como se verifica:** matriz A/B (bind promíscuo × bind no túnel × pf carregado) com o canário em todas as linhas; Port Forwarding/UPnP/DMZ desabilitados na tela do roteador; teste externo contra o **seu próprio** IP público com controle positivo. Nada de scanner de terceiros — não é auditável e esbarra em termos de uso.

---

### Etapa 7 — Shield ⬅️ **o gargalo agora**
**Pergunta:** a filtragem ocorre **apenas** com o túnel ativo?

**Um medo saiu da mesa (26/11).** O painel `See What Changes` lista o que o plano gratuito
tira — seats, API pública, log streaming, LDAP/SAML, múltiplos métodos de autenticação — e
**o Cyber Shield não está na lista**. A Etapa 7 sobrevive à queda. Evidência em
`capturas/etapa-2/08-plano-gratuito-perdas.png`.

**Como se verifica:** o mesmo roteiro de `dig`/`curl` rodado duas vezes, com e sem VPN, mais um domínio de controle que deve continuar funcionando nos dois estados. Antes de qualquer captura: DoH do navegador e Private Relay desligados.

**⚠️ Risco levantado na Etapa 1: o grupo `Default` está com `Internet Access: Split Tunnel On`.** Com split tunnel, só o tráfego destinado à WPC entra no túnel — a navegação comum sai pela internet normal. O `Traffic Filtering` declara que *"inspects tunneled traffic"*, então o IDS/IPS provavelmente **não vê** o tráfego da demonstração.

O `Domain Filtering` é outra história: ele age no DNS, e depende de o cliente continuar usando o resolvedor do CloudConnexa mesmo em split tunnel. Pode funcionar. **Não assuma nenhum dos dois** — verifique antes de montar as capturas.

A correção, se necessária, é trocar o grupo para **Full Tunnel**, e isso tem que ser feito **perto da demonstração**, não antes: full tunnel manda todo o tráfego por São Paulo e muda o comportamento de rede da máquina enquanto estiver ligado.

**Ordem sugerida:** ligar o Shield → testar com split tunnel → se o IDS/IPS não registrar nada, trocar para full tunnel e repetir. A diferença entre os dois é, ela própria, material para o relatório: mostra que a inspeção depende de o tráfego atravessar o túnel.

---

### Etapa 8 — Auditoria e correlação
**Pergunta:** dá para amarrar um mesmo instante nos três registros — CloudConnexa, Shield e a aplicação?

**Como se verifica:** uma tabela com as três linhas do mesmo evento. É a correlação que demonstra maturidade; print isolado não demonstra.

---

### Etapa 9 — Relatório
LaTeX com abntex2 (já instalado), diagrama vetorial, os 4 capítulos na numeração do enunciado e a reflexão sobre Zero Trust. As evidências entram por inclusão de arquivo, não copiadas à mão — reexecutar os scripts e recompilar atualiza o PDF.

---

## Decisões ainda abertas

1. ~~Versionar esta pasta com git?~~ **Resolvido:** a pasta é o repositório `sobucki/trabalho-ciberseguranca`, e o `gym-app` entrou nele como código normal (ver `gym-app/ORIGEM.md`). Fica o cuidado permanente: a CA da disciplina em `../certificados/` tem chaves privadas em claro, e nada de `*.key`, `*.pem` ou `.env` pode entrar neste repo.
2. ~~**A aplicação.**~~ **Resolvido na Etapa 5:** a camada de dados virou um armazém SQLite local, não o Supabase. A demonstração não depende de internet nem de conta de terceiro no momento em que não pode falhar.
3. **TLS na própria aplicação.** Hoje o transporte é HTTP puro e o cookie de sessão vai com `COOKIE_SECURE=false`. Existe a CA da disciplina em `../certificados/`: dá para emitir um certificado para o nome interno e ligar TLS no nginx, o que permitiria `COOKIE_SECURE=true` e HSTS. **Não é exigido** — o túnel já cifra o transporte —, mas é pergunta previsível de banca. Decidir depois da Etapa 7, quando o nome interno estiver definido.
4. **Equipe.** O enunciado permite grupos de até 3. Isso muda quem opera os dispositivos nas Etapas 3 e 6.

---

## Estado

*Atualizado em 26/11/2026, ao fim da sessão que executou as Etapas 2 a 4.*

| Etapa | Situação |
| --- | --- |
| 0. Empacotamento em Docker | **concluída** |
| 1. Reconhecimento do console | **concluída** — Full Mesh, DNS Proxy ligado, WPC `100.96.0.0/11` |
| 2. Usuários e MFA | **concluída** — menos a falha de MFA, que é de dezembro |
| 3. Device-to-device | **concluída** — Full Mesh confirmado por dois caminhos de rede |
| 4. Ativo mínimo | **concluída** — par de bind com a VPN ativa, com canário e `lsof` |
| 5. Aplicação de verdade | **quase** — falta a tela de alunos logada, pelo túnel |
| 6. Provas de isolamento | aguardando — rigor extra: IP público e roteador |
| 7. Shield | **o gargalo** — nada feito, e é um capítulo inteiro |
| 8. Auditoria | aguardando — depende da 7 |
| 9. Relatório | aguardando — nada escrito |

### Contra as sete exigências do enunciado

| # | Exigência | Estado |
| --- | --- | --- |
| 1 | 3 usuários com MFA obrigatório | ✅ Cap. 1 completo |
| 2 | Aplicação como ativo crítico na máquina do Admin | ✅ o Admin hospeda em `100.96.1.4` |
| 3 | Aceita conexão só pelo IP do túnel | ✅ par de bind + `lsof` |
| 4 | Sem VPN inacessível; com VPN os dois usuários acessam | ✅ os dois acessaram; a 6 acrescenta rigor |
| 5 | **Shield: ≥2 categorias + facebook/instagram/tiktok** | ❌ **não começado** |
| 6 | Logs: conexões, falhas de MFA, eventos do Shield | 🔶 só conexões |
| 7 | Capa, diagrama, 4 capítulos, reflexão | ❌ não começado |

### A ordem daqui para a frente

1. **Explorar o Shield agora**, mesmo que as capturas definitivas fiquem para depois.
   Descobrir se o Domain Filtering funciona em **split tunnel** muda o planejamento das
   últimas duas semanas — e a troca para Full Tunnel, se for necessária, tem que acontecer
   perto da demonstração, não antes.
2. **A falha de MFA**, entre 03/12 e 10/12, com a captura na mesma sessão do evento.
3. **Etapa 8**, que só existe depois que houver eventos do Shield para correlacionar.
4. **Etapa 9**, o relatório — o maior bloco de trabalho restante, e o único que não depende
   de mais nenhuma descoberta técnica.
