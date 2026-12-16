# Gabriel Hirakawa

Portfólio e blog bilíngues em Astro, TypeScript e Markdown. O calendário da home usa React e guarda a atividade pública do GitHub no navegador por uma hora.

## Desenvolvimento

Use Node 24 (versão indicada em `.nvmrc` e `.tool-versions`) e npm.

```sh
npm ci
npm run dev
```

Abra [a página local](http://127.0.0.1:3001/). Para encerrar o servidor em segundo plano, use `npx astro dev stop`.

- `npm run check` verifica os tipos.
- `npm test` gera o site e verifica HTML, SEO, imagens, links locais e feeds.
- `npm run build` gera os arquivos estáticos em `dist/`.
- `npm run preview` serve a build localmente.

## Conteúdo

Veja [como escrever e traduzir artigos](src/posts/README.md). As páginas usam as mensagens de `src/lib/messages.ts`. Os caminhos existentes foram mantidos, incluindo `/sobre`, `/about`, `/blog` e `/en/blog`. O gráfico usa a API pública de contribuições de J. Gruber.

## Publicação

Sirva `dist/` na raiz do domínio, com suporte a index.html por diretório e 404.html para páginas ausentes. O endereço padrão é https://gabrielhirakawa.com.br. Defina `SITE_URL` durante a build para usar outro domínio. A imagem padrão de compartilhamento em `public/social.png` contém o domínio original.

O workflow Site executa as verificações em PRs e pushes para master. A publicação no GitHub Pages só ocorre ao executar manualmente o workflow na master. Antes disso, configure o Pages para usar GitHub Actions e o domínio personalizado no repositório. Não há necessidade de servidor Node em produção.
