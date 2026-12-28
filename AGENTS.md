# Instruções para agentes

Este repositório é mantido com apoio de agentes. Antes de editar, leia este arquivo e o `README.md`.

## Objetivo do projeto

`Desenhando Confiança` é o site e manuscrito do livro *Para entender e projetar agentes e interfaces generativas confiáveis*.

Arquitetura editorial atual:

- Home `/`: capa com o tesseract dos quatro critérios, estado do livro, por onde começar, notas públicas e log global.
- `/sumario/`: sumário público completo.
- `/sobre-o-livro/`: apresentação única do livro.
- `/design/`: referência pública central de design editorial e visual.
- `/autores/`: autores e colaboradores.
- `/notas/`: índice público de notas complementares.
- `/livro/.../`: capítulos. Não recrie `/livro/` como página índice; o sumário vive em `/sumario/`.

## Rotina padrão

1. Entenda o pedido e identifique arquivos afetados.
2. Verifique o estado do Git antes de editar:

   ```bash
   git status --short
   ```

3. Leia os arquivos relevantes antes de alterar.
4. Faça mudanças pequenas e coerentes.
5. Rode a verificação completa:

   ```bash
   npm run verify
   ```

6. Se o usuário pediu commit, faça um commit claro e pequeno.
7. Se o usuário pediu deploy, rode:

   ```bash
   npm run deploy
   ```

8. Se houver push, informe o link do commit no GitHub.

## Comandos disponíveis

```bash
npm run verify
```

Executa testes, build público, checagem de links do build público, build interno e checagem de links do build interno.

```bash
npm run deploy
```

Gera o build público, checa links e publica `dist/` no Cloudflare Pages.

```bash
npm run release -- vX.Y.Z "Resumo da rodada"
```

Com a árvore Git limpa, cria uma tag anotada, valida tudo, publica e faz push de `main` com tags.

Use release apenas quando o usuário pedir fechamento de versão. A tag precisa existir antes do build final para os logs mostrarem a versão em vez de `Ainda não lançada`.

## Versões

A tag Git `vX.Y.Z` é a única fonte de versão do projeto. Site publicado, logs, `package.json` e notas de design apontam para ela.

Numeração:

- `Y` (meio) sobe em marcos de design ou de estrutura do site: tipografia, layout, hero, navegação, componentes novos. `Z` volta a zero.
- `Z` (último) sobe em revisões de conteúdo, correções e ajustes pequenos.
- `1.0.0` fica reservada para o livro completo.

Regras:

- Não publique sem fechar versão. Entrada com `Ainda não lançada` só pode existir em prévia local ou build interno.
- Mudanças de design entram por branch (`design/...`), com aprovação de quem pediu antes do merge em `main`. Faça merge sem squash: os logs dependem do hash original dos commits.
- Toda mudança de design precisa de entrada em `src/_data/changelog.js` com `kinds: ['design']` e páginas afetadas, para aparecer no log global com a frase padrão.
- Marcos de design devem ter registro em `/design/` citando a versão em que entraram. Escreva esse registro no fechamento, quando o número já estiver definido.
- O último commit antes de `npm run release` atualiza `version` em `package.json` e `package-lock.json` para o mesmo número da tag.
- O workflow manual do GitHub Actions incrementa `Z` por padrão. Para marcos de design, informe a versão no campo `version` ao acionar o workflow, ou use `npm run release -- vX.Y.0 "Resumo"`.
- Antes de editar ou fechar versão, sincronize com `origin/main`: mais de um agente escreve neste repositório.

## Fechamento pelo GitHub Actions

Há um workflow versionado em `.github/workflows/twice-daily-release.yml`.

Ele não possui agendamento e só pode ser acionado manualmente no GitHub Actions.

Comportamento:

