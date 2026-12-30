import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-600.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import './style.css';
import { drawWeb } from './web.js';

const projects = [
  {
    id: 'automation-bot', category: 'automation', label: 'Automation',
    name: 'Enterprise Automation Bot', short: 'Automation Bot', date: '2024',
    description: 'Automated document classification and processing for more than 500 users, cutting a four-hour workflow to 12 minutes.',
    tools: ['Python', 'Discord API', 'SQLite'], position: [30, 31]
  },
  {
    id: 'readiness-model', category: 'modeling', label: 'Modeling',
    name: 'Army Readiness Model', short: 'Readiness Model', date: '2025',
    description: 'Used a discrete-time Markov chain and Monte Carlo simulation to study changes in unit readiness and recovery over time.',
    tools: ['Python', 'NumPy', 'Stochastic modeling'], position: [71, 25]
  },
  {
    id: 'video-platform', category: 'apps', label: 'Apps',
    name: 'Video Streaming Platform', short: 'Video Platform', date: '2023',
    description: 'Built an Android video feed and Flask backend supporting more than 1,000 concurrent streams, with compression that cut storage needs by 60%.',
    tools: ['Android', 'Flask', 'PostgreSQL'], position: [74, 68]
  },
  {
    id: 'file-management', category: 'automation', label: 'Automation',
    name: 'Intelligent File Management', short: 'File Management', date: '2024',
    description: 'Organized more than 50 GB of files with ML-based categorization, bringing average search time from five minutes to ten seconds.',
    tools: ['Python', 'ML classification'], position: [31, 73]
  }
];

const nodeList = document.querySelector('.web-nodes');
const selection = document.querySelector('#web-selection');
const webLink = document.querySelector('.web-link');
const grid = document.querySelector('.project-grid');
const filters = Array.from(document.querySelectorAll('[data-filter]'));

function selectProject(project) {
  for (const button of nodeList.children) {
    button.setAttribute('aria-pressed', String(button.dataset.project === project.id));
  }

  selection.textContent = project.name;
  webLink.href = '#' + project.id;
  webLink.setAttribute('aria-label', 'View ' + project.name);
}

for (const project of projects) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'web-node';
  button.dataset.project = project.id;
  button.style.setProperty('--x', project.position[0] + '%');
  button.style.setProperty('--y', project.position[1] + '%');
  button.innerHTML = '<span>' + project.short + '</span>';
  button.addEventListener('click', () => selectProject(project));
  nodeList.append(button);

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
}

function filterProjects(category) {
  for (const filter of filters) {
    filter.setAttribute('aria-pressed', String(filter.dataset.filter === category));
  }

  for (const card of grid.children) {
    card.hidden = category !== 'all' && card.dataset.category !== category;
  }
}

for (const filter of filters) {
  filter.addEventListener('click', () => filterProjects(filter.dataset.filter));
}

webLink.addEventListener('click', () => filterProjects('all'));
selectProject(projects[0]);
drawWeb(document.querySelector('canvas'), projects.map(project => project.position));

const tabs = Array.from(document.querySelectorAll('[role="tab"]'));

function activateTab(activeTab) {
  for (const tab of tabs) {
    const selected = tab === activeTab;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
  }
}

for (const [index, tab] of tabs.entries()) {
  tab.addEventListener('click', () => activateTab(tab));
  tab.addEventListener('keydown', event => {
    const destinations = {
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    };
    const next = destinations[event.key];
    if (next === undefined) return;

    event.preventDefault();
    activateTab(tabs[next]);
    tabs[next].focus();
  });
}

const menu = document.querySelector('.menu-button');
const navigation = document.querySelector('#navigation');
const menuBreakpoint = window.matchMedia('(max-width: 650px)');
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
}

menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') === 'false'));
});
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) closeMenu();
});
menuBreakpoint.addEventListener('change', closeMenu);
document.querySelector('.site-header').addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});
