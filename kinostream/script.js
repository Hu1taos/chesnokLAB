// Генератор SVG-обложек
function makeCover(title, author, bg1, bg2, accent) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bg1}"/>
          <stop offset="100%" stop-color="${bg2}"/>
        </linearGradient>
      </defs>
      <rect width="300" height="400" fill="url(#g)"/>
      <rect x="18" y="18" width="264" height="364" rx="12" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="2"/>
      <circle cx="150" cy="185" r="68" fill="${accent}" opacity="0.22"/>
      <text x="34" y="64" fill="rgba(255,255,255,0.85)" font-family="sans-serif" font-size="14" font-weight="600">${author.toUpperCase()}</text>
      <foreignObject x="34" y="92" width="232" height="190">
        <div xmlns="http://www.w3.org/1999/xhtml" style="color:#fff;font-family:sans-serif;font-size:28px;font-weight:800;line-height:1.2;">
          ${title}
        </div>
      </foreignObject>
      <rect x="34" y="330" width="90" height="6" rx="3" fill="${accent}"/>
      <text x="34" y="362" fill="rgba(255,255,255,0.75)" font-family="sans-serif" font-size="13">BOOKLAB EDITION</text>
    </svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

const books = [
  {
    id: 1,
    title: "Атомные привычки",
    author: "Джеймс Клир",
    year: 2024,
    category: "Саморазвитие",
    rating: "4.9",
    badge: "Хит продаж",
    price: 790,
    desc: "Как приобрести хорошие привычки и избавиться от плохих. Практическое руководство о том, как маленькие ежедневные изменения приводят к выдающимся результатам.",
    cover: makeCover("Атомные привычки", "Джеймс Клир", "#D97706", "#92400E", "#FEF3C7")
  },
  {
    id: 2,
    title: "Глубокая работа",
    author: "Кэл Ньюпорт",
    year: 2023,
    category: "Саморазвитие",
    rating: "4.8",
    badge: "Новинка",
    price: 690,
    desc: "Правила фокусированного успеха в мире, полном отвлекающих факторов. Учитесь концентрироваться на сложных задачах без выгорания.",
    cover: makeCover("Глубокая работа", "Кэл Ньюпорт", "#0F766E", "#115E59", "#99F6E4")
  },
  {
    id: 3,
    title: "Искусство быть собой",
    author: "Сьюзан Кейн",
    year: 2024,
    category: "Психология",
    rating: "4.7",
    badge: "Выбор редакции",
    price: 750,
    desc: "Глубокий взгляд на внутреннюю силу, эмоциональный интеллект и умение сохранять баланс в современном ритме жизни.",
    cover: makeCover("Искусство быть собой", "Сьюзан Кейн", "#BE185D", "#831843", "#FBCFE8")
  },
  {
    id: 4,
    title: "Цифровой минимализм",
    author: "Кэл Ньюпорт",
    year: 2023,
    category: "Психология",
    rating: "4.8",
    badge: "-20%",
    price: 640,
    desc: "Философия осознанного использования технологий. Как вернуть себе свободное время и ясность ума.",
    cover: makeCover("Цифровой минимализм", "Кэл Ньюпорт", "#475569", "#1E293B", "#CBD5E1")
  },
  {
    id: 5,
    title: "Мастер и Маргарита",
    author: "Михаил Булгаков",
    year: 2022,
    category: "Художественная литература",
    rating: "5.0",
    badge: "Классика",
    price: 590,
    desc: "Бессмертный роман о любви, творчестве, добре и зле в подарочном оформлении с иллюстрациями.",
    cover: makeCover("Мастер и Маргарита", "М. Булгаков", "#4338CA", "#1E1B4B", "#C7D2FE")
  },
  {
    id: 6,
    title: "Алгоритмы. Вводный курс",
    author: "Томас Кормен",
    year: 2024,
    category: "Учебная литература",
    rating: "4.9",
    badge: "Для учёбы",
    price: 1190,
    desc: "Понятное введение в структуры данных, сортировки, графы и оценку сложности алгоритмов для студентов и разработчиков.",
    cover: makeCover("Алгоритмы. Вводный курс", "Томас Кормен", "#15803D", "#14532D", "#BBF7D0")
  },
  {
    id: 7,
    title: "Маленький принц",
    author: "Антуан де Сент-Экзюпери",
    year: 2023,
    category: "Детские книги",
    rating: "5.0",
    badge: "С иллюстрациями",
    price: 540,
    desc: "Трогательная философская сказка для детей и взрослых с оригинальными акварельными рисунками автора.",
    cover: makeCover("Маленький принц", "А. де Сент-Экзюпери", "#0284C7", "#0C4A6E", "#BAE6FD")
  }
];

