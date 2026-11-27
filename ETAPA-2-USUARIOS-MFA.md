# Etapa 2 — Os três usuários e o MFA

**Pergunta desta etapa:** o segundo fator realmente barra o acesso?
**Resposta: sim, e está capturado.** Etapa executada em 26/11/2026.

Esta foi a primeira etapa que **alterou** o console. Saiu quase como planejada — com um
desvio no Passo 2 que quase custou a Etapa 3, e com três descobertas que o roteiro original
não previa.

---

## O que foi alterado no console

Quatro escritas, nesta ordem:

| # | Alteração | Resultado |
| --- | --- | --- |
| 1 | `Settings → User Authentication` → `Two-Factor Authentication` Off → On | `Active`. `Allow Trusted Devices` permaneceu `Inactive` |
| 2 | `Users → Add User`: `usuario1`, grupo `Default`, convite para `sobucki+u1@gmail.com` | criado; o `+` do Gmail foi aceito |
| 3 | Idem: `usuario2`, `sobucki+u2@gmail.com` | criado |
| 4 | `Users → Devices` → apagado `device_1794530924901` (iOS do Owner) | certificado revogado, vaga do Owner liberada |

Topologia, DNS Proxy, limite de dispositivos, `Internet Access` do grupo `Default`, Shield e
o conector existente **não foram tocados**. Nenhuma falha de login foi gerada de propósito.

---

## Passo 1 — Qual é o segundo fator do Admin ✅

Verificado no console, só leitura. Evidência em `capturas/etapa-2/00-my-account-seguranca.jpg`.

`My Account → Security & Privacy` contém **apenas isto**:

| Seção | Conteúdo |
| --- | --- |
| Change Password | *"You may change your password under the Google Account Settings."* + botão `Go to Google Account ↗` |
| Passwordless Authentication | *"You can set up passwordless authentication under your Google Account Settings."* — botão `Set up` **desabilitado** |

**Não existe opção de Two-Factor Authentication para o Owner.** Tudo é delegado ao Google.

Isso fecha a pergunta: o interruptor de `Settings → User Authentication` governa o método
**CloudConnexa Username & Password**, que a conta do Owner não usa. Ligá-lo deu TOTP aos
dois usuários novos e não tocou no login do Admin — confirmado na prática, o console seguiu
acessível o tempo todo.

**Decisão tomada: caminho A.** O Admin é o Owner, com MFA federado ao Google.

### Uma contradição aparente que a captura `00c` resolve

A lista `Users` mostra, na coluna `Authentication` do Owner, o valor **`CloudConnexa`** — o
que, lido sozinho, contradiz a tese da delegação.

A aba `Authentication` do próprio Owner desfaz isso, e foi capturada em
`capturas/etapa-2/00c-owner-authentication.png`:

> *"CloudConnexa Username & Password and OAuth (Google, Microsoft) are managed in My Account
> for the Owner."*

**Cite essa captura no Cap. 1.** A coluna da lista, sozinha, trabalha contra o argumento.

### A cadeia de três elos

1. **O CloudConnexa delega a autenticação do Owner ao Google** — `00-my-account-seguranca.jpg`
   e `00c-owner-authentication.png`.
2. **O Google exige o segundo fator** — `00b-google-2sv.png`, mostrando `Authenticator`,
   chave de acesso, Solicitação do Google e telefone cadastrados.
3. **Logo, não há caminho até o CloudConnexa que não passe por um segundo fator.**

O MFA não deixa de ser obrigatório por ser imposto um nível acima. É **identidade federada
com MFA no provedor** — padrão Zero Trust corrente, não concessão. Rende na Reflexão Final
um parágrafo que a simetria não renderia: o segundo fator pode viver fora do serviço que o
exige, desde que o serviço confie no provedor e **não aceite outro caminho de entrada**.

### O handoff, capturado em janela anônima

O elo 1 deixou de ser inferência e virou imagem. Duas capturas em sequência, sem sessão
prévia:

| # | Captura | URL na barra de endereço | O que mostra |
| --- | --- | --- | --- |
| 1 | `00b1-login-admin-cloudconnexa.png` | `myaccount.openvpn.com/signin/cvpn/rsobuckiupf/username` | *"rsobuckiupf.openvpn.com — Provide email/username to continue"* |
| 2 | `00b2-login-admin-google.png` | **`accounts.google.com/v3/signin/identifier`** | *"Fazer Login com o Google — **Prosseguir para openvpn.com**"* |
| 3 | **`00b3-admin-2sv-google.png`** | `accounts.google.com/v3/signin/challenge/pk/presend` | **"Use sua chave de acesso para confirmar que é você"** + **"Verificação em duas etapas"**, com `91075@upf.br` |
| 4 | `00b4-admin-consentimento-google.png` | `accounts.google.com/signin/oauth/id` | *"Você está fazendo login novamente em **openvpn.com**"* |
| 5 | `00b5-admin-callback-oauth.png` | `rsobuckiupf.openvpn.com/status?state=CVPN&**iss=https://accounts.google.com**&code=…` | o console aberto, com o Owner na barra lateral |

