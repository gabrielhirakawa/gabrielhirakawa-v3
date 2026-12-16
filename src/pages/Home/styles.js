import styled, { keyframes } from 'styled-components';

const blink = keyframes`
  50% { opacity: 0; }
`;

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: translateY(0); }
`;

export const Container = styled.div`
  --bg: #1c1b1d;
  --ink: #fff;
  --muted: #c4c9c8;
  --accent: #16a596;
  &.light {
    --bg: #fafcfb;
    --ink: #262527;
    --muted: #505958;
    --accent: #08766b;
  }

  position: relative;
  isolation: isolate;
  min-height: 100vh;
  min-height: 100svh;
  padding: 0 max(7vw, (100vw - 1040px) / 2);
  display: flex;
  flex-direction: column;
  font-family: Manrope, 'Helvetica Neue', sans-serif;
  color: var(--ink);
  background:
    radial-gradient(ellipse at 15% 0%, #16a59614, transparent 55%),
    var(--bg);

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    background-image: repeating-linear-gradient(135deg, transparent 0px, transparent 12px, var(--accent) 13px, transparent 14px);
    opacity: .15;
    mask-image: linear-gradient(25deg, transparent 15%, #0002 45%, black 100%);
  }

  .terminal {
    position: absolute;
    bottom: 0;
    right: 0;
    width: min(27vw, 420px);
    aspect-ratio: 1.65;
    overflow: hidden;
    pointer-events: none;
    z-index: -1;
    color: var(--accent);
    opacity: .23;
    mask-image: linear-gradient(160deg, black 30%, transparent 98%);
  }
  .terminal svg {
    width: 100%;
    transform: translate(14%, 22%) rotate(-9deg);
  }
  @media (max-width: 1100px) {
    .terminal { width: 158px; }
    main { padding-bottom: 104px; }
  }
  header, nav, a, button, .social {
    display: flex;
    align-items: center;
  }
  header {
    justify-content: space-between;
    padding: 32px 0;
  }
  nav, .social { gap: clamp(20px, 4vw, 38px); }
  a, button {
    color: inherit;
    font-weight: 600;
    gap: 4px;
    min-height: 44px;
    font-size: 16px;
  }
  a:hover, button:hover, span, [aria-current] { color: var(--accent); }
  a:focus-visible, button:focus-visible { outline: 2px solid var(--accent); }
  .language { display: flex; align-items: center; gap: 4px; font-size: 13px; color: var(--muted); }
  .language a { font-size: inherit; }
  .language span { color: inherit; }
  .language [aria-current] { font-weight: 800; }
  .blog h1, .bio h1 { font-size: clamp(48px, 6vw, 76px); }
  .blog-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 25%;
    gap: 4%;
    margin-top: 36px;
  }
  .results { grid-area: 1 / 1; }
  .results h2 { font-size: 20px; letter-spacing: -.03em; }
  .results > p { margin-top: 18px; font-size: 16px; }
  .blog aside {
    display: grid;
    align-content: start;
    gap: 18px;
    border-left: 1px solid #86959155;
    padding-left: 24px;
  }
  .blog label { font-size: 15px; font-weight: 700; min-width: 0; }
  .search, .blog select {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 10px;
    background: var(--bg);
    border: 1px solid #86959166;
    border-radius: 10px;
    padding: 0 12px;
    height: 44px;
    width: 100%;
    color: var(--muted);
    font: 500 15px Manrope, sans-serif;
  }
  .year-filter { position: relative; margin-top: 10px; }
  .year-filter select { appearance: none; margin-top: 0; padding-right: 38px; }
  .year-filter svg {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: var(--muted);
    font-size: 17px;
    pointer-events: none;
  }
  .search:focus-within, .blog select:focus { border-color: var(--accent); }
  .search input { width: 100%; min-width: 0; background: transparent; color: var(--ink); font: inherit; }
  .search input::placeholder { color: var(--muted); }
  .search svg { flex-shrink: 0; }
  @media (max-width: 900px) {
    .blog-layout { grid-template-columns: 100%; gap: 26px; margin-top: 24px; }
    .results { grid-area: auto; }
    .blog aside { grid-template-columns: 1fr minmax(146px, 34%); gap: 10px; border: 0; padding: 0; }
    .blog select, .search { padding-left: 9px; font-size: 14px; }
  }
  .post-card {
    gap: 20px;
    margin-top: 16px;
    padding: 14px;
    border: 1px solid #86959155;
    border-radius: 14px;
    background: var(--bg);
  }
  .post-card:hover { border-color: var(--accent); }
  .post-card img { width: 132px; border-radius: 10px; }
  .post-card time { color: var(--muted); font-size: 14px; }
  .post-card h3 { margin: 5px 0; font-size: clamp(20px, 2vw, 24px); line-height: 1.2; letter-spacing: -.04em; }
  .post-card p { font-size: 15px; line-height: 1.45; }
  .post-card span { display: flex; align-items: center; gap: 6px; margin-top: 10px; font-size: 14px; }
  @media (max-width: 650px) {
    .post-card { align-items: flex-start; gap: 12px; padding: 12px; }
    .post-card img { width: 22%; }
    .post-card h3 { font-size: 18px; }
    .post-card time { font-size: 12px; }
    .post-card p { font-size: 14px; }
  }
  .reading { width: 100%; margin: 0; }
  .post h1 {
    font-size: clamp(38px, 5.4vw, 68px);
    letter-spacing: -.05em;
    text-wrap: balance;
    margin-bottom: 20px;
  }
  .byline {
    font-size: 15px;
    color: var(--muted);
    border-bottom: 1px solid #86959155;
    padding-bottom: 24px;
    margin-bottom: 32px;
  }
  .post p:not(.intro) {
    max-width: none;
    font-size: clamp(17px, 2vw, 19px);
    line-height: 1.8;
    margin-bottom: 1.25em;
  }
  .content h2, .content h3 { margin: 1.4em 0 .6em; }
  .content a { display: inline; text-decoration: underline; }
  .content ul, .content ol { padding-left: 1.5em; margin-bottom: 1.25em; }
  .content ul > li { list-style: disc; }
  .content ol > li { list-style: decimal; }
  .content { overflow-wrap: anywhere; }
  .content pre { overflow-x: auto; padding: 16px; background: #86959120; }
  .content blockquote { padding-left: 16px; border-left: 3px solid var(--accent); }
  .post .content > p:first-child { color: var(--ink); font-weight: 600; }
  .post img {
    display: block;
    max-width: 100%;
    max-height: 480px;
    margin: 36px auto;
    border-radius: 12px;
  }
  .post a { color: var(--accent); gap: 8px; }
  .bio p { max-width: 56ch; }
  .bio p strong {
    color: var(--ink);
    font-weight: 700;
    background: linear-gradient(transparent 68%, #16a59640 68%);
    box-decoration-break: clone;
  }
  .bio > p + p { margin-top: 18px; }
  .experience {
    display: flex;
    align-items: center;
    gap: 18px;
    margin: 28px 0;
  }
  .experience strong {
    color: var(--accent);
    font-size: clamp(54px, 6vw, 76px);
    line-height: 1;
    letter-spacing: -.065em;
  }
  .experience p {
    max-width: 18ch;
    color: var(--ink);
    font-size: clamp(17px, 2vw, 21px);
    line-height: 1.3;
    font-weight: 600;
  }
  .initials {
    color: var(--ink);
    gap: 0;
    font-size: 32px;
    font-weight: 800;
    letter-spacing: -.07em;
  }
  button {
    background: transparent;
    justify-content: center;
    width: 44px;
    border-radius: 50%;
    border: 1px solid #86959155;
    font-size: 20px;
  }
  main {
    margin: auto 0;
    padding: 32px 0 max(86px, 12vh);
  }
  p {
    font-size: clamp(18px, 2vw, 22px);
    line-height: 1.65;
    max-width: 49ch;
    color: var(--muted);
  }
  .intro {
    display: flex;
    align-items: center;
    gap: 14px;
    color: var(--accent);
    font-weight: 600;
  }
  .intro::before {
    content: '';
    width: 38px;
    height: 2px;
    background: linear-gradient(90deg, #16a596, #7043ef);
  }
  h1 {
    font-size: min(9.6vw, 108px);
    line-height: 1.1;
    letter-spacing: -.065em;
    margin: 12px 0 26px -.045em;
  }
  .social { margin-top: 30px; }
  .social a { gap: 10px; }
  .social svg { font-size: 22px; }
  .word { display: inline-block; min-height: 1.1em; vertical-align: top; }
  .word:first-child { color: inherit; }
  .remaining { color: inherit; position: relative; }
  @media (prefers-reduced-motion: no-preference) {
    .remaining { visibility: hidden; }

    main > h1 + p, .bio, .social a {
      animation: ${fadeUp} 850ms cubic-bezier(.22,.61,.36,1) 180ms backwards;
    }
    .social a:first-child { animation-delay: 340ms; }
    .social a:last-child { animation-delay: 430ms; }
    .social a:focus-visible { animation: none; }

    .cursor::before {
      content: '';
      visibility: visible;
      position: absolute;
      left: .035em;
      top: 50%;
      transform: translateY(-47%);
      width: .045em;
      height: .82em;
      background: var(--accent);
      animation: ${blink} 760ms step-end infinite;
    }
  }
  @media (max-width: 370px) {
    header { flex-direction: column; }
  }
  @media (max-width: 600px) {
    header { padding: 18px 0; }
    nav { gap: 3vw; }
    nav a { font-size: 14px; }
    nav button { width: 34px; min-height: 34px; font-size: 17px; }
    .language { gap: 2px; font-size: 12px; }
    .initials { font-size: 26px; }
    nav a svg { display: none; }
    h1 { font-size: 17vw; }
    h1 .word { display: block; width: fit-content; }
  }
`;
