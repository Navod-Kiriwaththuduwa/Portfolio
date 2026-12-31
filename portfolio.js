'use strict';

const $ = (selector, parent = document) => parent.querySelector(selector);
const all = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));
const root = document.documentElement;
const mast = $('#mast');
const navbar = $('#site-nav');
const menu = $('#menu-toggle');
const theme = $('#theme');
const narrow = window.matchMedia('(max-width: 1020px)');
const compact = window.matchMedia('(max-width: 760px)');

$('#year').textContent = new Date().getFullYear();

function describeTheme() {
  theme.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Use light theme' : 'Use dark theme');
}
describeTheme();
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  describeTheme();
  try { localStorage.setItem('portfolio-theme', root.dataset.theme); } catch { /* The switch still works in this tab. */ }
});

function setMenu(open) {
  mast.classList.toggle('menu-open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  if (open) $('a', navbar).focus({preventScroll:true});
}
menu.addEventListener('click', () => setMenu(!mast.classList.contains('menu-open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target) && (!mast.contains(event.target) || event.target.closest('a'))) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!mast.contains(event.target) && mast.classList.contains('menu-open')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mast.classList.contains('menu-open')) {
    setMenu(false);
    menu.focus();
  }
});
narrow.addEventListener('change', () => setMenu(false));

const navLinks = all('a', navbar);
const destinations = navLinks.map(link => $(link.hash));
function highlight() {
  const at = window.scrollY;
  mast.classList.toggle('scrolled', at > 36);
  let active = 0;
  destinations.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= Math.min(200, innerHeight * .31)) active = i;
  });
  if (at + innerHeight >= root.scrollHeight - 2) active = -1;
  navLinks.forEach((link, i) => {
    if (i === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
let frame = null;
function queueHighlight() {
  if (frame) return;
  frame = requestAnimationFrame(() => { frame = null; highlight(); });
}
window.addEventListener('scroll', queueHighlight, {passive:true});
window.addEventListener('resize', queueHighlight);
window.addEventListener('load', highlight);
document.addEventListener('toggle', queueHighlight, true);
highlight();

function onSwipe(element, fn) {
  let start;
  element.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive:true });
  element.addEventListener('touchend', event => {
    if (!start || !event.changedTouches.length) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > 1.5 * Math.abs(dy)) fn(dx < 0 ? 1 : -1);
    start = null;
  }, { passive:true });
}

// Leave each portrait in place until a visitor changes it.
const portraits = all('.portrait');
const countText = n => String(n).padStart(2, '0');
let slide = 0;
function movePortrait(step) {
  slide = (slide + step + portraits.length) % portraits.length;
  portraits.forEach((photo, i) => {
    photo.classList.toggle('is-current', i === slide);
    photo.setAttribute('aria-hidden', String(i !== slide));
  });
  $('.counter b').textContent = countText(slide + 1);
  $('.meter').style.setProperty('--progress', slide * 100 + '%');
  $('#photo-status').textContent = (slide + 1) + ' of ' + portraits.length + '. ' + portraits[slide].alt;
}
$('.switcher .prev').addEventListener('click', () => movePortrait(-1));
$('.switcher .next').addEventListener('click', () => movePortrait(1));
$('.switcher').addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    movePortrait(e.key === 'ArrowLeft' ? -1 : 1);
  }
});
onSwipe($('.hero'), movePortrait);

// The profile's four lists also work as deep links and are all present without JavaScript.
const parts = all('.profile-part');
const topics = all('.profile-links a');
function choosePart(id) {
  const active = parts.find(part => part.id === id) || parts[0];
  parts.forEach(part => {
    part.hidden = part !== active;
  });
  topics.forEach(link => {
    if (link.hash === '#' + active.id) link.setAttribute('aria-current','true');
    else link.removeAttribute('aria-current');
  });
  queueHighlight();
}
function matchHash(initial) {
  const id = location.hash.slice(1);
  if (parts.some(part => part.id === id)) choosePart(id);
  else if (initial || id === 'experience') choosePart('career');
}
topics.forEach(link => link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  choosePart(link.hash.slice(1));
}));
window.addEventListener('hashchange', () => matchHash(false));
matchHash(true);

