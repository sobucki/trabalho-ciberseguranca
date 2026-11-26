# Etapa 1 — Reconhecimento do console, sem configurar nada

**Pergunta desta etapa:** quais são os números e nomes **reais** do seu CloudConnexa?

Até agora trabalhei com valores da documentação pública. Eles podem não ser os do seu
ambiente, e pelo menos três deles mudam decisões que já estão no `PLANO.md`.

---

## A regra única

**Não altere nada.** Nem um toggle, nem um campo, nem para "testar e voltar".

Isso não é zelo excessivo. No plano gratuito você tem **2 Access Groups** e **1 política
de Shield**. Não há espaço para tentativa e erro: uma configuração feita antes de conhecer
os limites é uma configuração feita às cegas, e desfazer no CloudConnexa nem sempre devolve
o estado anterior — trocar a Topology de Full Mesh para Custom, por exemplo, **corta o
acesso a tudo** até que os Access Groups existam.

Esta etapa é só leitura e captura. A configuração começa na Etapa 2.

---

## Antes de abrir o console

Você entra pelo endereço do seu **Cloud ID**, algo como `seunome.openvpn.com`. Não é o
`openvpn.net`.

Confirme no rodapé do menu lateral (o widget de conta) se você está como **Owner**. Só o
Owner vê assinatura e cobrança; um Administrator não vê. Se aparecer "Administrator", a
primeira pergunta da tabela fica sem resposta e precisamos saber disso agora.

Crie a pasta das capturas antes de começar, para não ir salvando em Downloads:

```bash
mkdir -p /Users/sobucki/Projects/sobucki/ciberseguranca/trabalho-final/capturas/etapa-1
```

Capture a tela inteira, com o menu lateral visível. O menu é o que prova que a tela é do
console, e não de um tutorial.

---

## O roteiro, tela por tela

### 1. A assinatura — `Account` / `Subscription`

No widget de conta, no rodapé do menu lateral.

**Ler:** o nome do plano; quantos seats o plano dá; quantos estão em uso; e — isto é o mais
importante da etapa — **se existe um teste do plano Premium em andamento e qual a data em
que ele termina**.

**Capturar:** `01-assinatura.png`

**Por quê:** toda conta nova do CloudConnexa começa com **14 dias de teste do Premium, com
100 seats**, e depois cai para o Starter com 5. Sua conta já existia em 19/11. Se o teste
começou ali ou antes, ele termina **por volta de 03/12 — antes da entrega em 10/12**.

Se você montar o ambiente agora contando com os números do teste, ele muda debaixo de você
na semana da entrega. A regra que vale a partir de hoje: **dimensione tudo para 5 seats**,
nunca para 100, mesmo que o console hoje mostre 100.

### 2. `Settings → WPC`

**Ler:**
- **Topology** — `Full Mesh` ou `Custom`
- **WPC Subnet** (a tela pode chamar de "VPN Subnets") — a faixa IPv4
- **Default Region**

**Capturar:** `02-settings-wpc.png`

**Por quê:** a WPC Subnet é o filtro que todo o resto usa. Esta máquina tem **6 interfaces
`utun` sem IPv4 nenhum** (Private Relay, Wi-Fi Calling), e o critério para achar o túnel do
CloudConnexa é "a `utun` **com** IPv4 dentro da faixa da WPC". Se a faixa não for
`100.96.0.0/11`, meus scripts estariam caçando o endereço errado.

A Topology decide a Etapa 3: em `Full Mesh` os Access Groups estão **desligados** e todo
mundo conectado se enxerga — que é o que o trabalho precisa, e de graça. Em `Custom`, o
acesso entre dispositivos só existe se um Access Group disser que existe.

### 3. `Settings → DNS`

**Ler:**
- se o **DNS Proxy** está ligado — fica dentro de `Advanced Configuration`
- se há **Default DNS Suffix** definido
- se há **DNS Records** cadastrados

**Capturar:** `03-settings-dns.png`, com o `Advanced Configuration` aberto.

**Por quê:** o DNS Proxy é **pré-requisito do Domain Filtering**. Com ele desligado, o
Shield continua com as regras salvas e simplesmente não as aplica — e a Etapa 7 produziria
captura de um bloqueio que não bloqueia. É a falha mais fácil de não perceber no trabalho
inteiro.

O Default DNS Suffix é o que vai permitir alcançar a aplicação por **nome interno** em vez
de IP, que rende um print bem melhor no Cap. 3.

### 4. `Shield`