Pedi para entrar no CloudConnexa e o Google atendeu, nomeando o `openvpn.com` como a parte
confiante. A delegação acontece na segunda tela, não na primeira.

**A captura 3 é a que converte "existe" em "exigido".** A `00b-google-2sv.png` mostra os
fatores *cadastrados* na conta; a `00b3` mostra o Google **cobrando um deles**, com o rótulo
"Verificação em duas etapas" na própria tela, no meio do caminho que leva ao console. Em
janela anônima, sem sessão prévia — é por isso que o desafio apareceu.

**A captura 5 fecha o circuito no nível do protocolo.** A URL de retorno carrega
`iss=https://accounts.google.com` e um `code` de autorização: a sessão no console foi
emitida contra uma asserção do Google, e isso está legível na barra de endereço. É OAuth/OIDC
visível a olho nu, melhor do que qualquer descrição em prosa.

> Dois detalhes para não serem perguntados primeiro: o `code` da URL é de uso único e já foi
> resgatado quando a página carregou — está gasto. E na `00b3` o campo *"Não perguntar
> novamente neste dispositivo"* aparece **marcado**: é o equivalente Google do
> `Allow Trusted Devices`, inofensivo aqui porque a janela anônima descarta o perfil ao
> fechar. A simetria entre os dois mecanismos rende um bom parágrafo na Reflexão Final.

E há um detalhe que fortalece o argumento: o login do console é **username-first**. Uma
porta só, e o provedor é escolhido depois, pela identidade — `usuario1` vai para senha do
CloudConnexa + TOTP, `91075@upf.br` vai para o Google. Isso responde direto à objeção *"o
MFA do Admin não é imposto pelo CloudConnexa"*: é o CloudConnexa quem decide para onde
mandar, e ele não oferece nenhum caminho que dispense o segundo fator.

> **Ressalva sobre a `00b`:** a captura não mostra a qual conta pertence. Para o elo 2
> resistir a um leitor rigoroso, vale refazê-la com o e-mail `upf.br` visível.

### A matriz de evidências do Capítulo 1 — estado atual

| Usuário | Método | MFA **existe** | MFA é **exigido** |
| --- | --- | --- | --- |
| **Admin** (Owner) | Google OAuth | `00-my-account-seguranca.jpg` + `00c-owner-authentication.png` + `00b-google-2sv.png` | ✅ `00b1` → `00b2` → **`00b3-admin-2sv-google.png`** → `00b4` → `00b5` |
| `usuario1` | CloudConnexa + TOTP | `05e-audit-log-2fa-usuario1.png` (evento `Configured 2FA With Authenticator App`) | ✅ `04c`, `04d`, `04e`, `04f` |
| `usuario2` | CloudConnexa + TOTP | `05d-audit-log-2fa-usuario2.png` | ✅ `04`, `04b`, `04g` |

A captura canônica é **`04-mfa-no-connect.png`**: o OpenVPN Connect em `DISCONNECTED` com o
aviso *"Authentication Needed — Please proceed with authentication in your system browser"*,
ao lado do navegador em `auth.openvpn.com/signin/cvpn/rsobuckiupf/challenge` pedindo o
código. **Não existe túnel enquanto o código não for digitado** — é a coluna da direita em
uma imagem só.

Detalhe de arquitetura que vale um parágrafo: o Connect **não pede a credencial dentro do
app**, delega ao navegador do sistema (`fromSso=true` na URL de retorno). É o mesmo
mecanismo que manda o Owner para o Google — o CloudConnexa não autentica ninguém sozinho.

---

## Passo 2 — A vaga do Mac ⚠️ saiu diferente do planejado

O plano era: apagar o iOS do Owner e inscrever **o Mac que hospeda a aplicação** sob o
Admin. A remoção foi feita, e a vaga ficou livre (`03b`, `03c`).

**Mas o Mac que entrou primeiro no túnel foi o Mac mini, sob o `usuario2`** — e o Mac mini
não é a máquina que hospeda a aplicação. O host é o MacBook Pro, onde está o repositório e
os containers. Resultado: por um intervalo, o ativo crítico estava fora da WPC e a Etapa 3
não tinha como ser produzida.

