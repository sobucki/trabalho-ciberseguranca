# Arquitetura segura de acesso remoto com OpenVPN

Trabalho Discente Final da disciplina **Cibersegurança Aplicada** — Instituto de
Tecnologia, Universidade de Passo Fundo. Dezembro de 2026.

O projeto monta uma rede privada no OpenVPN CloudConnexa, publica uma aplicação
acessível somente por ela e verifica cada controle com evidência coletada em
máquina — capturas de tela, saídas de terminal com carimbo de data e hora, e
registros do log de auditoria da plataforma.

**O relatório final está em [`relatorio-v2/relatorio-v2.pdf`](relatorio-v2/relatorio-v2.pdf)** (9 páginas).

## A arquitetura

Três dispositivos em uma WPC (*Wide-area Private Cloud*) de topologia Full Mesh,
na região de São Paulo:

| Dispositivo | Papel | Endereço no túnel |
| --- | --- | --- |
| MacBook Pro | administrador, hospeda a aplicação | `100.96.1.4` |
| iPhone | usuário 1 | `100.96.1.2` |
| Mac mini | usuário 2 | `100.96.1.3` |

A aplicação (`gym-app`) é um acompanhamento de fichas de treino: nginx servindo a
interface, backend Express e SQLite. A porta do nginx é vinculada ao **endereço do
túnel**, não a `0.0.0.0` — é esse vínculo, e não a conexão VPN, que decide a
superfície exposta.

Sobre esse desenho atuam três controles: **MFA** no ingresso dos usuários,
**filtragem de domínios e IPS** pelo CloudConnexa Shield, e **autorização por
registro** na própria API.

## Organização do repositório

| Caminho | Conteúdo |
| --- | --- |
| `relatorio-v2/` | relatório final em LaTeX e o PDF compilado |
| `relatorio/` | primeira versão, mais longa, em abntex2 |
| `gym-app/` | a aplicação: API Express, interface web, seed do banco |
| `scripts/` | coleta de evidência reproduzível |
| `evidencias/` | saídas brutas das coletas, nomeadas por data e hora |
| `capturas/` | 66 capturas de tela, agrupadas por etapa |
| `docker/`, `compose.yaml` | empacotamento dos dois contêineres |

## Reproduzir as evidências

Os dois scripts não dependem deste projeto estar rodando e podem ser lidos antes
de executados.

```bash
./scripts/tunel.sh
```

Descobre qual interface `utun` pertence ao CloudConnexa nesta máquina e qual
endereço ela recebeu. O critério é a presença de IPv4 — um Mac costuma ter várias
`utun` de serviços do próprio sistema, todas sem IPv4.

```bash
./scripts/evidencia-isolamento.sh
```

Testa a aplicação por três caminhos no mesmo instante — loopback, IP da LAN e IP
do túnel — e grava o resultado em `evidencias/isolamento/` com carimbo de tempo.
Um serviço de controle deliberadamente vinculado a `0.0.0.0` responde em paralelo:
sem ele, uma conexão recusada não distinguiria o vínculo de endereço de um
isolamento imposto pelo roteador ou pela permissão de rede local do macOS.

O canário abre uma porta alta aleatória em `0.0.0.0` enquanto a coleta roda, e a
fecha ao terminar. É deliberado — é a condição de o controle valer alguma coisa —
mas convém saber disso antes de executar o script numa rede que não seja sua.

As quatro coletas de 26/11/2026 citadas no Capítulo 3 estão em
`evidencias/isolamento/`, e as quatro de 08/12/2026 sobre o Shield em
`evidencias/shield/`, incluindo a linha de base capturada **antes** de ligar a
filtragem.

## Subir a aplicação

```bash
cp .env.example .env
```

Edite o `.env`: gere o `JWT_SECRET` com o comando indicado no próprio arquivo e
ajuste `PUBLISH_IP`. O padrão `127.0.0.1` expõe apenas a própria máquina; para a
demonstração pela VPN, use o IP que o `tunel.sh` devolveu. O `.env` não é
versionado.

```bash
docker compose up --build
```

## Compilar o relatório

```bash
cd relatorio-v2 && latexmk -pdf relatorio-v2.tex
```

Requer uma distribuição TeX com `pdflatex`, `latexmk`, TikZ e `adjustbox`. As
figuras apontam para `../capturas/`, então o PDF reflete as capturas reais do
repositório — nada é copiado à mão.

## O que o trabalho verificou, e o que não

Três resultados sustentam a análise:

- **Estar na VPN não expõe a aplicação.** Com o túnel ativo e a porta publicada em
  `127.0.0.1`, a aplicação permaneceu inalcançável pelo próprio túnel. A conexão
  cria um caminho possível; quem decide se há algo no fim dele é o endereço em que
  o serviço escuta.
- **O segundo fator pode viver fora do serviço que o exige.** A conta
  administradora entra por identidade federada, e o segundo fator é cobrado pelo
  provedor. Não há caminho de entrada que o dispense.
- **Estar na rede não concede acesso ao dado.** A API verifica a propriedade de
  cada ficha; um professor consultando a ficha de aluno de outro professor recebe
  HTTP 404, mesmo vindo de um dispositivo autorizado.

E três limites, registrados no relatório em vez de omitidos:

- **A filtragem alcançou IPv4, não IPv6.** A WPC está configurada como *IPv4 Only*,
  de modo que o túnel não transporta IPv6 e as consultas AAAA escapam da política.
  Facebook e Instagram continuaram respondendo por `curl -6`.
- **O log de auditoria não distingue a causa da falha.** Uma senha incorreta e um
  código TOTP incorreto produzem o mesmo `User Portal Login Failure`. O que o
  registro preserva é a rastreabilidade, não o diagnóstico.
- **O IPS só enxerga o tráfego tunelado.** Com *Split Tunnel On*, a navegação comum
  sai pela conexão local e não é inspecionada — ainda que as regras de DNS a
  alcancem, por precedência do resolvedor da WPC.

## Aviso

Repositório de trabalho acadêmico, publicado como evidência do processo. As
capturas documentam uma organização de testes criada para a disciplina, com três
contas e dados fictícios. Nenhuma credencial em uso está versionada: o `.env` é
ignorado pelo git, e os códigos temporários visíveis nas capturas expiraram no
momento em que foram gerados.
