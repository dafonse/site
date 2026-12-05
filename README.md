# dafonse — site

Portfólio e base de conhecimento de André Fonseca, publicado com Jekyll no GitHub Pages:
https://dafonse.github.io/site/

## Estrutura

| Onde | O quê |
|---|---|
| `index.html` | Página inicial (portfólio) |
| `notas.html` | Índice da base de conhecimento (`/notas/`) |
| `_docs/` | Notas em Markdown; fórmulas com `$$ … $$` são renderizadas pelo MathJax |
| `_posts/` | Posts do blog (o link "Blog" só aparece no menu quando existe algum post) |
| `_data/portfolio.yml` | Textos da home: foco, áreas, competências e modo de trabalho |
| `_data/projects.yml` | Projetos em destaque e os filtros da home |
| `_data/docs.yml` | Grupos e ordem das notas no menu lateral |
| `_data/navigation.yml` | Links do cabeçalho |
| `assets/css/main.css` | Sistema visual: cores, tipografia, componentes e animações |
| `assets/js/main.js` | Menu no celular, filtro de projetos, busca, índice das notas e animações de entrada |
| `assets/img/` | Logo (`logo.svg`) e ícones do site |

## Escrevendo uma nota

1. Crie `_docs/<tema>/<nome>.md` com o front matter:

   ```yaml
   ---
   title: Minha nota
   description: Uma frase que aparece nos cartões e na busca.
   permalink: /docs/<tema>/<nome>/
   ---
   ```

2. Adicione `<tema>/<nome>` a um grupo em `_data/docs.yml`.

Os títulos `##` e `###` da nota formam o índice "Nesta página" automaticamente.

## Contato

Para mostrar botões de e-mail e LinkedIn na seção de contato, preencha `email` e `linkedin` em `_config.yml`.

## Rodando localmente

Com Ruby e Bundler instalados:

```bash
bundle install
bundle exec jekyll serve
```

O site abre em http://localhost:4000/site/.

## Movimento e acessibilidade

As animações seguem os tokens de `assets/css/main.css` (`--dur-*`, `--ease*`) e são desligadas quando o sistema pede movimento reduzido (`prefers-reduced-motion`).

## Licença

Baseado originalmente no [Jekyll Doc Theme](https://github.com/aksakalli/jekyll-doc-theme), sob a [licença MIT](LICENSE).
