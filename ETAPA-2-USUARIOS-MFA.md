# Etapa 2 — Os três usuários e o MFA

**Pergunta desta etapa:** o segundo fator realmente barra o acesso?

Esta é a primeira etapa que **altera** o console. Diferente da Etapa 1, aqui você configura.

---

## Leia isto antes de clicar em qualquer coisa

O 2FA do CloudConnexa é **um único interruptor para toda a WPC** — não é por usuário nem
por grupo. E, nas palavras da documentação, ele *"only applies to Users and Administrators
of the WPC"*: **inclui você**.

Consequência direta: no instante em que você confirmar, a sua própria conta de Owner passa
a exigir segundo fator. Se o seu aplicativo autenticador não estiver pronto, ou se a
inscrição falhar, **você fica trancado fora do seu próprio console** — e não existe outro
Owner para te destravar.

Por isso a ordem abaixo começa com duas precauções, e não com o interruptor.

---

## Passo 0 — As duas precauções

**a) Tenha o autenticador TOTP instalado e aberto no celular.** Google Authenticator,
1Password, Bitwarden, o que você já usa. É ele que vai gerar os códigos.

**b) Abra uma segunda janela do navegador já autenticada no console** — pode ser uma janela
anônima onde você faz login antes, ou outro navegador. Essa sessão é a sua rede de
segurança: se a inscrição do 2FA der errado na primeira, você ainda tem uma sessão viva
para desligar o interruptor.

Não pule o (b). Ele custa trinta segundos e é a diferença entre um contratempo e o fim do
trabalho.

---

## Passo 1 — Resolva os e-mails dos outros dois usuários

Antes de criar qualquer usuário: o CloudConnexa convida por e-mail, e você precisa
**receber** esses convites.

A saída mais simples é o truque do `+` do Gmail: `seuendereco+u1@gmail.com` e
`seuendereco+u2@gmail.com` chegam na sua caixa normalmente e contam como endereços
distintos. **Nem todo sistema aceita** — se o console recusar, use endereços reais que você
controle.

Teste com **um** antes de criar os dois. Se o `+` passar, siga; se não, pare e me diga.

---

## Passo 2 — Ligue o 2FA

`Settings → User Authentication` → botão **`Edit`**, no canto superior direito.

1. Ligue o interruptor **`Two-Factor Authentication`**. O padrão é desligado.
2. **Deixe `Allow Trusted Devices` DESMARCADO.**
3. `Update` → confira o diálogo → `Confirm`.

### Por que o `Allow Trusted Devices` fica desmarcado

Marcado, o usuário **não é mais perguntado pelo segundo fator por 30 dias** depois da
primeira autenticação. Trinta dias é mais do que todo o prazo restante deste trabalho — na
prática, o MFA seria pedido uma vez e nunca mais.

A evidência do Cap. 1 precisa mostrar o segundo fator sendo **exigido**. Com dispositivos
confiáveis ligados, as suas capturas mostrariam um login entrando direto, e o avaliador
teria razão em perguntar onde está o MFA.

**Capture:** a tela de `User Authentication` depois de salva, mostrando o 2FA ligado e os
dispositivos confiáveis desmarcados → `capturas/etapa-2/01-2fa-ligado.png`

---

## Passo 3 — Inscreva a sua própria conta

Saia e entre de novo no console. Vai aparecer a inscrição do segundo fator: leia o QR code
com o autenticador e digite o código.

**Capture:** a tela pedindo o código → `capturas/etapa-2/02-mfa-exigido-admin.png`

Se algo der errado aqui, é para isso que serve a segunda janela do Passo 0.

---

## Passo 4 — Crie os outros dois usuários

`Users → Users` → **`Add User`**. Dois usuários, com os e-mails do Passo 1.

Sugestão de nomes, para casar com o enunciado: `usuario1` e `usuario2`. Você já é o Admin.

Deixe os dois no grupo **`Default`** — é o grupo que a Default Policy do Shield cobre, e
mexer nisso gastaria um dos dois Access Groups à toa.

**Capture:** a lista com os três usuários → `capturas/etapa-2/03-tres-usuarios.png`

Depois disso a conta fica em **4 de 5 seats**: três usuários mais o conector que já existe.
**Não crie um quarto usuário.**

---

## Passo 5 — Os três dispositivos

Em cada dispositivo: instale o **OpenVPN Connect**, entre com o usuário correspondente, e
inscreva o segundo fator daquela conta.

No Starter é **1 dispositivo por usuário** — então é um dispositivo para cada, sem
sobreposição. O Mac que hospeda a aplicação é o do **Admin**.

**Capture:** a tela do OpenVPN Connect pedindo o código, em pelo menos um dos dispositivos →
`capturas/etapa-2/04-mfa-no-connect.png`

Aproveite e passe em `Users → Devices` para fechar a última linha da Etapa 1 →
`capturas/etapa-2/05-devices.png`

---

## O que NÃO fazer nesta etapa

**Não gere ainda a falha de MFA de propósito.** O Cap. 4 pede esse evento, e a retenção é
de 7 dias. Gerado hoje, 26/11, ele terá evaporado do console antes da entrega em 10/12.

Essa falha é deliberada e fica para a janela de **03/12 a 10/12**, junto com as Etapas 7 e 8
— e a captura é feita **na mesma sessão** em que o evento é gerado.

---

## Uma incerteza que esta etapa vai resolver

O Cap. 4 pede o registro de **falhas de MFA**. Uma nota de versão de junho/2026 diz que o
Audit Log passou a registrar logins bem e mal sucedidos do portal. O que **não** está
documentado é se um código TOTP errado aparece como falha distinta, ou se some junto com as
falhas de senha.

Quando você estiver em `API & Logs`, dê uma olhada no que aparece e me mande a tela. Se o
registro não distinguir, não é problema — a gente documenta a limitação, que é mais honesto
do que forçar uma evidência que o produto não dá.

---

## Como sei que a etapa terminou

| | |
| --- | --- |
| 1 | `Two-Factor Authentication` ligado, `Allow Trusted Devices` desmarcado |
| 2 | Três usuários no grupo `Default`, 4 de 5 seats |
| 3 | Os três com segundo fator inscrito |
| 4 | Pelo menos uma captura do código sendo **exigido**, não apenas configurado |
| 5 | `Users → Devices` mostrando os três dispositivos |

Com isso o **Capítulo 1 fica inteiro**, menos o evento de falha, que é de dezembro.

Crie a pasta antes de começar:

```bash
mkdir -p /Users/sobucki/Projects/sobucki/ciberseguranca/trabalho-final/capturas/etapa-2
```
