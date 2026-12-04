const roles={
  platform:{title:'平台端',description:'平台运营、商品审核及全局结算。',account:'taowo.platform'},
  merchant:{title:'商家管理端',description:'管理本商户旗下门店、交易和分账。',account:'taowo.merchant'},
  shop:{title:'入驻门店端',description:'查看本店商品、订单和发货任务。',account:'taowo.shop'}
};
const localCode='taowo4102';
const form=document.querySelector('#portal-form');
const tabs=[...document.querySelectorAll('[data-role]')];
const error=document.querySelector('#portal-error');
const password=document.querySelector('#portal-password');
const show=document.querySelector('#show-password');
let role='platform';

function selectRole(next,moveFocus=false) {
  if(!Object.hasOwn(roles,next))return;
  role=next;
  form.reset();
  password.type='password';
  show.textContent='显示';
  show.setAttribute('aria-pressed','false');
  error.hidden=true;
  for (const tab of tabs) {
    const selected=tab.dataset.role===role;
    tab.setAttribute('aria-selected',String(selected));
    tab.tabIndex=selected?0:-1;
    if(selected&&moveFocus)tab.focus();
  }
  document.querySelector('#portal-fields').setAttribute('aria-labelledby','role-'+role);
  document.querySelector('#role-description').textContent=roles[role].description;
  form.querySelector('.sign-submit').firstChild.textContent='进入'+roles[role].title+' ';
}
for (const tab of tabs) {
  tab.addEventListener('click',()=>selectRole(tab.dataset.role));
  tab.addEventListener('keydown',event=>{
    const index=tabs.indexOf(tab);
    const next=({ArrowLeft:(index+tabs.length-1)%tabs.length,ArrowRight:(index+1)%tabs.length,Home:0,End:tabs.length-1})[event.key];
    if(next===undefined)return;
    event.preventDefault();
    selectRole(tabs[next].dataset.role,true);
  });
}
document.querySelector('#quick-account').onclick=()=>{
  form.elements.name.value=roles[role].account;
  password.value=localCode;
  error.hidden=true;
  form.querySelector('[type=submit]').focus();
};
show.onclick=()=>{
  const visible=password.type==='password';
  password.type=visible?'text':'password';
  show.textContent=visible?'隐藏':'显示';
  show.setAttribute('aria-pressed',String(visible));
};
form.addEventListener('input',()=>{error.hidden=true;});
form.onsubmit=event=>{
  event.preventDefault();
  const credentials=new FormData(form);
  if(credentials.get('name').trim()!==roles[role].account||credentials.get('password')!==localCode){
    error.textContent='账号或密码不匹配，可一键填入走查账号。';
    error.hidden=false;
    return;
  }
  sessionStorage.setItem('taowo-bbc-admin-role',role);
  location.href='admin.html?role='+role;
};
selectRole(new URLSearchParams(location.search).get('role'));

