import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createState,migrateState} from '../src/seed/state.mjs';
import {apply,visibleConfigs} from '../src/domain/index.mjs';
import {routesFor} from '../src/seed/menus.mjs';
import {profileFor} from '../src/seed/config-profiles.mjs';

const platform={role:'platform',id:'ops'};
const shop={role:'shop',id:'lead',shopId:'flagship',merchantId:'huadong'};
const outsider={role:'shop',id:'other',shopId:'jingan',merchantId:'huadong'};

test('all registered routes have structured business metadata with nonempty unique field keys',()=>{
  const all=['platform','merchant','shop'].flatMap(routesFor);
  assert.equal(all.length,259);
  for(const route of all){
    const profile=profileFor(route);
    assert.ok(profile.fields.length>=3,route.id);
    assert.equal(new Set(profile.fields.map(x=>x.key)).size,profile.fields.length,route.id);
  }
  assert.equal(profileFor(all.find(r=>r.id==='setting.systemsetting.wdtsetting')).id,'connector');
  assert.equal(profileFor(all.find(r=>r.id==='order.shippingtemplates')).id,'shipping');
});

test('CSV style import persists typed settings in one scope and rejects foreign deletes',()=>{
  const state=createState();
  const routeId='order.shippingtemplates';
  const rows=[{name:'徐汇同城',scope:'旗舰店',status:'启用',values:{region:'上海徐汇',carrier:'顺丰速运',fee:'9',pickup:'是'}}];
  const first=apply(state,shop,'config.import',{routeId,rows});
  assert.equal(first.length,1);
  assert.equal(first[0].values.fee,9);
  assert.equal(first[0].values.pickup,true);
  assert.throws(()=>apply(state,outsider,'config.remove',{routeId,id:first[0].id}),/不存在|范围/);
  const repeated=apply(state,shop,'config.import',{routeId,rows});
  assert.equal(repeated[0].id,first[0].id);
  assert.equal(visibleConfigs(state,shop,routeId).length,1);
  assert.throws(()=>apply(state,shop,'config.import',{routeId,rows:[...rows,{...rows[0],name:'非法运费',values:{fee:-10}}]}),/运费/);
  assert.equal(visibleConfigs(state,shop,routeId).length,1);
  assert.equal(apply(state,shop,'config.remove',{routeId,id:first[0].id}).status,'已归档');
  assert.equal(visibleConfigs(state,shop,routeId).length,0);
});

test('business exports and audit entries stay tied to actor and route',()=>{
  const state=createState();
  const exported=apply(state,shop,'report.export',{routeId:'order.tradenormalorders',rows:4});
  assert.equal(exported.shopId,shop.shopId);
  assert.equal(exported.rows,4);
  assert.equal(state.auditLog[0].type,'report.export');
  assert.throws(()=>apply(state,shop,'report.export',{routeId:'entity.goods.goodsaudit',rows:4}),/范围/);
});

test('V1 browser state upgrades without losing orders, cart, or existing configuration',()=>{
  const old={version:1,orders:[{id:'original'}],cart:{member:[{qty:2}]},members:[],configurations:[{id:'saved'}]};
  const next=migrateState(old);
  assert.equal(next.orders[0].id,'original');
  assert.equal(next.cart.member[0].qty,2);
  assert.equal(next.configurations[0].id,'saved');
  assert.ok(next.applications.length>0);
  assert.ok(Array.isArray(next.invoices));
});

test('service access keeps its site-relative path rule after relabeling',()=>{
  const routeId='setting.systemsetting.wdtsetting';
  const input={routeId,name:'订单接入',scope:'平台',status:'启用'};
  const state=createState();
  const saved=apply(state,platform,'config.save',{...input,values:{directory:'/fulfillment/orders',mode:'文件导入'}});
  assert.equal(saved.values.directory,'/fulfillment/orders');
  assert.equal(saved.values.mode,'文件导入');
  for(const directory of ['fulfillment/orders','//vendor.example/orders']){
    assert.throws(()=>apply(state,platform,'config.save',{...input,values:{directory}}),/路径须使用站内相对路径/);
  }
  const legacyCSV=apply(state,platform,'config.import',{routeId,rows:[{...input,values:{mode:'离线导入'}}]});
  assert.equal(legacyCSV[0].values.mode,'文件导入');
});

test('previously saved service access data and seeded invoices use current wording',()=>{
  const seeded=createState();
  assert.ok(seeded.invoices.every(invoice=>invoice.email==='finance@taowokeji.cn'));
  const legacy={...seeded,version:2,
    invoices:[{...seeded.invoices[0],email:'billing@example.test'},{id:'FP-CUSTOMER',email:'billing@example.test'}],
    configurations:[{id:'CFG1',profile:'connector',values:{mode:'本机模拟',directory:'/warehouse'}},
      {id:'CFG2',profile:'connector',values:{mode:'离线导入'}}]};
  const next=migrateState(legacy);
  assert.equal(next.invoices[0].email,'finance@taowokeji.cn');
  assert.equal(next.invoices[1].email,'billing@example.test');
  assert.deepEqual(next.configurations.map(record=>record.values.mode),['站内处理','文件导入']);
  assert.equal(next.configurations[0].values.directory,'/warehouse');
  assert.equal(migrateState(next),next);
});
