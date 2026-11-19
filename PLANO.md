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
- **O socket zumbi.** Se a VPN cair com a aplicação no ar, o socket de escuta **não morre e não emite erro**: o `lsof` segue mostrando `LISTEN` num IP que já não existe, e a aplicação parece saudável enquanto está inalcançável. Supervisão por "o processo está vivo?" não detecta isso. Quem detecta é comparar o IP bindado com o IP atual do túnel.
- O **macOS 15+ exige permissão de Rede Local (TCC)** para o terminal falar na LAN. Se estiver negada, o teste negativo "passa" pelo motivo errado e a conclusão fica inválida. Precisa de um canário para separar as causas.
- **DoH do navegador e iCloud Private Relay furam o Shield**: resolvem DNS fora do túnel e o site bloqueado abre. Têm que ser desligados antes de qualquer captura.

**CloudConnexa, da documentação oficial** (a confirmar no console na Etapa 1)
- Shield = **Domain Filtering** (43 categorias em 8 grupos; níveis Monitor Only, Basic, Safe Browsing, High Productivity, Custom) + **Domain Block List** (um domínio por linha, **já cobre subdomínios**) + **Traffic Filtering** IDS/IPS (9 categorias, severidades Critical/High/Medium; "inspeciona apenas tráfego tunelado").
- `Shield → Metrics` filtra por período, Domain/Traffic e Monitored/Blocked, com breakdown por usuário e **Export All Events to CSV**.
- `Settings → WPC` tem **Topology**, **WPC Subnet** (padrão `100.96.0.0/11`), Default Region. `Settings → DNS` tem **DNS Records**, **Default DNS Suffix**, **DNS Proxy**.
- **DNS Proxy ligado é pré-requisito** tanto dos DNS Records quanto do Domain Filtering.
- Pelas páginas de preço: no plano gratuito um "seat" é *um usuário ativado **ou** um conector*, com 1 device por usuário e retenção de logs de 7 dias. **Isso ainda não foi confirmado no seu console** — é a pergunta da Etapa 1.

**Sobre a aplicação**
- O `gym-app` (backend Express 5 + TS 5.8) **instala e compila limpo no Node 24**, tem 21 suítes / 112 testes passando, e seu `web/` (Vite 7 + React 19 + Chakra) também compila. Dois poréns: todo DAO fala com **Supabase** e o `web/` tem rotas stub.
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

**Pendências que isto revelou:**

1. **A camada de dados.** Com Supabase de placeholder a API sobe, mas `GET /api/students` devolve `{"error":"TypeError: fetch failed"}`. Nenhuma rota de dados funciona até a Etapa 5.
2. **Três cartões vazios.** O `web` não compilava: `TS6133` em `main-content.tsx:115`, porque o bloco que usava a variável `aluno` está **comentado** (um `HStack` com `Avatar`, nome, tipo e horário — provavelmente comentado quando o Chakra v3 mudou a API do `Avatar`). Apliquei a correção mínima (`_aluno`) com a causa anotada no código, para destravar o build. A tela "Treinos de Hoje" hoje mostra três cartões em branco. Restaurar aquele bloco é trabalho de UI e fica para decisão sua.

---

### Etapa 1 — Reconhecimento do console, sem configurar nada
**Pergunta:** quais são os números e nomes **reais** do seu CloudConnexa? Hoje estou trabalhando com valores da documentação pública, que podem não ser os do seu plano.

**Quem faz:** você no console; eu monto o roteiro exato de onde clicar e o que anotar.

**A levantar:** nome do plano e limite de seats; se um conector consome seat; limite de devices por usuário; retenção de logs; valor da **WPC Subnet**; valor de **Topology**; se o **Shield** aparece no menu; se o **DNS Proxy** está ligado.

**Como se verifica:** uma tabela preenchida com os valores do *seu* ambiente.

**O que fica:** prints das telas `Settings → WPC`, `Settings → DNS`, `Shield` e da página de assinatura. Já servem ao Cap. 1.

**Por que primeiro:** a WPC Subnet é o filtro que todo o resto usa para achar o túnel. Se ela não for `100.96.0.0/11`, meus scripts estariam caçando a faixa errada.

---

### Etapa 2 — Os três usuários e o MFA
**Pergunta:** o segundo fator realmente barra o acesso?

**Quem faz:** você cria os usuários e faz o enrollment nos 3 dispositivos; eu preparo a checklist de evidências.

**Ponto fino:** desabilitar "trusted devices", senão o segundo fator deixa de ser pedido nos testes seguintes e a evidência fica fraca.

