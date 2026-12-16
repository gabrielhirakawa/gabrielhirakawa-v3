import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
export default function Post({ text, base, post }) {
  const en = text.locale === 'en';
  const { title, date, html, locale } = post;
  const formatted = new Intl.DateTimeFormat(text.locale, {
    dateStyle: 'long', timeZone: 'UTC'
  }).format(new Date(date));

  return (
    <article className="post">
      <p className="intro">Blog</p>
      <h1>{title}</h1>
      <div className="byline">
        Gabriel Hirakawa · <time dateTime={date}>{formatted}</time>
      </div>
      <div className="content" lang={locale} dangerouslySetInnerHTML={{ __html: html }} />
      <Link to={base}><FiArrowLeft /> {en ? 'All posts' : 'Todos os posts'}</Link>
    </article>
  );
}
