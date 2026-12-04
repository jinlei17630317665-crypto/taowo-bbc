import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createState } from '../src/seed/state.mjs';
import { apply, quote, settlement, visibleLedger, visibleOrders, visibleProducts, visibleRefunds, visibleConfigs } from '../src/domain/index.mjs';

const platform = { role: 'platform', id: '15000223499' };
const flagship = { role: 'shop', id: '13600000006', shopId: 'flagship' };
const self = { role: 'shop', id: 'shop-self', shopId: 'self' };
const merchant = { role: 'merchant', id: '15000223498', merchantId: 'huadong' };
const buyer = { role: 'buyer', id: 'lin-jiacheng', channel: 'pc' };
const otherBuyer = { role: 'buyer', id: 'zhou-minyi', channel: 'h5' };
const guest = { role: 'guest', id: 'guest' };

test('registered configuration saves in the shared store and stays scoped to the same shop', () => {
  const state=createState();
  const route='entity.goodscategory';
  const stored=apply(state,flagship,'config.save',{routeId:route,name:'秋季陈列',scope:'本门店',status:'启用'});
  assert.equal(visibleConfigs(state,flagship,route).length,1);
  assert.equal(visibleConfigs(state,self,route).length,0);
  assert.equal(visibleConfigs(state,flagship,'entity.goodsbrand').length,0);
  assert.throws(()=>apply(state,self,'config.save',{routeId:route,id:stored.id,name:'跨店修改',scope:'本门店',status:'停用'}),/不存在|范围/);
});

function paid(state, options = {}) {
  apply(state, buyer, 'coupon.claim', { couponId: 'CP-01' });
  apply(state, buyer, 'coupon.claim', { couponId: 'CP-03' });
  apply(state, buyer, 'cart.add', { productId: 'TW-1001', variantId: 'TW-1001-1', qty: 1 });
  apply(state, buyer, 'cart.add', { productId: 'TW-2001', variantId: 'TW-2001-1', qty: 1 });
  const input = { fulfillment: { self: 'delivery', flagship: 'pickup' }, address: '上海市徐汇区桂平路555号', ...options };
  return { preview: quote(state, buyer, input), committed: apply(state, buyer, 'checkout.pay', input) };
}

test('seed has the frozen four category assets and at least 28 distinct products and 30 linked orders', () => {
  const state = createState();
  assert.equal(new Set(state.products.map(product => product.categoryId)).size, 4);
  assert.ok(state.products.length >= 28);
  assert.ok(state.orders.length >= 30);
  assert.equal(new Set(state.products.map(product => product.id)).size, state.products.length);
  assert.ok(state.products.every(product => /^assets\/cat_(digital|home|care|food)\.png$/.test(product.image)));
  assert.ok(state.orders.every(order => state.shops.some(shop => shop.id === order.shopId) &&
    state.members.some(member => member.id === order.buyerId)));
  assert.ok(state.orders.every(order => order.payAmount === Math.max(0, order.goodsSubtotal - order.promoDiscount -
    order.couponDiscount - order.pointDeduct) + order.freightAmount));
});

test('L1 shop submissions show on buyer catalog only after platform approval and reject out-of-scope edits', () => {
  const state = createState();
  const title = '暖釉带把陶瓷杯';
  const draft = apply(state, flagship, 'product.submit', {
    title, categoryId: 'home', brand: '云栖', variants: [{ label: '400mL', price: 5900, stock: 9 }]
  });
  assert.equal(draft.status, '待平台审核');
  assert.equal(draft.shopId, 'flagship');
  assert.equal(visibleProducts(state, buyer).some(product => product.id === draft.id), false);
  assert.throws(() => apply(state, self, 'product.submit', { productId: draft.id, title }), /权限|范围/);
  assert.throws(() => apply(state, flagship, 'product.review', { productId: draft.id, approved: true }), /权限/);
  apply(state, platform, 'product.review', { productId: draft.id, approved: false, reason: '请核对釉色规格' });
  assert.equal(state.products.find(product => product.id === draft.id).reviewReason, '请核对釉色规格');
  apply(state, flagship, 'product.submit', { productId: draft.id, title });
  apply(state, platform, 'product.review', { productId: draft.id, approved: true });
  assert.equal(visibleProducts(state, buyer).find(product => product.id === draft.id).status, '销售中');
  assert.equal(visibleProducts(state, guest).find(product => product.id === draft.id).title, title);
});

