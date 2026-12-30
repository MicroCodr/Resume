import { drawWeb } from './web.js';

const projects = [
  {
    id: 'automation-bot', category: 'automation', label: 'Automation',
    name: 'Enterprise Automation Bot', short: 'Automation Bot', date: '2024', metric: '12 min', metricLabel: 'document processing',
    description: 'Automated document classification and processing for more than 500 users, cutting a four-hour workflow to 12 minutes.',
    tools: ['Python', 'Discord API', 'SQLite'], position: [30, 31]
  },
  {
    id: 'readiness-model', category: 'modeling', label: 'Modeling',
    name: 'Army Readiness Model', short: 'Readiness Model', date: '2025', metric: 'Markov chain', metricLabel: 'readiness simulation',
    description: 'Used a discrete-time Markov chain and Monte Carlo simulation to study changes in unit readiness and recovery over time.',
    tools: ['Python', 'NumPy', 'Stochastic modeling'], position: [71, 25]
  },
  {
    id: 'video-platform', category: 'apps', label: 'Apps',
    name: 'Video Streaming Platform', short: 'Video Platform', date: '2023', metric: '1,000+', metricLabel: 'concurrent streams',
    description: 'Built an Android video feed and Flask backend supporting more than 1,000 concurrent streams, with compression that cut storage needs by 60%.',
    tools: ['Android', 'Flask', 'PostgreSQL'], position: [74, 68]
  },
  {
    id: 'file-management', category: 'automation', label: 'Automation',
    name: 'Intelligent File Management', short: 'File Management', date: '2024', metric: '10 sec', metricLabel: 'average search time',
    description: 'Organized more than 50 GB of files with ML-based categorization, bringing average search time from five minutes to ten seconds.',
    tools: ['Python', 'ML classification'], position: [31, 73]
  }
];

export function initProjects(shortcuts) {
  const plot = document.querySelector('.web-plot');
  const world = plot.querySelector('.web-world');
  const nodes = plot.querySelector('.web-nodes');
  const deck = document.querySelector('.project-deck');
  const selection = document.querySelector('#web-selection');
  const counter = document.querySelector('#project-counter');
  const webLink = document.querySelector('.web-link');
  const grid = document.querySelector('.project-grid');
  const filters = Array.from(document.querySelectorAll('[data-filter]'));
  const views = document.querySelectorAll('[data-view]');
  let current = 0;
  let offset = { x: 0, y: 0 };
  let drag;

  function selectProject(index) {
    current = (index + projects.length) % projects.length;
    const project = projects[current];
    selection.textContent = project.name;
    counter.textContent = String(current + 1).padStart(2, '0') + ' / ' + String(projects.length).padStart(2, '0');
    webLink.href = '#' + project.id;
    webLink.setAttribute('aria-label', 'View ' + project.name);

    for (const [i, button] of Array.from(nodes.children).entries()) {
      button.setAttribute('aria-pressed', String(i === current));
    }
    for (const [i, slide] of Array.from(deck.children).entries()) {
      const offset = (i - current + projects.length + 1) % projects.length - 1;
      slide.dataset.position = offset;
      slide.tabIndex = i === current ? 0 : -1;
      slide.hidden = offset > 1;
    }
  }

  function filterProjects(category) {
    for (const filter of filters) {
      filter.setAttribute('aria-pressed', String(filter.dataset.filter === category));
    }
    for (const card of grid.children) {
      card.hidden = category !== 'all' && card.dataset.category !== category;
    }
  }

  for (const [index, project] of projects.entries()) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'web-node';
    button.style.setProperty('--x', project.position[0] + '%');
    button.style.setProperty('--y', project.position[1] + '%');
    const name = document.createElement('span');
    name.textContent = project.short;
    button.append(name);
    button.addEventListener('click', () => selectProject(index));
    nodes.append(button);

    const card = document.createElement('article');
    card.className = 'project-card';
    card.id = project.id;
    card.tabIndex = -1;
    card.dataset.category = project.category;
    card.innerHTML = `
      <div class="project-meta"><span>${project.label}</span><time datetime="${project.date}">${project.date}</time></div>
      <h3>${project.name}</h3>
      <p>${project.description}</p>
      <ul class="tags" aria-label="Technologies">${project.tools.map(tool => '<li>' + tool + '</li>').join('')}</ul>
    `;
    grid.append(card);

    const slide = document.createElement('button');
    slide.type = 'button';
    slide.className = 'deck-slide';
    slide.dataset.art = project.id;
    slide.innerHTML = `<span class="deck-art" aria-hidden="true"></span>
      <span class="deck-content"><span class="deck-label">${project.label}</span>
      <strong>${project.metric}</strong><span>${project.metricLabel}</span></span>`;
    slide.setAttribute('aria-label', 'View ' + project.name);
    slide.addEventListener('click', () => {
      if (index !== current) {
        selectProject(index);
        slide.focus({ preventScroll: true });
      } else {
        webLink.click();
      }
    });
    deck.append(slide);

    const shortcut = document.createElement('a');
    shortcut.href = '#' + project.id;
    shortcut.textContent = project.name;
    shortcut.addEventListener('click', () => filterProjects('all'));
    shortcuts.append(shortcut);
  }

  function pan(x, y) {
    offset = {
      x: Math.max(-plot.clientWidth * 0.14, Math.min(plot.clientWidth * 0.14, x)),
      y: Math.max(-plot.clientHeight * 0.12, Math.min(plot.clientHeight * 0.12, y))
    };
    world.style.transform = `translate(${offset.x}px, ${offset.y}px)`;
  }

  plot.addEventListener('pointerdown', event => {
    if (event.target.closest('button') || !event.isPrimary || event.button !== 0) return;
    drag = { x: event.clientX - offset.x, y: event.clientY - offset.y };
    plot.setPointerCapture(event.pointerId);
    plot.classList.add('dragging');
  });
  plot.addEventListener('pointermove', event => {
    if (drag && event.isPrimary) pan(event.clientX - drag.x, event.clientY - drag.y);
  });
  plot.addEventListener('lostpointercapture', () => {
    drag = undefined;
    plot.classList.remove('dragging');
  });
  plot.querySelector('.web-reset').addEventListener('click', () => pan(0, 0));
  new ResizeObserver(() => pan(offset.x, offset.y)).observe(plot);
  for (const view of views) {
    view.addEventListener('click', () => {
      const showWeb = view.dataset.view === 'web';
      plot.hidden = !showWeb;
      deck.hidden = showWeb;
      for (const button of views) {
        button.setAttribute('aria-pressed', String(button === view));
      }
    });
  }

  for (const filter of filters) {
    filter.addEventListener('click', () => filterProjects(filter.dataset.filter));
  }
  document.querySelector('#previous-project').addEventListener('click', () => selectProject(current - 1));
  document.querySelector('#next-project').addEventListener('click', () => selectProject(current + 1));
  webLink.addEventListener('click', () => filterProjects('all'));
  deck.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    selectProject(current + (event.key === 'ArrowLeft' ? -1 : 1));
    deck.children[current].focus({ preventScroll: true });
  });

  selectProject(0);
  drawWeb(plot.querySelector('canvas'), projects.map(project => project.position));
}
