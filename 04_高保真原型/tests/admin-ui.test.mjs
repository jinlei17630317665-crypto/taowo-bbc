import assert from 'node:assert/strict';
import { test } from 'node:test';
import { apply, visibleInvoices } from '../src/domain/index.mjs';
import { getRoute, routesFor } from '../src/seed/menus.mjs';
import { createState } from '../src/seed/state.mjs';
import { operationsKind, operationInput } from '../src/ui/admin-operations.mjs';
import { operationDecision, operationsRecord, operationsView } from '../src/ui/admin-operation-views.mjs';
import { orderTable } from '../src/ui/admin-views.mjs';

const actors = {
  platform: { role:'platform', id:'platform-taowo' },
  merchant: { role:'merchant', id:'merchant-huadong', merchantId:'huadong' },
  shop: { role:'shop', id:'shop-flagship', merchantId:'huadong', shopId:'flagship' }
};
const dataOf = (values) => {
  const data = new FormData();
  for (const [key,value] of Object.entries(values)) data.set(key,value);
  return data;
};
function context(state,role,id) {
  const actor = actors[role];
  const scopes = () => state.shops.filter((shop)=>role==='platform'
    || (role==='merchant'?shop.merchantId===actor.merchantId:shop.id===actor.shopId));
  return { state, actor, route:getRoute(role,id), scopes, exportButton:()=>'', matching:()=>true,
    filters:({buttons})=>buttons??'', paged:(items,render)=>render(items),
    shopName:(id)=>scopes().find((shop)=>shop.id===id)?.name };
}

test('specialized admin routes render actual tables and preserve actor scope', () => {
  const state=createState();
  const features=[
    ['platform','sellers.salesorganization.application','登记入驻申请'],
    ['merchant','sellers.distributoraftersalesaddress','售后退货地址'],
    ['merchant','setting.merchantstaff','新增员工'],
    ['platform','marketing.coupon.membermarketing','新建优惠券'],
    ['shop','marketing.marketingsfullminus','新建满减'],
    ['platform','wxapp.pcmall.design','发布商城装修'],
    ['platform','supply.supplygoods.suppliergoods','半透釉陶瓷烤盘'],
    ['platform','financial.settlement_supplier.summary_supplier','供货净额'],
    ['platform','financial.invoice.invoice-list','发票抬头'],
    ['platform','financial.examine.transfer','流水号'],
    ['platform','site.article.planting','新建内容'],
    ['platform','rewardsstore.rewarditem','新增积分商品'],
    ['shop','marketing.community.activity','新建活动'],
    ['platform','applications.ec.purchaseorder','关联活动'],
    ['shop','marketing.community.order','关联活动']
  ];
  for(const [role,id,label] of features) assert.ok(operationsView(context(state,role,id))?.includes(label),id);
  for(const role of Object.keys(actors)) {
    const specialized=routesFor(role).filter(({id})=>operationsKind(role,id));
    assert.ok(specialized.every(({id})=>operationsView(context(state,role,id))?.length));
  }
  assert.equal(operationsKind('merchant','sellers.salesorganization.application'),null);
  assert.equal(operationsKind('shop','supply.supplygoods.suppliergoods'),null);
  assert.equal(operationsRecord(context(state,'merchant','sellers.distributoraftersalesaddress'),'shop-edit','self'),null);
  assert.match(operationsRecord(context(state,'shop','entity.goodsphysical'),'supplier-selection').body,/USB-C/);
});

test('form payloads preserve cents and accept a fixed sale price and a cleared date', () => {
  const [command,coupon]=operationInput('coupon-save',dataOf({
    id:'CP-1',title:'好物折扣',threshold:'129.99',discount:'29.25',active:'on'
  }));
  assert.equal(command,'coupon.save');
  assert.equal(coupon.threshold,12999);
  assert.equal(coupon.discount,2925);
  assert.equal(coupon.active,true);
  assert.equal(coupon.startsAt,'');
  assert.equal(coupon.shopId,null);
  const [,promotion]=operationInput('promotion-save',dataOf({type:'限时特惠',price:'28.90',productId:'TW-1002'}));
  assert.equal(promotion.price,2890);
  assert.equal(promotion.productId,'TW-1002');
  assert.deepEqual(operationInput('invoice-reject',dataOf({id:'INV-1',reason:'核对税号'})),[
    'invoice.review',{invoiceId:'INV-1',approved:false,reason:'核对税号'}
  ]);
});

