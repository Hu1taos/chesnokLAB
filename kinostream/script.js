const MOVIES = [
  {
    id: 1,
    title: "Тень города",
    year: 2025,
    genre: "Триллер, Детектив",
    type: "Фильмы",
    tags: ["Фильмы", "Популярное"],
    badgeText: "8.7",
    badgeClass: "badge--rating",
    is4k: true,
    hasSub: true,
    isFree: false,
    icon: "🌃",
    desc: "Опытный следователь расследует серию загадочных исчезновений в ночном мегаполисе, где каждая улика ведёт к закрытому клубу."
  },
  {
    id: 2,
    title: "Код времени",
    year: 2026,
    genre: "Фантастика",
    type: "Фильмы",
    tags: ["Фильмы", "Новинки", "Фантастика", "Популярное"],
    badgeText: "Новинка",
    badgeClass: "badge--new",
    is4k: true,
    hasSub: true,
    isFree: true,
    icon: "⏳",
    desc: "Молодой физик обнаруживает алгоритм, позволяющий отправлять короткие сообщения на 24 часа в прошлое."
  },
  {
    id: 3,
    title: "Лесной рубеж",
    year: 2024,
    genre: "Приключения, Драма",
    type: "Фильмы",
    tags: ["Фильмы", "Популярное"],
    badgeText: "9.1",
    badgeClass: "badge--rating",
    is4k: true,
    hasSub: false,
    isFree: true,
    icon: "🌲",
    desc: "История спасательного отряда в сибирской тайге, которому предстоит вывести группу туристов из зоны лесного пожара."
  },
  {
    id: 4,
    title: "Ночной экспресс",
    year: 2025,
    genre: "Боевик",
    type: "Фильмы",
    tags: ["Фильмы", "Боевики"],
    badgeText: "8.2",
    badgeClass: "badge--rating",
    is4k: false,
    hasSub: true,
    isFree: true,
    icon: "🚄",
    desc: "Скоростной поезд пересекает континент, но на борту оказывается похищенный цифровой ключ от банковской системы."
  },
  {
    id: 5,
    title: "Династия",
    year: 2026,
    genre: "Драма • 2 сезона",
    type: "Сериалы",
    tags: ["Сериалы", "Новинки"],
    badgeText: "Сериал",
    badgeClass: "badge--new",
    is4k: true,
    hasSub: true,
    isFree: false,
    icon: "👑",
    desc: "Семейная сага о борьбе за управление крупным технологическим холдингом на фоне смены поколений."
  },
  {
    id: 6,
    title: "Отпуск на Юге",
    year: 2025,
    genre: "Комедия",
    type: "Фильмы",
    tags: ["Фильмы", "Комедии", "Популярное"],
    badgeText: "8.5",
    badgeClass: "badge--rating",
    is4k: false,
    hasSub: false,
    isFree: true,
    icon: "🌴",
    desc: "Две абсолютно разные семьи по ошибке бронируют один и тот же дом у моря на две недели летнего отпуска."
  }
];

function createPosterHTML(movie) {
  return `
    <div class="poster-art poster-theme-${movie.id}">
      <span class="poster-art__icon">${movie.icon}</span>
      <span class="poster-art__label">${movie.is4k ? "4K ULTRA HD" : "FULL HD"}</span>
    </div>
  `;
}

let currentCategory = "all";
let searchQuery = "";

const postersGrid = document.getElementById("postersGrid");
const emptyState = document.getElementById("emptyState");
const catalogTitle = document.getElementById("catalogTitle");
const catalogCount = document.getElementById("catalogCount");
const searchInput = document.getElementById("searchInput");
const clearSearchBtn = document.getElementById("clearSearchBtn");

const filter4k = document.getElementById("filter4k");
const filterSub = document.getElementById("filterSub");
const filterFree = document.getElementById("filterFree");

function renderMovies() {
  const filtered = MOVIES.filter(movie => {
    const matchCategory = currentCategory === "all" || movie.tags.includes(currentCategory);
    const q = searchQuery.trim().toLowerCase();
    const matchSearch = !q || movie.title.toLowerCase().includes(q) || movie.genre.toLowerCase().includes(q);
    const match4k = !filter4k.checked || movie.is4k;
    const matchSub = !filterSub.checked || movie.hasSub;
    const matchFree = !filterFree.checked || movie.isFree;

    return matchCategory && matchSearch && match4k && matchSub && matchFree;
  });

  catalogCount.textContent = `Найдено: ${filtered.length}`;
  catalogTitle.textContent = currentCategory === "all" ? "Популярные подборки" : `Категория: ${currentCategory}`;

  if (filtered.length === 0) {
    postersGrid.innerHTML = "";
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;
  postersGrid.innerHTML = filtered.map(movie => `
    <article class="movie-card" data-id="${movie.id}">
      <div class="movie-card__poster">
        <span class="badge ${movie.badgeClass}">${movie.badgeText}</span>
        ${createPosterHTML(movie)}
      </div>
      <h3 class="movie-card__title">${movie.title}</h3>
      <p class="movie-card__meta">${movie.year} • ${movie.genre}</p>
    </article>
  `).join("");
}

function setCategory(cat) {
  currentCategory = cat;
  document.querySelectorAll(".cat-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.filter === cat);
  });
  document.querySelectorAll(".nav__link").forEach(link => {
    link.classList.toggle("active", link.dataset.filter === cat || (cat === "all" && link.dataset.filter === "all"));
  });
  renderMovies();
}

