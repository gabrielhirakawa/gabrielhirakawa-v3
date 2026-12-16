import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiChevronDown, FiSearch } from 'react-icons/fi';
import { postsFor } from '../posts';

const normalize = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export default function Blog({ text, base }) {
  const [query, setQuery] = useState('');
  const [year, setYear] = useState('');
  const en = text.locale === 'en';
  const posts = postsFor(text.locale);
  const years = [...new Set(posts.map(post => post.date.slice(0, 4)))];
  const search = normalize(query.trim());
  const matches = posts.filter(post => post.date.startsWith(year) &&
    normalize(post.title + ' ' + post.excerpt).includes(search));

  return (
    <section className="blog">
      <h1>Blog<span>.</span></h1>
      <div className="blog-layout">
        <aside aria-label={en ? 'Filters' : 'Filtros'}>
          <label>
            {en ? 'Search' : 'Buscar'}
            <div className="search">
              <FiSearch aria-hidden="true" />
              <input type="search" value={query} onChange={e => setQuery(e.target.value)}
                placeholder={en ? 'Title or summary' : 'Título ou resumo'} />
            </div>
          </label>
          <label>
            {en ? 'Year' : 'Ano'}
            <div className="year-filter">
              <select value={year} onChange={e => setYear(e.target.value)}>
                <option value="">{en ? 'All years' : 'Todos os anos'}</option>
                {years.map(item => <option key={item}>{item}</option>)}
              </select>
              <FiChevronDown aria-hidden="true" />
            </div>
          </label>
        </aside>
        <div className="results">
          <h2 role="status">{search || year
            ? (en ? 'Results' : 'Resultados') + ' (' + matches.length + ')'
            : (en ? 'Latest posts' : 'Últimos posts')}</h2>
          {!matches.length && <p>{en ? 'No posts found.' : 'Nenhum post encontrado.'}</p>}
          {matches.map(post => (
            <article key={post.slug}>
              <Link className="post-card" to={base + '/' + post.slug}>
                {post.cover && <img src={post.cover} alt="" />}
                <div>
                  <time dateTime={post.date}>
                    {new Date(post.date).toLocaleDateString(text.locale, { dateStyle: 'long', timeZone: 'UTC' })}
                  </time>
                  <h3>{post.title}</h3>
                  <p>{post.excerpt}</p>
                  <span>{text.locale === 'en' ? 'Read article' : 'Ler artigo'} <FiArrowRight /></span>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
