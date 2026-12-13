import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUpRight,
  Facebook,
  Github,
  Globe2,
  Linkedin,
  MapPin,
  Menu,
  X,
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
const EMPTY_DATA = {
  profile: null,
  about: null,
  education: [],
  skills: [],
  projects: [],
  media: [],
  contact: null,
};
const ENDPOINTS = {
  profile: '/data/profile/',
  about: '/data/about/',
  education: '/data/education/',
  skills: '/data/skills/',
  projects: '/data/projects/',
  media: '/data/media/',
  contact: '/data/contact/',
};

async function getData(path) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 12000);
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      credentials: 'include',
      signal: controller.signal,
    });
  } finally {
    window.clearTimeout(timeout);
  }
  if (!response.ok) {
    const error = new Error(`Request failed: ${path} (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

function cookieValue(name) {
  return document.cookie
    .split('; ')
    .find((cookie) => cookie.startsWith(`${name}=`))
    ?.split('=')
    .slice(1)
    .join('=');
}

function usePortfolioData() {
  const [data, setData] = useState(EMPTY_DATA);
  const [loading, setLoading] = useState(true);
  const [failures, setFailures] = useState([]);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    let finishTimer;
    const startedAt = Date.now();
    setLoading(true);

    Promise.all(
      Object.entries(ENDPOINTS).map(async ([key, path]) => {
        try {
          return { key, value: await getData(path), error: null };
        } catch (error) {
          const optionalRecordMissing = ['about', 'contact'].includes(key) && error.status === 404;
          return {
            key,
            value: Array.isArray(EMPTY_DATA[key]) ? [] : null,
            error: optionalRecordMissing ? null : { key, message: error.message },
          };
        }
      }),
    ).then((results) => {
      if (!active) return;
      const minimumDuration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 420;
      finishTimer = window.setTimeout(() => {
        if (!active) return;
        setData(Object.fromEntries(results.map(({ key, value }) => [key, value])));
        setFailures(results.flatMap(({ error }) => (error ? [error] : [])));
        setLoading(false);
      }, Math.max(0, minimumDuration - (Date.now() - startedAt)));
    });

    return () => {
      active = false;
      window.clearTimeout(finishTimer);
    };
  }, [attempt]);

  return { data, loading, failures, retry: () => setAttempt((current) => current + 1) };
}

function skillIconUrl(name) {
  const aliases = {
    'c++': 'cplusplus',
    'c#': 'csharp',
    'node.js': 'nodedotjs',
    'next.js': 'nextdotjs',
    'vue.js': 'vuedotjs',
    'react.js': 'react',
    'django rest framework': 'djangorest',
    postgres: 'postgresql',
    'postgre sql': 'postgresql',
    mongo: 'mongodb',
    'amazon web services': 'amazonaws',
    aws: 'amazonaws',
    'google cloud': 'googlecloud',
    'docker compose': 'docker',
    'tailwind css': 'tailwindcss',
    html5: 'html5',
    css3: 'css',
  };
  const normalized = name.trim().toLowerCase().replace(/\s+/g, ' ');
  const icon = aliases[normalized] || normalized.replace(/[^a-z0-9]/g, '');
  return icon ? `https://cdn.simpleicons.org/${icon}` : null;
}

function SkillIcon({ skill }) {
  const [failed, setFailed] = useState(false);
  const icon = skill.icon || skillIconUrl(skill.name);
  if (!icon || failed) {
    return <span className="skill-initial" aria-hidden="true">{skill.name.slice(0, 1)}</span>;
  }
  return <img src={icon} alt="" loading="lazy" onError={() => setFailed(true)} />;
}

function ResumePreview({ resume }) {
  const cleanUrl = resume.split('?')[0].toLowerCase();
  const isImage = /\.(jpg|jpeg|png)$/.test(cleanUrl);
  return (
    <div className="resume-preview">
      <div className="resume-preview-bar">
        <span>RÉSUMÉ</span>
        <a href={resume} target="_blank" rel="noreferrer" aria-label="Open résumé in a new tab">
          <ArrowUpRight size={15} />
        </a>
      </div>
      <div className="resume-preview-page">
        {isImage ? (
          <img src={resume} alt="Résumé preview" loading="lazy" />
        ) : (
          <iframe
            className="resume-pdf-frame"
            src="/resume-preview/#toolbar=0&navpanes=0&view=FitH"
            title="Résumé PDF preview"
            loading="lazy"
          />
        )}
      </div>
      <a className="resume-preview-footer" href={resume} target="_blank" rel="noreferrer">
        Open full résumé
      </a>
    </div>
  );
}

function Reveal({ children, className = '', delay = 0, variant = 'rise' }) {
  const reduceMotion = useReducedMotion();
  const entrances = {
    rise: { opacity: 0, y: 22 },
    left: { opacity: 0, x: -24 },
    right: { opacity: 0, x: 24 },
    scale: { opacity: 0, scale: 0.94 },
  };
  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : entrances[variant] || entrances.rise}
      whileInView={variant === 'scale' ? { opacity: 1, scale: 1 } : { opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: reduceMotion ? 0 : 0.55, delay: reduceMotion ? 0 : delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

function SectionHeading({ title }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className="section-heading"
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: reduceMotion ? 0 : 0.5, ease: [0.2, 0.7, 0.2, 1] }}
    >
      <h2>{title}</h2>
      <span className="heading-rule" aria-hidden="true" />
    </motion.div>
  );
}