Corrigido ainda na mesma sessão, **sem apagar dispositivo nenhum**, porque a vaga do Owner
continuava livre: o MacBook Pro foi inscrito sob o Admin. Evidência em
`capturas/etapa-2/09-admin-no-tunel.png`.

### Distribuição final

| Usuário | Dispositivo | IP de túnel |
| --- | --- | --- |
| **Admin** (Owner, `91075@upf.br`) | MacBook Pro, macOS Tahoe 26.6.2 — **hospeda a aplicação** | `100.96.1.4` |
| `usuario1` | iPhone, iOS 26.6.2 | `100.96.1.2` |
| `usuario2` | Mac mini, macOS Sequoia 15.7.3 | `100.96.1.3` |

Três dispositivos, três usuários, um para cada — dentro do `Max Devices Per User: 1`.
Inventário em `07-dispositivos-por-usuario.png` e `01c-tres-dispositivos-online.png`
(este em `capturas/etapa-3/`).

### O limite de dispositivos, documentado

O `Add Device` desabilitado, com o tooltip *"Max Devices Per User limit is reached. Check the
Primary User Group or Settings > Users to update it."*, está em `01-limite-dispositivos.png`.
O valor explícito — `Default Max Devices Per User: Devices: 1` — está em
`01b-limite-dispositivos-settings.png`. **O limite não foi aumentado**, como o roteiro
determinava.

> Resíduo conhecido: o perfil do Owner permaneceu instalado no iPhone, visível na captura
> `capturas/etapa-3/02b-vpn-desconectada-iphone.png`. É o arquivo do `device_1794530924901`
> que foi apagado — certificado revogado, inofensivo. Serve de exemplo de que revogar no
> servidor não remove nada do cliente: o artefato continua lá, inútil porque a confiança foi
> cortada do outro lado.

---

## Passo 3 — O 2FA ✅

`Two-Factor Authentication`: **`Active`**. `Allow Trusted Devices`: **`Inactive`**.
Capturas: `02-2fa-ligado.png` (estado salvo) e `02a-confirmacao-2fa.png` (o diálogo
`Two-Factor Authentication: Off → On`).

**A tela não funciona como o roteiro descrevia.** Não existe botão `Update`: o próprio
toggle dispara o diálogo `Confirm User Authentication Settings Update`, e é o `Confirm` que
grava. Para sair do modo de edição, `Go Back`.

Também vale registrar: `Allow Trusted Devices` fica **cinza e inoperante** enquanto o 2FA
está desligado. Só se torna clicável depois — e continuou `Inactive`.

---

## Passo 4 — Os dois usuários ✅

`usuario1` e `usuario2`, role `Member`, grupo `Default`, com convite por e-mail.
`03-tres-usuarios.png`.

**O truque do `+` do Gmail funcionou.** O console confirmou o envio para
`sobucki+u1@gmail.com` e `sobucki+u2@gmail.com`.

**O formulário não tem campo de e-mail.** A identidade é o `Username`; o campo `Email` só
aparece — e vira obrigatório — quando se marca `Send invitation email`. O `Role` começa em
`Member`.

---

## Passo 5 — Os três dispositivos ✅

Os dois usuários inscreveram o TOTP e conectaram. O Audit Log registra a sequência completa,
com segundos:

| Hora UTC | Evento | Usuário |
| --- | --- | --- |
| 23:44:13 | `Configured 2FA With Authenticator App` | `usuario1` |
| 23:44:14 | `Client Login` | `usuario1` |
| 23:44:18 | `Created Device` `device_1795736657935` | `usuario1` |
| 23:44:19 | `Downloaded Profile` (certificado `2bbe16`) | `usuario1` |
| 23:45:09 | `Client Login` — 55 s depois, **sem novo fator** | `usuario1` |

`05e-audit-log-2fa-usuario1.png` e `05d-audit-log-2fa-usuario2.png`.

---

## Descoberta — por que o MFA não é pedido a cada reconexão

A última linha da tabela acima é um reconectar que **não** pediu o código. Não é falha nem
`Allow Trusted Devices`: o grupo `Default` está com

> **`Connect Auth: On prior auth timeout`**

O túnel é autenticado pelo **certificado** do perfil; o `Connect Auth` decide se, e quando,
o cliente além disso pede as credenciais da conta. Nesse modo, só depois que a autenticação
anterior expira. As opções são três — `No`, `On prior auth timeout`, `Every time` —
capturadas em `06-connect-auth.png` e `06b-connect-auth-opcoes.png`.

O console não exibe esse prazo em lugar nenhum. O `Connection Timeout: 24h` de
`Settings → Users` é outro parâmetro: diz quanto tempo uma conexão dura antes de cair, não
quando a credencial expira.

