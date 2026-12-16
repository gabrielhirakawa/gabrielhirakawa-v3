# Como publicar um artigo

Crie uma pasta em `src/posts` com o nome que deve aparecer na URL. Use letras minúsculas sem acentos, números e hífens. Por exemplo, `src/posts/meu-post/pt.md` aparece em `/blog/meu-post`.

Salve a capa e as imagens na mesma pasta. Comece o arquivo `pt.md` assim:

```markdown
---
title: "Título do artigo"
date: "2026-12-16"
excerpt: "Resumo que aparece no card."
cover: "./capa.webp"
draft: false
tags: ["tecnologia"]
---

Escreva o primeiro parágrafo aqui. O título já aparece no topo.

## Uma seção

Texto com **negrito** e [um link](https://example.org).

![Descrição da imagem](./foto.jpg)

Continue o texto depois da imagem.
```

Use a data no formato AAAA-MM-DD. A capa é opcional. Para publicar sem imagens, remova a linha de capa e o exemplo de foto. Use PNG, JPG, WebP, GIF ou AVIF. Use Markdown de fontes confiáveis, pois o Astro aceita HTML embutido.

Para traduzir, adicione `en.md` na mesma pasta com o título, resumo e texto em inglês. As duas versões podem usar as mesmas imagens. Quando falta uma tradução, as duas listagens apontam para a versão disponível. Cada feed RSS inclui apenas os textos do próprio idioma.

O blog encontra os arquivos automaticamente e ordena os cards do mais recente ao mais antigo. Confira em desenvolvimento com `npm run dev`. Para publicar no site estático, inclua os arquivos no Git e gere uma nova build.

Com `draft: true`, o artigo aparece com o selo Rascunho em `npm run dev`. O build de produção, o sitemap e o RSS excluem rascunhos. Um rascunho continua visível para quem acessa o repositório. O campo opcional `updatedAt` aceita a data da revisão no formato AAAA-MM-DD. O tempo de leitura é estimado a partir do texto.

## Editor local

Com `npm run dev` em execução, abra [o editor](http://127.0.0.1:3001/editor). Em janelas estreitas, o botão ☰ abre a lista e o botão Prévia alterna entre o texto e a leitura.

1. Em **Novo artigo**, informe título e resumo. Confira o endereço antes de criar o rascunho. Ele define a pasta compartilhada pelas traduções e fica fixo para preservar os links.
2. Escreva em Markdown. A edição salva o arquivo local após uma pausa curta. Use **Salvar** ou **⌘/Ctrl + S** para gravar imediatamente. Confira o indicador de salvamento antes de sair.
3. Arraste uma imagem para o texto, cole da área de transferência ou use **Imagem**. Ajuste o texto alternativo entre colchetes. Cada arquivo pode ter até 12 MB. Em **Detalhes**, defina capa, resumo, data e tags.
4. Use **PT** e **EN** para alternar entre versões ou iniciar uma tradução em branco. Cada versão tem seu próprio status.
5. A prévia rápida usa Markdown sem HTML. Use **Ver no site** para conferir a renderização final no Astro. **Foco** oculta os painéis laterais.
6. **Publicar** inclui a versão na próxima build. **Voltar a rascunho** faz o inverso. Nenhuma ação do editor faz commit, push ou deploy.

O editor grava em `src/posts` e só está disponível no servidor de desenvolvimento local. Uma edição externa do mesmo arquivo bloqueia a gravação. Nesse caso, copie o texto pendente antes de recarregar.