function SocialLink({ href, label, icon: Icon }) {
  if (!href) return null;
  return (
    <a className="social-link" href={href} target="_blank" rel="noreferrer" aria-label={label}>
      <Icon size={18} strokeWidth={1.8} />
    </a>
  );
}

function CursorGlow() {
  const cursorRef = useRef(null);

  useEffect(() => {
    if (
      !window.matchMedia('(pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) return undefined;

    function moveCursor(event) {
      if (cursorRef.current) {
        cursorRef.current.style.setProperty('--cursor-x', `${event.clientX}px`);
        cursorRef.current.style.setProperty('--cursor-y', `${event.clientY}px`);
      }
      cursorRef.current?.classList.add('is-visible');
    }

    function updateHover(event) {
      cursorRef.current?.classList.toggle(
        'is-hovering',
        Boolean(event.target.closest('a, button, [data-cursor="interactive"], img')),
      );
    }

    function hideCursor() {
      cursorRef.current?.classList.remove('is-visible', 'is-hovering');
    }

    window.addEventListener('pointermove', moveCursor);
    document.addEventListener('pointerover', updateHover);
    window.addEventListener('blur', hideCursor);
    return () => {
      window.removeEventListener('pointermove', moveCursor);
      document.removeEventListener('pointerover', updateHover);
      window.removeEventListener('blur', hideCursor);
    };
  }, []);

  return <span className="cursor-glow" ref={cursorRef} aria-hidden="true" />;
}

function ProjectDialog({ project, onClose }) {
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    if (!project) return undefined;
    function onKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;
  const gallery = project.images?.length
    ? project.images
    : project.thumbnail
      ? [{ url: project.thumbnail, alt_text: project.title }]
      : [];
  const technologies = project.technologies || [];

  return (
    <AnimatePresence>
      <motion.div
        className="dialog-backdrop"
        role="presentation"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.18 }}
      >
        <motion.section
          className="project-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dialog-title"
          initial={reduceMotion ? false : { opacity: 0, y: 14, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: reduceMotion ? 0 : 0.22 }}
        >
          <button className="icon-button dialog-close" onClick={onClose} aria-label="Close project details">
            <X size={20} />
          </button>
          <h2 id="dialog-title">{project.title}</h2>
          {project.full_description && <p className="dialog-description">{project.full_description}</p>}
          {technologies.length > 0 && (
            <div className="tag-row">
              {technologies.map((technology) => <span key={technology}>{technology}</span>)}
            </div>
          )}
          {gallery.length > 0 && (
            <div className="dialog-gallery">
              {gallery.map((image) => (
                <img key={image.url} src={image.url} alt={image.alt_text || project.title} />
              ))}
            </div>
          )}
          {(project.live_url || project.github_url) && (
            <div className="dialog-links">
              {project.live_url && <a className="text-link" href={project.live_url} target="_blank" rel="noreferrer">Live project <ArrowUpRight size={16} /></a>}
              {project.github_url && <a className="text-link" href={project.github_url} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={16} /></a>}
            </div>
          )}
        </motion.section>
      </motion.div>
    </AnimatePresence>
  );
}

