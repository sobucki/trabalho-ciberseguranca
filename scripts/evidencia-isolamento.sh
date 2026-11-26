#!/usr/bin/env bash
# Coleta a prova de isolamento da aplicação: ela responde pelo endereço
# pretendido e é recusada em todos os outros.
#
# O CANÁRIO, E POR QUE ELE É O CORAÇÃO DESTA PROVA
#
# Um `curl` recusado pela LAN não prova nada sozinho. Ele é igualmente
# compatível com: (a) a aplicação está bindada só no túnel — que é o que
# queremos demonstrar; (b) o roteador isola os clientes do Wi-Fi; (c) o
# macOS 15+ negou a permissão de Rede Local a este terminal (TCC).
#
# O canário separa as três. É um segundo serviço, deliberadamente aberto em
# 0.0.0.0, testado no MESMO instante e pelo MESMO caminho. Se o canário
# responde pela LAN e a aplicação não, as causas (b) e (c) estão descartadas
# e sobra o bind. Sem ele, qualquer avaliador pode dizer "você só provou que
# a rede não passava".
#
# O canário abre uma porta na LAN enquanto roda. É uma porta alta aleatória,
# serve um diretório vazio, e é derrubada na saída, inclusive se o script for
# interrompido. Use --sem-canario para pular essa parte; a prova fica fraca.
#
# USO
#
#   ./scripts/evidencia-isolamento.sh                 porta 8443
#   ./scripts/evidencia-isolamento.sh --porta 9000
#   ./scripts/evidencia-isolamento.sh --sem-canario
set -euo pipefail

cd "$(dirname "$0")/.."
RAIZ="$PWD"

PORTA=8443
CANARIO=1
while [ $# -gt 0 ]; do
  case "$1" in
    --porta) PORTA="${2:?}"; shift 2 ;;
    --sem-canario) CANARIO=0; shift ;;
    *) echo "uso: $0 [--porta N] [--sem-canario]" >&2; exit 64 ;;
  esac
done

SAIDA="$RAIZ/evidencias/isolamento"
mkdir -p "$SAIDA"
ARQUIVO="$SAIDA/$(date +%Y-%m-%d_%H%M%S).txt"

codigo() { # $1=url -> código HTTP, ou 000 se recusado
  curl -s -o /dev/null -m 5 -w '%{http_code}' "$1" 2>/dev/null || true
}

onde_escuta() { # $1=porta
  lsof -nP -iTCP:"$1" -sTCP:LISTEN 2>/dev/null \
    | awk 'NR > 1 { addr = $(NF-1); sub(/:[0-9]+$/, "", addr); print addr }' \
    | sort -u | paste -sd, - || true
}

# --- o cenário -------------------------------------------------------------

LAN="$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || true)"
TUNEL="$("$RAIZ/scripts/tunel.sh" 2>/dev/null || true)"
BIND="$(onde_escuta "$PORTA")"

if [ -z "$BIND" ]; then
  echo "Ninguém escuta na porta $PORTA. Suba a aplicação antes." >&2
  exit 1
fi

# --- o canário -------------------------------------------------------------

PORTA_CANARIO=""
PID_CANARIO=""
limpar() {
  if [ -n "$PID_CANARIO" ]; then
    kill "$PID_CANARIO" 2>/dev/null || true
    wait "$PID_CANARIO" 2>/dev/null || true
  fi
  [ -n "${VAZIO:-}" ] && rm -rf "$VAZIO"
  return 0
}
trap limpar EXIT INT TERM

