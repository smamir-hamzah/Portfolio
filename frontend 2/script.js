
/* =====================================
   PORTFOLIO DATA
===================================== */

const skills = [
  ['Py', 'Python', 'Backend programming'],
  ['Dj', 'Django', 'Web framework'],
  ['DRF', 'Django REST Framework', 'REST API development'],
  ['JWT', 'JWT Authentication', 'Secure authentication'],
  ['PG', 'PostgreSQL', 'Relational database'],
  ['SQL', 'SQLite & MySQL', 'Database management'],
  ['Git', 'Git & GitHub', 'Version control'],
  ['HT', 'HTML & CSS', 'Frontend fundamentals'],
  ['TW', 'Tailwind CSS', 'UI styling'],
];

const skillIconSlugs = {
  Python: 'python',
  Django: 'django',
  PostgreSQL: 'postgresql',
  'Git & GitHub': 'git',
  'HTML & CSS': 'html5',
  'Tailwind CSS': 'tailwindcss',
};

const skillVectorIcons = {
  'Django REST Framework': '<svg class="skill-vector-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m8 6-5 6 5 6M16 6l5 6-5 6M14 4l-4 16"/></svg>',
  'JWT Authentication': '<svg class="skill-vector-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 4 5v6c0 5 3.4 9.5 8 11 4.6-1.5 8-6 8-11V5l-8-3Z"/><rect x="8" y="10" width="8" height="6" rx="1"/><path d="M10 10V8a2 2 0 0 1 4 0v2"/></svg>',
  'SQLite & MySQL': '<svg class="skill-vector-icon" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></svg>',
};


/* =====================================
   PROJECT DATA
===================================== */

const projects = [
  {
    title: 'E-commerce Application',

    description:
      'A complete e-commerce application developed for small businesses, featuring product management, shopping cart, customer accounts and order workflows.',

    tags: ['Python', 'Django', 'SQLite', 'Bootstrap'],
  },

  {
    title: 'Sitenin — SaaS ERP',

    description:
      'A multi-tenant SaaS ERP backend with tenant management, employee roles, customer accounts, JWT authentication and business API workflows.',

    tags: ['Django', 'DRF', 'JWT', 'PostgreSQL'],
  },

  {
    title: 'Authentication System',

    description:
      'Backend authentication features including custom user management, OTP email verification, secure login and role-based access control.',

    tags: ['Python', 'Django', 'JWT', 'Email OTP'],
  },

  {
    title: 'REST API Development',

    description:
      'API development using Django REST Framework, including CRUD operations, serializers, permissions and database integration.',

    tags: ['DRF', 'REST API', 'Python', 'SQL'],
  },
];


/* =====================================
   SKILLS RENDERING
===================================== */

const skillsGrid = document.querySelector('#skills-grid');

if (skillsGrid) {
  skillsGrid.innerHTML = skills.map(([icon, name, detail]) => {
    const iconMarkup = skillIconSlugs[name]
      ? `<img src="https://cdn.simpleicons.org/${skillIconSlugs[name]}" alt="" loading="lazy"><span class="skill-fallback" hidden>${icon}</span>`
      : skillVectorIcons[name] || `<span class="skill-fallback">${icon}</span>`;

    return `
      <article class="skill-card">
        <span class="skill-icon">${iconMarkup}</span>
        <div>
          <b>${name}</b>
          <span>${detail}</span>
        </div>
      </article>
    `;
  }).join('');

  skillsGrid.querySelectorAll('.skill-icon img').forEach(image => {
    image.addEventListener('error', () => {
      image.hidden = true;
      image.nextElementSibling.hidden = false;
    }, { once: true });
  });
}


/* =====================================
   PROJECTS RENDERING
===================================== */

const projectGrid = document.querySelector('#project-grid');

if (projectGrid) {
  projectGrid.innerHTML = projects.map((project, index) => `
    <button class="project-card" type="button" data-project-index="${index}" aria-haspopup="dialog">
      ${project.image ? `
        <span class="project-image-wrap">
          <img src="${project.image}" alt="" loading="lazy">
        </span>
      ` : ''}
      <span class="project-card-content">
        <span class="project-card-title">${project.title}</span>
        <span class="project-card-description">${project.description}</span>
        <span class="project-tags">
        ${project.tags.map(tag => `
          <span>${tag}</span>
        `).join('')}
        </span>
      </span>
    </button>
  `).join('');
}

