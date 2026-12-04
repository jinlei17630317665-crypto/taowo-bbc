import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createState} from '../src/seed/state.mjs';
import {apply,quote} from '../src/domain/index.mjs';

const enterprise={role:'buyer',id:'wu-jianming'};
const normal={role:'buyer',id:'lin-jiacheng'};
const request={campaignId:'CORP-01',couponId:'none',
  lines:[{productId:'TW-1001',variantId:'TW-1001-1',qty:1}]};

test('enterprise discount applies only to enrolled enterprises and persists transaction association',()=>{
  const state=createState();
  assert.throws(()=>quote(state,normal,request),/企业|权限/);
  assert.throws(()=>quote(state,enterprise,request),/报名/);
  apply(state,enterprise,'campaign.join',{campaignId:'CORP-01'});
  const normalQuote=quote(state,enterprise,{...request,campaignId:null});
  const campaignQuote=quote(state,enterprise,request);
  assert.ok(campaignQuote.payAmount<normalQuote.payAmount);
  assert.equal(campaignQuote.campaignDiscount,8290);
  assert.equal(normalQuote.payAmount-campaignQuote.payAmount,8290);
  const sale=apply(state,enterprise,'checkout.pay',request);
  assert.equal(sale.orders[0].campaignType,'enterprise');
  assert.equal(sale.orders[0].campaignId,'CORP-01');
  assert.equal(sale.orders[0].campaignDiscount,8290);
  assert.equal(sale.orders[0].payAmount,campaignQuote.payAmount);
});

test('community delivery and pickup wait until the enrollment threshold is reached',()=>{
  const state=createState();
  const community={role:'shop',id:'community-store',shopId:'community',merchantId:'hewei'};
  const campaignId='GROUP-01';
  apply(state,normal,'campaign.join',{campaignId});
  const order=apply(state,normal,'checkout.pay',{campaignId,lines:[{productId:'TW-4007',variantId:'TW-4007-1',qty:1}],
    fulfillment:{community:'pickup'}}).orders[0];
  assert.throws(()=>apply(state,community,'order.pickup',{orderId:order.id,code:order.pickupCode}),/成团/);
  for(const id of ['zhou-minyi','chen-siyuan'])apply(state,{role:'buyer',id},'campaign.join',{campaignId});
  const picked=apply(state,community,'order.pickup',{orderId:order.id,code:order.pickupCode});
  assert.equal(picked.status,'待收货');
});