function MediaDialog({ media, onClose }) {
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    if (!media) return undefined;
    function onKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [media, onClose]);

  if (!media) return null;
  const youtubeUrl = media.youtube_video_id
    ? `https://www.youtube-nocookie.com/embed/${media.youtube_video_id}`
    : null;

  return (
    <AnimatePresence>
      <motion.div
        className="dialog-backdrop"
        role="presentation"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.18 }}
      >
        <motion.section
          className="project-dialog media-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="media-dialog-title"
          initial={reduceMotion ? false : { opacity: 0, y: 14, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: reduceMotion ? 0 : 0.22 }}
        >
          <button className="icon-button dialog-close" onClick={onClose} aria-label="Close media details">
            <X size={20} />
          </button>
          <h2 id="media-dialog-title">{media.title}</h2>
          <div className="media-dialog-content">
            {media.media_type === 'PHOTO' && media.image && (
              <img src={media.image} alt={media.title} />
            )}
            {media.media_type === 'VIDEO' && media.video && (
              <video src={media.video} controls preload="metadata" aria-label={media.title} />
            )}
            {media.media_type === 'YOUTUBE' && youtubeUrl && (
              <iframe
                src={youtubeUrl}
                title={media.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            )}
          </div>
          {media.description && <p className="dialog-description">{media.description}</p>}
        </motion.section>
      </motion.div>
    </AnimatePresence>
  );
}

