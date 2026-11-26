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

## Passo 1 — Qual é o SEU segundo fator?

Esta é a pergunta que decide o Capítulo 1.

O interruptor `Two-Factor Authentication` em `Settings → User Authentication` está
`Inactive` e pertence ao método **CloudConnexa Username & Password**. Os dois usuários que
vamos criar usarão esse método, e para eles o interruptor resolve.

Para você não. A aba Authentication do seu usuário diz: *"CloudConnexa Username & Password
and OAuth (Google, Microsoft) are managed in **My Account** for the Owner."*

**Vá em `My Account` e veja o que existe na aba de segurança.** É lá que, segundo a própria
tela, o método do Owner é gerido.

Três desfechos possíveis, e os três são aceitáveis — o que não é aceitável é descobrir isso
em 9 de dezembro:

| O que você encontrar | O que fazemos |
| --- | --- |
| Há 2FA do CloudConnexa para o Owner | Liga, e os três usuários ficam simétricos. Melhor caso |
| Só existe o vínculo com o Google | O seu segundo fator é o da conta Google. Documentamos como **identidade federada com MFA no IdP** — que é um padrão Zero Trust legítimo, e rende um parágrafo melhor que a simetria renderia |
| Dá para definir uma senha CloudConnexa para o Owner | Aí você escolhe: ou vira usuário local como os outros, ou mantém o Google |

**Capture** o que aparecer → `capturas/etapa-2/00-my-account-seguranca.png`

Me mande antes de ligar qualquer coisa. Esta é a única decisão da etapa que não dá para
desfazer facilmente.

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

**As precauções, que continuam valendo:** autenticador TOTP aberto no celular, e uma segunda
janela do navegador já autenticada no console. Custa trinta segundos e cobre o caso de o
interruptor alcançar o Owner apesar do Google.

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
| 1 | Sabemos qual é o segundo fator do Admin, e ele está ativo |
| 2 | `Two-Factor Authentication` ligado, `Allow Trusted Devices` inativo |
| 3 | Três usuários no grupo `Default`, 4 de 5 seats |
| 4 | **O Mac inscrito sob o Admin** — sem isso a Etapa 3 não roda |
| 5 | Os três dispositivos com segundo fator inscrito |
| 6 | Pelo menos uma captura do código sendo **exigido** |

Com isso o **Capítulo 1 fica inteiro**, menos o evento de falha, que é de dezembro.

```bash
mkdir -p /Users/sobucki/Projects/sobucki/ciberseguranca/trabalho-final/capturas/etapa-2
```
