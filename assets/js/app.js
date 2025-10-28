import videos from '../data/videos.js';

const videoGridEl = document.getElementById('video-grid');
const template = document.getElementById('video-card-template');
const emptyStateEl = document.getElementById('empty-state');
const searchInput = document.getElementById('search-input');
const filterControls = document.querySelector('.filter-controls');
let filterButtons = [];
const sortSelect = document.getElementById('sort-select');
const highlightFrame = document.getElementById('highlight-frame');
const playHighlightButton = document.getElementById('play-highlight');
const copyrightYear = document.getElementById('copyright-year');

const state = {
  videos: Array.isArray(videos) ? videos : [],
  activeTag: 'all',
  searchQuery: '',
  sort: 'newest',
  highlightId: null,
};

const getDateValue = (video) => {
  const value = new Date(video.publishedAt).getTime();
  return Number.isFinite(value) ? value : 0;
};

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatViews(views) {
  if (typeof views !== 'number') return '';
  if (views < 1000) return `${views.toLocaleString()} views`;
  if (views < 1_000_000) return `${(views / 1000).toFixed(views >= 10000 ? 0 : 1)}K views`;
  return `${(views / 1_000_000).toFixed(views >= 10_000_000 ? 0 : 1)}M views`;
}

function getThumbnailUrl(id) {
  return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
}

function renderVideos() {
  videoGridEl.innerHTML = '';
  const videos = applyFilters();

  if (!videos.length) {
    emptyStateEl.hidden = false;
    return;
  }

  emptyStateEl.hidden = true;

  const fragment = document.createDocumentFragment();

  videos.forEach((video) => {
    const card = template.content.cloneNode(true);
    const link = card.querySelector('.video-card__thumb');
    const img = card.querySelector('img');
    const durationEl = card.querySelector('.video-card__duration');
    const titleEl = card.querySelector('.video-card__title');
    const descriptionEl = card.querySelector('.video-card__description');
    const tagEl = card.querySelector('.video-card__tag');
    const dateEl = card.querySelector('.video-card__date');
    const viewsEl = card.querySelector('.video-card__views');

    const videoUrl = `https://www.youtube.com/watch?v=${video.id}`;
    const safeTitle =
      typeof video.title === 'string' && video.title.trim().length
        ? video.title.trim()
        : 'June City Studio video';

    link.href = videoUrl;
    link.setAttribute('aria-label', `Open ${safeTitle} on YouTube`);
    img.src = getThumbnailUrl(video.id);
    img.alt = video.thumbnailAlt || `Thumbnail for ${safeTitle}`;
    durationEl.textContent = video.duration || '';
    titleEl.textContent = video.title;
    descriptionEl.textContent = video.description || '';
    tagEl.textContent = video.tag || '';
    dateEl.dateTime = video.publishedAt || '';
    dateEl.textContent = formatDate(video.publishedAt);
    viewsEl.textContent = formatViews(video.views);

    fragment.appendChild(card);
  });

  videoGridEl.appendChild(fragment);
}

function applyFilters() {
  let filtered = [...state.videos];

  if (state.activeTag !== 'all') {
    filtered = filtered.filter((video) => video.tag === state.activeTag);
  }

  if (state.searchQuery) {
    const query = state.searchQuery.toLowerCase();
    filtered = filtered.filter((video) => {
      const title = typeof video.title === 'string' ? video.title : '';
      const description = typeof video.description === 'string' ? video.description : '';
      return (
        title.toLowerCase().includes(query) ||
        description.toLowerCase().includes(query)
      );
    });
  }

  switch (state.sort) {
    case 'oldest':
      filtered.sort((a, b) => getDateValue(a) - getDateValue(b));
      break;
    case 'popular':
      filtered.sort((a, b) => (b.views || 0) - (a.views || 0));
      break;
    case 'newest':
    default:
      filtered.sort((a, b) => getDateValue(b) - getDateValue(a));
      break;
  }

  return filtered;
}

function setActiveFilter(tag) {
  state.activeTag = tag;
  filterButtons.forEach((button) => {
    const isActive = button.dataset.tag === tag;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
  renderVideos();
}

function titleizeTag(tag) {
  return tag
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function createFilterButton(tag, label, isActive = false) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'filter-button';
  button.dataset.tag = tag;
  button.textContent = label;
  button.classList.toggle('is-active', isActive);
  button.setAttribute('aria-pressed', String(isActive));
  button.addEventListener('click', () => setActiveFilter(tag));
  return button;
}

function buildFilterButtons() {
  if (!filterControls) return;
  filterControls.innerHTML = '';

  const allButton = createFilterButton('all', 'All', state.activeTag === 'all');
  filterControls.appendChild(allButton);

  const tags = Array.from(
    new Set(
      state.videos
        .map((video) => (typeof video.tag === 'string' ? video.tag.trim() : ''))
        .filter(Boolean)
    )
  ).sort((a, b) => a.localeCompare(b));

  tags.forEach((tag) => {
    const label = titleizeTag(tag);
    filterControls.appendChild(createFilterButton(tag, label, state.activeTag === tag));
  });

  filterButtons = Array.from(filterControls.querySelectorAll('.filter-button'));
}

function setHighlightVideo(video) {
  if (!video) return;
  state.highlightId = video.id;
  const autoplay = highlightFrame.src.includes('autoplay=1');
  const params = autoplay ? '?autoplay=1&mute=0' : '';
  highlightFrame.src = `https://www.youtube.com/embed/${video.id}${params}`;
}

function init() {
  try {
    if (!state.videos.length) {
      throw new Error('No videos found in data file.');
    }

    buildFilterButtons();
    const featuredVideo = state.videos.find((video) => video.featured) || state.videos[0];
    setHighlightVideo(featuredVideo);
    renderVideos();
  } catch (error) {
    console.error(error);
    emptyStateEl.hidden = false;
    emptyStateEl.textContent = 'We could not load the video list. Double-check videos.js.';
  }
}

searchInput.addEventListener('input', (event) => {
  state.searchQuery = event.target.value.trim();
  renderVideos();
});

sortSelect.addEventListener('change', (event) => {
  state.sort = event.target.value;
  renderVideos();
});

playHighlightButton.addEventListener('click', () => {
  if (!state.highlightId) return;
  highlightFrame.src = `https://www.youtube.com/embed/${state.highlightId}?autoplay=1&mute=0`;
});

if (copyrightYear) {
  copyrightYear.textContent = new Date().getFullYear();
}

init();