let activeCategory = "Все";
let searchQuery = "";
let cartItems = 0;
let heroIndex = 0;

const booksGrid = document.getElementById("booksGrid");
const booksCount = document.getElementById("booksCount");
const popularList = document.getElementById("popularList");
const cartCount = document.getElementById("cartCount");

function updateHero(book) {
  document.getElementById("heroTitle").textContent = book.title;
  document.getElementById("heroMeta").innerHTML = `
    <span>✍️ ${book.author}</span>
    <span>•</span>
    <span>${book.category}</span>
    <span>•</span>
    <span>★ ${book.rating}</span>
  `;
  document.getElementById("heroDesc").textContent = book.desc;
  document.getElementById("heroBuyBtn").textContent = `В корзину — ${book.price} ₽`;
  document.getElementById("heroCover").src = book.cover;
}

function renderBooks() {
  const filtered = books.filter(book => {
    const matchesCat = activeCategory === "Все" || book.category === activeCategory;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q ||
      book.title.toLowerCase().includes(q) ||
      book.author.toLowerCase().includes(q) ||
      book.category.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  booksCount.textContent = `Найдено: ${filtered.length}`;

  if (filtered.length === 0) {
    booksGrid.innerHTML = `<p style="grid-column: 1/-1; color: var(--text-muted); padding: 20px 0;">По вашему запросу книг не найдено.</p>`;
    return;
  }

  booksGrid.innerHTML = filtered.map(book => `
    <article class="book-card">
      <div class="book-card__poster">
        <img src="${book.cover}" alt="${book.title}" />
        <span class="book-card__badge">${book.badge}</span>
        <span class="book-card__rating">★ ${book.rating}</span>
      </div>
      <h3 class="book-card__title">${book.title}</h3>
      <div class="book-card__meta">${book.author} • ${book.year}</div>
      <div class="book-card__footer">
        <span class="book-card__price">${book.price} ₽</span>
        <button type="button" class="book-card__btn" onclick="addToCart()">В корзину</button>
      </div>
    </article>
  `).join("");
}

function renderSidebar() {
  const topBooks = books.slice(0, 4);
  popularList.innerHTML = topBooks.map((book, idx) => `
    <li class="popular-item" onclick="selectHeroBook(${book.id})">
      <span class="popular-item__num">${idx + 1}</span>
      <div class="popular-item__info">
        <strong>${book.title}</strong>
        <span>${book.author} • ★ ${book.rating}</span>
      </div>
    </li>
  `).join("");
}

function addToCart() {
  cartItems++;
  cartCount.textContent = cartItems;
}

function selectHeroBook(id) {
  const found = books.find(b => b.id === id);
  if (found) {
    updateHero(found);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

document.querySelectorAll(".cat-pill").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".cat-pill").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.dataset.category;
    document.getElementById("catalogTitle").textContent =
      activeCategory === "Все" ? "Новинки и популярное" : activeCategory;
    renderBooks();
  });
});

document.getElementById("searchForm").addEventListener("submit", e => {
  e.preventDefault();
  searchQuery = document.getElementById("searchInput").value;
  renderBooks();
});

document.getElementById("searchInput").addEventListener("input", e => {
  searchQuery = e.target.value;
  renderBooks();
});

document.getElementById("heroBuyBtn").addEventListener("click", () => {
  addToCart();
});

document.getElementById("heroNextBtn").addEventListener("click", () => {
  heroIndex = (heroIndex + 1) % books.length;
  updateHero(books[heroIndex]);
});

document.getElementById("promoFilterBtn").addEventListener("click", () => {
  document.querySelector('[data-category="Саморазвитие"]').click();
});

const btnDesktop = document.getElementById("btnDesktop");
const btnMobile = document.getElementById("btnMobile");

btnDesktop.addEventListener("click", () => {
  document.body.classList.remove("force-mobile");
  document.body.classList.add("force-desktop");
  btnDesktop.classList.add("active");
  btnMobile.classList.remove("active");
});

btnMobile.addEventListener("click", () => {
  document.body.classList.remove("force-desktop");
  document.body.classList.add("force-mobile");
  btnMobile.classList.add("active");
  btnDesktop.classList.remove("active");
});

// Инициализация
updateHero(books[0]);
renderBooks();
renderSidebar();
