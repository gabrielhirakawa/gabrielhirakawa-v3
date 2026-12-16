# Como publicar um artigo

Crie uma pasta em `src/posts` com o nome que deve aparecer na URL. Use letras minúsculas sem acentos, números e hífens. Por exemplo, `src/posts/meu-post/pt.md` aparece em `/blog/meu-post`.

Salve a capa e as imagens na mesma pasta. Comece o arquivo `pt.md` assim:

```markdown
---
title: "Título do artigo"
date: "2026-12-16"
excerpt: "Resumo que aparece no card."
cover: "./capa.webp"
---

Escreva o primeiro parágrafo aqui. O título já aparece no topo.

## Uma seção

Texto com **negrito** e [um link](https://example.org).

![Descrição da imagem](./foto.jpg)

Continue o texto depois da imagem.
```

Use a data no formato AAAA-MM-DD. A capa é opcional. Para publicar sem imagens, remova a linha de capa e o exemplo de foto. Use PNG, JPG, WebP, GIF ou AVIF. HTML embutido fica desativado.

Para traduzir, adicione `en.md` na mesma pasta com o título, resumo e texto em inglês. As duas versões podem usar as mesmas imagens. Enquanto houver um único idioma, as duas páginas mostram a versão disponível.

O blog encontra os arquivos automaticamente e ordena os cards do mais recente ao mais antigo. Confira em desenvolvimento com `yarn start`. Para publicar no site estático, inclua os arquivos no Git e gere uma nova build.
