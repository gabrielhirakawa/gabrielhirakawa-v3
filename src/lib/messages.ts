export const pt = {
  locale: 'pt-BR', home: 'Início', about: 'Sobre', navigation: 'Principal',
  theme: ['Ativar tema claro', 'Ativar tema escuro'],
  greeting: 'Olá, eu sou', role: 'Desenvolvedor e arquiteto de software',
  intro: 'Desenvolvedor e arquiteto de software. Aqui compartilho sobre tecnologia e o que aprendo criando software.',
  heading: 'Sobre',
  experience: 'anos desenvolvendo software',
  bio: 'Formado em Análise e Desenvolvimento de Sistemas pela <strong>Fatec Mogi das Cruzes</strong>. Já atuei como desenvolvedor em empresas de diferentes portes, incluindo <strong>startups, fintechs e instituições bancárias</strong>.',
  work: 'Ampla experiência em <strong>arquitetura de software</strong>, integração de sistemas e <strong>gestão de pessoas</strong>, atuando com as melhores tecnologias do mercado.',
  closing: 'Aqui compartilho alguns dos meus projetos, experiências e reflexões sobre tecnologia.',
  activity: 'Atividade no GitHub', profile: 'Ver atividade no GitHub',
  loading: 'Carregando contribuições', period: 'no último ano',
  contributions: (count: number) => count === 1 ? '1 contribuição' : count + ' contribuições',
  months: 'jan fev mar abr mai jun jul ago set out nov dez'.split(' ')
};

export const en = {
  locale: 'en', home: 'Home', about: 'About', navigation: 'Main',
  theme: ['Switch to light mode', 'Switch to dark mode'],
  greeting: 'Hi, I’m', role: 'Software developer and architect',
  intro: 'Software developer and architect. I share my thoughts on technology and what I learn building software.',
  heading: 'About',
  experience: 'years building software',
  bio: 'I hold a degree in Systems Analysis and Development from <strong>Fatec Mogi das Cruzes</strong>. I’ve worked as a developer at companies of different sizes, including <strong>startups, fintechs and banks</strong>.',
  work: 'Extensive experience in <strong>software architecture</strong>, systems integration and <strong>people management</strong>, working with industry-leading technologies.',
  closing: 'Here I share some of my projects, experiences and thoughts on technology.',
  activity: 'GitHub activity', profile: 'View activity on GitHub',
  loading: 'Loading contributions', period: 'in the last year',
  contributions: (count: number) => count === 1 ? '1 contribution' : count + ' contributions',
  months: 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
};

export const messages = { pt, en };
