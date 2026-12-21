const $=s=>document.querySelector(s), modal=$('dialog'), select=$('select'), input=$('input')
const icon=(path,size=21,fill=false)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${path}</svg>`
const star=(size=20,fill=false)=>icon('<path d="m12 2 3.1 6.4 7 1-5 5 1.1 7-6.2-3.3-6.2 3.3 1.1-7-5-5 7-1Z"/>',size,fill)
const bookmark=(on=false,size=21)=>icon('<path d="M5 5Q5 3 7 3H17Q19 3 19 5V21L12 16 5 21Z"/>',size,on)
const sparkle=icon('<path d="M9 4Q10 12 17 13Q10 14 9 22Q8 14 1 13Q8 12 9 4ZM19 1Q19 5 23 6Q19 7 19 11Q18 7 15 6Q18 5 19 1Z"/>',20,true)
$('#search').innerHTML=icon('<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',23)
$('#saved').innerHTML=bookmark(false,23)
for(const genre of new Set(movies.map(m=>m.genre)))select.add(new Option(genre,genre))
let page=0,ratings=active().row,saved=active().saved,rec=[]
function go(p){
 modal.close();page=p;input.value=select.value='';render();scrollTo(0,0)
 if(p===4)input.focus()
}
function toggle(i){saved=saved.includes(i)?saved.filter(x=>x!==i):[...saved,i];active().saved=saved;save();render();if(modal.open)detail(i)}
function mark(i,cls){let on=saved.includes(i);return `<button class="${cls} ${on?'on':''}" aria-label="${on?'Убрать из избранного':'В избранное'}: ${movies[i].title}" onclick="toggle(${i})">${bookmark(on,cls==='mark'?18:22)}</button>`}
const fmt=(x,n=1)=>x.toFixed(n).replace('.',',')
const norm=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9+]/g,'')
function render(){
 rec=predict(ratings,nearest())
 $('#people').textContent='Профили · '+active().name
 $('#people').classList.toggle('active',page===5)
 $('main').hidden=page===5
 $('#panel').hidden=page!==5
 if(page!==5)$('#panel').innerHTML=''
 const count=ratings.filter(Boolean).length
 document.querySelectorAll('nav button').forEach((el,i)=>el.classList.toggle('active',i===page))
 $('#saved').classList.toggle('active',page===3);$('#search').classList.toggle('active',page===4)
 if(page===5)return panel()
 $('#hero').hidden=page!==0
 $('#hero').innerHTML=`<div class="tag">${sparkle} Выбор редакции</div><h1>Интерстеллар</h1><div class="meta">2014<i></i>Фантастика<i></i>2 ч 49 мин<b>12+</b></div><p>${movies[6].story}</p><div class="actions"><button class="primary" onclick="detail(6)">${star(21,!!ratings[6])}${ratings[6]?'Ваша оценка: '+ratings[6]:'Оценить фильм'}</button>${mark(6,'square')}${count?'<button class="secondary" onclick="go(1)">Рекомендации</button>':''}</div>`
 $('main h2').textContent=['Оцените фильмы','Рекомендации','Мои оценки','Избранное','Поиск'][page]
 $('#query').hidden=page!==4
 $('#hint').innerHTML=page===1&&rec.length?'Сначала фильмы с самым высоким прогнозом. <button class="accent" onclick="info()">Как он рассчитан?</button>':page===2&&count?'<button class="accent" onclick="go(1)">Показать рекомендации</button>':''
 if(page===1)$('#hint').innerHTML='<strong>Подбор для '+esc(active().name)+'</strong> · '+similarities()+' <button class="accent" onclick="go(5)">Настроить</button>'
 const list=[movies,rec,movies.filter(m=>ratings[m.i]),saved.map(i=>movies[i]),movies][page]
 const filtered=list.filter(m=>(!select.value||m.genre===select.value)&&(!input.value.trim()||[m.title,m.en,m.director].some(v=>norm(v).includes(norm(input.value)))))
 const msg=list.length?'По вашему запросу ничего не найдено.':page===3?'В избранном пока нет фильмов. Добавляйте их значком закладки.':count===movies.length?'Вы оценили все фильмы каталога.':page===1&&count?'Для подбора нужен зритель, который оценил и общий с вами фильм, и новый для вас.':page===2?'Вы пока не оценили ни одного фильма.':'Оцените хотя бы один фильм, чтобы получить подборку.'
 $('#grid').innerHTML=filtered.map(({title,i,year,genre,score})=>`<div class="card"><button class="cover" onclick="detail(${i})"><img src="${i}.webp" alt=""><strong>${title}</strong><small>${year} · ${genre}</small></button>${mark(i,'mark')}${score?'<span class="badge">'+sparkle+fmt(score)+'</span>':''}<button class="rate" onclick="detail(${i})">${star(17,!!ratings[i])}${ratings[i]?'Моя оценка: '+ratings[i]:'Оценить'}</button></div>`).join('')||`<div class="empty">${msg}<button class="primary" onclick="go(${list.length?page:0})">${list.length?'Сбросить фильтры':'К фильмам'}</button></div>`
}
function show(html){$('article').innerHTML=html;if(!modal.open)modal.showModal()}
function detail(i,changed=false){
 const m=movies[i],r=rec.find(x=>x.i===i)
 show(`<div class="summary"><img src="${i}.webp" alt=""><div><h2>${m.title}</h2><small>${m.year} · ${m.genre} · ${m.director}</small><p>${m.story}</p></div></div>
 <strong>${changed?(ratings[i]?'Оценка сохранена':'Оценка удалена'):'Ваша оценка'}</strong>
 <div class="nums">${Array.from({length:10},(_,a)=>`<button class="${ratings[i]===a+1?'on':''}" onclick="rate(${i},${a+1})">${a+1}</button>`).join('')}</div>
 <div class="actions">${ratings[i]?'<button class="secondary" onclick="rate('+i+',0)">Удалить оценку</button>':'<button class="secondary" onclick="toggle('+i+')">'+bookmark(saved.includes(i),17)+(saved.includes(i)?'В избранном':'В избранное')+'</button>'}
 ${rec.length?'<button class="primary" onclick="go(1)">Показать рекомендации</button>':'<button class="primary" onclick="modal.close()">К каталогу</button>'}</div>
 ${r?`<details><summary>Прогноз ${fmt(r.score,2)} из 10 · Как рассчитан?</summary><p>${r.voters.map(p=>esc(p.name)+' · сходство '+fmt(p.w,4)+' · оценка '+p.row[i]).join('<br>')}</p>(${r.voters.map(p=>fmt(p.w,4)+' × '+p.row[i]).join(' + ')}) / (${r.voters.map(p=>fmt(p.w,4)).join(' + ')}) ≈ ${fmt(r.score,2)}<p>Коэффициенты на экране округлены.</p></details>`:''}`)
}
function rate(i,v){ratings[i]=v;save();render();detail(i,true)}
function info(){show(`<h2>Как работает подбор</h2><p>Оцените знакомые фильмы от 1 до 10. У непросмотренных фильмов оценка равна нулю. Вернуть ноль можно кнопкой «Удалить оценку».</p><p>Сайт сравнивает ваши оценки с оценками других зрителей по косинусному сходству. В разделе «Профили» можно менять оценки, отключить демопрофили и выбрать число соседей (сейчас ${db.k}).</p><p>Для каждого неоценённого фильма считаем среднее их оценок с учётом сходства. Чем ближе вкусы, тем больше вес оценки. Откройте фильм в рекомендациях, чтобы увидеть расчёт.</p><p>Оценки и избранное сохраняются в этом браузере.</p><button class="primary" onclick="go(${rec.length?1:0})">${rec.length?'Показать рекомендации':'Оценить фильмы'}</button>`)}
modal.onclick=e=>{if(e.target===modal&& !modal.matches(':hover'))modal.close()}
input.oninput=select.onchange=render
render()
