// Общие помощники карточек фильмов: постер, рейтинг и число отзывов.

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&',
    '<': '<',
    '>': '>',
    '"': '"',
    "'": '&#39;'
  }[ch]));
}

function loadReviews() {
  try {
    return JSON.parse(localStorage.getItem('kino_reviews') || '[]');
  } catch (e) {
    return [];
  }
}

function formatRating(n) {
  const value = Math.round(Number(n) * 10) / 10;
  return (Number.isFinite(value) ? value : 0).toFixed(1);
}

// Пока своих отзывов нет — рейтинг и количество из каталога.
// После отзыва количество растёт на каждый опубликованный отзыв,
// а рейтинг — среднее исходной оценки и оценок из этих отзывов.
// Исходный рейтинг берётся как одна оценка: иначе при сотнях старых
// голосов новая оценка не сдвигает число на экране.
function movieStats(m, reviewsList) {
  const all = Array.isArray(reviewsList) ? reviewsList : loadReviews();
  const list = all.filter(r => Number(r.movieId) === Number(m.id) && r.status === 'published');
  const baseCount = Number(m.reviewsCount) || 0;
  const baseRating = Number(m.rating) || 0;
  if (!list.length) {
    return { rating: formatRating(baseRating), count: baseCount, list };
  }
  const sum = list.reduce((acc, r) => acc + (Number(r.score) || 0), 0);
  const ratingNum = (baseRating + sum) / (1 + list.length);
  return {
    rating: formatRating(ratingNum),
    count: baseCount + list.length,
    list
  };
}

function posterHtml(m, extraClass) {
  const cls = 'movie-poster' + (extraClass ? ' ' + extraClass : '');
  const alt = escapeHtml(m.title);
  if (m.image) {
    return `<img class="${cls}" src="${escapeHtml(m.image)}" alt="${alt}">`;
  }
  return `<div class="${cls}">${alt}</div>`;
}

function starRow(score) {
  const n = Math.max(0, Math.min(5, Math.round(Number(score) || 0)));
  return '★'.repeat(n) + '☆'.repeat(5 - n);
}