**Ponto fino 2:** **gerar de propósito uma falha de MFA** logo depois de ativar. O Cap. 4 pede esse evento e a retenção de log pode ser curta — colher no fim seria tarde.

**Como se verifica:** um login que entra e um que é barrado, ambos no Audit Log.

**O que fica:** Cap. 1 inteiro.

---

### Etapa 3 — A pergunta que pode matar o projeto
**Pergunta:** dois Connect Clients conseguem se ver? O Usuário1 alcança o IP de túnel do Admin?

**Quem faz:** você conecta dois dispositivos; eu digo exatamente o que rodar.

**Como se verifica:** `ping` do Usuário1 para o IP de túnel do Admin. Diagnóstico por camada, nessa ordem: `ping` → `nc -vz` → `curl`. Se o `ping` não passa, o problema é política no console, não código.

**Se falhar:** ajustar Topology/Access Group. **Não há saída por Host Connector** se o plano contar conector como seat — Admin + Usuário1 + Usuário2 já ocupariam tudo. O plano B passa a ser demonstrar um usuário por vez e documentar a restrição.

**Por que antes do código:** se isso não funcionar, a arquitetura peer-to-peer do enunciado não se sustenta e todo o resto muda.

---

### Etapa 4 — O ativo mínimo: provar o bind, e nada mais
**Pergunta:** um serviço bindado só no IP do túnel fica de fato invisível fora dele?

**Quem faz:** eu escrevo; você confere o resultado.

**O que é:** com a Etapa 0 feita, isto encolheu bastante. O mecanismo já está provado em bancada; falta provar **através do túnel**, com `PUBLISH_IP` igual ao IP do túnel e um segundo dispositivo do outro lado. Se algo der errado, aí sim cai-se para um servidor mínimo para isolar a variável.

**Como se verifica:** `lsof` mostrando o socket **só** no IP do túnel e não em `*`; `curl` do próprio Mac pelo IP de LAN sendo recusado; `curl` do Usuário1 pelo túnel respondendo 200.

**Ponto fino:** aqui entra o **canário** — um segundo serviço deliberadamente aberto em `0.0.0.0`. Se o Usuário1 alcança o canário pela LAN e não alcança o nosso, a causa é o bind. Sem o canário, qualquer avaliador pode dizer "você só provou que a rede não passava".

---

### Etapa 5 — Trocar o mínimo pela aplicação de verdade
**Pergunta:** o `gym-app` sobe sob as mesmas condições, sem depender de nuvem?

**Quem faz:** eu; com uma decisão sua antes (ver decisões abertas).

**Como se verifica:** a tela de alunos abrindo no navegador do Usuário1, pelo nome interno, e o teste do projeto continuando verde.

---

### Etapa 6 — As provas de isolamento completas
**Pergunta:** a aplicação é inacessível pela LAN **e** pela internet pública?

**Quem faz:** nós dois — eu os scripts, você os testes do celular em 4G e os prints do roteador.

**Como se verifica:** matriz A/B (bind promíscuo × bind no túnel × pf carregado) com o canário em todas as linhas; Port Forwarding/UPnP/DMZ desabilitados na tela do roteador; teste externo contra o **seu próprio** IP público com controle positivo. Nada de scanner de terceiros — não é auditável e esbarra em termos de uso.

---

### Etapa 7 — Shield
**Pergunta:** a filtragem ocorre **apenas** com o túnel ativo?

**Como se verifica:** o mesmo roteiro de `dig`/`curl` rodado duas vezes, com e sem VPN, mais um domínio de controle que deve continuar funcionando nos dois estados. Antes de qualquer captura: DoH do navegador e Private Relay desligados.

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
2. **A aplicação.** O `gym-app` é a escolha técnica melhor, mas depende de resolver o Supabase. As opções são: reativar o projeto Supabase (depende de internet na hora da demonstração), ou substituir a camada de dados por um armazém local. Decidir na Etapa 5 — não bloqueia as Etapas 1 a 4.
3. **Equipe.** O enunciado permite grupos de até 3. Isso muda quem opera os dispositivos nas Etapas 3 e 6.

---

## Estado

| Etapa | Situação |
| --- | --- |
| 0. Empacotamento em Docker | **concluída** |
| 1. Reconhecimento do console | **próxima** |
| 2. Usuários e MFA | aguardando |
| 3. Device-to-device | aguardando |
| 4. Ativo mínimo | aguardando |
| 5. Aplicação de verdade | aguardando |
| 6. Provas de isolamento | aguardando |
| 7. Shield | aguardando |
| 8. Auditoria | aguardando |
| 9. Relatório | aguardando |