**Ler:** se o item existe no menu lateral; e dentro dele, quais sub-itens aparecem —
`Policies`, `Metrics`, ou outros nomes. Abra a política existente e veja se ela tem as abas
**Domain Filtering** e **Traffic Filtering** (IDS/IPS).

**Capturar:** `04-shield-menu.png` e `05-shield-politica.png`

**Por quê:** a documentação mais recente diz `Shield → Policies`; uma página mais antiga do
mesmo manual diz `Shield → Configuration`. Preciso saber qual é o seu. E o plano gratuito
dá **uma única política atribuível a grupo** — então as 2 categorias de risco e os três
domínios do enunciado têm que caber todos nela. Não dá para separar por usuário.

**Não mude o nível de proteção nem ligue nada aqui.** Só olhe.

### 5. `Users` e `Users → Devices`

**Ler:** quantos usuários existem hoje; e na aba Devices, quantos dispositivos cada usuário
pode registrar.

**Capturar:** `06-users.png`

**Por quê:** no Starter é **1 dispositivo por usuário**. Você vai operar três dispositivos
seus — então cada um precisa estar sob um **usuário diferente**, e não todos sob o seu. Se
você registrar dois no mesmo usuário, o segundo é recusado e o enunciado deixa de ser
cumprido (ele pede três usuários distintos, cada um com MFA).

### 6. Retenção de logs

**Ler:** onde o console informa a retenção. Pode estar na própria tabela de assinatura.

**Capturar:** `07-retencao.png` (se a informação aparecer em tela)

**Por quê:** ver a seção de calendário abaixo. Isto muda **a ordem** das etapas seguintes.

---

## A tabela

Preenchida com as capturas de 26/11, guardadas em `capturas/etapa-1/`.

| # | O que | Valor no **seu** console |
| --- | --- | --- |
| 1 | Seu papel na conta | **Owner** ✅ |
| 2 | Nome do plano | **Premium, em teste** — cai para Starter em 27/11 |
| 3 | Seats incluídos / em uso | **2 de 100** (1 usuário + 1 conector); vira **5** amanhã |
| 4 | **Teste do Premium termina quando?** | **27/11 — amanhã** ⚠️ |
| 5 | **Topology** | **Full Mesh** ✅ |
| 6 | **WPC Subnet** (faixa IPv4) | **`100.96.0.0/11`** ✅ — o padrão da documentação |
| 7 | Default Region | **São Paulo** |
| 8 | **DNS Proxy** ligado? | **Enabled** ✅ |
| 9 | Default DNS Suffix | **não definido** |
| 10 | `Shield` no menu | **Overview, Policies, Metrics** ✅ |
| 11 | A política tem Domain **e** Traffic Filtering? | **sim** — e também Domain Allow List e **Domain Block List** ✅ |
| 12 | Dispositivos por usuário | **`Default Max Devices Per User = 1`** — é um *default*, com override por grupo |
| 13 | Retenção de logs | o seletor do Shield abre em **"Last 7 Days"**, coerente com os 7 dias |
| 14 | Conectores em uso | **1**, consumindo 1 seat |

### O que mais as telas mostraram

| Item | Valor | Por que anotei |
| --- | --- | --- |
| SNAT | **Disabled** | O IP de origem do cliente é preservado. É isso que vai permitir correlacionar o mesmo evento nos três registros, na Etapa 8 |
| IP Allocation Versions | **IPv4 Only** | O túnel receberá IPv4, que é exatamente o que `scripts/tunel.sh` procura |
| Usuário existente | `Default` / Owner / auth **CloudConnexa** | Autenticação local por usuário e senha — é sobre ela que o MFA da Etapa 2 será ligado |
| Política de Shield | **Default Policy**, marcada `System` | Domain e Traffic Filtering estão **Off**. É esta que vamos configurar |
| Cobertura do Shield | 1 grupo de usuários, **unprotected** | O único grupo é o `Default` |
| Menu `Settings` | WPC, Users, **User Authentication**, DNS, Notifications | `User Authentication` é por onde a Etapa 2 começa |

### Inventário atual do ambiente

Lido da mesma tela: **1 usuário**, **1 dispositivo** registrado, **1 Network** com **1
Connector**, **0 Hosts**. O assistente "Get Connected" está em 40%. Tráfego do mês: 66,61 KB
— ou seja, o ambiente nunca foi usado de verdade, o que é bom: não há configuração legada
para desfazer.

O menu lateral tem `Status`, `Users`, `Networks`, `Hosts`, `Access`, `Shield`.

