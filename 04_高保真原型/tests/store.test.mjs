import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../src/store/core.mjs';

const memory = () => {
  const data=new Map();
  return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};
};
function open(storage=memory()) {
  return createStore({
    key:'memory',storage,seed:()=>({balance:10}),
    execute(state, actor, action, amount) {
      if (actor!=='buyer') throw new Error('denied');
      state.balance-=amount;
      if(action==='fail'||state.balance<0)throw new Error('rejected');
      return state.balance;
    }
  });
}

test('failed domain commands do not publish, even if they touched the draft',async()=>{
  const store=open();
  const seen=[];
  store.subscribe(state=>seen.push(state.balance));
  await assert.rejects(store.dispatch('buyer','fail',3),/rejected/);
  assert.equal(store.getState().balance,10);
  assert.deepEqual(seen,[]);
  assert.equal(await store.dispatch('buyer','pay',2),8);
  assert.deepEqual(seen,[8]);
});

test('another tab observes the persisted state and its next command rereads it',async()=>{
  const storage=memory();
  const a=open(storage),b=open(storage);
  const seen=[];
  b.subscribe(state=>seen.push(state.balance));
  await a.dispatch('buyer','pay',7);
  b.refresh();
  assert.deepEqual(seen,[3]);
  await assert.rejects(b.dispatch('buyer','pay',4),/rejected/);
  a.refresh();
  assert.equal(a.getState().balance,3);
});

test('a mutating subscriber and independent snapshot cannot alter the store',async()=>{
  const store=open();
  store.subscribe(state=>{state.balance=400});
  await store.dispatch('buyer','pay',1);
  const snapshot=store.getState();
  snapshot.balance=99;
  assert.equal(store.getState().balance,9);
});