function App() {
  const { data, loading, failures, retry } = usePortfolioData();
  const [activeMedia, setActiveMedia] = useState('ALL');
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [formState, setFormState] = useState({ status: 'idle', message: '' });
  const reduceMotion = useReducedMotion();
  const profile = data.profile || {};
  const about = data.about || {};
  const contact = data.contact || {};
  const groupedSkills = data.skills.reduce((groups, skill) => {
    const category = skill.category || 'other';
    groups[category] = [...(groups[category] || []), skill];
    return groups;
  }, {});
  const filteredMedia = activeMedia === 'ALL'
    ? data.media
    : data.media.filter((item) => item.media_type === activeMedia);
  const navItems = [
    ['Hero', '#home'],
    ['About', '#about'],
    ['Education', '#education'],
    ['Skills', '#skills'],
    ['Projects', '#projects'],
    ['Media', '#media'],
    ['Contact', '#contact'],
  ];

  useEffect(() => {
    const pageTitle = [profile.name, profile.professional_title].filter(Boolean).join(' | ');
    if (pageTitle) document.title = pageTitle;
  }, [profile.name, profile.professional_title]);

  useEffect(() => {
    const sections = navItems
      .map(([, href]) => document.querySelector(href))
      .filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: '-25% 0px -65% 0px' },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  async function openProject(project) {
    try {
      setSelectedProject(await getData(`/data/projects/${project.slug}/`));
    } catch {
      setSelectedProject(project);
    }
  }

  async function submitContact(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setFormState({ status: 'sending', message: '' });
    const formData = new FormData(form);
    try {
      const response = await fetch(`${API_BASE}/contact/`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'X-CSRFToken': cookieValue('csrftoken') || '' },
        body: formData,
      });
      const result = await response.json();
      if (!response.ok) {
        const firstError = Object.values(result.errors || {}).flat()[0];
        throw new Error(firstError?.message || 'Your message could not be sent.');
      }
      form.reset();
      setFormState({ status: 'sent', message: result.message });
    } catch (error) {
      setFormState({ status: 'error', message: error.message });
    }
  }

  const aboutContent = [about.description, about.biography].filter(Boolean);
  const profileSentences = (profile.description || '')
    .match(/[^.!?]+[.!?]+/g)?.map((sentence) => sentence.trim()) || [];
  const derivedAboutContent = [
    profileSentences.find((sentence) => /\bdiploma\b/i.test(sentence)),
    profileSentences.find((sentence) => /\bpython\b|\bdjango\b/i.test(sentence) && !/institute/i.test(sentence)),
    profileSentences.find((sentence) => /wanted to get better at backend development/i.test(sentence)),
  ].filter(Boolean);
  const aboutParagraphs = aboutContent.length ? aboutContent : derivedAboutContent;
  const diplomaField = profile.description?.match(/\bDiploma in ([^.,\n]+)/i)?.[1]?.trim();
  const educationItems = data.education.length
    ? data.education
    : diplomaField
      ? [{ degree: 'Diploma', field_of_study: diplomaField, institution: '', start_date: '', end_date: null, is_current: false, description: '', logo: null }]
      : [];
  const socialLinks = [
    { href: contact.github || profile.github, label: 'GitHub', icon: Github },
    { href: contact.linkedin || profile.linkedin, label: 'LinkedIn', icon: Linkedin },
    { href: contact.facebook, label: 'Facebook', icon: Facebook },
    { href: profile.website, label: 'Website', icon: Globe2 },
  ].filter((item, index, links) => item.href && links.findIndex((link) => link.href === item.href) === index);
  const name = profile.name || '';

  return (
    <>
      <AnimatePresence>
        {loading && (
          <motion.div
            className="loading-screen"
            role="status"
            aria-label="Loading portfolio"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, y: '-3%' }}
            transition={{ duration: reduceMotion ? 0 : 0.45 }}
          >
            <div className="loader-emblem">
              <span className="loading-orbit loading-orbit-one" />
              <span className="loading-orbit loading-orbit-two" />
              <span className="loading-mark">SM</span>
            </div>
            <span className="loading-label">S M Amir Hamza</span>
            <span className="loading-dots" aria-hidden="true"><i /><i /><i /></span>
          </motion.div>
        )}
      </AnimatePresence>

      <CursorGlow />
      <header className="site-header">
        {name && <a className="wordmark" href="#home" aria-label="Home">{name}</a>}
        <nav className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
          {navItems.map(([label, href]) => (
            <a
              className={activeSection === href.slice(1) ? 'is-active' : ''}
              key={href}
              href={href}
              aria-current={activeSection === href.slice(1) ? 'location' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {label}
              {activeSection === href.slice(1) && <motion.span className="nav-indicator" layoutId="nav-indicator" />}
            </a>
          ))}
        </nav>
        <button className="icon-button mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'}>
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </header>

      {!loading && failures.length > 0 && (
        <div className="data-error" role="alert">
          <span>Some portfolio content couldn’t be loaded ({failures.map((item) => item.key).join(', ')}).</span>
          <button onClick={retry}>Try again</button>
        </div>
      )}

      <main>
        <section className="hero" id="home">
          {profile.cover_image && (
            <div className="hero-cover" aria-hidden="true">
              <img src={profile.cover_image} alt="" fetchPriority="high" />
            </div>
          )}
          <div className="hero-grid-pattern" aria-hidden="true" />
          <div className="hero-inner page-shell">
            <motion.div
              className="hero-copy"
              initial={reduceMotion ? false : { opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.7, delay: reduceMotion ? 0 : 0.12 }}
            >
              {name && <h1>{name}</h1>}
              {profile.professional_title && <p className="hero-role">{profile.professional_title}</p>}
              {profile.location && <p className="hero-location"><MapPin size={16} />{profile.location}</p>}
              {socialLinks.length > 0 && (
                <div className="hero-socials">
                  {socialLinks.map((item) => <SocialLink key={item.label} {...item} />)}
                </div>
              )}
            </motion.div>
            {(profile.profile_image || profile.profile_photo) && (
              <motion.div
                className="hero-portrait"
                initial={reduceMotion ? false : { opacity: 0, y: 26, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: reduceMotion ? 0 : 0.8, delay: reduceMotion ? 0 : 0.2 }}
              >
                <span className="portrait-halo" aria-hidden="true" />
                <img
                  src={profile.profile_image || profile.profile_photo}
                  alt={name}
                  fetchPriority="high"
                />
              </motion.div>
            )}
          </div>
          <a className="hero-scroll" href="#about" aria-label="Scroll to About"><ArrowDown size={17} /></a>
        </section>

        <section className="about-section section-shell accent-purple" id="about">
          <SectionHeading title="About" />
          {aboutParagraphs.length > 0 && (
            <div className="about-layout">
              <Reveal className="about-intro" variant="left">
                {aboutParagraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </Reveal>
              <aside className="about-sidebar">
                {profile.resume && <Reveal variant="scale"><ResumePreview resume={profile.resume} /></Reveal>}
              </aside>
            </div>
          )}
        </section>

        <section className="education-section section-shell accent-amber" id="education">
          <SectionHeading title="Education" />
          {educationItems.length > 0 && (
            <div className="education-list">
              {educationItems.map((item, index) => (
                <Reveal className="education-card" key={`${item.institution}-${item.start_date}`} delay={index * 0.08} variant="left">
                  <span className="education-marker" aria-hidden="true" />
                  <div className="education-main">
                    {item.logo && <img className="education-logo" src={item.logo} alt="" loading="lazy" />}
                    <div>
                      <h3>{item.degree}{item.field_of_study ? `${item.degree.toLowerCase().includes('diploma') ? ' in ' : ', '}${item.field_of_study}` : ''}</h3>
                      {item.institution && <p>{item.institution}</p>}
                      {item.description && <p className="education-description">{item.description}</p>}
                    </div>
                  </div>
                  <span className="education-dates">
                    {item.start_date?.slice(0, 4)}
                    {(item.end_date || item.is_current) && ` — ${item.is_current ? 'Present' : item.end_date.slice(0, 4)}`}
                  </span>
                </Reveal>
              ))}
            </div>
          )}
        </section>

        <section className="skills-section section-shell accent-cyan" id="skills">
          <SectionHeading title="Skills" />
          {data.skills.length > 0 && (
            <div className="skills-groups">
              {Object.entries(groupedSkills).map(([category, skills]) => (
                <Reveal className="skill-group" key={category} variant="rise">
                  <h3>{skills[0]?.category_display || category.replaceAll('_', ' ')}</h3>
                  <div className="skill-list">
                    {skills.map((skill) => (
                      <motion.span
                        className="skill-item"
                        key={skill.name}
                        title={skill.description || skill.name}
                        whileHover={reduceMotion ? undefined : { y: -4, scale: 1.025 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                      >
                        <SkillIcon skill={skill} />{skill.name}
                      </motion.span>
                    ))}
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </section>

        <section className="projects-section section-shell accent-indigo" id="projects">
          <SectionHeading title="Projects" />
          {data.projects.length > 0 && (
            <div className="project-grid">
              {data.projects.map((project, index) => (
                <motion.button
                  className="project-card"
                  key={project.slug}
                  onClick={() => openProject(project)}
                  initial={reduceMotion ? false : { opacity: 0, y: 22, scale: 0.98 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.12 }}
                  whileHover={reduceMotion ? undefined : { y: -6 }}
                  transition={{ duration: reduceMotion ? 0 : 0.5, delay: reduceMotion ? 0 : index % 2 * 0.1 }}
                >
                  {project.thumbnail && (
                    <span className="project-image-wrap">
                      <img src={project.thumbnail} alt="" loading="lazy" />
                      <span className="project-open"><ArrowUpRight size={19} /></span>
                    </span>
                  )}
                  <span className="project-card-content">
                    <span className="project-meta">
                      <span>{project.title}</span>
                      {project.completion_date && <span>{project.completion_date.slice(0, 4)}</span>}
                    </span>
                    {project.short_description && <span className="project-summary">{project.short_description}</span>}
                    {project.technologies?.length > 0 && (
                      <span className="tag-row">{project.technologies.map((technology) => <span key={technology}>{technology}</span>)}</span>
                    )}
                  </span>
                </motion.button>
              ))}
            </div>
          )}
        </section>

        <section className="media-section section-shell accent-teal" id="media">
          <SectionHeading title="Media" />
          {data.media.length > 0 && (
            <div className="media-tabs" role="group" aria-label="Filter media">
              {['ALL', 'PHOTO', 'VIDEO', 'YOUTUBE'].map((type) => (
                <button className={activeMedia === type ? 'is-active' : ''} key={type} onClick={() => setActiveMedia(type)}>
                  {type === 'YOUTUBE' ? 'YouTube' : type === 'ALL' ? 'All' : type === 'PHOTO' ? 'Photos' : 'Videos'}
                </button>
              ))}
            </div>
          )}
          {filteredMedia.length > 0 && (
            <motion.div className="media-grid" layout>
              {filteredMedia.map((item, index) => (
                <motion.article
                  className="media-item"
                  key={`${item.media_type}-${item.title}-${item.created_at}`}
                  layout
                  initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: reduceMotion ? 0 : 0.45, delay: reduceMotion ? 0 : index % 3 * 0.06 }}
                >
                  {item.media_type === 'PHOTO' && item.image && (
                    <button
                      className="media-image-trigger"
                      type="button"
                      aria-label={`Open ${item.title}`}
                      onClick={() => setSelectedMedia(item)}
                    >
                      <img src={item.image} alt="" loading="lazy" />
                      <span aria-hidden="true"><ArrowUpRight size={19} /></span>
                    </button>
                  )}
                  {item.media_type === 'VIDEO' && item.video && <video src={item.video} controls preload="metadata" aria-label={item.title} />}
                  {item.media_type === 'YOUTUBE' && item.youtube_video_id && (
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${item.youtube_video_id}`}
                      title={item.title}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  )}
                  <button
                    className="media-details-trigger"
                    type="button"
                    onClick={() => setSelectedMedia(item)}
                  >
                    <span className="media-item-title">{item.title}<ArrowUpRight size={17} aria-hidden="true" /></span>
                  </button>
                </motion.article>
              ))}
            </motion.div>
          )}
        </section>

        <section className="contact-section section-shell accent-coral" id="contact">
          <SectionHeading title="Contact" />
          <div className="contact-layout">
            <Reveal className="contact-details" variant="left">
              {(contact.contact_email || profile.email) && (
                <a className="contact-email" href={`mailto:${contact.contact_email || profile.email}`}>
                  {contact.contact_email || profile.email}<ArrowUpRight size={20} />
                </a>
              )}
              {contact.phone && <a className="phone-link" href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}>{contact.phone}</a>}
              {(contact.location || profile.location) && (
                <p className="contact-location"><MapPin size={15} />{contact.location || profile.location}</p>
              )}
              {socialLinks.length > 0 && (
                <div className="contact-socials">
                  {socialLinks.map((item) => <SocialLink key={item.label} {...item} />)}
                </div>
              )}
            </Reveal>
            <Reveal variant="rise">
              <form className="contact-form" onSubmit={submitContact}>
                <label>Name<input name="name" autoComplete="name" required maxLength="120" /></label>
                <label>Email<input name="email" type="email" autoComplete="email" required maxLength="254" /></label>
                <label>Message<textarea name="message" rows="4" required minLength="10" maxLength="5000" /></label>
                <button className="submit-button" type="submit" disabled={formState.status === 'sending'}>
                  {formState.status === 'sending' ? 'Sending…' : 'Send message'} <ArrowUpRight size={17} />
                </button>
                {formState.message && <p className={`form-message ${formState.status}`} role="status">{formState.message}</p>}
              </form>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="site-footer section-shell">
        {name && <a className="wordmark" href="#home">{name}</a>}
        <a href="#home" className="back-top">Back to top ↑</a>
      </footer>
      <ProjectDialog project={selectedProject} onClose={() => setSelectedProject(null)} />
      <MediaDialog media={selectedMedia} onClose={() => setSelectedMedia(null)} />
    </>
  );
}

export default App;
