import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Blog from '../Blog';
import Post from '../Post';
import { postsFor } from '../../posts';
import About from '../About';
import { pt, en } from './messages';
import Activity from './Activity';
import { FiMoon, FiSun } from 'react-icons/fi';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { Container } from './styles';

const firstName = 'Gabriel';
const lastName = 'Hirakawa.';
const length = firstName.length + lastName.length;

function Terminal() {
  return (
    <span className="terminal" aria-hidden="true">
      <svg viewBox="0 0 340 214" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="2" width="336" height="210" rx="16" />
        <path d="M2 40H338" />
        <g fill="currentColor" stroke="none">
          <circle cx="22" cy="21" r="4" />
          <circle cx="37" cy="21" r="4" />
          <circle cx="52" cy="21" r="4" />
        </g>
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M32 70l14 12-14 12M61 94h26" strokeWidth="6" />
          <path d="M32 122h62m14 0h90m14 0h28M32 143h112m14 0h24" opacity=".5" strokeWidth="5" />
          <path d="M32 167l10 8-10 8M54 183h18" strokeWidth="4" />
        </g>
      </svg>
    </span>
  );
}

function TypedName() {
  const [count, setCount] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? length : 0
  );

  useEffect(() => {
    if (count === length) return;
    const delay = count === firstName.length ? 260 : 85;
    const timer = setTimeout(() => setCount(count + 1), delay);
    return () => clearTimeout(timer);
  }, [count]);

  function word(text, offset) {
    const visible = Math.max(0, count - offset);
    const cursor = count >= offset && visible < text.length;
    return (
      <span className="word" aria-hidden="true">
        {text.slice(0, visible)}
        <span className={cursor ? 'remaining cursor' : 'remaining'}>{text.slice(visible)}</span>
      </span>
    );
  }

  return (
    <h1 aria-label={firstName + ' ' + lastName}>
      {word(firstName, 0)}{' '}{word(lastName, firstName.length)}
    </h1>
  );
}

function Home() {
  const { pathname: path } = useLocation();
  const pathname = path.replace(/\/$/, '');
  const english = pathname.startsWith('/en/') || pathname === '/en' || pathname === '/about';
  const base = english ? '/en/blog' : '/blog';
  const text = english ? en : pt;
  const post = postsFor(text.locale).find(item => pathname === base + '/' + item.slug);
  const blog = pathname === base || Boolean(post);
  const suffix = post ? '/' + post.slug : '';
  const about = pathname === '/sobre' || pathname === '/about';
  const home = english ? '/en' : '/';
  useEffect(() => {
    document.documentElement.lang = text.locale;
    document.title = blog ? (post ? post.title : 'Blog') + ' — Gabriel Hirakawa' :
      about ? text.about + ' — Gabriel Hirakawa' : 'Gabriel Hirakawa — ' + text.role;
  }, [about, blog, post, text]);

  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  const [light, setLight] = useState(false);

  return (
    <Container className={light ? 'light' : ''}>
      <Terminal />
      <header>
        <Link className="initials" to={home} aria-label="Gabriel Hirakawa">gh<span>.</span></Link>
        <nav aria-label={text.navigation}>
          <Link to={home} aria-current={!about && !blog ? 'page' : undefined}>{text.home}</Link>
          <Link to={english ? '/about' : '/sobre'} aria-current={about ? 'page' : undefined}>{text.about}</Link>
          <Link to={base} aria-current={blog ? 'page' : undefined}>Blog</Link>
          <div className="language">
            <Link to={blog ? '/blog' + suffix : about ? '/sobre' : '/'} lang="pt-BR" aria-label="Português"
              aria-current={!english ? 'true' : undefined}>PT</Link>
            <span aria-hidden="true">/</span>
            <Link to={blog ? '/en/blog' + suffix : about ? '/about' : '/en'} lang="en" aria-label="English"
              aria-current={english ? 'true' : undefined}>EN</Link>
          </div>
          <button aria-label={text.theme[Number(light)]}
            onClick={() => setLight(!light)}>
            {light ? <FiMoon /> : <FiSun />}
          </button>
        </nav>
      </header>
      <main className={blog || about ? 'reading' : undefined}>
        {post ? <Post text={text} base={base} post={post} /> :
          blog ? <Blog text={text} base={base} /> :
          about ? <About text={text} /> : (
          <>
            <p className="intro">{text.greeting}</p>
            <TypedName />
            <p>{text.intro}</p>
          </>
        )}
        {(!blog || post) && <div className="social">
          <a href="https://github.com/gabrielhirakawa"><FaGithub /> GitHub</a>
          <a href="https://br.linkedin.com/in/gabrielhirakawa"><FaLinkedin /> LinkedIn</a>
        </div>}
        {!blog && !about && <Activity text={text} />}
      </main>
    </Container>
  );
}

export default Home;
