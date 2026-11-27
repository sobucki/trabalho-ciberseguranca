# Provas de isolamento

Gerado por `scripts/evidencia-isolamento.sh`. Um arquivo por coleta, nomeado
pelo instante em que rodou. Nada aqui é editado à mão: para corrigir um
resultado, colete de novo.

São quatro coletas de 26/11, organizadas em **dois pares A/B**. Em cada par,
mesma máquina, mesma rede, mesmo canário, poucos segundos de intervalo,
variando **apenas o endereço de publicação** (`PUBLISH_IP` no `.env`). É a
variação isolada que transforma um `curl` recusado em prova.

## Par de bancada — 19:33, sem VPN

Serve para demonstrar que a recusa pela LAN vem do bind, e não da rede.

| Arquivo | `PUBLISH_IP` | loopback | LAN | túnel |
| --- | --- | --- | --- | --- |
| `2026-11-26_193303.txt` | `127.0.0.1` | 200 | **000** | sem túnel |
| `2026-11-26_193330.txt` | `0.0.0.0` | 200 | **200** | sem túnel |

A segunda linha é o **controle negativo**: prova que o 000 da primeira não foi
acidente de rede, porque a mesma rede entregou 200 assim que o bind permitiu.

## Par de túnel — 21:16, com a VPN ativa

Este é o par que sustenta o Cap. 3. Nas duas coletas a `utun6` aparece com
`100.96.1.4` e é identificada como túnel do CloudConnexa — ou seja, **a VPN
estava ligada nas duas**.

| Arquivo | `PUBLISH_IP` | loopback | LAN | túnel | `lsof` |
| --- | --- | --- | --- | --- | --- |
| `2026-11-26_211626.txt` | `127.0.0.1` | 200 | 000 | **000** | `127.0.0.1:8443` |
| `2026-11-26_211650.txt` | `100.96.1.4` | 000 | 000 | **200** | `100.96.1.4:8443` |

A primeira linha é o achado menos óbvio do trabalho: **a máquina estava dentro
da VPN e a aplicação continuava inalcançável pelo túnel.** Estar conectado não
expõe nada. Quem decide a superfície é o endereço em que o processo escuta.

A segunda linha é o estado final pretendido: a aplicação responde por um único
endereço, o do túnel, e recusa em todos os outros — inclusive no loopback da
própria máquina que a hospeda.

Em ambas o canário em `0.0.0.0` respondeu 200 pelo mesmo caminho e no mesmo
instante, o que descarta roteador, isolamento de clientes do Wi-Fi e a
permissão de Rede Local do macOS como explicações para os 000.

## Por que não existe uma tabela única com as três linhas verdes

A versão anterior deste arquivo previa, como prova final, uma tabela só com
*loopback respondendo, LAN recusando, túnel respondendo*. Essa tabela não se
sustenta, e vale registrar o motivo porque ele é instrutivo.

Quando o Docker publica em `100.96.1.4`, ele binda **somente** nesse endereço:
`127.0.0.1:8443` deixa de existir. Loopback e túnel não respondem juntos a
partir de um único `ports`. Seria possível forçar isso publicando em dois
endereços —

```yaml
ports:
  - "127.0.0.1:8443:80"
  - "100.96.1.4:8443:80"
```

— mas aí o serviço passa a ter duas superfícies publicadas, exatamente o que o
cabeçalho do `compose.yaml` argumenta contra ao explicar por que a `api` não
tem `ports`.

O par de túnel diz a mesma coisa com mais rigor e sem abrir superfície extra:
em vez de uma foto, um antes e depois em que a única variável é o bind.

## Travessia entre dispositivos — 22:06 a 22:21

A linha "túnel" das coletas acima é um `curl` desta máquina para o IP de túnel
**dela mesma**. Isso comprova o bind, não a travessia. A prova de que um
dispositivo alcança o outro dentro da WPC está em `capturas/etapa-3/`, e também
é um par A/B — desta vez variando a VPN, não o bind.

| Captura | Origem | VPN | `http://100.96.1.4:8443` |
| --- | --- | --- | --- |
| `01-app-pelo-tunel.png` | Mac mini (`usuario2`, 100.96.1.3) | conectada | aplicação servida |
| `01b-app-pelo-tunel-iphone.png` | iPhone (`usuario1`, 100.96.1.2), **5G** | conectada | aplicação servida |
| `02-app-sem-tunel-iphone.png` | iPhone, mesmo 5G, 15 min depois | **desconectada** | `ERR_INTERNET_DISCONNECTED` |
| `02b-vpn-desconectada-iphone.png` | iPhone, mesmo instante | — | o Connect em `DISCONNECTED` |

A do iPhone é a mais forte: em 5G o pacote sai pela operadora, então não cabe
alegar rede local compartilhada com o host. A `02b` existe para carimbar o
estado do cliente VPN no momento da falha, porque o Safari em tela cheia não
mostra o selo de VPN na barra de status.

`01c-tres-dispositivos-online.png` mostra os três dispositivos online no mesmo
momento, um por usuário, todos na região São Paulo.

Sobre o `ERR_INTERNET_DISCONNECTED`: o aparelho **tinha** sinal — a própria
barra de status da captura mostra 5G e antena cheia. A faixa `100.96.0.0/11` só
tem rota através da interface do túnel; sem ela o sistema responde "rede
inalcançável" de imediato, e o Chrome traduz isso para essa mensagem. A captura
refuta sozinha a leitura de que o celular estaria sem internet.

Não existe nenhum Access Group na conta. A travessia de `100.96.1.2` e
`100.96.1.3` até `100.96.1.4` é o `Full Mesh` da WPC fazendo o trabalho — por
isso a topologia não deve ser alterada.
