const menu=document.querySelector('#menu'), toggle=document.querySelector('#toggle');
function showMenu(open){
 menu.classList.toggle('open',open);
 toggle.setAttribute('aria-expanded',open);
}
toggle.onclick=()=>showMenu(!menu.classList.contains('open'));
document.addEventListener('click',e=>{if(!toggle.contains(e.target))showMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')showMenu(false)});
const links=[...menu.children];
function update(){
 let current=links[0];
 for(const link of links){
  if(document.querySelector(link.hash).getBoundingClientRect().top<=155)current=link;
 }
 if(innerHeight+scrollY>=document.body.scrollHeight-3)current=links.at(-1);
 if(['#about','#skills'].includes(current.hash)&&innerWidth>=768)current=location.hash==='#skills'?links[2]:links[1];
 links.forEach(l=>l.classList.toggle('active',l===current));
}
['scroll','resize','hashchange','load'].forEach(event=>addEventListener(event,update));
const form=document.querySelector('form'), result=form.querySelector('output');
form.oninput=()=>{result.textContent='';form.elements.message.setCustomValidity('')};
form.onsubmit=e=>{
 e.preventDefault();
 if(!form.elements.message.value.trim()){
  form.elements.message.setCustomValidity('Введите сообщение');
  form.reportValidity();return;
 }
 result.textContent='Форма заполнена верно. Демо — данные не отправлены.';
};