document.querySelectorAll(".cat-btn").forEach(btn => {
  btn.addEventListener("click", () => setCategory(btn.dataset.filter));
});

document.querySelectorAll(".nav__link").forEach(link => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    setCategory(link.dataset.filter);
  });
});

document.getElementById("logoBtn").addEventListener("click", (e) => {
  e.preventDefault();
  resetAll();
});

document.getElementById("searchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  searchQuery = searchInput.value;
  renderMovies();
});

searchInput.addEventListener("input", () => {
  searchQuery = searchInput.value;
  clearSearchBtn.hidden = !searchQuery;
  renderMovies();
});

clearSearchBtn.addEventListener("click", () => {
  searchInput.value = "";
  searchQuery = "";
  clearSearchBtn.hidden = true;
  renderMovies();
});

[filter4k, filterSub, filterFree].forEach(cb => {
  cb.addEventListener("change", renderMovies);
});

function resetAll() {
  searchInput.value = "";
  searchQuery = "";
  clearSearchBtn.hidden = true;
  filter4k.checked = false;
  filterSub.checked = false;
  filterFree.checked = false;
  setCategory("all");
}

document.getElementById("resetFiltersBtn").addEventListener("click", resetAll);

const modalBackdrop = document.getElementById("modalBackdrop");
const modalBody = document.getElementById("modalBody");

function openModal(html) {
  modalBody.innerHTML = html;
  modalBackdrop.hidden = false;
}

function closeModal() {
  modalBackdrop.hidden = true;
}

document.getElementById("modalCloseBtn").addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", (e) => {
  if (e.target === modalBackdrop) closeModal();
});

function openMovieModal(movie, autoplay = false) {
  openModal(`
    <h2 class="modal__title">${movie.title}</h2>
    <p class="modal__meta">${movie.year} • ${movie.genre} • ${movie.is4k ? "4K HDR" : "Full HD"}</p>
    ${autoplay ? `
      <div class="player-stub">
        <span style="font-size: 2rem;">▶</span>
        <strong>Идёт воспроизведение: «${movie.title}»</strong>
      </div>
    ` : ""}
    <p class="modal__desc">${movie.desc}</p>
    ${!autoplay ? `<button type="button" class="btn btn--primary" id="startPlayBtn">▶ Смотреть онлайн</button>` : ""}
  `);

  const startPlayBtn = document.getElementById("startPlayBtn");
  if (startPlayBtn) {
    startPlayBtn.addEventListener("click", () => openMovieModal(movie, true));
  }
}

postersGrid.addEventListener("click", (e) => {
  const card = e.target.closest(".movie-card");
  if (!card) return;
  const movie = MOVIES.find(m => m.id === Number(card.dataset.id));
  if (movie) openMovieModal(movie, false);
});

document.getElementById("topList").addEventListener("click", (e) => {
  const item = e.target.closest(".top-list__item");
  if (!item) return;
  const movie = MOVIES.find(m => m.id === Number(item.dataset.movieId));
  if (movie) openMovieModal(movie, false);
});

const heroMovie = {
  title: "Звёздный горизонт",
  year: 2026,
  genre: "Фантастика, Приключения",
  is4k: true,
  desc: "Экипаж исследовательского корабля отправляется к границе известной галактики, чтобы разгадать тайну таинственного сигнала, способного изменить будущее человечества."
};

document.getElementById("heroWatchBtn").addEventListener("click", () => openMovieModal(heroMovie, true));
document.getElementById("heroDetailsBtn").addEventListener("click", () => openMovieModal(heroMovie, false));

document.getElementById("loginBtn").addEventListener("click", () => {
  openModal(`
    <h2 class="modal__title">Вход в KinoStream</h2>
    <p class="modal__desc">Войдите, чтобы сохранять фильмы в избранное и продолжать просмотр.</p>
    <form class="login-form" id="authForm">
      <input type="email" placeholder="Электронная почта" required>
      <input type="password" placeholder="Пароль" required>
      <button type="submit" class="btn btn--primary">Войти</button>
    </form>
  `);
  document.getElementById("authForm").addEventListener("submit", (e) => {
    e.preventDefault();
    document.getElementById("loginBtn").textContent = "Профиль";
    closeModal();
  });
});

document.querySelectorAll(".footer__links a").forEach(link => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    openModal(`
      <h2 class="modal__title">${link.textContent}</h2>
      <p class="modal__desc">${link.dataset.info}</p>
    `);
  });
});

const app = document.getElementById("app");
const viewButtons = document.querySelectorAll(".view-btn");

viewButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    viewButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    app.classList.remove("force-desktop", "force-mobile");
    const mode = btn.dataset.view;
    if (mode === "desktop") app.classList.add("force-desktop");
if (mode === "mobile") app.classList.add("force-mobile");
});
});
renderMovies();