- busca histórico e tags completos;
- verifica se há commits desde a última tag `vX.Y.Z`;
- se não houver commits novos, encerra sem build/deploy;
- se houver, cria a versão informada no campo `version` ou, se ele estiver vazio, a próxima versão patch;
- cria a tag antes do build para os logs exibirem a versão correta;
- roda `npm run verify`;
- publica `dist/` no Cloudflare Pages;
- envia a tag para o GitHub.

Secrets necessários no GitHub Actions:

```text
CLOUDFLARE_API_TOKEN
CLOUDFLARE_ACCOUNT_ID
```

Pull requests são publicadas automaticamente pela integração oficial entre Cloudflare Pages e GitHub. O workflow `pull-request-preview-build.yml` roda `npm run verify` sem secrets; o deploy e o comentário com as URLs são responsabilidade da Cloudflare. Não crie um segundo deploy por GitHub Actions nem combine checkout de código de PR externa e secrets no mesmo job.

Exceção documentada: `.github/workflows/release-on-comment.yml`, job `release`, faz checkout do commit do PR com `contents: write`. Esse job não recebe secrets de deploy e não executa código do PR: usa `npm version --ignore-scripts` e não instala dependências. O `npm`, porém, lê o `.npmrc` do checkout; por isso o workflow só aceita PRs de branches do próprio repositório e comandos `/release` de administradores, e qualquer mudança nessas condições exige revisão explícita. O job `verify`, que roda `npm ci --ignore-scripts` e `npm run verify` sobre o código do PR, não recebe permissão de escrita nem secrets.

Não adicione agendamentos ou deploy automático da produção em todo push sem alinhamento explícito com o usuário. Releases e deploys de produção devem ser solicitados e executados manualmente.

## Logs editoriais

O projeto tem dois níveis de log.

### Log por página

Capítulos e páginas exibem `Log de mudanças` específico do arquivo, agrupado por dia:

```text
HH:mm — Descrição editorial. Autor · Ver alteração · versão
```

Regras:

- O autor deve linkar para `/autores/#...` quando houver perfil correspondente.
- `Ver alteração` deve apontar para o commit no GitHub.
- A versão vem da primeira tag que contém o commit.
- Se o commit ainda não estiver em tag, mostrar `Ainda não lançada`.

### Log global da home

A home exibe o log geral do projeto. O resumo deve seguir o padrão:

```text
Mudanças de [tipo(s)] em [página(s)/área(s)].
```

Exemplos:

```text
Mudanças de conteúdo em Verificabilidade.
Mudanças de estrutura editorial em Home, Notas e Design.
Mudanças de design e conteúdo em Sobre o livro.
```

Páginas citadas no log global devem apontar para páginas públicas existentes. Não crie links para páginas removidas ou internas.

## Regras editoriais importantes

- `/livro/` não deve existir como página índice. O sumário está em `/sumario/`.
- Links para capítulos como `/livro/introducao/`, `/livro/prefacio/` e `/livro/verificabilidade/` são válidos.
- `/sobre-o-livro/` é a apresentação principal do livro.
- Mantenha seções curtas de `Design` e `Autores` em `/sobre-o-livro/`.
- Não reintroduza bloco longo `Sobre o autor` em `/sobre-o-livro/`.
- Se uma página pública for removida, revise navegação, README e changelog para evitar links quebrados.
- Preserve a sintaxe de sidenotes: identificadores de nota iniciados por `sn-` viram sidenotes; outras notas continuam como footnotes.

## Estados editoriais

Use os campos de front matter conforme o README:

- `status: published`: público.
- `status: review`: público com etiqueta de revisão.
- `status: internal-review` + `draft: true`: somente build interno.
- `status: draft` + `draft: true`: somente build interno.

Combinações inválidas interrompem o build.

## Antes de responder ao usuário

Inclua um resumo objetivo do que mudou e das validações executadas.

Quando houver commit+push, informe:

- link do commit;
- se houve deploy, a URL gerada pelo Cloudflare Pages;
- comandos de validação executados.

Não diga que fez deploy, push, release ou validação sem ter executado o comando correspondente.