# DDD + MVC + RSC - backend

Nesse projeto, se trata de um multirepo. O back é Springboot, o Front é um react, e o mobile é flutter.

A arquitetura aqui é focada em uma subestrutura dentro de cada parte do projeto. O gitignore é vazado para a root do projeto junto com alguns sistmas de docker e etc.

*execute apenas por ./run_backend*

O backend usa CSR

A pasta docs tem documentos auto-gerados durante o desenvolvimento para mapeamento das tarefas que iam acontendo durante o desenvolvimento. E também tem os diagramas, tantos os novos quanto as primeiras versões.

A pipiline de CI/CD está configurada de forma indepotende para os módulos. Então se o front mudar e o back não, não vai ser tudo atualizado, e vice-versa.

NOTA, O front usa data class ao inves do padrão do react, que seria interfaces, eu fiz isso porque aproxima do java.

O flutter está com a arquitetura que o framework recomenda. Então possui providers para injeção visual

Para rodar, tente usar o WSL caso esteja no windows. O docker aqui é nescessario, porque o java depende de alguns recursos secundarios, como minio.
