const blank = name => ({name, row:movies.map(()=>0), saved:[], demo:false})
let db={people:[blank('Я'),...profiles.map((row,i)=>({name:'Демо '+(i+1),row:[...row],saved:[],demo:true}))],current:0,demos:true,k:2}
try {
  if(localStorage.kadrPeople) db=JSON.parse(localStorage.kadrPeople)
  else if(localStorage.kadr24){
    const old=JSON.parse(localStorage.kadr24)
    Object.assign(db.people[0],{row:old.ratings,saved:old.saved})
  }
}catch{}
const active=()=>db.people[db.current]
function save(){
  try{localStorage.kadrPeople=JSON.stringify(db);$('#warning').textContent=''}
  catch{$('#warning').textContent='Не удалось сохранить изменения. Проверьте доступ к хранилищу браузера.'}
}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function nearest(){
  return db.people.filter(p=>p!==active()&&(db.demos||!p.demo))
    .map(p=>({...p,w:cosine(active().row,p.row)}))
    .filter(p=>p.w>0).sort((a,b)=>b.w-a.w).slice(0,db.k)
}
function switchTo(i){
  db.current=i
  ratings=active().row
  saved=active().saved
  save();render()
}
function editor(i=-1){
  show(`<h2>${i<0?'Новый профиль':'Имя профиля'}</h2>
  <form id="person"><label>Имя зрителя<input id="nickname" required maxlength="24" autocomplete="off" placeholder="Например, Саша"></label>
  <p id="issue" role="alert"></p><button class="primary">${i<0?'Добавить зрителя':'Сохранить'}</button></form>`)
  const field=$('#nickname')
  field.value=i<0?'':db.people[i].name
  field.focus()
  $('#person').onsubmit=e=>{
    e.preventDefault()
    const name=field.value.trim()
    if(!name||db.people.some((p,j)=>j!==i&&p.name.toLowerCase()===name.toLowerCase())){
      $('#issue').textContent='Введите непустое имя, которое ещё не занято.';return
    }
    if(i<0) db.people.push(blank(name))
    else db.people[i].name=name
    modal.close();save();render()
  }
}
function similarities(){
  const near=nearest()
  return near.length?'Ближайшие зрители · '+near.map(p=>esc(p.name)+' '+fmt(100*p.w,1)+'%').join(' · '):'Для сравнения оцените хотя бы один общий фильм с другим зрителем.'
}
function editCell(field,id,i){
  db.people[id].row[i]=Number(field.value)
  field.classList.toggle('filled',!!Number(field.value))
  save()
  $('#match').innerHTML=similarities()
  $('#total').textContent=predict(ratings,nearest()).length
}
function panel(){
  const cols=db.people.map((p,id)=>({...p,id})).filter(p=>db.demos||!p.demo)
    .sort((a,b)=>(b.id===db.current)-(a.id===db.current)||a.demo-b.demo||b.id-a.id)
  $('#panel').innerHTML=`
    <div class="heading"><h2>Профили и оценки</h2><button class="primary" onclick="editor()">＋ Добавить профиль</button></div>
    <div class="settings">
    <label>Подбор для <select onchange="switchTo(+this.value)">${cols.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></label>
    <label>Соседей <select onchange="db.k=+this.value;save();render()">${[1,2,3,4,5,10].map(n=>`<option ${n===db.k?'selected':''}>${n}</option>`).join('')}</select></label>
    <label><input type="checkbox" ${db.demos?'checked':''} onchange="db.demos=this.checked;switchTo(!db.demos&&active().demo?0:db.current)"> Учитывать демопрофили</label>
    <button class="accent" onclick="go(1)">Рекомендации (<span id="total">${rec.length}</span>)</button></div>
    <p id="match">${similarities()}</p>
    <p class="note">Выбери оценку в столбце зрителя. Прочерк снимает оценку. Изменения сохраняются в этом браузере.</p>
    <div class="matrix"><table><thead><tr><th>Фильм</th>${cols.map(p=>`<th><button class="${p.id===db.current?'accent':''}" onclick="switchTo(${p.id})">${esc(p.name)}</button><button class="rename" aria-label="Переименовать ${esc(p.name)}" onclick="editor(${p.id})">✎</button><small>${p.id===db.current?'Выбран':p.demo?'Демо':'Выбрать'}</small></th>`).join('')}</tr></thead>
    <tbody>${movies.map(m=>`<tr><th scope="row"><div><img src="${m.i}.webp" alt="">${m.title}</div></th>${cols.map(p=>`<td><select class="${p.row[m.i]?'filled':''}" aria-label="${esc(p.name)} · ${m.title}" onchange="editCell(this,${p.id},${m.i})">${Array.from({length:11},(_,n)=>`<option value="${n}" ${p.row[m.i]===n?'selected':''}>${n||'—'}</option>`).join('')}</select></td>`).join('')}</tr>`).join('')}</tbody></table></div>`
}
