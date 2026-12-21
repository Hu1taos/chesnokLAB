// Сохраняем исходный масштаб вкладки и компенсируем только зум браузера.
function setupHeader() {
  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  let initialRatio = window.devicePixelRatio || 1;
  try {
    const key = 'styleshop-header-start-v3';
    initialRatio = Number(sessionStorage.getItem(key)) || initialRatio;
    sessionStorage.setItem(key, String(initialRatio));
  } catch { /* Для локального файла достаточно значения при открытии. */ }

  function adjust() {
    const zoom = (window.devicePixelRatio || 1) / initialRatio;
    const width = Math.round(root.clientWidth * zoom);
    const height = width <= 900 ? 108 : 84;
    header.style.setProperty('--header-width', width + 'px');
    header.style.setProperty('--header-scale', String(1 / zoom));
    header.style.setProperty('--header', height + 'px');
    root.style.setProperty('--header-offset', (height / zoom) + 'px');
  }
  adjust();
  window.addEventListener('resize', adjust);
  window.addEventListener('pageshow', adjust);
  window.visualViewport?.addEventListener('resize', adjust);
}
setupHeader();

const $ = selector => document.querySelector(selector);
const paths = {
  search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
  heart:'M12 21 3 12C-3 4 7 0 12 7c5-7 15-3 9 5Z',
  cart:'M1 3h3l3 13h12l3-10H5M10 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0M19 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
  dress:'M9 2c0 4 6 4 6 0l3 2-3 6 5 11H4l5-11-3-6zM9 10h6',
  shirt:'M8 3Q12 8 16 3l7 4-3 5-3-2v11H7V10l-3 2-3-5Z',
  shoe:'M3 5h4l3 6 10 4q2 0 2 5H2V7ZM2 17h19M13 11l-2 2',
  bag:'M4 8h16l1 13H3ZM8 9V6a4 4 0 1 1 8 0v3',
  watch:'M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M8 6l1-5h6l1 5M8 18l1 5h6l1-5M12 8v4l3 1',
  sport:'M2 9v6M5 6v12M8 8v8M8 12h8M16 8v8M19 6v12M22 9v6',
  sale:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 16l8-8M9 8v1M15 15v1',
  delivery:'M2 17V5h13v12H9M2 17h3M15 9h4l4 5v3h-2M9 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0M21 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  quality:'M12 2 3 6q0 12 9 16 9-4 9-16ZM8 12l3 3 5-6',
  returns:'M21 9a9 9 0 1 0 0 6M21 3v6h-6',
  support:'M3 16v-5a9 9 0 0 1 18 0v6q0 5-8 5M3 12h4v7H3ZM21 12h-4v7h4'
};
const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[key]}"/></svg>`;
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
$('#brand').innerHTML=$('.logo').outerHTML;

const categories = {dress:'Женская одежда',shirt:'Мужская одежда',shoe:'Обувь',watch:'Аксессуары',bag:'Сумки',sport:'Спорт',sale:'Распродажа'};
const labels = {home:'Главная',all:'Каталог',new:'Новинки',sale:'Скидки',about:'О нас',delivery:'Доставка',payment:'Оплата',returns:'Возврат',support:'Поддержка',quality:'Гарантия качества',orders:'Мои заказы',cart:'Корзина',likes:'Избранное',privacy:'Политика конфиденциальности',terms:'Пользовательское соглашение',faq:'Частые вопросы'};
const links = list => list.map(k=>`<button data-go="${k}">${labels[k]}</button>`).join('');
$('#menu').innerHTML=links(['home','all','new','sale','about']);
$('#categories').innerHTML=Object.entries(categories).map(([k,v])=>`<button data-go="${k}">${icon(k)}${v}</button>`).join('');
$('#help').innerHTML='<b>Покупателям</b>'+links(['delivery','payment','returns','faq']);
$('#company').innerHTML='<b>О компании</b>'+links(['about','quality','support']);
$('#account').innerHTML='<b>Личный кабинет</b>'+links(['likes','cart','orders']);
$('#benefits').innerHTML=[['delivery','Бесплатная доставка','При заказе от 5 000 ₽'],['quality','Гарантия качества','Проверка перед отправкой'],['returns','Лёгкий возврат','В течение 14 дней'],['support','Поддержка 24/7','Ответы на вопросы']].map(([k,t,s])=>`<button data-go="${k}">${icon(k)}<span>${t}<small>${s}</small></span></button>`).join('');

