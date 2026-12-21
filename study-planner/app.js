const $=id=>document.getElementById(id);
const form=$('entry'), fields=form.elements;
const key='studyPlannerV1';
const pad=n=>String(n).padStart(2,'0');
const iso=d=>[String(d.getFullYear()).padStart(4,'0'),pad(d.getMonth()+1),pad(d.getDate())].join('-');
const today=()=>iso(new Date());
const asDate=s=>new Date(s+'T12:00:00');
function shift(day,n){const d=asDate(day);d.setDate(d.getDate()+n);return iso(d)}
const monday=day=>shift(day,-((asDate(day).getDay()+6)%7));
const format=(day,options={day:'numeric',month:'long',year:'numeric'})=>asDate(day).toLocaleDateString('ru-RU',options).replace(/ г\.$/,'');
const cap=s=>s[0].toUpperCase()+s.slice(1);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const icon=name=>'<i aria-hidden="true" class="bi bi-'+name+'"></i>';
let day=today(), month=day.slice(0,7)+'-01',view='day',filter=0,editing=null;
function seed(){
 return [
 ['09:00','10:30','Веб-программирование','Лекция. Основы JavaScript','301','Иванов С. В.',true,'green'],
 ['11:00','12:30','Базы данных','Практическое занятие','405','Петрова А. Н.',false,'blue'],
 ['13:00','14:30','Практикум по веб-технологиям','Лабораторная работа № 4','201','Сидорова Н. В.',false,'orange'],
 ['15:00','16:30','Самостоятельная работа','Подготовка к зачёту','Дома','',false,'purple'],
 ['17:00','18:00','Английский язык','Speaking Club','210','Кузнецова Л. А.',true,'green'],
 ['10:00','11:30','Компьютерные сети','Семинар','303','Иванов С. В.',false,'blue']
 ].map(([start,end,title,note,room,teacher,done,color],i)=>({id:String(i),day:i===5?shift(day,1):day,start,end,title,note,room,teacher,done,color}))
}
let items;
function save(){
 try{localStorage.setItem(key,JSON.stringify(items))}
 catch{document.querySelector('.sidefoot').textContent='Сохранение недоступно';}
}
try{items=JSON.parse(localStorage.getItem(key))}catch{}
if(!Array.isArray(items)){items=seed();save()}
const headings={day:'Мой учебный день',week:'Учебная неделя',tasks:'Мои задачи',stats:'Статистика'};
const labels=['Все','Предстоящие','Выполненные'];
const forDay=d=>items.filter(x=>x.day===d).sort((a,b)=>a.start.localeCompare(b.start)||a.end.localeCompare(b.end));
const duration=x=>{const mins=t=>Number(t.slice(0,2))*60+Number(t.slice(3));return mins(x.end)-mins(x.start)};
function renderCalendar(){
 const start=asDate(month),offset=(start.getDay()+6)%7;
 start.setMonth(start.getMonth()+1,0);
 const days=Array.from({length:start.getDate()},(_,i)=>{
 const d=shift(month,i);
 return '<button data-day="'+d+'" class="'+(day===d?'selected ':'')+(items.some(x=>x.day===d)?'busy':'')+'">'+(i+1)+'</button>'}).join('');
 $('calendar').innerHTML='<div class="calhead"><button data-month="-1" aria-label="Предыдущий месяц">'+icon('chevron-left')+'</button>'+cap(format(month,{month:'long',year:'numeric'}))+'<button data-month="1" aria-label="Следующий месяц">'+icon('chevron-right')+'</button></div><div class="days">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d=>'<span>'+d+'</span>').join('')+'<div style="display:contents">'+'<div></div>'.repeat(offset)+days+'</div></div>';
}
function summary(rows){
 const n=rows.length,done=rows.filter(x=>x.done).length,pct=n?Math.round(done/n*100):0;
 const mins=rows.reduce((s,x)=>s+duration(x),0);
 const time=(mins>=60?Math.floor(mins/60)+' ч ':'')+(mins%60||!mins?mins%60+' мин':'');
 const metric=(symbol,num,text)=>'<div class="metric">'+symbol+'<div><b>'+num+'</b>'+text+'</div></div>';
 return '<section class="summary">'+metric('<div class="ring" style="--percent:'+pct+'%">'+pct+'%</div>',done+' из '+n,'Выполнено')+metric(icon('mortarboard'),n,'Всего занятий')+metric(icon('check2-circle'),done,'Завершено')+metric(icon('clock'),time,'Учебное время')+'</section>';
}
function card(x){
 return '<article class="item"><div class="time '+x.color+'">'+x.start+'<small>'+x.end+'</small></div><div class="detail"><h3>'+esc(x.title)+'</h3><p>'+esc(x.note)+'</p></div><div class="meta">'+(x.room?'<span>'+icon('geo-alt')+esc(x.room)+'</span>':'')+(x.teacher?'<span>'+icon('person')+esc(x.teacher)+'</span>':'')+'</div><button class="status '+(x.done?'green':'pending')+'" data-done="'+x.id+'" aria-pressed="'+x.done+'" title="'+(x.done?'Снять отметку':'Отметить выполненным')+'">'+(x.done?icon('check-circle-fill')+'Выполнено':icon('circle')+'Отметить')+'</button><button class="edit" aria-label="Изменить или удалить занятие" title="Изменить или удалить" data-edit="'+x.id+'">'+icon('three-dots-vertical')+'</button></article>'
}
function render(){
 const weekly=['week','stats'].includes(view);
 const week=Array.from({length:7},(_,i)=>shift(monday(day),i));
 const rows=weekly?week.flatMap(forDay):forDay(day);
 const subsets=[rows,rows.filter(x=>!x.done),rows.filter(x=>x.done)];
 document.querySelector('h1').textContent=headings[view];
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
 $('subtitle').textContent=weekly?format(week[0],{day:'numeric',month:'long'})+' — '+format(week[6]):cap(format(day,{weekday:'long'}))+', '+format(day);
 $('date').value=day;
 $('dateText').textContent=format(day);
 $('filters').innerHTML=weekly?'<b>За неделю</b>':labels.map((l,i)=>'<button class="'+(i===filter?'active':'')+'" data-filter="'+i+'">'+l+' ('+subsets[i].length+')</button>').join('');
 const total=summary(rows);
 if(weekly){
 const buttons=week.map(d=>{
 const entries=forDay(d);
 return '<button class="weekrow" data-day="'+d+'">'+cap(format(d,{weekday:'long',day:'numeric',month:'long'}))+'<span>'+(entries.length?'Выполнено '+entries.filter(x=>x.done).length+' из '+entries.length:'Нет занятий')+'</span></button>'
 }).join('');
 $('list').innerHTML=(view==='stats'?total+'<br>':'')+buttons;
 }else{
 $('list').innerHTML=subsets[filter].map(card).join('')||'<section class="empty">'+icon('calendar2-check')+'<h3>'+['На эту дату занятий нет','Нет предстоящих занятий','Пока нет выполненных занятий'][filter]+'</h3></section>';
 }
 $('summary').innerHTML=view==='stats'?'':total;
 renderCalendar();
}
function select(d,v='day'){
 if(!/^\d{4}-\d\d-\d\d$/.test(d)||d<'0001-01-01')return;
 day=d;month=d.slice(0,7)+'-01';view=v;filter=v==='tasks'?1:0;render();window.scrollTo(0,0)
}
$('date').onchange=e=>select(e.target.value,view);
for(const [id,n] of [['prev',-1],['next',1]])$(id).onclick=()=>select(shift(day,n*(['week','stats'].includes(view)?7:1)),view);
function openEditor(x){
 editing=x||null;
 form.reset();
 $('formTitle').textContent=x?'Изменить занятие':'Добавить занятие';
 $('remove').hidden=!x;
 for(const name of ['title','day','start','end','room','teacher','note'])fields[name].value=x?x[name]:name==='day'?day:'';
 fields.done.checked=!!x?.done;
 $('warning').textContent='';
 $('editor').showModal();fields.title.focus();
}
$('add').onclick=()=>openEditor();
document.addEventListener('click',e=>{
 const button=e.target.closest('button');
 if(!button)return;
 const data=button.dataset;
 if(data.view)select(data.view==='day'?today():day,data.view);
 if(data.day)select(data.day);
 if(data.month){
 const d=asDate(month);d.setMonth(d.getMonth()+Number(data.month));
 if(d.getFullYear()>0&&d.getFullYear()<10000)month=iso(d);
 renderCalendar()
 }
 if(data.filter!==undefined){filter=Number(data.filter);render();window.scrollTo(0,0)}
 if(data.done){const x=items.find(x=>x.id===data.done);x.done=!x.done;save();render()}
 if(data.edit)openEditor(items.find(x=>x.id===data.edit));
 if(button.classList.contains('close'))$('editor').close()
});
form.oninput=()=>{$('warning').textContent=''};
form.onsubmit=e=>{
 e.preventDefault();
 const data=Object.fromEntries(new FormData(form));
 for(const k of Object.keys(data))data[k]=data[k].trim();
 if(!data.title){$('warning').textContent='Введите название занятия.';return}
 if(data.end<=data.start){$('warning').textContent='Время окончания должно быть позже начала.';return}
 const conflict=items.find(x=>x.id!==editing?.id&&x.day===data.day&&x.start<data.end&&data.start<x.end);
 if(conflict&&!window.confirm('В это время уже запланировано занятие «'+conflict.title+'». Сохранить оба занятия?'))return;
 data.done=fields.done.checked;
 if(editing)Object.assign(editing,data);
 else items.push({...data,id:Date.now().toString(),color:['blue','purple','orange','green','pink'][items.length%5]});
 save();$('editor').close();select(data.day)
};
$('remove').onclick=()=>{$('which').textContent=editing.title;$('confirm').showModal()};
$('cancel').onclick=()=>$('confirm').close();
$('erase').onclick=()=>{
 items=items.filter(x=>x.id!==editing.id);save();$('confirm').close();$('editor').close();render()
};
new ResizeObserver(()=>document.documentElement.style.setProperty('--head',document.querySelector('header').offsetHeight+'px')).observe(document.querySelector('header'));
render();
