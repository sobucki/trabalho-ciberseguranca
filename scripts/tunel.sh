#!/usr/bin/env bash
# Descobre a interface e o IP do túnel do CloudConnexa nesta máquina.
#
# POR QUE ISTO EXISTE
#
# Este Mac tem seis interfaces `utun` que NÃO são do CloudConnexa — são de
# serviços de túnel do próprio macOS. Nenhuma delas tem IPv4, e o critério abaixo
# não depende de saber quais são. (A primeira versão deste comentário atribuía as
# interfaces ao iCloud Private Relay; é impreciso — a conta nem tem iCloud+, e a
# opção está desabilitada. O que importa é a ausência de IPv4.) Por isso:
#
#   - `scutil --nwi` não serve: hoje responde só `en0`.
#   - `ipconfig getifaddr utunN` não serve: responde vazio para todas.
#
# O único critério que distingue é: a `utun` que tem IPv4 **dentro da faixa
# da WPC**. A faixa padrão do CloudConnexa é 100.96.0.0/11, mas o valor real
# é o que estiver em Settings → WPC do seu console (Etapa 1). Sobrescreva com:
#
#   WPC_SUBNET=10.x.0.0/16 ./scripts/tunel.sh
#
# USO
#
#   ./scripts/tunel.sh              imprime o IP do túnel e sai 0
#                                   sem túnel: explica e sai 1
#   ./scripts/tunel.sh --detalhe    mostra cada utun e por que foi aceita ou não
#   ./scripts/tunel.sh --bind PORTA confere se quem escuta na PORTA está
#                                   bindado no IP do túnel ATUAL (socket zumbi)
set -euo pipefail

WPC_SUBNET="${WPC_SUBNET:-100.96.0.0/11}"
MODO="${1:-}"

ip2int() {
  local IFS=. a b c d
  read -r a b c d <<<"$1"
  echo $(( (a << 24) + (b << 16) + (c << 8) + d ))
}

dentro_da_faixa() { # $1=ip  $2=cidr
  local base bits mask
  base="${2%/*}"; bits="${2#*/}"
  mask=$(( (0xFFFFFFFF << (32 - bits)) & 0xFFFFFFFF ))
  [ $(( $(ip2int "$1") & mask )) -eq $(( $(ip2int "$base") & mask )) ]
}

# Lista "iface ip" de toda utun que tenha IPv4.
utuns_com_ipv4() {
  local iface ip
  for iface in $(ifconfig -l); do
    case "$iface" in utun*) ;; *) continue ;; esac
    ip="$(ifconfig "$iface" 2>/dev/null | awk '$1 == "inet" { print $2; exit }')"
    [ -n "$ip" ] && echo "$iface $ip"
  done
}

achar_tunel() {
  local iface ip
  while read -r iface ip; do
    [ -z "${iface:-}" ] && continue
    if dentro_da_faixa "$ip" "$WPC_SUBNET"; then
      echo "$iface $ip"
      return 0
    fi
  done < <(utuns_com_ipv4)
  return 1
}

case "$MODO" in
  --detalhe)
    echo "Faixa da WPC procurada: $WPC_SUBNET"
    echo
    total=0
    for iface in $(ifconfig -l); do
      case "$iface" in utun*) ;; *) continue ;; esac
      total=$((total + 1))
      ip="$(ifconfig "$iface" 2>/dev/null | awk '$1 == "inet" { print $2; exit }')"
      if [ -z "$ip" ]; then
        printf '  %-8s sem IPv4            -> descartada (Private Relay / Wi-Fi Calling)\n' "$iface"
      elif dentro_da_faixa "$ip" "$WPC_SUBNET"; then
        printf '  %-8s %-18s -> TÚNEL DO CLOUDCONNEXA\n' "$iface" "$ip"
      else
        printf '  %-8s %-18s -> fora da faixa, descartada\n' "$iface" "$ip"
      fi
    done
    echo
    echo "$total interfaces utun examinadas."
    ;;

  --bind)
    porta="${2:?uso: $0 --bind PORTA}"
    # O socket zumbi: quando a VPN cai, o socket de escuta NÃO morre e NÃO
    # emite erro. O lsof segue mostrando LISTEN num IP que já não existe, e a
    # aplicação parece saudável enquanto está inalcançável. Só comparar o IP
    # bindado com o IP atual do túnel detecta isso.
    # O `|| true` é obrigatório: o lsof sai com status 1 quando não encontra
    # nada, e sob `set -e` isso mataria o script antes da mensagem abaixo.
    # A remoção do sufixo `:porta` por regex, em vez de split em ":", é o que
    # mantém o endereço correto quando ele é IPv6 (`[::1]:8443`).
    bindado="$(lsof -nP -iTCP:"$porta" -sTCP:LISTEN 2>/dev/null \
      | awk 'NR > 1 { addr = $(NF-1); sub(/:[0-9]+$/, "", addr); print addr; exit }' || true)"

    if [ -z "$bindado" ]; then
      echo "Ninguém escuta na porta $porta."
      exit 1
    fi

    if atual="$(achar_tunel)"; then
      ip_atual="${atual#* }"
    else
      ip_atual=""
    fi

    echo "Escutando na porta $porta em: $bindado"
    echo "IP do túnel agora:          ${ip_atual:-<sem túnel>}"
    echo

    if [ -z "$ip_atual" ]; then
      if [ "$bindado" = "127.0.0.1" ]; then
        echo "OK para bancada: bindado no loopback, sem túnel ativo."
        exit 0
      fi
      echo "SOCKET ZUMBI: escuta em $bindado e não há túnel. Inalcançável."
      exit 2
    fi

    if [ "$bindado" = "$ip_atual" ]; then
      echo "OK: o bind acompanha o túnel atual."
      exit 0
    fi

    echo "SOCKET ZUMBI: bindado em $bindado, mas o túnel hoje é $ip_atual."
    echo "O processo está vivo e o serviço está inalcançável."
    exit 2
    ;;

  "")
    if achar=$(achar_tunel); then
      echo "${achar#* }"
      exit 0
    fi
    {
      echo "Sem túnel do CloudConnexa nesta máquina."
      echo
      echo "Nenhuma interface utun tem IPv4 dentro de $WPC_SUBNET."
      echo "Rode com --detalhe para ver o que foi examinado."
      echo
      echo "Se o CloudConnexa está conectado e mesmo assim deu isto, a faixa"
      echo "da sua WPC provavelmente não é a padrão. Confira em Settings → WPC"
      echo "e rode de novo com WPC_SUBNET=<a sua faixa>."
    } >&2
    exit 1
    ;;

  *)
    echo "uso: $0 [--detalhe | --bind PORTA]" >&2
    exit 64
    ;;
esac
