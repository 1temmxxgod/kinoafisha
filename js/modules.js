// Модули приложения Киноафиша
let movies = [];
let currentMovie = null;
let bookings = JSON.parse(localStorage.getItem('kino_bookings') || '[]');
let reviews = JSON.parse(localStorage.getItem('kino_reviews') || '[]');
let syncQueue = JSON.parse(localStorage.getItem('kino_sync_queue') || '[]');
let apiCache = JSON.parse(localStorage.getItem('kino_api_cache') || 'null');
let savedFilters = { search: '', category: '', rating: '' };

// Загрузка данных
const FALLBACK = [
  { id: 1, title: "Интерстеллар", category: "Фантастика", rating: 4.8, reviewsCount: 1240, price: 450, date: "2026-12-15", time: "19:30", description: "Эпическая история о путешествии через червоточину.", image: "img/interstellar.jpg" },
  { id: 2, title: "Дюна: Часть вторая", category: "Фантастика", rating: 4.7, reviewsCount: 980, price: 500, date: "2026-12-16", time: "18:00", description: "Продолжение саги о Поле Атрейдесе.", image: "img/dune2.jpg" },
  { id: 3, title: "Оппенгеймер", category: "Драма", rating: 4.6, reviewsCount: 2100, price: 400, date: "2026-12-17", time: "20:00", description: "Биографический фильм о создателе атомной бомбы.", image: "img/openheimer.jpg" },
  { id: 4, title: "Барби", category: "Комедия", rating: 4.2, reviewsCount: 1560, price: 380, date: "2026-12-15", time: "16:45", description: "Приключения Барби в реальном мире.", image: "img/barby.jpg" },
  { id: 5, title: "Человек-паук: Паутина вселенных", category: "Мультфильм", rating: 4.9, reviewsCount: 1890, price: 420, date: "2026-12-18", time: "15:30", description: "Майлз Моралес путешествует по мультивселенной.", image: "img/spider-man.jpg" },
  { id: 6, title: "Миссия невыполнима", category: "Боевик", rating: 4.5, reviewsCount: 1120, price: 480, date: "2026-12-19", time: "21:15", description: "Итан Хант и его команда на опасной миссии.", image: "img/mis.jpg" },
  { id: 7, title: "Кракен", category: "Ужасы", rating: 3.9, reviewsCount: 450, price: 350, date: "2026-12-16", time: "22:00", description: "Древнее чудовище в глубинах океана.", image: "img/kraken.jpg" },
  { id: 8, title: "Зверопой 2", category: "Мультфильм", rating: 4.3, reviewsCount: 780, price: 360, date: "2026-12-20", time: "12:00", description: "Животные снова на музыкальном конкурсе.", image: "img/zvery.jpg" }
];

fetch('data/items.json')
  .then(r => {
    if (!r.ok) throw new Error('fail');
    return r.json();
  })
  .then(data => {
    movies = data;
    renderSearch();
    populateMovieSelect();
    renderHistory();
    renderReviews();
    updateAvgRating();
    applyUrlParams();
  })
  .catch(() => {
    movies = FALLBACK;
    renderSearch();
    populateMovieSelect();
    renderHistory();
    renderReviews();
    updateAvgRating();
    applyUrlParams();
  });

// Меню (бургер)
const tabTitles = {
  search: 'Поиск',
  card: 'Карточка',
  booking: 'Бронь',
  history: 'История',
  reviews: 'Отзывы',
  api: 'API',
  offline: 'Офлайн'
};

const burgerBtn = document.getElementById('burgerBtn');
const sideMenu = document.getElementById('sideMenu');

burgerBtn.addEventListener('click', () => {
  burgerBtn.classList.toggle('open');
  sideMenu.classList.toggle('open');
});

