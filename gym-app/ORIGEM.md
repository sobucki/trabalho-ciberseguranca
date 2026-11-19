# Origem deste diretório

Este diretório é uma cópia do repositório `gym-app`, incorporada ao
trabalho final como o "ativo crítico" a ser protegido pela VPN.
O `.git` próprio foi removido para que o código passe a ser versionado
pelo repositório da raiz; o histórico original segue no GitHub.

| | |
| --- | --- |
| Repositório de origem | `git@github.com:sobucki/gym-app.git` |
| Branch | `main` |
| Commit | `ec9a2897ae0604356c2cc665ff413a31b9a986bc` |
| Data do commit | 29/07/2025 20:02 |
| Assunto | Merge pull request #6 from sobucki/feature/refactoring-pattern |
| Estado na cópia | árvore limpa, sem commits locais pendentes |

## Nota sobre dependências

O repositório de origem versionava `backend/node_modules`:
1588 dos 1694 arquivos rastreados estavam ali.
Isso antecede o `backend/.gitignore`, que já ignora `/node_modules`.
Na raiz essas dependências **não** são versionadas: são reinstaladas com
`npm ci` a partir do `package-lock.json`.
