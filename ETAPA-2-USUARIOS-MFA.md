# Etapa 2 — Os três usuários e o MFA

**Pergunta desta etapa:** o segundo fator realmente barra o acesso?

Esta é a primeira etapa que **altera** o console. E, diferente do que eu havia escrito na
primeira versão deste roteiro, ela não começa pelo interruptor do 2FA — começa por duas
perguntas que a navegação no console levantou.

---

## O que mudou desde a primeira versão

**Eu exagerei um risco.** Avisei que ligar o 2FA poderia trancar você fora do próprio
console, porque a documentação diz que o interruptor vale também para administradores. Mas
o seu login passa por `accounts.google.com` — o interruptor pertence ao método *CloudConnexa
Username & Password*, que provavelmente não é o seu. O risco é bem menor do que pintei. As
precauções ficam, porque custam trinta segundos, mas o tom estava errado.

**E apareceram dois obstáculos reais**, nenhum dos quais eu tinha visto: a vaga de
dispositivo do Admin está ocupada, e não se sabe qual é o segundo fator do Admin.

---

## Passo 1 — Qual é o SEU segundo fator? ✅ respondido

Verificado no console em 26/11, só leitura, sem alterar nada. Evidência em
`capturas/etapa-2/00-my-account-seguranca.jpg`.

`My Account` tem as abas `Profile`, **`Security & Privacy`**, `Newsletters & Offers`,
`Delete Account`. Em `Profile`, o Account Details mostra `91075@upf.br` marcado como
**"Linked Google Account"**.

E a aba `Security & Privacy` contém **apenas isto**:

| Seção | Conteúdo |
| --- | --- |
| Change Password | *"You may change your password under the Google Account Settings."* + botão `Go to Google Account ↗` |
| Passwordless Authentication | *"You can set up passwordless authentication under your Google Account Settings."* — botão `Set up` **desabilitado** |

**Não existe opção de Two-Factor Authentication para o Owner.** Tudo é delegado ao Google.

Isso fecha a pergunta: o interruptor `Two-Factor Authentication` de
`Settings → User Authentication` governa o método **CloudConnexa Username & Password**, que
a sua conta **não usa**. Ligá-lo dará TOTP aos dois usuários que vamos criar, e não vai
tocar no seu login.

Dois efeitos colaterais, os dois bons: o risco de lockout que eu havia levantado **não
existe** para você, e a sua conta não precisa de nenhuma precaução especial ao ligar o
interruptor.

### Decisão tomada: caminho A

**O Admin é o Owner, com MFA federado ao Google.** Seats: você + `usuario1` + `usuario2` +
o conector = **4 de 5**, com um de folga para o Host Connector se a Etapa 3 precisar.

### O argumento do Cap. 1, e por que a captura de hoje é a peça que faltava

Um leitor rigoroso do enunciado pode objetar: *"o MFA do Admin não é imposto pelo
CloudConnexa"*. A resposta é uma cadeia de três elos, e os três são demonstráveis:

1. **O CloudConnexa delega a autenticação do Owner ao Google.** É exatamente o que a
   captura `00-my-account-seguranca.jpg` mostra: a aba Security & Privacy não oferece senha
   nem segundo fator próprios, só remete ao Google. Esta é a prova da delegação, e era o
   elo que faltava.
2. **O Google exige o segundo fator.** Evidenciado pela tela de Verificação em Duas Etapas.
3. **Logo, não há caminho até o CloudConnexa que não passe por um segundo fator.**

O MFA não deixa de ser obrigatório por ser imposto um nível acima. É **identidade federada
com MFA no provedor** — padrão Zero Trust corrente, não concessão. E rende na Reflexão
Final um parágrafo que a simetria não renderia: o segundo fator pode viver fora do serviço
que o exige, desde que o serviço confie no provedor e **não aceite outro caminho de
entrada**. Essa última cláusula é o que a captura prova.

### O que falta deste passo