function switchTab(tabName) {
  document.querySelectorAll('.side-menu-item').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
  const item = document.querySelector('.side-menu-item[data-tab="' + tabName + '"]');
  if (item) item.classList.add('active');
  const panel = document.getElementById('tab-' + tabName);
  if (panel) panel.classList.add('active');
  document.getElementById('currentTabTitle').textContent = tabTitles[tabName] || tabName;
  burgerBtn.classList.remove('open');
  sideMenu.classList.remove('open');
}

document.querySelectorAll('.side-menu-item').forEach(tab => {
  tab.addEventListener('click', () => switchTab(tab.dataset.tab));
});

// параметры из URL (?tab=booking&movie=2)
function applyUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const tab = params.get('tab');
  const movieId = params.get('movie');
  if (!tab) return;
  switchTab(tab);
  if (movieId) {
    if (tab === 'booking') {
      const sel = document.getElementById('bookMovie');
      if (sel) sel.value = movieId;
    }
    if (tab === 'card') {
      currentMovie = movies.find(m => m.id === +movieId);
      if (currentMovie) showCard();
    }
  }
}

// ===== Поиск =====
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const minRating = document.getElementById('minRating');

function renderSearch() {
  const q = searchInput.value.toLowerCase();
  const cat = categoryFilter.value;
  const rating = parseFloat(minRating.value) || 0;

  savedFilters = { search: q, category: cat, rating: minRating.value };

  const filtered = movies.filter(m => {
    const stats = movieStats(m, reviews);
    const matchQ = !q || m.title.toLowerCase().includes(q);
    const matchCat = !cat || m.category === cat;
    const matchR = parseFloat(stats.rating) >= rating;
    return matchQ && matchCat && matchR;
  });

  const results = document.getElementById('searchResults');
  const empty = document.getElementById('searchEmpty');

  if (filtered.length === 0) {
    results.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');
  results.innerHTML = filtered.map(m => {
    const stats = movieStats(m, reviews);
    return `
    <div class="movie-card" data-id="${m.id}">
      ${posterHtml(m)}
      <div class="movie-info">
        <h3>${escapeHtml(m.title)}</h3>
        <div class="movie-meta">${escapeHtml(m.category)} · ★ ${stats.rating} (${stats.count}) · ${m.price} ₽</div>
        <div class="movie-meta">${m.date} ${m.time || ''}</div>
      </div>
    </div>
  `;
  }).join('');

  results.querySelectorAll('.movie-card').forEach(card => {
    card.addEventListener('click', () => {
      const id = +card.dataset.id;
      currentMovie = movies.find(m => m.id === id);
      showCard();
      switchTab('card');
    });
  });
}

searchInput.addEventListener('input', renderSearch);
categoryFilter.addEventListener('change', renderSearch);
minRating.addEventListener('input', renderSearch);

document.getElementById('resetFilters').addEventListener('click', () => {
  searchInput.value = '';
  categoryFilter.value = '';
  minRating.value = '';
  renderSearch();
});
document.getElementById('emptyReset').addEventListener('click', () => {
  searchInput.value = '';
  categoryFilter.value = '';
  minRating.value = '';
  renderSearch();
});

// ===== Карточка =====
function showCard() {
  if (!currentMovie) return;
  const m = currentMovie;
  const similar = movies.filter(x => x.category === m.category && x.id !== m.id).slice(0, 2);

  reviews = JSON.parse(localStorage.getItem('kino_reviews') || '[]');
  const stats = movieStats(m, reviews);

  const reviewsHtml = stats.list.length
    ? stats.list.map(r => `
        <div class="review-item">
          <div class="stars">${starRow(r.score)}</div>
          <p class="mt-1">${escapeHtml(r.text)}</p>
          <p class="text-muted" style="font-size:12px;">${new Date(r.date).toLocaleDateString('ru')}</p>
        </div>
      `).join('')
    : '<p class="text-muted">Пока нет отзывов к этому фильму</p>';

  document.getElementById('cardDetail').innerHTML = `
    <div class="card">
      ${posterHtml(m, 'movie-poster-hero')}
      <h2>${escapeHtml(m.title)}</h2>
      <p class="text-muted">${escapeHtml(m.category)} · ★ ${stats.rating} (${stats.count} отзывов)</p>
      <p class="mt-2">${escapeHtml(m.description)}</p>
      <p class="mt-2 fw-bold">${m.price} ₽ · ${m.date} ${m.time || ''}</p>
      <div class="flex gap-2 mt-3">
        <button class="btn btn-primary" id="goBooking" style="flex:1;">Забронировать</button>
        <button class="btn btn-secondary" id="goReview" style="flex:1;">Отзыв</button>
      </div>
    </div>
    <h3 class="mt-4 mb-2">Отзывы</h3>
    <div id="cardReviews">${reviewsHtml}</div>
    <h3 class="mt-4 mb-2">Похожие</h3>
    <div class="movie-list">
      ${similar.map(s => {
        const sim = movieStats(s, reviews);
        return `
        <div class="movie-card" data-id="${s.id}">
          ${posterHtml(s)}
          <div class="movie-info">
            <h3>${escapeHtml(s.title)}</h3>
            <div class="movie-meta">★ ${sim.rating} (${sim.count}) · ${s.price} ₽</div>
          </div>
        </div>
      `;
      }).join('') || '<p class="text-muted">Нет похожих</p>'}
    </div>
  `;

  document.getElementById('goReview').addEventListener('click', () => {
    const reviewSel = document.getElementById('reviewMovie');
    if (reviewSel) reviewSel.value = String(m.id);
    switchTab('reviews');
  });
  document.getElementById('goBooking').addEventListener('click', () => {
    const sel = document.getElementById('bookMovie');
    if (sel) sel.value = m.id;
    switchTab('booking');
  });

  document.querySelectorAll('#cardDetail .movie-card').forEach(card => {
    card.addEventListener('click', () => {
      currentMovie = movies.find(m => m.id === +card.dataset.id);
      showCard();
    });
  });
}

document.getElementById('backToSearch').addEventListener('click', () => {
  switchTab('search');
  // восстанавливаем фильтры
  searchInput.value = savedFilters.search;
  categoryFilter.value = savedFilters.category;
  minRating.value = savedFilters.rating;
  renderSearch();
});

// ===== Бронирование =====
function populateMovieSelect() {
  const options = movies.map(m => `<option value="${m.id}">${escapeHtml(m.title)} — ${m.price} ₽</option>`).join('');
  const sel = document.getElementById('bookMovie');
  sel.innerHTML = options;
  const reviewSel = document.getElementById('reviewMovie');
  if (reviewSel) {
    reviewSel.innerHTML = movies.map(m => `<option value="${m.id}">${escapeHtml(m.title)}</option>`).join('');
    if (currentMovie) reviewSel.value = String(currentMovie.id);
  }
}

let bookingData = {};

document.getElementById('toStep2').addEventListener('click', () => {
  const movieId = +document.getElementById('bookMovie').value;
  const date = document.getElementById('bookDate').value;
  const qty = +document.getElementById('bookQty').value;
  const err = document.getElementById('step1Error');
  if (!date) { err.textContent = 'Укажите дату'; return; }
  if (qty < 1 || qty > 10) { err.textContent = 'Количество от 1 до 10'; return; }
  err.textContent = '';
  bookingData = { movieId, date, qty, movie: movies.find(m => m.id === movieId) };
  document.getElementById('step1').classList.remove('active');
  document.getElementById('step2').classList.add('active');
  document.querySelectorAll('.step-dot').forEach(d => d.classList.toggle('active', d.dataset.step <= 2));
});

document.getElementById('backStep1').addEventListener('click', () => {
  document.getElementById('step2').classList.remove('active');
  document.getElementById('step1').classList.add('active');
  document.querySelectorAll('.step-dot').forEach(d => d.classList.toggle('active', d.dataset.step <= 1));
});

document.getElementById('toStep3').addEventListener('click', () => {
  const name = document.getElementById('bookName').value.trim();
  const phone = document.getElementById('bookPhone').value.trim();
  const err = document.getElementById('step2Error');
  if (name.length < 2) { err.textContent = 'Введите имя'; return; }
  if (phone.length < 10) { err.textContent = 'Введите корректный телефон'; return; }
  err.textContent = '';
  bookingData.name = name;
  bookingData.phone = phone;
  const m = bookingData.movie;
  document.getElementById('bookingSummary').innerHTML = `
    <p><strong>${m.title}</strong></p>
    <p>Дата: ${bookingData.date}</p>
    <p>Билетов: ${bookingData.qty}</p>
    <p>Имя: ${name}</p>
    <p>Телефон: ${phone}</p>
    <p class="fw-bold mt-2">Итого: ${m.price * bookingData.qty} ₽</p>
  `;
  document.getElementById('step2').classList.remove('active');
  document.getElementById('step3').classList.add('active');
  document.querySelectorAll('.step-dot').forEach(d => d.classList.toggle('active', d.dataset.step <= 3));
});

document.getElementById('backStep2').addEventListener('click', () => {
  document.getElementById('step3').classList.remove('active');
  document.getElementById('step2').classList.add('active');
  document.querySelectorAll('.step-dot').forEach(d => d.classList.toggle('active', d.dataset.step <= 2));
});

document.getElementById('confirmBooking').addEventListener('click', () => {
  const num = 'KINO-' + Date.now().toString().slice(-8);
  const booking = {
    id: num,
    ...bookingData,
    status: 'confirmed',
    created: new Date().toISOString()
  };
  bookings.unshift(booking);
  localStorage.setItem('kino_bookings', JSON.stringify(bookings));
  document.getElementById('step3').classList.add('hidden');
  document.getElementById('bookingSuccess').classList.remove('hidden');
  document.getElementById('bookingNumber').textContent = num;
  renderHistory();
});

document.getElementById('newBooking').addEventListener('click', () => {
  document.getElementById('bookingSuccess').classList.add('hidden');
  document.getElementById('step3').classList.remove('hidden');
  document.getElementById('step3').classList.remove('active');
  document.getElementById('step1').classList.add('active');
  document.querySelectorAll('.step-dot').forEach(d => d.classList.toggle('active', d.dataset.step <= 1));
  document.getElementById('bookName').value = '';
  document.getElementById('bookPhone').value = '';
});

// ===== История =====
function renderHistory() {
  const list = document.getElementById('historyList');
  const empty = document.getElementById('historyEmpty');
  if (!bookings.length) {
    list.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');
  list.innerHTML = bookings.map(b => `
    <div class="history-item">
      <div>
        <div class="fw-bold">${b.id}</div>
        <div class="text-muted" style="font-size:13px;">${b.movie?.title || 'Фильм'} · ${b.date} · ${b.qty} шт.</div>
        <span class="status status-${b.status === 'confirmed' ? 'confirmed' : b.status === 'cancelled' ? 'cancelled' : 'pending'}">${b.status === 'confirmed' ? 'подтверждена' : b.status === 'cancelled' ? 'отменена' : 'ожидает'}</span>
      </div>
      <div class="flex gap-2">
        <button class="btn btn-ghost" style="padding:8px;min-height:36px;" data-repeat="${b.id}">Повторить</button>
        ${b.status === 'confirmed' ? `<button class="btn btn-ghost" style="padding:8px;min-height:36px;color:#e50914;" data-cancel="${b.id}">Отменить</button>` : ''}
      </div>
    </div>
  `).join('');

  list.querySelectorAll('[data-repeat]').forEach(btn => {
    btn.addEventListener('click', () => {
      const b = bookings.find(x => x.id === btn.dataset.repeat);
      if (!b) return;
      document.getElementById('bookMovie').value = b.movieId;
      document.getElementById('bookDate').value = b.date;
      document.getElementById('bookQty').value = b.qty;
      document.getElementById('bookName').value = b.name || '';
      document.getElementById('bookPhone').value = b.phone || '';
      // на вкладку брони
      switchTab('booking');
      document.getElementById('step1').classList.add('active');
      document.getElementById('step2').classList.remove('active');
      document.getElementById('step3').classList.remove('active');
      document.getElementById('bookingSuccess').classList.add('hidden');
    });
  });

  list.querySelectorAll('[data-cancel]').forEach(btn => {
    btn.addEventListener('click', () => {
      const b = bookings.find(x => x.id === btn.dataset.cancel);
      if (b) {
        b.status = 'cancelled';
        localStorage.setItem('kino_bookings', JSON.stringify(bookings));
        renderHistory();
      }
    });
  });
}

// ===== Отзывы =====
function renderReviews() {
  const list = document.getElementById('reviewsList');
  const published = reviews.filter(r => r.status === 'published');
  if (!published.length) {
    list.innerHTML = '<p class="text-muted">Пока нет отзывов</p>';
    return;
  }
  list.innerHTML = published.map(r => {
    const movie = movies.find(m => m.id === Number(r.movieId));
    return `
    <div class="review-item">
      <div class="fw-bold">${movie ? escapeHtml(movie.title) : 'Фильм'}</div>
      <div class="stars">${starRow(r.score)}</div>
      <p class="mt-1">${escapeHtml(r.text)}</p>
      <p class="text-muted" style="font-size:12px;">${new Date(r.date).toLocaleDateString('ru')}</p>
    </div>
  `;
  }).join('');
}

function updateAvgRating() {
  const published = reviews.filter(r => r.status === 'published');
  if (!published.length) {
    document.getElementById('avgNumber').textContent = '—';
    document.getElementById('avgRating').textContent = '☆☆☆☆☆';
    return;
  }
  const avg = published.reduce((a, r) => a + r.score, 0) / published.length;
  document.getElementById('avgNumber').textContent = avg.toFixed(1);
  const full = Math.round(avg);
  document.getElementById('avgRating').textContent = '★'.repeat(full) + '☆'.repeat(5 - full);
}

document.getElementById('submitReview').addEventListener('click', () => {
  const score = +document.getElementById('reviewScore').value;
  const text = document.getElementById('reviewText').value.trim();
  const movieId = +document.getElementById('reviewMovie').value;
  const movie = movies.find(m => m.id === movieId);
  if (!movie) {
    alert('Выберите фильм');
    return;
  }
  const review = {
    id: Date.now(),
    score,
    text,
    date: new Date().toISOString(),
    movieId: movie.id,
    status: text.length < 5 ? 'moderation' : 'published'
  };
  reviews.unshift(review);
  localStorage.setItem('kino_reviews', JSON.stringify(reviews));
  document.getElementById('reviewText').value = '';
  if (review.status === 'moderation') {
    alert('Отзыв отправлен на модерацию (слишком короткий)');
    return;
  }
  renderReviews();
  updateAvgRating();
  renderSearch();
  if (currentMovie && currentMovie.id === movie.id) showCard();
});

// ===== API =====
document.getElementById('loadApi').addEventListener('click', async () => {
  const status = document.getElementById('apiStatus');
  const result = document.getElementById('apiResult');
  status.textContent = 'Загрузка...';
  result.classList.add('hidden');

  try {
    // симулируем запрос, используем публичный API курса
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const res = await fetch('https://api.exchangerate-api.com/v4/latest/USD', { signal: controller.signal });
    clearTimeout(timeout);
    if (!res.ok) throw new Error('Ошибка сети');
    const data = await res.json();
    const rub = data.rates?.RUB ? data.rates.RUB.toFixed(2) : '—';
    const payload = {
      usdRub: rub,
      time: new Date().toLocaleString('ru'),
      base: data.base
    };
    apiCache = payload;
    localStorage.setItem('kino_api_cache', JSON.stringify(payload));
    status.textContent = 'Успешно загружено';
    result.classList.remove('hidden');
    result.innerHTML = `
      <p><strong>Курс USD/RUB:</strong> ${rub}</p>
      <p class="text-muted">Обновлено: ${payload.time}</p>
      <p class="text-muted mt-2">Можно использовать для отображения цены билета в валюте</p>
    `;
  } catch (e) {
    if (apiCache) {
      status.textContent = 'Ошибка сети. Показаны сохранённые данные (могли устареть)';
      result.classList.remove('hidden');
      result.innerHTML = `
        <p><strong>Курс USD/RUB:</strong> ${apiCache.usdRub}</p>
        <p class="text-muted">Кэш от: ${apiCache.time}</p>
      `;
    } else {
      status.textContent = 'Ошибка сети. Нет сохранённых данных.';
      result.classList.add('hidden');
    }
  }
});

// ===== Офлайн =====
function updateOnlineStatus() {
  const banner = document.getElementById('offlineBanner');
  if (!navigator.onLine) {
    banner.classList.add('show');
  } else {
    banner.classList.remove('show');
    // синхронизация
    if (syncQueue.length) {
      // имитация отправки
      setTimeout(() => {
        syncQueue = [];
        localStorage.setItem('kino_sync_queue', '[]');
        renderQueue();
        alert('Синхронизировано');
      }, 800);
    }
  }
}
window.addEventListener('online', updateOnlineStatus);
window.addEventListener('offline', updateOnlineStatus);
updateOnlineStatus();

function renderQueue() {
  const list = document.getElementById('syncQueue');
  const empty = document.getElementById('queueEmpty');
  if (!syncQueue.length) {
    list.innerHTML = '';
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';
  list.innerHTML = syncQueue.map(q => `
    <div class="queue-item">
      ${q.movieTitle || 'Бронь'} · ${q.date} · ${q.qty} шт. — ожидает
    </div>
  `).join('');
}

document.getElementById('createOfflineBooking').addEventListener('click', () => {
  const item = {
    id: 'OFF-' + Date.now().toString().slice(-6),
    movieTitle: movies[0]?.title || 'Фильм',
    date: new Date().toISOString().slice(0, 10),
    qty: 2,
    status: 'pending'
  };
  if (!navigator.onLine) {
    syncQueue.push(item);
    localStorage.setItem('kino_sync_queue', JSON.stringify(syncQueue));
    renderQueue();
    alert('Бронь добавлена в очередь (офлайн)');
  } else {
    // сразу в историю
    bookings.unshift({
      id: 'KINO-' + Date.now().toString().slice(-8),
      movie: { title: item.movieTitle },
      date: item.date,
      qty: item.qty,
      status: 'confirmed',
      created: new Date().toISOString()
    });
    localStorage.setItem('kino_bookings', JSON.stringify(bookings));
    renderHistory();
    alert('Бронь создана (онлайн)');
  }
});

document.getElementById('forceSync').addEventListener('click', () => {
  if (!syncQueue.length) {
    alert('Очередь пуста');
    return;
  }
  // переносим в историю
  syncQueue.forEach(q => {
    bookings.unshift({
      id: 'KINO-' + Date.now().toString().slice(-8) + Math.floor(Math.random()*10),
      movie: { title: q.movieTitle },
      date: q.date,
      qty: q.qty,
      status: 'confirmed',
      created: new Date().toISOString()
    });
  });
  syncQueue = [];
  localStorage.setItem('kino_sync_queue', '[]');
  localStorage.setItem('kino_bookings', JSON.stringify(bookings));
  renderQueue();
  renderHistory();
  alert('Синхронизировано');
});

renderQueue();