### ~~Correção ao roteiro: não existe `Settings` no menu lateral~~ — resolvido

O `Settings` existe e tem menu próprio: `WPC`, `Users`, `User Authentication`, `DNS`,
`Notifications`. Ele não aparecia na primeira captura porque o menu lateral rola, e a tela
`Status` mostrava o topo da lista.

---

## O que estas telas decidem

### 1. `Full Mesh` tira do caminho a pergunta que podia matar o projeto

A Etapa 3 existe para responder se dois Connect Clients se enxergam. Com **Full Mesh**, a
própria tela declara a resposta: *"Full Mesh disables Access groups and allows full access
between all connected resources."*

Não é prova — prova é `ping` passando, e isso continua sendo a Etapa 3. Mas o risco deixou
de ser "a arquitetura peer-to-peer do enunciado pode não se sustentar" e virou "falta
executar". Também significa que **não precisamos gastar os 2 Access Groups do plano
gratuito**, e que não há nada a configurar antes de conectar.

### 2. `DNS Proxy: Enabled` elimina a falha mais silenciosa do trabalho

Era o pré-requisito do Domain Filtering. Desligado, o Shield guardaria as regras e
simplesmente não as aplicaria — e a Etapa 7 produziria a captura de um bloqueio que não
bloqueia, sem nenhum erro em lugar nenhum. Já está ligado. Não toque nele.

### 3. A `Default Policy` é a política certa, e é a única de que precisamos

A tela de Policies diz: *"Custom policies apply to User Groups only. Networks and Hosts
always inherit the Default Policy."* Como existe **um único grupo** (`Default`), configurar
a Default Policy cobre os três usuários sem gastar a política extra. As abas são
`Overview`, `Domain Filtering`, `Domain Allow List`, **`Domain Block List`** e
`Traffic Filtering` — ou seja, tudo o que o enunciado pede cabe numa tela só:

- **≥2 categorias de risco** → `Domain Filtering`, com os presets `Monitor Only`,
  `Basic Protection`, `Safe Browsing`, `High Productivity` e `Custom`;
- **facebook / instagram / tiktok** → `Domain Block List`;
- **IDS/IPS** → `Traffic Filtering`, em `Per Category` ou `Per Priority`.

Hoje os dois estão **Off**, com 0 categorias. Ligar é a Etapa 7.

### 4. O próprio produto documenta o furo do DoH

A caixa de ajuda do Domain Filtering diz, com todas as letras: *"Only DNS resolved through
CloudConnexa is filtered; encrypted DNS such as DNS over HTTPS (DoH) can bypass it."*

Isso vale ouro no relatório. A ressalva sobre DoH deixa de ser uma observação minha e passa
a ser uma limitação declarada pelo fabricante — e ainda rende um parágrafo honesto na
Reflexão Final sobre o que um filtro de DNS realmente garante.

### 5. `SNAT: Disabled` é o que torna a Etapa 8 possível

Com SNAT ligado, todo tráfego chegaria com o IP da região, e correlacionar "este acesso na
aplicação é aquele usuário no CloudConnexa" ficaria impossível. Desligado, o IP de origem é
o do túnel, e a tabela de correlação do Cap. 4 tem como ser construída.

### 6. `Last 7 Days` confirma a retenção na tela

O seletor de período do Shield abre em **"Last 7 Days"** e mostrou `Nov 19 – Nov 26`. É
coerente com os 7 dias da tabela de preços, e reforça a regra: **gerar o evento e capturar
na mesma sessão**, com as Etapas 2, 7 e 8 na janela de 03/12 a 10/12.

---

## 7. A WPC Subnet é a padrão, e o detector foi provado contra ela

`100.96.0.0/11`, com **Domain Routing Subnet** em `100.80.0.0/12` logo abaixo.

As duas faixas são vizinhas e **não se sobrepõem**: a de domínio vai até `100.95.255.255`
e a do túnel começa em `100.96.0.0`. Isso importa porque um endereço de domain routing
jamais pode ser confundido com um endereço de túnel. Rodei a aritmética de
`scripts/tunel.sh` contra os limites reais:

| Endereço | Resultado | |
| --- | --- | --- |
| `100.96.0.0` | DENTRO | primeiro da faixa do túnel |
| `100.127.255.255` | DENTRO | último da faixa do túnel |
| `100.95.255.255` | fora | último do Domain Routing — corretamente excluído |
| `100.80.0.1` | fora | Domain Routing |
| `100.128.0.1` | fora | logo acima da faixa |
| `192.168.18.199` | fora | a LAN desta máquina |