// Photograph filters, full-size viewer and keyboard navigation.
const photos = all('.gallery-item');
const filters = all('[data-filter]');
const more = $('#more');
const batch = 6;
let matches = photos.slice();
let expanded = false;
function displayPhotos(announce) {
  const displayed = expanded ? matches : matches.slice(0, batch);
  photos.forEach(photo => { photo.hidden = !displayed.includes(photo); });
  more.hidden = matches.length <= batch;
  more.setAttribute('aria-expanded', String(expanded));
  more.firstChild.textContent = expanded ? 'Show fewer photos ' : 'Show all ' + matches.length + ' photos ';
  if (announce) $('#gallery-status').textContent = displayed.length + ' of ' + matches.length + ' photographs shown.';
  queueHighlight();
}
filters.forEach(btn => btn.addEventListener('click', () => {
  filters.forEach(other => other.setAttribute('aria-pressed', String(btn === other)));
  matches = photos.filter(photo => btn.dataset.filter === 'all' || btn.dataset.filter === photo.dataset.group);
  expanded = false;
  displayPhotos(true);
}));
more.addEventListener('click', event => {
  const previousTop = more.getBoundingClientRect().top;
  expanded = !expanded;
  displayPhotos(true);
  if (!expanded) {
    // Keep the button under the pointer when the photos above it disappear.
    const shift = more.getBoundingClientRect().top - previousTop;
    if (shift) window.scrollBy({top:shift, behavior:'instant'});
  } else if (event.detail === 0) {
    // Keyboard users should continue from the first newly revealed photograph.
    matches[batch].focus({preventScroll:true});
    matches[batch].scrollIntoView({block:'nearest', behavior:'instant'});
  }
});
displayPhotos(false);

// Keep every organisation choice above the content it changes. The photo frame
// moves between columns only when the screen size changes, never on selection.
const momentSets = new Map();
all('[data-feature-slot]').forEach(slot => {
  const section = slot.closest('section');
  const historyList = $('.history', section);
  const panels = all('.milestones', historyList);
  const cover = $('figure', slot);
  const desktopPosition = document.createComment('Photo position on larger screens');
  slot.before(desktopPosition);

  const picker = document.createElement('div');
  picker.className = 'org-picker only-js';
  picker.setAttribute('role','group');
  picker.setAttribute('aria-labelledby', section.getAttribute('aria-labelledby'));
  historyList.prepend(picker);
  const entries = panels.map(panel => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-controls', panel.id);
    const fullName = $('strong', panel).textContent;
    button.setAttribute('aria-label', fullName.startsWith(panel.dataset.label) ? fullName : panel.dataset.label + ' · ' + fullName);
    button.append($('.logo', panel), panel.dataset.label);
    picker.append(button);

    const photo = $('figure', panel);
    slot.append(photo);
    button.addEventListener('click', () => {
      if (current !== panel) select(panel);
      else if (cover) select(null);
    });
    return {button, panel, photo};
  });
  const links = entries.map(({photo}) => $('a', photo));
  links.forEach(link => momentSets.set(link, links));

  const initial = panels.find(panel => panel.hasAttribute('data-default')) || null;
  let current;
  function select(active) {
    current = active;
    // Leadership has a cover photo. Awards always keeps a selection and its list.
    if (cover) cover.hidden = !!active;
    for (const {button, panel, photo} of entries) {
      button.setAttribute('aria-expanded', String(panel === active));
      if (!cover) button.setAttribute('aria-disabled', String(panel === active));
      panel.hidden = panel !== active;
      photo.hidden = panel !== active;
    }
    queueHighlight();
  }
  function placeFrame() {
    if (compact.matches) picker.after(slot);
    else desktopPosition.after(slot);
  }
  select(initial || (cover ? null : panels[0]));
  placeFrame();
  slot.hidden = false;
  compact.addEventListener('change', placeFrame);
});

const viewer = $('#viewer');
const large = $('.viewer-photo', viewer);
let set = [];
let current = 0;
let opener;
function view(step) {
  current = (current + step + set.length) % set.length;
  const item = set[current];
  $('a', viewer).href = item.href;
  const crop = $('.archive-detail', item);
  const media = crop ? crop.cloneNode(true) : new Image();
  if (crop) {
    const {width,height} = media.viewBox.baseVal;
    media.style.setProperty('--ratio', width / height);
    media.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  } else {
    media.alt = $('img', item).alt;
    media.src = item.href;
  }
  large.replaceChildren(media);
  const title = $('.photo-title', item) || $('figcaption b', item.parentElement);
  $('#sequence').textContent = countText(current + 1) + ' / ' + countText(set.length);
  $('#photo-label').textContent = title.textContent + ' — ' + (media.alt || media.getAttribute('aria-label'));
}
if (typeof viewer.showModal === 'function') {
  all('a[data-photo]').forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    opener = link;
    set = momentSets.get(link) || (link.classList.contains('gallery-item') ? matches : photos);
    current = set.findIndex(item => item.dataset.photo === link.dataset.photo);
    view(0);
    viewer.showModal();
    document.body.classList.add('locked');
  }));
  $('.close', viewer).addEventListener('click', () => viewer.close());
  $('.prev', viewer).addEventListener('click', () => view(-1));
  $('.next', viewer).addEventListener('click', () => view(1));
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    document.body.classList.remove('locked');
    opener?.focus({preventScroll:true});
  });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') view(1);
    if (event.key === 'ArrowLeft') view(-1);
  });
  onSwipe(large, view);
}

// Organisation panels are revealed by print CSS. Expand the work history too.
let closedJobs = [];
window.addEventListener('beforeprint', () => {
  closedJobs = all('.job:not([open])');
  closedJobs.forEach(job => { job.open = true; });
});
window.addEventListener('afterprint', () => {
  closedJobs.forEach(job => { job.open = false; });
  closedJobs = [];
});
