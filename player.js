const tracks = window.releases;
const formatter = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeZone: 'UTC' });
const dateLabel = date => date ? formatter.format(new Date(date)).replace(/\s*г\.$/, '') : 'Без даты';
// The published schedule follows Yekaterinburg calendar dates.
const todayParts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Yekaterinburg', year: 'numeric', month: '2-digit', day: '2-digit'
}).formatToParts(new Date()).map(({ type, value }) => [type, value]));
const today = [todayParts.year, todayParts.month, todayParts.day].join('-');
const dates = new Map();
const player = new Audio();
let current;

function add(parent, tag, className, content) {
  const element = document.createElement(tag);
  element.className = className;
  if (content) element.textContent = content;
  parent.append(element);
  return element;
}

function updateButton() {
  if (!current) return;
  const playing = !player.paused;
  current.button.setAttribute('aria-pressed', String(playing));
  current.button.setAttribute('aria-label', (playing ? 'Пауза — ' : 'Слушать — ') + current.title);
}

async function toggle(track) {
  if (current === track && !player.paused) {
    player.pause();
    return;
  }
  if (current !== track) {
    player.pause();
    if (current) {
      current.progress.value = 0;
      updateButton();
    }
    current = track;
    player.src = 'asset-' + track.id + '.mp3';
  }
  track.error.textContent = '';
  if (player.ended) player.currentTime = 0;
  try {
    await player.play();
  } catch (error) {
    if (current === track && error.name !== 'AbortError') {
      track.error.textContent = 'Не удалось воспроизвести отрывок.';
    }
  }
}

for (const event of ['play', 'pause', 'ended']) player.addEventListener(event, updateButton);
player.addEventListener('timeupdate', () => {
  if (current && player.duration) current.progress.value = player.currentTime / player.duration;
});

for (const release of [...tracks].sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'))) {
  const { id, title, date, presave } = release;
  const card = add(document.querySelector('#tracks'), 'article', 'card');
  card.id = 'track-' + id;
  const art = add(card, 'div', 'art');
  const image = add(art, 'img', '');
  image.src = 'asset-' + id + '.webp';
  image.loading = 'lazy';
  image.alt = '';
  const button = add(art, 'button', 'play');
  button.type = 'button';
  button.setAttribute('aria-pressed', 'false');
  button.setAttribute('aria-label', 'Слушать — ' + title);
  const progress = add(art, 'progress', 'progress');
  progress.max = 1;
  progress.value = 0;
  progress.setAttribute('aria-label', 'Ход воспроизведения — ' + title);
  add(card, 'h3', '', title);
  const details = add(card, 'div', 'card-meta');
  const meta = add(details, date ? 'time' : 'p', 'meta', dateLabel(date));
  if (date) meta.dateTime = date;
  if (typeof presave === 'string' && /^https:\/\//i.test(presave)) {
    const link = add(details, 'a', 'presave', date && date <= today ? 'Страница релиза' : 'Пресейв');
    link.href = presave;
  }
  const error = add(card, 'p', 'error');
  error.setAttribute('role', 'status');
  const track = { id, title, button, progress, error };
  button.addEventListener('click', () => toggle(track));
  if (!dates.has(date)) dates.set(date, []);
  dates.get(date).push(track);
}

for (const [date, items] of dates) {
  const row = document.querySelector('#dates').insertRow();
  const dateCell = row.insertCell();
  const label = add(dateCell, date ? 'time' : 'span', 'meta', dateLabel(date));
  if (date) label.dateTime = date;
  const titles = add(row.insertCell(), 'div', 'titles');
  for (const { id, title } of items) {
    const link = add(titles, 'a', '', title);
    link.href = '#track-' + id;
  }
}