test('merchant approval and supplier importing use the same state as their list and drawer', () => {
  const state=createState();
  const query='sellers.salesorganization.application';
  const [command,input]=operationInput('merchant-approve',dataOf({id:'AP-1001'}));
  const approved=apply(state,actors.platform,command,input);
  const detail=operationsRecord(context(state,'platform',query),'application','AP-1001');
  assert.equal(approved.status,'已通过');
  assert.match(detail.body,new RegExp(approved.shopAccount));
  assert.ok(state.shops.some((shop)=>shop.id===approved.shopId));
  const [supplierCommand,supplierInput]=operationInput('supplier-import',dataOf({id:'SUP-1002',markup:'20'}));
  assert.equal(supplierInput.markupBps,2000);
  apply(state,actors.shop,supplierCommand,supplierInput);
  const selection=operationsRecord(context(state,'shop','entity.goodsphysical'),'supplier-selection');
  assert.match(selection.body,/已引入/);
});

test('invoice and order presentation exposes the right controls without combining identities', () => {
  const state=createState();
  const contextInvoice=context(state,'platform','financial.invoice.invoice-list');
  assert.ok(Array.isArray(visibleInvoices(state,actors.platform)));
  assert.match(operationDecision(contextInvoice,'invoice-approve','INV-1').body,/发票号码/);
  assert.match(operationDecision(contextInvoice,'invoice-reject','INV-1').body,/required/);
  const order=state.orders[0];
  assert.match(orderTable([order],()=>order.shopName),/class="admin-order-identity"><strong[^>]*>[^<]+<[/]strong><small/);
});

test('campaign order reports include linked orders and keep category and shop boundaries', () => {
  const state=createState();
  state.campaigns.push({ id:'CAM-UI-1',title:'联合团购烘焙',kind:'community' },{ id:'CAM-UI-2',title:'员工用茶',kind:'enterprise' });
  state.orders.unshift(
    {...state.orders[0],id:'UI-ORDER-1',shopId:'flagship',campaignId:'CAM-UI-1',campaignType:'community'},
    {...state.orders[0],id:'UI-ORDER-2',shopId:'self',campaignId:'CAM-UI-1',campaignType:'community'},
    {...state.orders[0],id:'UI-ORDER-3',shopId:'flagship',campaignId:'CAM-UI-2',campaignType:'enterprise'}
  );
  const community=operationsView(context(state,'shop','marketing.community.order'));
  assert.match(community,/UI-ORDER-1/);
  assert.match(community,/联合团购烘焙/);
  assert.doesNotMatch(community,/UI-ORDER-[23]/);
  const enterprise=operationsView(context(state,'platform','applications.ec.purchaseorder'));
  assert.match(enterprise,/UI-ORDER-3/);
  assert.doesNotMatch(enterprise,/UI-ORDER-[12]/);
  const [command,input]=operationInput('campaign-save',dataOf({kind:'community',discountPercent:'12.50'}));
  assert.equal(command,'campaign.save');
  assert.equal(input.discountBps,1250);
});

test('member administration uses real membership renewals and points transactions', () => {
  const state=createState();
  const level='member.card.managecard', renewals='member.card.managecardorder', points='member.card.pointoverview';
  const buyer={role:'buyer',id:'lin-jiacheng'};
  const renewal=apply(state,buyer,'membership.renew',{plan:'svip-30',requestId:'admin-proof'});
  const exchange=apply(state,buyer,'points.redeem',{productId:'POINT-01',qty:1});
  state.orders.unshift({...state.orders[0],id:'TW-MEMBER-POINTS',buyerId:buyer.id,receiptPoints:62,pointDeduct:120,
    receivedAt:new Date().toISOString()});
  assert.match(operationsView(context(state,'platform',level)),/会员有效期/);
  assert.match(operationsView(context(state,'platform',renewals)),new RegExp(renewal.id));
  const ledger=operationsView(context(state,'platform',points));
  assert.match(ledger,new RegExp(exchange.id));
  assert.match(ledger,/订单收货奖励/);
  assert.match(ledger,/订单积分抵扣/);
  assert.equal(operationsKind('platform','member.card.pointrule'),null);
});
