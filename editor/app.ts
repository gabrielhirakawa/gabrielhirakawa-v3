import { EditorView, minimalSetup } from 'codemirror';
import { EditorState } from '@codemirror/state';
import { markdown } from '@codemirror/lang-markdown';
import MarkdownIt from 'markdown-it';

type Lang = 'pt' | 'en';
type Ref = { slug: string; lang: Lang };
type Summary = Ref & { title: string; date: string; draft: boolean };
type Post = Summary & {
  body: string;
  excerpt: string;
  tags: string[];
  cover?: string;
  version: string | null;
};
const el = (id: string) => document.getElementById(id)!;
const input = (id: string) => el(id) as HTMLInputElement;
const modal = el('metadata') as HTMLDialogElement;
const form = modal.querySelector('form')!;
const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const same = (a: Ref, b: Ref) => a.slug === b.slug && a.lang === b.lang;
const path = (item: Ref) =>
  (item.lang === 'pt' ? '' : '/en') + '/blog/' + item.slug;
const api = (route: string, item: Ref) =>
  '/editor/' +
  route +
  '?slug=' +
  encodeURIComponent(item.slug) +
  '&lang=' +
  item.lang;
const imageUrl = (item: Ref, file: string) =>
  api('image', item) + '&name=' + encodeURIComponent(file.replace(/^\.\//, ''));
const localDate = () => new Date().toLocaleDateString('sv-SE');
let list: Summary[] = [];
let current: Post;
let revision = 0;
let saved = 0;
let timer: number;
let saving: Promise<void> | undefined;
let uploading = false;

function status(message: string, error = false) {
  el('status').textContent = message;
  el('status').classList.toggle('error', error);
}
function report(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  status(message, true);
  if (modal.open) el('formError').textContent = message;
}
async function request(url: string, body?: string | File) {
  const response = await fetch(
    url,
    body === undefined
      ? {}
      : {
          method: 'POST',
          headers: { 'X-Local-Editor': '1' },
          body,
        }
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Falha ao salvar.');
  return data;
}

const md = new MarkdownIt({ html: false });
const originalImage = md.renderer.rules.image!;
md.renderer.rules.image = (tokens, i, opts, env, self) => {
  const src = String(tokens[i].attrGet('src') || '');
  if (!src.startsWith('https://'))
    tokens[i].attrSet('src', imageUrl(current, src));
  return originalImage(tokens, i, opts, env, self);
};
function preview() {
  const body = current.body;
  const visible = body.replace(/<!--[\s\S]*?-->/g, '');
  const words = visible.trim() ? visible.trim().split(/\s+/).length : 0;
  const minutes = Math.max(1, Math.ceil(words / 220));
  const date = new Date(current.date).toLocaleDateString(
    current.lang === 'pt' ? 'pt-BR' : 'en',
    { dateStyle: 'long', timeZone: 'UTC' }
  );
  el('stats').textContent = words + ' palavras · ' + minutes + ' min';
  el('previewTitle').textContent = current.title;
  el('byline').textContent =
    'Gabriel Hirakawa · ' + date + ' · ' + minutes + ' min';
  el('render').innerHTML = md.render(visible);
  el('render')
    .querySelectorAll('a')
    .forEach((link) => {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    });
}

const extensions = [
  minimalSetup,
  markdown(),
  EditorView.lineWrapping,
  EditorView.theme(
    { '&': { color: '#eae8eb' }, '.cm-content': { caretColor: '#51d3bf' } },
    { dark: true }
  ),
  EditorView.contentAttributes.of({
    'aria-label': 'Conteúdo Markdown',
    spellcheck: 'true',
  }),
  EditorView.updateListener.of((update) => {
    if (update.docChanged) {
      current.body = update.state.doc.toString();
      changed();
    }
  }),
  EditorView.domEventHandlers({
    drop(event) {
      if (!event.dataTransfer?.files.length) return false;
      event.preventDefault();
      el('markdown').classList.remove('drag');
      const pos = editor.posAtCoords({ x: event.clientX, y: event.clientY });
      if (pos !== null) editor.dispatch({ selection: { anchor: pos } });
      void insertImages([...event.dataTransfer.files]);
      return true;
    },
    paste(event) {
      if (!event.clipboardData?.files.length) return false;
      event.preventDefault();
      void insertImages([...event.clipboardData.files]);
      return true;
    },
  }),
];
const editor: EditorView = new EditorView({
  parent: el('markdown'),
  extensions,
});
function sidebar() {
  const box = el('list');
  box.replaceChildren();
  for (const draft of [true, false]) {
    const group = list.filter((item) => item.draft === draft);
    const h = document.createElement('h3');
    h.textContent = (draft ? 'Rascunhos' : 'Publicados') + ' · ' + group.length;
    box.append(h);
    for (const item of group) {
      const button = document.createElement('button');
      const info = document.createElement('small');
      info.textContent =
        item.lang.toUpperCase() +
        ' · ' +
        item.date.slice(0, 10).split('-').reverse().join('/');
      button.textContent = item.title;
      button.append(info);
      button.classList.toggle('active', !!current && same(item, current));
      button.onclick = () => openPost(item).catch(report);
      box.append(button);
    }
  }
}
function syncList() {
  list = [{ ...current }, ...list.filter((item) => !same(item, current))].sort(
    (a, b) => Date.parse(b.date) - Date.parse(a.date)
  );
  el('publish').textContent = current.draft ? 'Publicar' : 'Voltar a rascunho';
  sidebar();
}
function changed() {
  revision++;
  status('Alterações pendentes');
  preview();
  clearTimeout(timer);
  timer = window.setTimeout(() => flush().catch(report), 900);
}
async function flush() {
  clearTimeout(timer);
  while (saving) await saving;
  while (revision !== saved) {
    if (!current.title.trim())
      throw new Error('Preencha o título para salvar.');
    const at = revision;
    status('Salvando…');
    saving = request(api('post', current), JSON.stringify(current))
      .then((result) => {
        current.version = result.version;
        saved = at;
        syncList();
        status('Salvo ✓');
      })
      .finally(() => {
        saving = undefined;
      });
    await saving;
  }
}
function load(post: Post) {
  current = post;
  revision = saved = 0;
  input('title').value = post.title;
  editor.setState(EditorState.create({ doc: post.body, extensions }));
  el('workspace').hidden = false;
  el('location').textContent = post.slug + '/' + post.lang + '.md';
  el('preview').scrollTop = el('markdown').scrollTop = 0;
  for (const lang of ['pt', 'en'])
    el(lang).classList.toggle('active', lang === post.lang);
  if (matchMedia('(max-width:1000px)').matches)
    document.body.classList.remove('menu-open');
  history.replaceState(null, '', '#' + post.slug + '/' + post.lang);
  syncList();
  preview();
  status('Salvo ✓');
}
async function openPost(item: Ref) {
  if (uploading || modal.open) throw new Error('Aguarde o envio da imagem.');
  await flush();
  const previous = current;
  const previousRevision = revision;
  const data = await request(api('post', item));
  if (previous !== current || revision !== previousRevision || modal.open)
    return;
  load({
    ...data,
    lang: item.lang,
    slug: item.slug,
    tags: data.tags || [],
    draft: data.draft ?? false,
  });
}
input('title').oninput = () => {
  current.title = input('title').value;
  changed();
};
el('save').onclick = () => flush().catch(report);
el('real').onclick = async () => {
  try {
    await flush();
    window.open(path(current), '_blank', 'noopener');
  } catch (e) {
    report(e);
  }
};
el('publish').onclick = async () => {
  if (uploading || saving) return;
  if (
    !confirm(
      current.draft
        ? 'Incluir esta versão na próxima build de produção? Isso não faz deploy.'
        : 'Retirar esta versão da próxima build de produção?'
    )
  )
    return;
  try {
    await flush();
    const next = { ...current, draft: !current.draft };
    el('workspace').inert = true;
    el('list').inert = true;
    input('new').disabled = true;
    const result = await request(api('post', next), JSON.stringify(next));
    current.draft = next.draft;
    current.version = result.version;
    syncList();
    status(current.draft ? 'Rascunho salvo' : 'Pronto para a build');
  } catch (e) {
    report(e);
  } finally {
    el('workspace').inert = false;
    el('list').inert = false;
    input('new').disabled = false;
  }
};

let mode: 'new' | 'edit' | 'translate';
let cover: string | undefined;
function details(action: typeof mode, language?: Lang) {
  if (uploading) return;
  mode = action;
  form.reset();
  el('formError').textContent = '';
  const editing = action === 'edit';
  const fresh = action === 'new';
  el('dialogTitle').textContent = editing
    ? 'Detalhes do artigo'
    : fresh
      ? 'Novo artigo'
      : 'Nova tradução';
  el('submit').textContent = editing ? 'Salvar detalhes' : 'Criar rascunho';
  input('subject').value = editing ? current.title : '';
  input('excerpt').value = editing ? current.excerpt : '';
  input('slug').value = fresh ? '' : current.slug;
  input('slug').readOnly = !fresh;
  input('lang').value = language || current?.lang || 'pt';
  input('lang').disabled = !fresh;
  input('date').value = fresh ? localDate() : current.date.slice(0, 10);
  input('tags').value = fresh ? '' : current.tags.join(', ');
  cover = fresh ? undefined : current.cover;
  el('currentCover').hidden = !cover;
  if (cover)
    (el('thumbnail') as HTMLImageElement).src = imageUrl(current, cover);
  let custom = false;
  input('slug').oninput = () => {
    custom = !!input('slug').value;
  };
  input('subject').oninput = () => {
    if (fresh && !custom) input('slug').value = slugify(input('subject').value);
  };
  modal.showModal();
  input('subject').focus();
}
el('details').onclick = () => details('edit');
el('new').onclick = () => details('new');
el('removeCover').onclick = () => {
  cover = undefined;
  el('currentCover').hidden = true;
  input('cover').value = '';
};
el('cancel').onclick = () => modal.close();
for (const lang of ['pt', 'en'] as const) {
  el(lang).onclick = () => {
    if (lang === current.lang) return;
    const item = list.find(
      (row) => row.lang === lang && row.slug === current.slug
    );
    if (item) openPost(item).catch(report);
    else details('translate', lang);
  };
}
modal.oncancel = (e) => {
  if (input('submit').disabled) e.preventDefault();
};
form.onsubmit = async (event) => {
  event.preventDefault();
  const submit = input('submit');
  if (submit.disabled || uploading) return;
  submit.disabled = true;
  input('cancel').disabled = true;
  try {
    await flush();
    const editing = mode === 'edit';
    const data: Post = {
      slug: input('slug').value,
      lang: input('lang').value as Lang,
      title: input('subject').value.trim(),
      excerpt: input('excerpt').value.trim(),
      date: input('date').value,
      tags: input('tags')
        .value.split(',')
        .map((x) => x.trim())
        .filter(Boolean),
      cover,
      draft: editing ? current.draft : true,
      body: editing ? current.body : '',
      version: editing ? current.version : null,
    };
    const file = input('cover').files?.[0];
    if (editing && file)
      data.cover = (await request(api('image', data), file)).path;
    const result = await request(
      api('post', data),
      JSON.stringify({ ...data, translation: mode === 'translate' })
    );
    data.version = result.version;
    modal.close();
    if (editing) {
      Object.assign(current, data);
      input('title').value = current.title;
      syncList();
      preview();
      status('Salvo ✓');
    } else {
      load(data);
      if (file) {
        uploading = true;
        current.cover = (await request(api('image', data), file)).path;
        changed();
        await flush();
      }
    }
  } catch (e) {
    report(e);
  } finally {
    submit.disabled = false;
    input('cancel').disabled = false;
    uploading = false;
  }
};

function insert(before: string, after = '', sample = 'texto') {
  const { from, to } = editor.state.selection.main;
  const text = editor.state.sliceDoc(from, to) || sample;
  const anchor = from + before.length;
  editor.dispatch({
    changes: { from, to, insert: before + text + after },
    selection: { anchor, head: anchor + text.length },
  });
  editor.focus();
}
el('heading').onclick = () => insert('## ', '', 'Subtítulo');
el('bold').onclick = () => insert('**', '**');
el('italic').onclick = () => insert('*', '*');
el('link').onclick = () => insert('[', '](https://)');
el('image').onclick = () => input('upload').click();
input('upload').onchange = () => {
  void insertImages(Array.from(input('upload').files || []));
  input('upload').value = '';
};
async function insertImages(files: File[]) {
  if (uploading || !current) return;
  uploading = true;
  try {
    for (const file of files) {
      const result = await request(api('image', current), file);
      const alt = file.name.replace(/\.[^.]+$/, '').replace(/[\[\]]/g, '');
      const pos = editor.state.selection.main.head;
      const image = '\n\n![' + alt + '](' + result.path + ')\n\n';
      editor.dispatch({
        changes: { from: pos, insert: image },
        selection: { anchor: pos + image.length },
      });
    }
    editor.focus();
  } catch (e) {
    report(e);
  } finally {
    uploading = false;
  }
}
el('markdown').ondragover = (e) => {
  e.preventDefault();
  el('markdown').classList.add('drag');
};
el('markdown').ondragleave = () => el('markdown').classList.remove('drag');
el('menu').onclick = () => document.body.classList.toggle('menu-open');
el('focus').onclick = () => {
  el('focus').textContent = document.body.classList.toggle('focus')
    ? 'Sair do foco'
    : 'Foco';
  editor.focus();
};
function layout() {
  el('toggle').classList.toggle(
    'active',
    !document.body.classList.contains('no-preview')
  );
  el('toggle').textContent =
    matchMedia('(max-width:760px)').matches &&
    !document.body.classList.contains('no-preview')
      ? 'Escrever'
      : 'Prévia';
}
const narrow = matchMedia('(max-width:760px)');
document.body.classList.toggle('no-preview', narrow.matches);
narrow.addEventListener('change', () => {
  document.body.classList.toggle('no-preview', narrow.matches);
  layout();
});
layout();
el('toggle').onclick = () => {
  document.body.classList.toggle('no-preview');
  layout();
};
window.addEventListener('resize', layout);
window.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
    event.preventDefault();
    if (!modal.open) flush().catch(report);
  }
  if (event.key === 'Escape' && document.body.classList.contains('focus'))
    el('focus').click();
});
window.addEventListener('beforeunload', (event) => {
  if (revision !== saved || uploading || saving) {
    event.preventDefault();
  }
});
async function start() {
  list = await request('/editor/list');
  sidebar();
  const first =
    list.find((row) => row.slug + '/' + row.lang === location.hash.slice(1)) ||
    list[0];
  if (first) await openPost(first);
  else details('new');
}
start().catch(report);