Nenhuma mudança é necessária: o padrão do script já era o valor certo. A diferença é que
agora isso é um fato conferido, e não uma suposição.

---

## 8. O que a navegação no console acrescentou

Levantado numa sessão paralela que percorreu o console pelo navegador, sem alterar nada.
Três achados mudam o planejamento e um corrige um alarme meu.

### A vaga de dispositivo do Owner está ocupada por um celular

`Settings → Users` mostra `Devices: 1`, descrito como *default* que *"can be overwritten
during the User Group configuration"*. E o botão `Add Device` do Owner está **desabilitado**,
com o tooltip entregando o motivo: *"Max Devices Per User limit is reached. Check the
Primary User Group or Settings > Users to update it."*

O único dispositivo registrado é **iOS**, e **o Mac não está inscrito** — justamente a
máquina que hospeda o ativo crítico. Com o limite em 1, o Admin não consegue conectar o Mac
ao túnel enquanto a vaga estiver com o celular.

Isso precisa ser resolvido **antes da Etapa 3**, e a solução está no roteiro da Etapa 2.

### O Owner entra por Google, não por senha do CloudConnexa

O login passa por `accounts.google.com` com `hd=upf.br`, e a aba Authentication do usuário
diz: *"CloudConnexa Username & Password and OAuth (Google, Microsoft) are managed in My
Account for the Owner."*

O interruptor `Two-Factor Authentication` que está `Inactive` pertence ao método
**CloudConnexa Username & Password**. Para os dois usuários a criar, ele vale. Para o
Owner, que autentica por Google, **não está claro que se aplique** — o segundo fator dele
pode ser o da conta Google, gerido em `My Account`.

O enunciado pede três usuários com MFA obrigatório. Se o MFA do Admin for federado ao
Google, a evidência do Cap. 1 muda de natureza para um dos três. É a primeira pergunta da
Etapa 2.

### `Allow Trusted Devices` já está `Inactive`

A tela explica: *"Two-Factor Authentication is not enforced for trusted devices."* O "ponto
fino" do `PLANO.md` já está satisfeito sem fazer nada. **Não mexa.**

### Correção de um alarme meu

Eu avisei que ligar o 2FA poderia **trancar você fora do próprio console**, por ser um
interruptor que a documentação diz valer também para administradores. Com o login do Owner
indo por Google, esse risco é **bem menor do que eu disse** — o interruptor provavelmente
nem toca o seu caminho de autenticação.

As precauções do roteiro continuam, porque custam trinta segundos e o "provavelmente" ainda
não virou "conferido". Mas não é o perigo que pintei.

### Valores menores, anotados

| Item | Valor | Por quê |
| --- | --- | --- |
| SAML SSO | `Disabled` | Confirma que o 2FA do CloudConnexa é o aplicável, e não o de um IdP |
| Connection Timeout | **24 h** | A sessão cai sozinha depois de 24 h. É exatamente o gatilho do **socket zumbi**: a VPN some, o `listen()` não morre, e `scripts/tunel.sh --bind` passa a ser a única forma de perceber |
| DIVE | `Off` | — |
| Profile Distribution | `Automatic` | Simplifica a inscrição dos dispositivos na Etapa 2 |
| `Default` → Internet Access | **`Split Tunnel On`** | Risco para a Etapa 7, registrado no `PLANO.md` |

---

## Etapa 1 encerrada

As catorze linhas estão respondidas. O roteiro da Etapa 2 está em
[`ETAPA-2-USUARIOS-MFA.md`](ETAPA-2-USUARIOS-MFA.md).

---

## O que eu já sei da documentação pública

Tudo abaixo é do site oficial da OpenVPN, lido hoje. **Nada disso substitui o seu console** —
é justamente o que a tabela existe para confirmar. Marquei o que é texto explícito e o que
foi lido de uma tabela sem cabeçalho de coluna.

