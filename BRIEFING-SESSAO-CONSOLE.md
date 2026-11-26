# Briefing — sessão com acesso ao navegador

Execute a **Etapa 2** no console do CloudConnexa. Este arquivo é a sua ordem de serviço.

**Repositório:** `/Users/sobucki/Projects/sobucki/ciberseguranca/trabalho-final`
**Console:** `https://rsobuckiupf.openvpn.com` — o usuário já está logado no Chrome, por Google.
**Leia antes de agir:** `ETAPA-2-USUARIOS-MFA.md` e, no `PLANO.md`, a seção "O que já está verificado".

---

## Já confirmado. Não reconferir, não alterar.

| Item | Valor |
| --- | --- |
| Topology | `Full Mesh` |
| WPC Subnet | `100.96.0.0/11` |
| Domain Routing Subnet | `100.80.0.0/12` |
| DNS Proxy | `Enabled` |
| SNAT | `Disabled` |
| Default Region | São Paulo |
| Connection Timeout | 24 h |
| Grupo único | `Default`, com `Internet Access: Split Tunnel On` |
| Shield Default Policy | Domain e Traffic Filtering **Off** |
| `Allow Trusted Devices` | `Inactive` |
| `Two-Factor Authentication` | `Inactive` ← é isto que você vai ligar |
| Seats | 2 em uso (1 usuário + 1 conector). Trial Premium **acaba 27/11**, cai para 5 |
| Dispositivo registrado | `device_1794530924901`, iOS, offline |
| Conta do Owner | `Linked Google Account`. Sem 2FA próprio — delegado ao Google |

---

## Tarefas, nesta ordem

**Anuncie cada escrita antes de executar.** Leitura e captura, pode seguir direto.

### 1. Ligar o 2FA
`Settings` → `User Authentication` → `Edit` → ligar `Two-Factor Authentication` →
**não marcar** `Allow Trusted Devices` → `Update` → `Confirm`.

Captura: `capturas/etapa-2/02-2fa-ligado.png`

### 2. Criar dois usuários
`Users` → `Users` → `Add User`, duas vezes.

- Nomes: `usuario1` e `usuario2`
- Grupo: `Default` (não criar grupo novo)
- **E-mails: peça ao usuário.** Ele vai testar `endereco+u1@gmail.com`; se o console
  recusar o `+`, ele fornece outros. Não invente endereço.

Captura: `capturas/etapa-2/03-tres-usuarios.png`

### 3. Capturar o limite de dispositivos antes de mexer
`Users` → `Devices`, ou a aba Devices do Owner. O botão `Add Device` está desabilitado e o
tooltip diz *"Max Devices Per User limit is reached."* Passe o mouse e capture o tooltip —
é evidência de limite de plano para o relatório.

Captura: `capturas/etapa-2/01-limite-dispositivos.png`

### 4. Remover o dispositivo iOS
`Users` → `Devices` → apagar `device_1794530924901`.

Isso libera a vaga do Owner para o Mac, que é quem hospeda a aplicação. **Faça depois da
tarefa 2**, nunca antes.

Confirme com o usuário antes de apagar.

---

## Proibido

- **Não mude a `Topology`.** `Full Mesh` é o que faz a Etapa 3 funcionar sem Access Groups.
- **Não mexa no `DNS Proxy`.** Ligado é pré-requisito do Domain Filtering.
- **Não marque `Allow Trusted Devices`.** Dispensaria o 2FA por 30 dias e arruinaria a
  evidência do Cap. 1.
- **Não aumente o limite de dispositivos.** Dá para aumentar hoje, no trial; pode não
  sobreviver à queda para o Starter amanhã.
- **Não mude `Internet Access` do grupo `Default`.** O split tunnel é assunto da Etapa 7 e
  deve ser trocado perto da demonstração, não agora.
- **Não crie um quarto usuário.** Teto de 5 seats: 3 usuários + 1 conector = 4.
- **Não ligue nada no Shield.** É a Etapa 7.
- **Não gere falha de MFA de propósito.** Retenção de log é de 7 dias; esse evento é da
  janela 03/12–10/12 e a captura sai na mesma sessão em que for gerado.
- **Não apague nem suspenda o conector existente** sem perguntar.

---

## O que você NÃO consegue fazer — é do humano

| Tarefa | Por quê |
| --- | --- |
| Conferir a Verificação em Duas Etapas do Google (`myaccount.google.com`, conta `upf.br`) | Conta pessoal dele, fora do escopo do console |
| Instalar o OpenVPN Connect nos três aparelhos | Mac, iOS e um terceiro |
| Inscrever o TOTP de cada usuário | Precisa do celular e do autenticador |

Depois que ele fizer isso, a distribuição é: **Mac → Admin (Owner)**, **iOS → usuario1**,
**terceiro aparelho → usuario2**. Um dispositivo por usuário, que é o limite do plano.

---

## Capturas

Salve em `capturas/etapa-2/`, com os nomes exatos indicados acima. Tela inteira, com o menu
lateral visível — é o menu que prova que a tela é do console e não de um tutorial.

---

## Relate de volta

1. O que foi alterado, item por item.
2. Qualquer tela cujo rótulo não bata com este briefing — o console muda de versão.
3. O contador de seats depois de criar os usuários.
4. Se `Users → Devices` mostrar o limite por usuário em algum lugar explícito, o valor.
5. Em `API & Logs`: um login falho aparece? Distingue senha errada de código TOTP errado?
   Essa pergunta está em aberto e decide como o Cap. 4 será escrito.

Se algo não estiver no briefing, **pare e pergunte**. O ambiente tem 5 seats, 2 Access
Groups e 1 política de Shield — não há margem para tentativa e erro.
