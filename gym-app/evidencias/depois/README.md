# Evidências posteriores

Coletadas em 19/11/2026 contra o Compose local. `00-http.txt` contém status, cabeçalhos selecionados e corpos/resumos observados. Credenciais e valores de sessão foram removidos; todos os dados de atletas são fictícios.

A sequência principal foi: professor entrou, criou e editou uma ficha pelo navegador; a API confirmou a ficha; `docker compose restart` preservou seu ID e peso; a ficha foi excluída pela interface. Uma segunda ficha fictícia comprovou o diálogo de cancelamento/confirmação. O perfil de aluno mostrou somente seu próprio registro, sem ações de criação/edição/exclusão.

A captura 02 foi feita durante a primeira verificação; 01/03/04/05/06 registram os controles finais. A evidência original permanece em `../../../capturas/antes/`.

`07-testes-backend.txt`, `10-build-web.txt` e `11-build-docker.txt` registram os comandos finais aprovados; `08-curl-sem-credencial.txt` contém a resposta curl sem sessão e `09-containers.txt` mostra saúde e portas publicadas.