Vá em `myaccount.google.com` → Segurança → **Verificação em duas etapas**, confirme que
está ativa na conta `upf.br` e capture →
`capturas/etapa-2/00b-google-2sv.png`

É o elo 2. Sem ele a cadeia não fecha.

Se estiver desativada e você puder ativar, ative. Se a instituição bloquear, me diga — aí a
alternativa é criar um terceiro usuário CloudConnexa para o papel de Admin, ao custo de
ocupar todos os 5 seats e perder a folga do Host Connector.

### A matriz de evidências do Capítulo 1

Três usuários, duas naturezas de prova. Isto é o que precisa existir ao fim da etapa:

| Usuário | Método | Prova de que o MFA existe | Prova de que é **exigido** |
| --- | --- | --- | --- |
| **Admin** (Owner) | Google OAuth | `00-my-account-seguranca.jpg` (delegação) + `00b-google-2sv.png` | Captura do login do CloudConnexa caindo no prompt do Google |
| `usuario1` | CloudConnexa + TOTP | Tela de inscrição do autenticador | Login do OpenVPN Connect pedindo o código |
| `usuario2` | CloudConnexa + TOTP | Idem | Idem |

A coluna da direita é a que vale. Uma tela de configuração mostra que o MFA **existe**; só
a tela do login mostra que ele é **exigido**.

---

## Passo 2 — Libere a vaga do Mac

O seu Owner tem **um** dispositivo registrado, e ele é um **iOS**. O `Add Device` está
desabilitado, com o tooltip dizendo: *"Max Devices Per User limit is reached."*

O problema: o enunciado exige que o **Admin** seja quem hospeda o ativo crítico, e quem
hospeda é o **Mac**. Com a vaga ocupada pelo celular, o Mac não entra no túnel.

### A solução, e por que não é "aumentar o limite"

`Settings → Users` mostra `Devices: 1` como *default* sobrescrevível por grupo. Dá para
subir. **Não suba.**

Hoje você está no teste do Premium. Amanhã cai para o Starter, cuja tabela de preços lista
**1 dispositivo por usuário**. Um limite aumentado hoje pode simplesmente não sobreviver à
queda — e você descobriria isso no pior momento.

A distribuição certa não precisa de limite nenhum acima de 1:

| Usuário | Dispositivo |
| --- | --- |
| **Admin** (você, Owner) | **o Mac** — hospeda a aplicação |
| Usuário1 | o iOS que hoje está na sua conta |
| Usuário2 | o terceiro dispositivo |

São três dispositivos para três usuários, um para cada. O iOS não é removido do projeto —
ele **muda de dono**.

### Na prática

1. Em `Users → Devices`, remova `device_1794530924901` (o iOS) da sua conta.
2. Inscreva o **Mac** sob o Admin.
3. O iOS volta depois, sob o Usuário1, no Passo 5.

Faça a remoção **depois** de criar os usuários (Passo 4), para o celular não ficar sem dono
no meio do caminho.

**Capture:** o tooltip do `Add Device` desabilitado, antes de resolver — é uma boa evidência
de limite de plano para o relatório → `capturas/etapa-2/01-limite-dispositivos.png`

---

## Passo 3 — Ligue o 2FA

Só depois que o Passo 1 estiver respondido.

`Settings → User Authentication` → **`Edit`**, canto superior direito.

1. Ligue **`Two-Factor Authentication`**.
2. **`Allow Trusted Devices` já está `Inactive`. Deixe como está.** A tela explica por quê:
   *"Two-Factor Authentication is not enforced for trusted devices."* Marcado, ele dispensa
   o segundo fator por 30 dias — mais do que todo o prazo restante, e as capturas do Cap. 1
   mostrariam um login entrando direto.
3. `Update` → confira o diálogo → `Confirm`.

**As precauções deixaram de ser necessárias.** O Passo 1 confirmou que a sua conta não tem
2FA do CloudConnexa para ser ligado: o interruptor governa só o método Username & Password,
e você entra por Google. Ligá-lo não pode te trancar fora. Se quiser manter a segunda
janela aberta por hábito, tudo bem — mas não é mais uma precaução, é zelo.

