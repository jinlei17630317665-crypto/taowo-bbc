import assert from 'node:assert/strict';
import {test} from 'node:test';
import {adminLoginDestination,adminLoginLink,authenticateAdmin,authenticateBuyer,clearActor,getActor,resolveLogin,setActor} from '../src/app/session.mjs';

function browserSession(t) {
  const values=new Map();
  const storage={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)};
  const previous=globalThis.sessionStorage;
  globalThis.sessionStorage=storage;
  t.after(()=>{
    if(previous===undefined)delete globalThis.sessionStorage;
    else globalThis.sessionStorage=previous;
  });
  return storage;
}

test('an approved organization and store resolve only their own role and active scope',()=>{
  const state={merchants:[{id:'m1',account:'merchant-seed',name:'秋木',active:true}],
    shops:[{id:'s1',merchantId:'m1',account:'store-seed',name:'秋木首店',active:true}],
    staff:[{id:'s2-person',shopId:'s1',merchantId:'m1',account:'staff-seed',name:'陈诗凡',role:'店员',active:true}]};
  assert.equal(resolveLogin(state,'merchant','merchant-seed').merchantId,'m1');
  assert.equal(resolveLogin(state,'shop','store-seed').shopId,'s1');
  assert.equal(resolveLogin(state,'shop','staff-seed').id,'s2-person');
  assert.equal(resolveLogin(state,'merchant','store-seed'),null);
  assert.equal(resolveLogin(state,'shop','merchant-seed'),null);
  state.staff[0].active=false;
  assert.equal(resolveLogin(state,'shop','staff-seed'),null);
  state.shops[0].active=false;
  assert.equal(resolveLogin(state,'shop','store-seed'),null);
});

test('all three management portals start unauthorized, including previously saved shortcut identities',t=>{
  const storage=browserSession(t);
  storage.setItem('taowo-bbc-session-v1',JSON.stringify({platform:{role:'platform',id:'platform-taowo'},
    merchant:{role:'merchant',id:'merchant-huadong',merchantId:'huadong'},
    shop:{role:'shop',id:'shop-flagship',shopId:'flagship'}}));
  for(const role of ['platform','merchant','shop'])assert.equal(getActor(role),null);
  assert.throws(()=>setActor({role:'platform',id:'platform-taowo'}),/账号与密码/);
});

test('platform login does not authenticate merchant or store, and logout only removes its own portal',t=>{
  browserSession(t);
  const platform=authenticateAdmin('platform','15000223499','taowo4173','finance');
  assert.equal(getActor('platform'),null);
  setActor(platform);
  assert.equal(getActor('platform').position,'finance');
  assert.equal(getActor('merchant'),null);
  assert.equal(getActor('shop'),null);
  assert.equal(authenticateAdmin('merchant','15000223499','taowo4173'),null);
  assert.equal(authenticateAdmin('merchant','15000223498','bad-secret'),null);
  setActor(authenticateAdmin('merchant','15000223498','taowo4173'));
  setActor(authenticateAdmin('shop','13600000006','taowo4173'));
  clearActor('shop');
  assert.equal(getActor('shop'),null);
  assert.equal(getActor('merchant').merchantId,'huadong');
  assert.equal(getActor('platform').position,'finance');
});

test('login return keeps an authorized deep link within the matching management portal',()=>{
  const page='http://127.0.0.1:4173/login.html';
  const target='/admin.html?role=merchant&view=companydata.financial.settlement.summary';
  assert.equal(adminLoginLink('merchant',target),'login.html?role=merchant&next='+encodeURIComponent(target));
  assert.equal(adminLoginDestination('merchant',target,page),target);
  assert.equal(adminLoginDestination('platform','/admin.html',page),'/admin.html');
  const outside=['http:','','other.invalid','admin.html?role=merchant'].join('/');
  for(const next of ['/admin.html?role=shop','/admin.html?role=merchant&role=platform','/store-pc.html',
    '//other.invalid/admin.html?role=merchant',outside,'/other/admin.html?role=merchant']){
    assert.equal(adminLoginDestination('merchant',next,page),'admin.html?role=merchant');
  }
});

test('PC and H5 share the buyer session, accept phones or existing IDs with a password, and clear it on sign-out',t=>{
  browserSession(t);
  const members=['lin-jiacheng','wu-jianming','zhou-minyi','xu-qinghe','he-wenbo','zhao-wanqing','chen-siyuan','zheng-haoran'];
  assert.equal(getActor('buyer').role,'guest');
  assert.equal(authenticateBuyer('13800138001','bad-secret'),null);
  assert.equal(authenticateBuyer('15000223499','taowo4173'),null);
  for(const [index,id] of members.entries()){
    assert.equal(authenticateBuyer('1380013800'+(index+1),'taowo4173').id,id);
    assert.equal(authenticateBuyer(id,'taowo4173').id,id);
  }
  setActor(authenticateBuyer('13800138001','taowo4173'));
  assert.equal(getActor('buyer').id,'lin-jiacheng');
  assert.equal(getActor('merchant'),null);
  clearActor('buyer');
  assert.equal(getActor('buyer').role,'guest');
});

