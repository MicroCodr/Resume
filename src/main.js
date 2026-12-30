import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-600.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import './style.css';
import './flight.js';
import { initProjects } from './projects.js';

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

for (const link of document.querySelectorAll('[data-experience]')) {
  link.addEventListener('click', () => activateTab(document.getElementById(link.dataset.experience + '-tab')));
}

const explorer = document.querySelector('#explore-dialog');
const explorerButton = document.querySelector('#open-explore');
const search = document.querySelector('#explore-search');
const shortcuts = explorer.querySelector('.explore-links');
const noMatches = explorer.querySelector('.empty-search');

initProjects(shortcuts);
const actions = Array.from(shortcuts.children);

function filterShortcuts() {
  const query = search.value.toLowerCase().trim().split(/\s+/);
  for (const action of actions) {
    action.hidden = !query.every(word => action.textContent.toLowerCase().includes(word));
  }
  noMatches.hidden = actions.some(action => !action.hidden);
}

function openExplorer() {
  search.value = '';
  filterShortcuts();
  explorer.showModal();
}

search.addEventListener('input', filterShortcuts);
explorerButton.addEventListener('click', openExplorer);
explorer.querySelector('[data-close-explore]').addEventListener('click', () => explorer.close());
explorer.addEventListener('click', event => {
  if (event.target === explorer || event.target.closest('.explore-links a')) explorer.close();
});

for (const button of document.querySelectorAll('[data-print]')) {
  button.addEventListener('click', () => {
    if (explorer.open) explorer.close();
    window.print();
  });
}

document.addEventListener('keydown', event => {
  if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
  event.preventDefault();
  if (explorer.open) explorer.close();
  else openExplorer();
});

explorer.addEventListener('keydown', event => {
  const visible = actions.filter(action => !action.hidden);
  if (event.key === 'Enter' && event.target === search) {
    visible[0]?.click();
    return;
  }

  const index = visible.indexOf(document.activeElement);
  if (!visible.length || !['ArrowDown', 'ArrowUp'].includes(event.key)) return;
  if (event.target !== search && index === -1) return;
  event.preventDefault();

  if (event.key === 'ArrowUp' && index === 0) search.focus();
  else if (event.key === 'ArrowUp') visible[index < 0 ? visible.length - 1 : index - 1]?.focus();
  else visible[(index + 1) % visible.length]?.focus();
});

const progress = document.querySelector('.reading-progress');
function updateProgress() {
  const range = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = 'scaleX(' + (range > 0 ? Math.min(1, Math.max(0, scrollY / range)) : 0) + ')';
}
window.addEventListener('scroll', updateProgress, { passive: true });
new ResizeObserver(updateProgress).observe(document.body);