**Não foi alterado.** Trocar para `Every time` forçaria o segundo fator em toda conexão e
daria um argumento mais forte ao Cap. 1 — fica como opção, se a demonstração pedir.

---

## A incerteza do Cap. 4 — respondida, e a resposta é incômoda

O filtro `Operation Type` do Audit Log expõe o vocabulário completo de eventos sem precisar
provocar nenhuma falha. Três conclusões, em `05-audit-log-tipos-falha.png`,
`05b-audit-log-eventos.png` e `05c-audit-log-sem-settings.png`:

**1. As falhas são classificadas por porta de entrada, não por causa.** Existem exatamente
três: `Admin Portal Login Failure`, `Client Login Failure`, `User Portal Login Failure`.
Nenhum tipo de operação menciona MFA, 2FA ou TOTP entre as falhas — buscando "2FA" o único
resultado é `Configured 2FA With Authenticator App`, que é a *inscrição*.

Pelo vocabulário, **o produto não distingue senha errada de código TOTP errado**: as duas
cairiam em `Client Login Failure`. Resta a hipótese de o campo `Event Details` trazer o
motivo em texto livre, o que só um evento real revela — e esse é o da janela de 03/12 a
10/12. **Escreva o Cap. 4 assumindo a limitação**; se o `Event Details` surpreender, melhora
depois.

**2. O log registra bem o resto.** `Created User`, `Invited User` (com o e-mail),
`User Added to Primary Group`, `User Status Changed: Created → Activated`, `Created Device`,
`Downloaded Profile` (com número de série do certificado), `Deleted Device`, `Client Login`,
`Admin Portal Login` — cada um com horário UTC, quem iniciou, IP público, user agent e
Request ID.

**3. Mas ligar o 2FA não aparece no Audit Log.** Filtrando `Entity Type = Settings
Configuration` nos últimos 7 dias: *"Nothing found"*. E não existe Entity Type contendo
"auth". **A troca de uma política de segurança não é auditada** — o log cobre CRUD de
entidades e logins, não configuração. É uma limitação relevante e honesta para o Cap. 4.

---

## Seats, e o que o plano gratuito tira

**O medidor conta usuários ativados, não criados.** Depois de criar os dois, `Seats in Use`
continuou em `2`; só foi para **`4`** (3 usuários + 1 conector) quando eles aceitaram os
convites. Com a queda para 5 seats, isso dá **4 de 5**, com um de folga.

O painel `See What Changes` lista o que se perde — `08-plano-gratuito-perdas.png`:

> Seats `100` → `5` · suporte prioritário 24-7 · SCIM e IPsec · **Multiple Authentication
> methods** · Log streaming para SIEM · LDAP e SAML · **Public API**

**O Cyber Shield não está na lista.** A Etapa 7 está de pé. O `Audit Log` também sobrevive —
o que sai é a API programática, não a página. `Multiple Authentication methods` é o recurso
de oferecer vários métodos simultâneos; o 2FA pertence ao método `CloudConnexa Username &
Password` e permanece.

---

## Como sei que a etapa terminou

| | |
| --- | --- |
| 1 | ✅ O segundo fator do Admin é o do Google, caminho A decidido |
| 2 | ✅ Verificação em Duas Etapas do Google capturada — ⚠️ sem mostrar a conta |
| 3 | ✅ `Two-Factor Authentication` ligado, `Allow Trusted Devices` inativo |
| 4 | ✅ Três usuários no grupo `Default`, 4 de 5 seats |
| 5 | ✅ **O MacBook Pro inscrito sob o Admin** — a Etapa 3 rodou |
| 6 | ✅ Os dois usuários novos com TOTP inscrito e usado |
| 7 | ✅ Matriz de evidências preenchida nas duas colunas, para os três usuários |

---

## O que ficou em aberto

1. **A falha de MFA de propósito**, na janela de 03/12 a 10/12, com a captura na mesma
   sessão do evento — a retenção é de 7 dias. **É o único item que o Cap. 1 ainda espera.**
2. *Dispensável:* refazer a `00b` com a conta visível. A `00b3` já mostra `91075@upf.br` ao
   lado do rótulo "Verificação em duas etapas", então a identificação da conta deixou de
   depender daquela captura.

---

## O que NÃO fazer daqui para a frente

- **Não gere a falha de MFA antes de 03/12.** Gerada hoje, some antes da entrega.
- **Não aumente o limite de dispositivos.**
- **Não marque `Allow Trusted Devices`.** Dispensaria o segundo fator por 30 dias.
- **Não mude a `Topology`.** O `Full Mesh` é o que faz um dispositivo alcançar o outro sem
  Access Group — comprovado na Etapa 3.
- **Não mude `Internet Access` do grupo `Default`** antes da Etapa 7.