if [ "$CANARIO" = 1 ]; then
  PORTA_CANARIO=$(( 40000 + RANDOM % 20000 ))
  VAZIO="$(mktemp -d)"
  ( cd "$VAZIO" && exec python3 -m http.server "$PORTA_CANARIO" --bind 0.0.0.0 ) \
    >/dev/null 2>&1 &
  PID_CANARIO=$!
  for _ in 1 2 3 4 5 6 7 8 9 10; do
    [ "$(codigo "http://127.0.0.1:$PORTA_CANARIO/")" = "200" ] && break
    perl -e 'select(undef,undef,undef,0.3)'
  done
fi

# --- a coleta --------------------------------------------------------------

{
  echo "PROVA DE ISOLAMENTO — $(date '+%d/%m/%Y %H:%M:%S %Z')"
  echo
  echo "Porta da aplicação:  $PORTA"
  echo "Escutando em:        $BIND"
  echo "IP desta máquina na LAN: ${LAN:-<sem LAN>}"
  echo "IP do túnel:         ${TUNEL:-<sem túnel ativo>}"
  if [ "$CANARIO" = 1 ]; then
    echo "Canário:             0.0.0.0:$PORTA_CANARIO (aberto só durante esta coleta)"
  else
    echo "Canário:             NÃO USADO — a prova não descarta roteador nem TCC"
  fi
  echo
  echo "RESULTADOS  (000 = conexão recusada)"
  echo
  printf '  %-22s %-12s %-10s\n' "destino" "aplicação" "canário"
  printf '  %-22s %-12s %-10s\n' "----------------------" "------------" "----------"

  APP_LAN=""; CAN_LAN=""
  prova() { # $1=rótulo $2=ip
    local app can
    [ -z "$2" ] && return 0
    app="$(codigo "http://$2:$PORTA/")"
    if [ "$CANARIO" = 1 ]; then
      can="$(codigo "http://$2:$PORTA_CANARIO/")"
    else
      can="—"
    fi
    [ "$1" = "LAN" ] && { APP_LAN="$app"; CAN_LAN="$can"; }
    printf '  %-22s %-12s %-10s\n' "$1" "$app" "$can"
  }

  prova "loopback"       "127.0.0.1"
  prova "LAN"            "$LAN"
  prova "túnel"          "$TUNEL"

  echo
  echo "VEREDITO"
  echo
  if [ "$CANARIO" != 1 ]; then
    echo "  Inconclusivo por construção: sem canário, um 000 na LAN não"
    echo "  distingue bind de problema de rede."
  elif [ -z "$LAN" ]; then
    echo "  Esta máquina não tem IP de LAN agora. Nada a concluir sobre a LAN."
  elif [ "$CAN_LAN" = "200" ] && [ "$APP_LAN" = "000" ]; then
    echo "  ISOLAMENTO COMPROVADO PELA LAN."
    echo
    echo "  O canário em 0.0.0.0 respondeu 200 pelo mesmo endereço, no mesmo"
    echo "  instante e pelo mesmo caminho em que a aplicação recusou. Logo o"
    echo "  caminho da LAN estava funcionando, e a recusa veio do endereço em"
    echo "  que a aplicação está bindada — não do roteador, não do isolamento"
    echo "  de clientes do Wi-Fi, não da permissão de Rede Local do macOS."
  elif [ "$CAN_LAN" = "000" ]; then
    echo "  INCONCLUSIVO. O canário também não respondeu pela LAN, então o"
    echo "  caminho não estava funcionando. Causas possíveis: isolamento de"
    echo "  clientes no Wi-Fi, ou permissão de Rede Local negada a este"
    echo "  terminal (macOS 15+). Resolva isso e colete de novo."
  elif [ "$APP_LAN" != "000" ]; then
    echo "  A APLICAÇÃO RESPONDEU PELA LAN com $APP_LAN. Isto é o oposto do"
    echo "  pretendido: ela está alcançável fora do túnel. Confira PUBLISH_IP"
    echo "  no .env — provavelmente está 0.0.0.0."
  else
    echo "  Combinação inesperada: aplicação=$APP_LAN canário=$CAN_LAN."
  fi

  echo
  echo "SOCKET DE ESCUTA, COMO O SISTEMA O VÊ"
  echo
  lsof -nP -iTCP:"$PORTA" -sTCP:LISTEN 2>/dev/null | sed 's/^/  /' || echo "  (nada)"

  echo
  echo "INTERFACES utun EXAMINADAS"
  echo
  "$RAIZ/scripts/tunel.sh" --detalhe 2>&1 | sed 's/^/  /'
} | tee "$ARQUIVO"

echo
echo "Guardado em: ${ARQUIVO#"$RAIZ"/}"
