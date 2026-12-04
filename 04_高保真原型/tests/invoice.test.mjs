import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createState} from '../src/seed/state.mjs';
import {apply,invoiceLimits,refundPreview,visibleInvoices} from '../src/domain/index.mjs';

const platform={role:'platform',id:'operator'};
const buyer={role:'buyer',id:'lin-jiacheng'};
const otherBuyer={role:'buyer',id:'zhou-minyi'};
const flagship={role:'shop',id:'lead',shopId:'flagship'};
const unrelated={role:'merchant',id:'external',merchantId:'hewei'};
function eligible(state) {
  return state.orders.find(item=>item.buyerId===buyer.id&&item.shopId==='flagship'&&item.status==='待发货');
}
const personal=(orderId,amount)=>({orderId,amount,type:'个人',title:'林嘉诚',email:'billing@example.test'});

test('owner invoice reservation/rejection/issuance preserves paid net balance',()=>{
  const state=createState();
  const order=eligible(state);
  assert.throws(()=>apply(state,otherBuyer,'invoice.request',personal(order.id)),/权限|访问/);
  const first=apply(state,buyer,'invoice.request',personal(order.id,1800));
  assert.equal(first.status,'待开');
  assert.equal(invoiceLimits(state,buyer,order.id).availableAmount,order.payAmount-1800);
  assert.equal(visibleInvoices(state,flagship).length,1);
  assert.ok(!visibleInvoices(state,unrelated).some(invoice=>invoice.id===first.id));
  assert.throws(()=>apply(state,flagship,'invoice.review',{invoiceId:first.id,approved:true}),/权限/);
  apply(state,platform,'invoice.review',{invoiceId:first.id,approved:false,reason:'请核对电子邮箱'});
  assert.equal(invoiceLimits(state,buyer,order.id).availableAmount,order.payAmount);
  const second=apply(state,buyer,'invoice.request',personal(order.id));
  const issued=apply(state,platform,'invoice.review',{invoiceId:second.id,approved:true});
  assert.equal(issued.status,'已开');
  assert.ok(issued.number);
  assert.equal(invoiceLimits(state,buyer,order.id).availableAmount,0);
  assert.throws(()=>apply(state,platform,'invoice.review',{invoiceId:second.id,approved:true}),/待开/);
  assert.equal(state.orders.find(o=>o.id===order.id).invoicedAmount,order.payAmount);
});

test('pending invoice competes with refunds and a shop cannot reserve invoices across tenants',()=>{
  const state=createState();
  const order=eligible(state);
  apply(state,buyer,'invoice.request',personal(order.id,order.payAmount-100));
  assert.throws(()=>apply(state,buyer,'refund.request',{orderId:order.id,type:'仅退款',amount:101,reason:'数量有误'}),/金额|上限/);
  const refund=apply(state,buyer,'refund.request',{orderId:order.id,type:'仅退款',amount:100,reason:'数量有误'});
  assert.equal(refund.amount,100);
  assert.equal(invoiceLimits(state,buyer,order.id).availableAmount,0);
  assert.throws(()=>apply(state,buyer,'invoice.request',personal(order.id,1)),/不可|超过|金额/);
});

test('company invoices require an identifiable company and cancelled orders cannot invoice',()=>{
  const state=createState();
  const order=eligible(state);
  assert.throws(()=>apply(state,buyer,'invoice.request',{...personal(order.id),type:'企业'}),/税号/);
  const enterprise=apply(state,buyer,'invoice.request',{...personal(order.id,100),type:'企业',title:'云栖生活商贸有限公司',taxNumber:'91310104MA28C5307P'});
  assert.equal(enterprise.taxNumber,'91310104MA28C5307P');
  const cancelled=state.orders.find(o=>o.buyerId===buyer.id&&o.status==='已取消');
  assert.throws(()=>apply(state,buyer,'invoice.request',personal(cancelled.id)),/不可开票/);
});

test('returning one unit cannot claim multi-unit net value or close the whole order',()=>{
  const state=createState();
  const product=state.products.find(item=>item.id==='TW-2001');
  const variant=product.variants[0];
  const order=apply(state,buyer,'checkout.pay',{couponId:'none',lines:[{productId:product.id,variantId:variant.id,qty:3}]}).orders[0];
  const items=[{productId:product.id,variantId:variant.id,qty:1}];
  const expected=Math.floor(order.payAmount/3);
  assert.equal(refundPreview(state,buyer,order.id,items).selectedAmount,expected);
  assert.throws(()=>apply(state,buyer,'refund.request',{orderId:order.id,type:'退货退款',amount:expected+1,reason:'换尺寸',items}),/可退上限/);
  const request=apply(state,buyer,'refund.request',{orderId:order.id,type:'退货退款',amount:expected,reason:'换尺寸',items});
  assert.equal(request.items[0].qty,1);
});

