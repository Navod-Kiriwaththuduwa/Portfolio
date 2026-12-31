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
function choosePart(id, scroll) {
  const active = parts.find(part => part.id === id) || parts[0];
  parts.forEach(part => {
    part.hidden = part !== active;
    part.classList.toggle('is-active', part === active);
  });
  topics.forEach(link => {
    if (link.hash === '#' + active.id) link.setAttribute('aria-current','true');
    else link.removeAttribute('aria-current');
  });
  if (scroll) {
    if (compact.matches) $('.profile-links').scrollIntoView({block:'start'});
    else $('#experience').scrollIntoView({block:'start'});
  }
  queueHighlight();
}
function matchHash(initial) {
  const id = location.hash.slice(1);
  if (parts.some(part => part.id === id)) choosePart(id, true);
  else if (initial || id === 'experience') choosePart('career', false);
}
topics.forEach(link => link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  choosePart(link.hash.slice(1), compact.matches || $('#experience').getBoundingClientRect().top < -20);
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
more.addEventListener('click', () => {
  expanded = !expanded;
  displayPhotos(true);
  if (expanded) {
    matches[batch].focus({preventScroll:true});
    matches[batch].scrollIntoView({block:'nearest'});
  } else {
    $('#gallery').scrollIntoView({block:'start'});
    filters.find(btn => btn.getAttribute('aria-pressed') === 'true').focus({preventScroll:true});
  }
});
displayPhotos(false);

// Keep each photograph with its own entry on phones and beside the list on wider screens.
const momentSets = new Map();
all('[data-feature-slot]').forEach(slot => {
  const rows = all('.milestones', slot.closest('.split'));
  const entries = rows.map(row => ({row, photo:$('figure', row), summary:$('summary', row)}));
  const links = entries.map(({photo}) => $('a', photo));
  links.forEach(link => momentSets.set(link, links));
  const cover = $('figure', slot);

  function syncPhotos() {
    const active = entries.find(({row}) => row.open);
    const beside = active && !compact.matches;
    if (cover) cover.hidden = !!active;
    slot.hidden = !beside && (!cover || !!active);
    for (const entry of entries) {
      const {row, photo, summary} = entry;
      if (beside && entry === active) {
        if (photo.parentElement !== slot) slot.append(photo);
      } else if (photo.parentElement !== row) {
        summary.after(photo);
      }
    }
    queueHighlight();
  }
  // Only scroll on a visitor's selection, never on the initial open entry or a resize.
  entries.forEach(({row,summary}) => summary.addEventListener('click', () => {
    requestAnimationFrame(() => {
      if (!row.open) return;
      syncPhotos();
      const top = summary.getBoundingClientRect().top;
      if (compact.matches) {
        if (top < mast.offsetHeight || top > innerHeight * .46) summary.scrollIntoView({block:'start'});
        return;
      }
      // Collapsing a longer timeline can move the next photograph behind the header.
      const photo = slot.getBoundingClientRect();
      const above = Math.min(top, photo.top) - mast.offsetHeight - 14;
      if (above < 0) {
        window.scrollBy({top:above});
      } else if (photo.top > innerHeight * .6 || top > innerHeight * .78) {
        const below = Math.max(photo.bottom, top + 180) - innerHeight + 24;
        if (below > 0) window.scrollBy({top:Math.min(above, below)});
      }
    });
  }));
  rows.forEach(row => row.addEventListener('toggle', () => {
    if (!row.hasAttribute('name')) return; // Print view temporarily opens all entries.
    if (row.open) rows.forEach(other => { if (other !== row) other.open = false; });
    syncPhotos();
  }));
  compact.addEventListener('change', () => syncPhotos());
  syncPhotos();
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

const openForPrint = [];
window.addEventListener('beforeprint', () => {
  all('details').forEach(part => {
    openForPrint.push([part, part.open, part.getAttribute('name')]);
    part.removeAttribute('name');
    part.open = true;
  });
});
window.addEventListener('afterprint', () => {
  openForPrint.splice(0).forEach(([part, opened, group]) => {
    part.open = opened;
    if (group) part.setAttribute('name', group);
  });
});