| Item | Valor documentado | Confiança |
| --- | --- | --- |
| Seats no plano gratuito ("Starter") | **5** | explícito: "On the Free plan, you have 5 seats" |
| O que é um seat | "um usuário ativado **ou** um conector" | explícito |
| Conector offline consome seat? | **sim**; só para de consumir se **suspenso** | explícito |
| Usuário consome seat? | só com status **active**; convidado ou suspenso não | explícito |
| Teste inicial | 14 dias de Premium com 100 seats, depois cai para 5 | explícito |
| Conectores no gratuito | 2 | lido de tabela sem cabeçalho |
| Dispositivos por usuário | 1 | lido de tabela sem cabeçalho |
| Access Groups | 2 | lido de tabela sem cabeçalho |
| Política de IDS/IPS e Web Filtering | 1, atribuível a grupo | lido de tabela sem cabeçalho |
| Retenção (todos os tipos de log) | **7 dias** | lido de tabela sem cabeçalho |
| Shield no gratuito | **incluído** — "Internet security DNS filtering, IDS/IPS" consta em "All plans include" | explícito |
| WPC Subnet padrão | `100.96.0.0/11` (IPv6: `fd:0:0:8000::/49`) | explícito |
| Topology padrão | `Full Mesh` — Access Groups desligados | explícito |

### Três correções ao `PLANO.md`

1. **São 5 seats, não 3.** Eu havia registrado a leitura mais pessimista. Com 5, a conta
   fecha assim: Admin + Usuário1 + Usuário2 = 3 seats, **sobram 2**.

2. **Por isso o Host Connector voltou a ser viável.** O `PLANO.md` diz, na Etapa 3, que
   "não há saída por Host Connector se o plano contar conector como seat". Conta — mas há
   seats sobrando. Isso devolve um plano B real caso dois Connect Clients não se enxerguem.

3. **A instrução da Etapa 2 sobre o MFA está invertida.** O plano manda gerar a falha de
   MFA "logo depois de ativar, porque a retenção pode ser curta". Com retenção de **7 dias**
   e entrega em **10/12**, gerar no dia 1 significa que o registro **já expirou** quando você
   for capturá-lo. O correto é o oposto, e vale para todo evento de log deste trabalho:

   > **Gere o evento e capture a tela na mesma sessão.** A evidência é a captura, não o log
   > vivo. E deixe as etapas que dependem de log (2, 7 e 8) para os **últimos 7 dias** antes
   > da entrega, para que o avaliador consiga reencontrar os registros se quiser conferir.

---

## A armadilha de calendário

Hoje é **26/11**. Faltam **14 dias**. Dois relógios correm contra o trabalho:

| Relógio | Prazo | Consequência de ignorar |
| --- | --- | --- |
| Teste do Premium | **27/11 — amanhã**, confirmado em tela | O ambiente cai de 100 para 5 seats |
| Retenção de logs | 7 dias corridos | Evento gerado antes de **03/12** não estará no console em 10/12 |

### A queda de amanhã é inofensiva, e a conta explica por quê

Depois de amanhã são 5 seats. O trabalho precisa de:

| Seat | Para quê |
| --- | --- |
| 1 | Admin — o usuário que já existe, dono da máquina que hospeda a aplicação |
| 2 | Usuário1 |
| 3 | Usuário2 |
| 4 | o Connector que já existe hoje |
| 5 | **livre** — reserva para o Host Connector, se a Etapa 3 precisar do plano B |

**4 de 5 ocupados, com um de folga.** Não há nada a comprar e nada a fazer até amanhã.

Duas consequências, ainda assim:

- **Nunca crie um quarto usuário.** Com 5 seats e 1 conector, o teto é três. E lembre: um
  usuário só consome seat quando está **active** — convidado ou suspenso, não.
- **Decida na Etapa 3 se aquele Connector serve para alguma coisa.** Ele nasceu do
  assistente "Get Connected" e provavelmente não é necessário: a arquitetura do enunciado é
  device-to-device, a aplicação na máquina do Admin alcançada pelos outros dois direto pelo
  IP do túnel. Se não servir, **suspenda** em vez de apagar — suspender devolve o seat e
  preserva a configuração como evidência de que existiu.

### A ordem que os dois relógios impõem

Etapas **3, 4 e 6** não produzem log e podem ser feitas a qualquer momento — inclusive hoje.
Etapas **2, 7 e 8** produzem os registros que o Cap. 4 exige, e ficam para a janela de
**03/12 a 10/12**, para que o avaliador ainda os encontre no console.

---

## Quando você voltar com a tabela

Eu faço três coisas, em ordem:

1. Atualizo o `PLANO.md` com os valores reais e corrijo as três premissas acima.
2. Ajusto o critério de detecção do túnel para a sua WPC Subnet de verdade.
3. Monto o roteiro da Etapa 2 — os três usuários e o MFA — já sabendo quantos seats e
   quantos dispositivos você tem.

Se alguma tela não existir ou tiver outro nome, me diga o que **aparece** no lugar. O
console muda de versão, e eu prefiro corrigir o roteiro a você adivinhar qual botão eu quis
dizer.