const info={
  about:'StyleShop — учебный интернет-магазин одежды и аксессуаров. Соберите образ, добавьте его в избранное или оформите пробный заказ.',
  delivery:'В учебной корзине доставка стоит 350 ₽. От 5 000 ₽ она бесплатна. Реальная отправка товаров не производится.',
  payment:'Оформление проходит без оплаты. Номер и сумма пробного заказа сохраняются в разделе «Мои заказы».',
  returns:'Пример условий магазина — возврат в течение 14 дней. Учебный заказ можно отменить в разделе «Мои заказы».',
  quality:'В примере магазина перед отправкой проверяют комплектность, швы и фурнитуру. Иллюстрации созданы специально для учебной витрины.',
  privacy:'Корзина, избранное, история пробных заказов и адрес для учебной подписки хранятся только в этом браузере. Для удаления очистите данные сайта.',
  terms:'Сайт создан для практической работы по CSS. Цены, отзывы и условия обслуживания приведены для примера. Оплата и доставка не выполняются.',
  faq:'Для выбора размера откройте фотографию товара. Сердечко сохраняет товар в избранное. Чтобы изменить количество, нажмите плюс или минус в корзине.',
  support:'Помощь по магазину доступна в разделах ниже. Для проверки пробного заказа откройте историю заказов.'
};
const colors=['Чёрный','Белый','Розовый','Бежевый','Синий','Зелёный'];
const palette=['#171719','#fff','#f75083','#e8d5c7','#168af7','#2abe83'];
const items=[
  ['Пальто классическое','Женское',6990,9990,'dress',3,'XS S M L','4.8',124],
  ['Худи оверсайз','Унисекс',3190,3990,'dress shirt sport',1,'S M L XL','4.7',98],
  ['Платье вечернее','Женское',4990,0,'dress',0,'XS S M L','4.9',76],
  ['Кеды классические','Унисекс',4190,4930,'shoe sport',1,'36 37 38 39 40 41 42','4.6',112],
  ['Жакет свободный','Женский',5490,0,'dress',2,'XS S M L XL','4.9',68],
  ['Сумка мини','Аксессуары',1990,3980,'bag watch',2,'Единый','4.8',45],
  ['Сумка с ручками','Аксессуары',3790,0,'bag watch',3,'Единый','4.9',93],
  ['Свитшот базовый','Мужской',2590,3290,'shirt sport',0,'M L XL','4.7',53]
].map(([name,type,price,old,tags,color,sizes,rating,reviews],id)=>({name,type,price,old,tags,color,sizes:sizes.split(' '),rating,reviews,id}));
const money=n=>n.toLocaleString('ru-RU')+' ₽';
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('style-'+key))??fallback}catch{return fallback}};
function save(k,v){try{localStorage.setItem('style-'+k,JSON.stringify(v))}catch{}}
let likes=read('likes',[]),cart=read('cart',[]),orders=read('orders',[]);
let mode='home',criteria={},timer;
const dialog=$('dialog');
function notify(message){
  $('#toast').textContent=message;
  $('#toast').style.opacity=1;
  clearTimeout(timer);
  timer=setTimeout(()=>$('#toast').style.opacity=0,2000);
}
function options(key,values){
  $('#'+key).innerHTML=values.map((value,i)=>`<label title="${value}"><input type="checkbox" name="${key}" aria-label="${value}" value="${value}"><span style="--color:${palette[i]}">${key==='sizes'?value:''}</span></label>`).join('');
}
options('colors',colors);
function updateSizes(){
  options('sizes',mode==='shoe'?items[3].sizes:mode==='bag'||mode==='watch'?['Единый']:['XS','S','M','L','XL']);
}
function priceText(p){
  return `<div class="cost">${p.old?`<em>${money(p.price)}</em> <del>${money(p.old)}</del>`:money(p.price)}</div>`;
}
function card(p){
  const favorite=likes.includes(p.id);
  return `<article class="card">
    <button class="photo" data-go="view:${p.id}"><img src="${p.id}.webp" alt="${p.name}"></button>
    <span class="badge ${p.old?'':'green'}">${p.old?'−'+Math.round(100*(1-p.price/p.old))+'%':'Новинка'}</span>
    <button class="like ${favorite?'active':''}" aria-label="В избранное — ${p.name}" aria-pressed="${favorite}" data-go="like:${p.id}">${icon('heart')}</button>
    <button class="name" data-go="view:${p.id}">${p.name}</button><small>${p.type}</small>
    ${priceText(p)}
    <div class="rating"><span class="stars">★★★★★</span> ${p.rating} (${p.reviews})</div>
    <button class="primary" data-go="view:${p.id}">${icon('cart')} В корзину</button>
  </article>`;
}
function counts(){
  $('#count').textContent=cart.reduce((n,r)=>n+r.qty,0);
  $('#likeCount').textContent=likes.length||'';
}
function render(){
  counts();
  const q=$('#query').value.trim().toLowerCase();
  const headings={home:'Популярные товары',all:'Все товары',new:'Новинки',likes:'Избранное',search:'Результаты поиска'};
  $('#title').textContent=headings[mode]||categories[mode];
  $('#all').textContent=mode==='all'?'К популярным ↑':'Смотреть все →';
  $('#all').dataset.go=mode==='all'?'home':'all';
  document.querySelectorAll('nav button,#categories button').forEach(b=>b.classList.toggle('active',b.dataset.go===mode));
  let list=items.filter(p=>{
    if(mode==='likes')return likes.includes(p.id);
    if(mode==='sale')return p.old;
    if(mode==='new')return !p.old;
    return !categories[mode]||p.tags.includes(mode);
  }).filter(p=>{
    const text=[p.name,p.type,colors[p.color],...p.tags.split(' ').map(k=>categories[k])].join(' ').toLowerCase();
    return q.split(/\s+/).every(word=>text.includes(word))&&(!criteria.max||p.price<=criteria.max)
      &&(!criteria.sizes?.length||criteria.sizes.some(s=>p.sizes.includes(s)))
      &&(!criteria.colors?.length||criteria.colors.includes(colors[p.color]));
  });
  if(mode==='home')list=list.slice(0,4);
  $('#products').innerHTML=list.map(card).join('')||`<div class="empty"><p>${mode==='likes'&&!likes.length?'Пока нет избранных товаров. Нажмите сердечко на карточке.':'По вашим условиям товаров нет.'}</p><button class="primary" data-go="all">Показать весь каталог</button></div>`;
}
function reset(){
  criteria={};$('#filters').reset();$('#limit').textContent='15 000';$('#query').value='';
  updateSizes();
}
function catalog(key){
  mode=key;
  reset();render();
  if(mode==='home')$('#store-scroll').scrollTo(0,0);
  else $('#catalog').scrollIntoView();
}
$('#price').oninput=e=>$('#limit').textContent=Number(e.target.value).toLocaleString('ru-RU');
$('#filters').onsubmit=e=>{
  e.preventDefault();
  const data=new FormData(e.target);
  criteria={max:+$('#price').value,sizes:data.getAll('sizes'),colors:data.getAll('colors')};
  if(mode==='home')mode='all';
  e.target.classList.remove('expanded');render();$('#catalog').scrollIntoView();
};
$('#filters h3').innerHTML='<button type="button" id="toggle">Фильтр</button><button type="button" data-go="reset" aria-label="Сбросить фильтры">↺</button>';
$('#filters h3').onclick=e=>{if(!e.target.dataset.go)$('#filters').classList.toggle('expanded')};
$('#query').oninput=e=>{
  if(mode!=='search'){criteria={};$('#filters').reset();$('#limit').textContent='15 000';mode='search';updateSizes()}
  mode=e.target.value?'search':'all';render();$('#catalog').scrollIntoView();
};
function modal(title,html){
  $('#content').innerHTML=`<h2 id="modalTitle">${title}</h2>${html}`;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function showItem(p){
  modal(p.name,`<img class="detail" src="${p.id}.webp" alt="${p.name}">${priceText(p)}
    <small>${p.type} · ${colors[p.color]} · ★ ${p.rating} (${p.reviews})</small>
    <label>Размер<select id="size">${p.sizes.map(s=>`<option>${s}</option>`).join('')}</select></label>
    <button class="primary wide" data-go="add:${p.id}">Добавить в корзину</button>`);
}
const total=()=>cart.reduce((n,r)=>n+r.qty*items[r.id].price,0);
const shipping=()=>total()>=5000?0:350;
function showCart(){
  const rows=cart.map(({id,size,qty},i)=>`<div class="row"><img alt="" src="${id}.webp"><div>${items[id].name}<small>${size} · ${money(items[id].price*qty)}</small></div>
    <button data-go="minus:${i}" aria-label="Уменьшить">−</button>${qty}<button data-go="plus:${i}" aria-label="Увеличить">+</button>
    <button data-go="remove:${i}" aria-label="Удалить">×</button></div>`).join('');
  modal('Корзина',rows?rows+`<p>Доставка · ${money(shipping())}</p><h3>Итого · ${money(total()+shipping())}</h3>
    <button class="primary wide" data-go="checkout">Оформить заказ</button>`:'<p>Корзина пока пуста</p><button data-go="all" class="primary">Перейти в каталог</button>');
}
function syncCart(){save('cart',cart);counts()}
function historyView(){
  modal('Мои заказы',orders.map((order,i)=>`<p><b>№ ${order.number} · ${money(order.sum)}</b><br>${order.text}</p><button class="reset" data-go="cancel:${i}">Отменить заказ</button>`).join('')||'<p>Пробных заказов пока нет.</p>');
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-go]');
  if(!button)return;
  const [key,arg]=button.dataset.go.split(':');
  const id=Number(arg);
  if(info[key])return modal(labels[key],'<p>'+info[key]+'</p><div class="more">'+links(key==='support'?['faq','delivery','returns','orders']:['all'])+'</div>');
  switch(key){
    case 'close':return dialog.close();
    case 'reset':if(mode==='search')mode='all';reset();render();notify('Фильтры сброшены');return;
    case 'view':return showItem(items[id]);
    case 'like':
      likes=likes.includes(id)?likes.filter(x=>x!==id):[...likes,id];
      save('likes',likes);counts();
      if(mode==='likes')render();
      else {button.classList.toggle('active');button.setAttribute('aria-pressed',likes.includes(id))}
      notify(likes.includes(id)?'Добавлено в избранное':'Удалено из избранного');return;
    case 'add':{
      const size=$('#size').value;
      const row=cart.find(x=>x.id===id&&x.size===size);
      if(row)row.qty++;else cart.push({id,size,qty:1});
      syncCart();dialog.close();notify('Товар добавлен в корзину');return;
    }
    case 'cart':return showCart();
    case 'remove':case 'minus':case 'plus':
      if(key==='remove'||(cart[id].qty+=key==='plus'?1:-1)===0)cart.splice(id,1);
      syncCart();return showCart();
    case 'checkout':
      return modal('Пробный заказ',`<p>Итого с доставкой · ${money(total()+shipping())}</p><p>Это учебный магазин. Заказ сохранится только в этом браузере, без оплаты и отправки.</p><button class="primary wide" data-go="confirm">Подтвердить заказ</button><button class="reset" data-go="cart">Вернуться в корзину</button>`);
    case 'confirm':
      orders.unshift({number:Date.now().toString().slice(-6),sum:total()+shipping(),text:cart.map(r=>items[r.id].name+' ('+r.size+') × '+r.qty).join(', ')});
      save('orders',orders);cart=[];syncCart();
      return modal('Заказ сохранён','<p>Пробный заказ № '+orders[0].number+'</p>'+links(['orders']));
    case 'orders':return historyView();
    case 'cancel':orders.splice(id,1);save('orders',orders);return historyView();
    default:dialog.close();catalog(key==='access'?'watch':key);
  }
});
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
function subscription(){
  const active=read('email','');
  $('#subscribe input').disabled=!!active;
  $('#subscribe button').textContent=active?'Отписаться':'Подписаться';
  $('#status').textContent=active?'Учебная подписка сохранена в браузере. Письма не отправляются.':'';
}
$('#subscribe').onsubmit=e=>{
  e.preventDefault();const field=$('#subscribe input');
  save('email',field.disabled?'':field.value);field.value='';subscription();
};
updateSizes();render();subscription();