test('L2 member gate, exact money, stock, coupons, split orders, and immutable quote', () => {
  const state = createState();
  assert.throws(() => apply(state, guest, 'coupon.claim', { couponId: 'CP-01' }), /会员|权限/);
  const baseline = state.products.find(item => item.id === 'TW-1001').variants[0].stock;
  const { preview, committed } = paid(state);
  assert.equal(committed.orders.length, 2);
  assert.ok(committed.orders.every(order => order.parentId === committed.parentId && order.status === '待发货'));
  assert.equal(new Set(committed.orders.map(order => order.merchantId)).size, 2);
  assert.equal(preview.promoDiscount, 12000);
  assert.equal(preview.couponDiscount, 6500);
  assert.equal(preview.payAmount, committed.payAmount);
  assert.equal(committed.payAmount, committed.orders.reduce((sum, order) => sum + order.payAmount, 0));
  assert.equal(state.products.find(item => item.id === 'TW-1001').variants[0].stock, baseline - 1);
  assert.equal(state.cart[buyer.id].length, 0);
  assert.equal(state.members.find(item => item.id === buyer.id).coupons.filter(item => item.status === '已使用').length, 2);
  const frozen = structuredClone(state);
  assert.throws(() => apply(state, buyer, 'checkout.pay'), /选择.*结算/);
  assert.deepEqual(state, frozen);
  const before = structuredClone(state);
  quote(state, buyer, { lines: [{ productId: 'TW-1001', variantId: 'TW-1001-1', qty: 1 }] });
  assert.deepEqual(state, before);
  assert.equal(state.ledger.filter(item => item.parentId === committed.parentId && item.type === 'payment').length, 2);
});

test('L2 respects shop pickup and tracking authorization and awards receipt only once', () => {
  const state = createState();
  const { committed } = paid(state);
  const delivery = committed.orders.find(order => order.shopId === 'self');
  const pickup = committed.orders.find(order => order.shopId === 'flagship');
  assert.throws(() => apply(state, flagship, 'order.ship', { orderId: delivery.id, company: '顺丰', waybill: 'SF10022331' }), /权限|范围/);
  assert.throws(() => apply(state, flagship, 'order.pickup', { orderId: pickup.id, code: 'bad' }), /核销码/);
  apply(state, flagship, 'order.pickup', { orderId: pickup.id, code: pickup.pickupCode });
  apply(state, self, 'order.ship', { orderId: delivery.id, company: '顺丰', waybill: 'SF10022331' });
  const before = state.members.find(item => item.id === buyer.id).points;
  assert.throws(() => apply(state, otherBuyer, 'order.receive', { orderId: delivery.id }), /权限|范围/);
  apply(state, buyer, 'order.receive', { orderId: delivery.id });
  assert.ok(state.members.find(item => item.id === buyer.id).points > before);
  assert.throws(() => apply(state, buyer, 'order.receive', { orderId: delivery.id }), /待收货/);
  assert.ok(visibleOrders(state, otherBuyer).every(order => order.buyerId === otherBuyer.id));
  assert.ok(visibleOrders(state, flagship).every(order => order.shopId === 'flagship'));
  assert.ok(visibleOrders(state, merchant).every(order => order.merchantId === 'huadong'));
  assert.equal(visibleOrders(state, guest).length, 0);
});

test('availability conflict and oversized quantities preserve cart, funds, and inventory', () => {
  const state = createState();
  apply(state, buyer, 'cart.add', { productId: 'TW-1001', variantId: 'TW-1001-1', qty: 1 });
  state.flags.inventoryConflict = true;
  const frozen = structuredClone(state);
  assert.throws(() => apply(state, buyer, 'checkout.pay'), /库存/);
  assert.deepEqual(state, frozen);
  state.flags.inventoryConflict = false;
  assert.throws(() => apply(state, buyer, 'checkout.pay', {
    lines: [
      { productId: 'TW-1001', variantId: 'TW-1001-1', qty: 100 },
      { productId: 'TW-1001', variantId: 'TW-1001-1', qty: 100 }
    ]
  }), /库存/);
});

test('L3 ship return inspect failure/retry preserves money, safely restores stock once, and reconciles settlement', () => {
  const state = createState();
  const { committed } = paid(state);
  const order = committed.orders.find(row => row.shopId === 'flagship');
  const stock = () => state.products.find(item => item.id === 'TW-2001').variants[0].stock;
  const previousStock = stock();
  apply(state, flagship, 'order.pickup', { orderId: order.id, code: order.pickupCode });
  const refund = apply(state, buyer, 'refund.request', { orderId: order.id, type: '退货退款', reason: '确认规格不合适' });
  assert.equal(refund.amount, order.payAmount);
  assert.equal(visibleRefunds(state, self).some(row => row.id === refund.id), false);
  assert.equal(visibleRefunds(state, platform).some(row => row.id === refund.id), true);
  assert.throws(() => apply(state, buyer, 'refund.request', { orderId: order.id, type: '仅退款', reason: '重复申请' }), /已有|处理中/);
  apply(state, flagship, 'refund.review', { refundId: refund.id, approved: true });
  assert.throws(() => apply(state, flagship, 'refund.inspect', { refundId: refund.id, passed: true }), /寄|验货/);
  assert.throws(() => apply(state, buyer, 'refund.sendback', { refundId: refund.id, waybill: ' ' }), /运单号/);
  apply(state, buyer, 'refund.sendback', { refundId: refund.id, company: '顺丰速运', waybill: 'SF150234531' });
  assert.throws(() => apply(state, self, 'refund.inspect', { refundId: refund.id, passed: true }), /权限|范围/);
  state.flags.refundFailure = true;
  const failed = apply(state, flagship, 'refund.inspect', { refundId: refund.id, passed: true });
  assert.equal(failed.status, '退款失败');
  assert.equal(stock(), previousStock);
  assert.equal(state.orders.find(row => row.id === order.id).refundedAmount, 0);
  assert.equal(visibleLedger(state, merchant).filter(row => row.refundId === refund.id).length, 0);
  state.flags.refundFailure = false;
  const success = apply(state, platform, 'refund.retry', { refundId: refund.id });
  assert.equal(success.status, '退款完成');
  assert.equal(stock(), previousStock + 1);
  const closed = state.orders.find(row => row.id === order.id);
  assert.equal(closed.status, '已关闭（售后完成）');
  assert.equal(closed.refundedAmount, order.payAmount);
  assert.throws(() => apply(state, platform, 'refund.retry', { refundId: refund.id }), /退款失败/);
  assert.equal(visibleLedger(state, merchant).filter(row => row.refundId === refund.id).length, 1);
  assert.ok(settlement(state, merchant).every(row => row.merchantId === 'huadong' &&
    row.netSettlement === row.payAmount - row.refundedAmount - row.platformFee));
});

