import {parse,count,key,ft,price} from './shop.mjs';
const $=s=>document.querySelector(s);
const form=$('#add');
function read(){return parse(localStorage.getItem(key))}
function error(message){if($('#error')) $('#error').textContent=message}
function render(){
  try{
    const cart=read(), n=count(cart);
    $('#items').textContent=n;
    if(!$('#lines'))return;
    $('#empty').hidden=!!n;
    $('#lines').hidden=!n;
    $('#total').textContent=ft(n*price);
    for(const row of document.querySelectorAll('[data-size]')){
      const q=cart[row.dataset.size]||0;
      row.hidden=!q;
      row.querySelector('output').textContent=q;
      row.querySelector('b').textContent=ft(q*price);
      row.querySelector('[data-change="-1"]').disabled=q===1;
      row.querySelector('[data-change="1"]').disabled=q===99;
    }
  }catch{error('A kosárhoz engedélyezd a böngészőben a helyi adattárolást.')}
}
function change(size,delta){
  try{
    const cart=read();
    const q=delta===0?0:(cart[size]||0)+delta;
    if(!Number.isInteger(q)||q>99||q<0){error('Méretenként legfeljebb 99 darab menthető.');return false}
    if(q)cart[size]=q;else delete cart[size];
    if(count(cart))localStorage.setItem(key,JSON.stringify(cart));
    else localStorage.removeItem(key);
    error('');
    render();
    return true;
  }catch{error('A mentés nem sikerült. Ellenőrizd a böngésző tárhelyét.');return false}
}
if(form){
  form.hidden=false;
  form.onsubmit=e=>{
    e.preventDefault();
    const data=new FormData(form);
    if(change(data.get('size'),Number(data.get('qty')))) location.assign('/kosar/');
  };
}
document.querySelectorAll('[data-change]').forEach(button=>{
  button.onclick=()=>change(button.closest('[data-size]').dataset.size,Number(button.dataset.change));
});
window.addEventListener('pageshow',render);
window.addEventListener('storage',render);
render();