**Capture:** a tela salva, com 2FA ligado e trusted devices inativo →
`capturas/etapa-2/02-2fa-ligado.png`

---

## Passo 4 — Crie os outros dois usuários

Antes: **resolva os e-mails**. O CloudConnexa convida por e-mail e você precisa receber. O
truque do `+` do Gmail (`endereco+u1@gmail.com`) costuma funcionar — teste com **um** antes
de criar os dois. Se o console recusar, use endereços reais que você controle.

`Users → Users` → **`Add User`**. Nomes sugeridos: `usuario1` e `usuario2`.

Deixe os dois no grupo **`Default`** — é o grupo que a Default Policy do Shield cobre, e
mudar isso gastaria um dos dois Access Groups à toa.

**Capture:** a lista com os três → `capturas/etapa-2/03-tres-usuarios.png`

A conta fica em **4 de 5 seats**. **Não crie um quarto usuário.**

---

## Passo 5 — Os três dispositivos

Em cada um: instale o **OpenVPN Connect**, entre com o usuário correspondente, inscreva o
segundo fator.

A ordem importa, por causa da vaga única:

1. **Mac** sob o Admin — depois de remover o iOS (Passo 2).
2. **iOS** sob o Usuário1.
3. **Terceiro dispositivo** sob o Usuário2.

O `Profile Distribution` está em `Automatic`, então o perfil chega sozinho após o login.

**Capture:** a tela do OpenVPN Connect **pedindo o código** em pelo menos um dispositivo →
`capturas/etapa-2/04-mfa-no-connect.png`

Essa é a captura que importa. Uma tela de configuração mostra que o MFA existe; uma tela
pedindo o código mostra que ele é **exigido**.

---

## O que NÃO fazer nesta etapa

- **Não gere ainda a falha de MFA de propósito.** Retenção é de 7 dias: gerada hoje, some
  antes de 10/12. Fica para a janela de **03/12 a 10/12**, com a captura feita **na mesma
  sessão** do evento.
- **Não aumente o limite de dispositivos.** Ver Passo 2.
- **Não mexa em `Allow Trusted Devices`.** Já está do jeito certo.
- **Não mude o grupo `Default`** — ainda. A mudança de `Split Tunnel` para `Full Tunnel` é
  assunto da Etapa 7 e precisa ser feita perto da demonstração do Shield, não agora.

---

## Uma incerteza que esta etapa vai resolver

O Cap. 4 pede registro de **falhas de MFA**. Uma nota de versão de junho/2026 diz que o
Audit Log passou a registrar logins bem e mal sucedidos do portal. Não está documentado se
um código TOTP errado aparece como falha **distinta** de uma senha errada.

Quando estiver em `API & Logs`, veja o que aparece e me mande a tela. Se não distinguir,
documentamos a limitação — mais honesto que forçar uma evidência que o produto não dá.

---

## Como sei que a etapa terminou

| | |
| --- | --- |
| 1 | ✅ O segundo fator do Admin é o do Google, e o caminho A está decidido |
| 2 | A Verificação em Duas Etapas do Google confirmada ativa e capturada |
| 3 | `Two-Factor Authentication` ligado, `Allow Trusted Devices` inativo |
| 4 | Três usuários no grupo `Default`, 4 de 5 seats |
| 5 | **O Mac inscrito sob o Admin** — sem isso a Etapa 3 não roda |
| 6 | Os dois usuários novos com TOTP inscrito |
| 7 | A matriz de evidências acima preenchida, com a coluna "é exigido" completa |

Com isso o **Capítulo 1 fica inteiro**, menos o evento de falha, que é de dezembro.

```bash
mkdir -p /Users/sobucki/Projects/sobucki/ciberseguranca/trabalho-final/capturas/etapa-2
```
