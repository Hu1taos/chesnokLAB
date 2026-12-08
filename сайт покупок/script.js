const cart = [];

const cartCountEl = document.getElementById('cartCount');
const cartItemsEl = document.getElementById('cartItems');
const cartTotalEl = document.getElementById('cartTotal');
const cartModal = document.getElementById('cartModal');

// Открытие и закрытие корзины
document.getElementById('openCart').addEventListener('click', () => {
  cartModal.classList.add('open');
});

document.getElementById('closeCart').addEventListener('click', () => {
  cartModal.classList.remove('open');
});

// Закрытие при клике по тёмному фону
cartModal.addEventListener('click', (e) => {
  if (e.target === cartModal) {
    cartModal.classList.remove('open');
  }
});

// Добавление товара по клику на кнопку «В корзину»
document.querySelectorAll('.btn--card').forEach((btn) => {
  btn.addEventListener('click', () => {
    const name = btn.dataset.name;
    const price = Number(btn.dataset.price);

    // Проверяем, есть ли уже такой товар в корзине
    const existingItem = cart.find((item) => item.name === name);
    if (existingItem) {
      existingItem.qty += 1;
    } else {
      cart.push({ name, price, qty: 1 });
    }

    updateCartUI();

    // Визуальный отклик на кнопке
    const originalText = btn.textContent;
    btn.textContent = 'Добавлено ✓';
    setTimeout(() => {
      btn.textContent = originalText;
    }, 1000);
  });
});

// Обновление интерфейса корзины
function updateCartUI() {
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartCountEl.textContent = totalCount;
  cartTotalEl.textContent = totalPrice.toLocaleString('ru-RU');

  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<p class="empty-msg">Корзина пока пуста</p>';
    return;
  }

  cartItemsEl.innerHTML = cart
    .map(
      (item, index) => `
      <div class="cart-item">
        <div>
          <strong>${item.name}</strong><br>
          <span>${item.qty} шт. × ${item.price.toLocaleString('ru-RU')} ₽</span>
        </div>
        <button type="button" class="cart-item__remove" onclick="removeItem(${index})">Удалить</button>
      </div>
    `
    )
    .join('');
}

// Удаление позиции из корзины
window.removeItem = function (index) {
  cart.splice(index, 1);
  updateCartUI();
};

// Оформление заказа
document.getElementById('checkoutBtn').addEventListener('click', () => {
  if (cart.length === 0) {
    alert('Добавьте хотя бы один товар в корзину!');
    return;
  }
  alert('Спасибо за заказ! Мы скоро свяжемся с вами.');
  cart.length = 0;
  updateCartUI();
  cartModal.classList.remove('open');
});
