# Provas de isolamento

Gerado por `scripts/evidencia-isolamento.sh`. Um arquivo por coleta, nomeado
pelo instante em que rodou. Nada aqui é editado à mão: para corrigir um
resultado, colete de novo.

## As duas coletas de 26/11 são um par A/B de bancada

Foram feitas **sem VPN**, com 27 segundos de diferença, trocando apenas o
`PUBLISH_IP` no `.env` — mesma pilha, mesma rede, mesmo canário. Existem para
demonstrar que o script distingue os dois casos, e que a recusa pela LAN vem
do bind:

| Arquivo | `PUBLISH_IP` | LAN: aplicação / canário | Veredito |
| --- | --- | --- | --- |
| `2026-11-26_193303.txt` | `127.0.0.1` | 000 / 200 | isolamento comprovado |
| `2026-11-26_193330.txt` | `0.0.0.0` | 200 / 200 | alcançável fora do túnel |

A segunda linha é o **controle negativo**: prova que um 000 na primeira não foi
acidente de rede, porque a mesma rede entregou 200 quando o bind permitiu.

O `.env` foi restaurado para `127.0.0.1` logo depois.

## O que ainda falta

Estas coletas não têm linha de **túnel** — não havia VPN no momento. A prova
que o Cap. 3 exige é a mesma tabela com as três linhas preenchidas, com
`PUBLISH_IP` igual ao IP do túnel: loopback respondendo, LAN recusando,
túnel respondendo. Isso depende das Etapas 1 a 3.