test('refund amount cannot exceed payment, and an unshipped only-refund closes and restores once', () => {
  const state = createState();
  const { committed } = paid(state);
  const order = committed.orders.find(row => row.shopId === 'self');
  assert.throws(() => apply(state, buyer, 'refund.request', {
    orderId: order.id, type: '仅退款', reason: '订单需要调整', amount: order.payAmount + 1
  }), /金额|上限/);
  const previousStock = state.products.find(product => product.id === 'TW-1001').variants[0].stock;
  const refund = apply(state, buyer, 'refund.request', { orderId: order.id, type: '仅退款', reason: '订单需要调整' });
  apply(state, self, 'refund.review', { refundId: refund.id, approved: true });
  assert.equal(state.orders.find(item => item.id === order.id).status, '已关闭（售后完成）');
  assert.equal(state.products.find(product => product.id === 'TW-1001').variants[0].stock, previousStock + 1);
});

test('choosing no coupon disables both scopes; invoicing cannot exceed net paid', () => {
  const state = createState();
  apply(state, buyer, 'coupon.claim', { couponId: 'CP-01' });
  apply(state, buyer, 'coupon.claim', { couponId: 'CP-03' });
  apply(state, buyer, 'cart.add', { productId: 'TW-2001', variantId: 'TW-2001-1', qty: 1 });
  const preview = quote(state, buyer, { couponId: 'none' });
  assert.equal(preview.couponDiscount, 0);
  const { orders: [order] } = apply(state, buyer, 'checkout.pay', { couponId: 'none' });
  assert.throws(() => apply(state, platform, 'invoice.issue', { orderId: order.id, amount: order.payAmount + 1 }), /开票|金额/);
  apply(state, platform, 'invoice.issue', { orderId: order.id, amount: order.payAmount - 100 });
  assert.throws(() => apply(state, buyer, 'refund.request', {
    orderId: order.id, type: '仅退款', reason: '需要调整', amount: 101
  }), /金额|上限/);
  const refund = apply(state, buyer, 'refund.request', { orderId: order.id, type: '仅退款', reason: '价格补差', amount: 100 });
  apply(state, flagship, 'refund.review', { refundId: refund.id, approved: true });
  const remaining = state.orders.find(item => item.id === order.id);
  assert.equal(remaining.invoicedAmount, remaining.payAmount - remaining.refundedAmount);
  assert.equal(remaining.status, '待发货');
});

test('L3 restores deducted points and releases cross-shop coupon only after all participating orders close', () => {
  const state = createState();
  const member = () => state.members.find(row => row.id === buyer.id);
  const balance = member().points;
  const { committed } = paid(state, { pointDeduct: 100 });
  const delivery = committed.orders.find(order => order.shopId === 'self');
  const pickup = committed.orders.find(order => order.shopId === 'flagship');
  const claim = id => member().coupons.find(row => row.couponId === id);
  assert.equal(member().points, balance - 100);
  const first = apply(state, buyer, 'refund.request', { orderId: pickup.id, type: '仅退款', reason: '取消这件商品' });
  apply(state, flagship, 'refund.review', { refundId: first.id, approved: true });
  assert.equal(member().points, balance - 100 + pickup.pointDeduct);
  assert.equal(claim('CP-01').status, '已使用');
  assert.equal(claim('CP-03').status, '可用');
  const second = apply(state, buyer, 'refund.request', { orderId: delivery.id, type: '仅退款', reason: '取消这件商品' });
  apply(state, self, 'refund.review', { refundId: second.id, approved: true });
  assert.equal(claim('CP-01').status, '可用');
  assert.equal(member().points, balance);
});