const projectDialog = document.querySelector('#project-dialog');
const projectDialogTitle = document.querySelector('#project-dialog-title');
const projectDialogDescription = document.querySelector('#project-dialog-description');
const projectDialogImage = document.querySelector('#project-dialog-image');
const projectDialogTags = document.querySelector('#project-dialog-tags');
const projectDialogClose = document.querySelector('.project-dialog-close');
let projectDialogTrigger;

function closeProjectDialog() {
  if (projectDialog.hidden) return;
  projectDialog.hidden = true;
  projectDialog.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('dialog-open');
  projectDialogTrigger?.focus();
}

if (projectGrid && projectDialog) {
  projectGrid.addEventListener('click', event => {
    const card = event.target.closest('.project-card');
    if (!card) return;

    const project = projects[Number(card.dataset.projectIndex)];
    projectDialogTitle.textContent = project.title;
    projectDialogDescription.textContent = project.description;
    projectDialogTags.replaceChildren(...project.tags.map(tag => {
      const chip = document.createElement('span');
      chip.textContent = tag;
      return chip;
    }));
    if (project.image) {
      projectDialogImage.src = project.image;
      projectDialogImage.alt = project.title;
      projectDialogImage.hidden = false;
    } else {
      projectDialogImage.removeAttribute('src');
      projectDialogImage.hidden = true;
    }

    projectDialogTrigger = card;
    projectDialog.hidden = false;
    projectDialog.setAttribute('aria-hidden', 'false');
    document.body.classList.add('dialog-open');
    projectDialogClose.focus();
  });

  projectDialog.addEventListener('click', event => {
    if (event.target === projectDialog || event.target.closest('.project-dialog-close')) {
      closeProjectDialog();
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeProjectDialog();
  });
}

const loadingScreen = document.querySelector('.loading-screen');

if (loadingScreen) {
  function hideLoadingScreen() {
    loadingScreen.classList.add('is-hidden');
    window.setTimeout(() => loadingScreen.remove(), 500);
  }

  if (document.readyState === 'complete') {
    hideLoadingScreen();
  } else {
    window.addEventListener('load', hideLoadingScreen, { once: true });
  }
}

const cursorGlow = document.querySelector('.cursor-glow');

if (cursorGlow && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  window.addEventListener('pointermove', event => {
    cursorGlow.style.setProperty('--cursor-x', `${event.clientX}px`);
    cursorGlow.style.setProperty('--cursor-y', `${event.clientY}px`);
    cursorGlow.classList.add('is-visible');
  });

  document.addEventListener('pointerover', event => {
    cursorGlow.classList.toggle(
      'is-hovering',
      Boolean(event.target.closest('a, button, .project-card, img')),
    );
  });

  window.addEventListener('blur', () => cursorGlow.classList.remove('is-visible', 'is-hovering'));
}


/* =====================================
   MOBILE NAVIGATION
===================================== */

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.navigation');

if (menuButton && navigation) {

  function closeMenu() {
    navigation.classList.remove('open');

    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.textContent = 'Menu';
    menuButton.setAttribute('aria-label', 'Open navigation menu');
  }

  function toggleMenu() {
    const isOpen = navigation.classList.toggle('open');

    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.textContent = isOpen ? 'Close' : 'Menu';
    menuButton.setAttribute(
      'aria-label',
      isOpen ? 'Close navigation menu' : 'Open navigation menu'
    );
  }

  menuButton.addEventListener('click', toggleMenu);

  // Close after selecting a navigation link
  navigation.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close using Escape key
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeMenu();
      menuButton.focus();
    }
  });

  // Close if the screen becomes desktop-sized
  window.addEventListener('resize', () => {
    if (window.innerWidth > 700) {
      closeMenu();
    }
  });

}


/* =====================================
   AUTOMATIC COPYRIGHT YEAR
===================================== */

const yearElement = document.querySelector('#year');

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}


/* =====================================
   SCROLL REVEAL ANIMATION
===================================== */

const revealElements = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {

      entries.forEach(entry => {

        if (entry.isIntersecting) {

          entry.target.classList.add('visible');

          observer.unobserve(entry.target);

        }

      });

    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  revealElements.forEach(element => {
    revealObserver.observe(element);
  });

} else {

  revealElements.forEach(element => {
    element.classList.add('visible');
  });

}
