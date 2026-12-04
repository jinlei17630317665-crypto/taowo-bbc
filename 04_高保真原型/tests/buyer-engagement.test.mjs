import { test } from 'node:test';
import assert from 'node:assert/strict';
import { engagementCommands, engagementSeed, returnRows } from '../src/domain/engagement.mjs';
import { categoryPath, searchSuggestions } from '../src/ui/buyer-discovery.mjs';

const buyer = { role: 'buyer', id: 'buyer' };
const other = { role: 'buyer', id: 'other' };
const platform = { role: 'platform' };
const shop = { role: 'shop', shopId: 'flagship', merchantId: 'huadong' };
const command = (state, actor, type, input) => engagementCommands.get(type)(state, actor, input);
const fixture = () => engagementSeed({
  sequence: 1,
  members: [{ id: 'buyer', name: '林嘉诚', level: 'SVIP', points: 2000, address: '上海市徐汇区桂平路555号' }, { id: 'other', name: '周敏仪', level: 'VIP', points: 0 }],
  products: [{ id: 'TW-1001', title: '头戴耳机', status: '销售中', shopId: 'flagship' }],
  shops: [{ id: 'flagship', merchantId: 'huadong' }],
  orders: [{ id: 'ORDER1', buyerId: 'buyer', shopId: 'flagship', merchantId: 'huadong', status: '已完成', items: [{ productId: 'TW-1001' }] }]
});

test('points redemption saves a scoped receipt, deducts exact balance and blocks retry without duplicate deduction', () => {
  const state = fixture();
  const product = state.pointProducts[0];
  const initialStock = product.stock;
  const result = command(state, buyer, 'points.redeem', { productId: product.id, qty: 2, requestId: 'redeem-once' });
  assert.equal(result.buyerId, buyer.id);
  assert.equal(result.points, product.points * 2);
  assert.equal(product.stock, initialStock - 2);
  assert.equal(state.members[0].points, 2000 - result.points);
  assert.deepEqual(command(state, buyer, 'points.redeem', { productId: product.id, qty: 2, requestId: 'redeem-once' }), result);
  assert.equal(state.pointOrders.length, 1);
  assert.throws(() => command(state, other, 'points.redeem', { productId: product.id, qty: 1 }), /积分不足/);
  assert.equal(product.stock, initialStock - 2);
});

test('address, favorites, footprint and renewals update only the active buyer', () => {
  const state = fixture();
  const address = command(state, buyer, 'address.save', { label: '住家', recipient: '林嘉诚', phone: '13800001238', address: '上海市徐汇区田林路24号', preferred: true });
  assert.equal(state.members[0].address, address.address);
  assert.throws(() => command(state, other, 'address.remove', { addressId: address.id }), /地址不存在/);
  const before = state.members[0].favorites.length;
  command(state, buyer, 'favorite.toggle', { productId: 'TW-1001' });
  assert.equal(state.members[0].favorites.length, before + 1);
  command(state, buyer, 'footprint.record', { productId: 'TW-1001' });
  command(state, buyer, 'footprint.record', { productId: 'TW-1001' });
  assert.equal(state.members[0].footprints.length, 1);
  const first = command(state, buyer, 'membership.renew', { plan: 'svip-30', requestId: 'renew-once' });
  assert.equal(first.amount, 1900);
  assert.equal(command(state, buyer, 'membership.renew', { plan: 'svip-30', requestId: 'renew-once' }).id, first.id);
  assert.equal(state.members[0].renewals.length, 1);
  assert.equal(state.members[1].renewals.length, 0);
});

test('one image review per received product, and publication requires scoped moderation', () => {
  const state = fixture();
  const review = command(state, buyer, 'review.submit', { orderId: 'ORDER1', productId: 'TW-1001', score: 5, body: '佩戴舒适，配送及时。', image: 'data:image/png;base64,AAAA' });
  assert.equal(review.status, '待审核');
  assert.throws(() => command(state, other, 'review.submit', { orderId: 'ORDER1', productId: 'TW-1001', score: 5, body: '无权评价' }), /无权/);
  assert.throws(() => command(state, buyer, 'review.submit', { orderId: 'ORDER1', productId: 'TW-1001', score: 5, body: '重复评价' }), /已经评价/);
  assert.throws(() => command(state, { ...shop, shopId: 'self' }, 'review.moderate', { reviewId: review.id, approved: true }), /无权/);
  assert.equal(command(state, shop, 'review.moderate', { reviewId: review.id, approved: true }).status, '已发布');
});

test('discussion and group offer use approved records and reject a non-member business enrollment', () => {
  const state = fixture();
  const note = command(state, buyer, 'content.save', { kind: 'note', title: '一杯茶的周末', body: '顺手整理了自己的冲泡记录。' });
  assert.equal(note.status, '待审核');
  assert.throws(() => command(state, buyer, 'content.comment', { contentId: note.id, body: '还没发布' }), /发布/);
  command(state, platform, 'content.review', { contentId: note.id, approved: true });
  assert.equal(command(state, other, 'content.comment', { contentId: note.id, body: '谢谢分享。' }).author, '周敏仪');
  const campaign = command(state, platform, 'campaign.save', { kind: 'enterprise', title: '节日礼品选购', description: '企业采购专区', productIds: ['TW-1001'], active: true });
  assert.throws(() => command(state, buyer, 'campaign.join', { campaignId: campaign.id }), /企业会员/);
  state.members[0].level = '企业会员';
  assert.equal(command(state, buyer, 'campaign.join', { campaignId: campaign.id }).campaignId, campaign.id);
});

test('partial returns subtract restored units per SKU but ignore rejected attempts', () => {
  const order = { id: 'RETURN', items: [{ productId: 'P', variantId: 'BLUE', qty: 3 }, { productId: 'P', variantId: 'WHITE', qty: 1 }] };
  const state = { refunds: [{ orderId: order.id, status: '退款完成', restoredItems: [{ variantId: 'BLUE', qty: 1 }] }, { orderId: order.id, status: '已驳回', restoredItems: [{ variantId: 'WHITE', qty: 1 }] }] };
  assert.deepEqual(returnRows(state, order).map(({ variantId, maximum }) => [variantId, maximum]), [['BLUE', 2], ['WHITE', 1]]);
});

test('store and brand follows are independent, private and removable', () => {
  const state = fixture();
  state.shops[0].name = '韬沃旗舰店';
  state.products[0].brand = '韬沃';
  assert.deepEqual(command(state, buyer, 'follow.toggle', { kind: 'shop', target: 'flagship' }), { followed: true });
  assert.deepEqual(command(state, buyer, 'follow.toggle', { kind: 'brand', target: '韬沃' }), { followed: true });
  assert.deepEqual(state.members[0].followedShops, ['flagship']);
  assert.deepEqual(state.members[0].followedBrands, ['韬沃']);
  assert.deepEqual(state.members[1].followedShops, []);
  state.shops[0].active = false;
  assert.deepEqual(command(state, buyer, 'follow.toggle', { kind: 'shop', target: 'flagship' }), { followed: false });
  assert.throws(() => command(state, other, 'follow.toggle', { kind: 'shop', target: 'flagship' }), /不可关注/);
});

test('buyer suggestions and category paths use active published catalog data', () => {
  const state = fixture();
  state.shops[0].name = '韬沃旗舰店';
  Object.assign(state.products[0], { brand: '韬沃声学', categoryId: 'digital' });
  state.products.push({ id: 'NEW', title: '韬沃隐藏款', status: '待平台审核', brand: '韬沃内测', shopId: 'flagship' });
  assert.deepEqual(searchSuggestions(state, ' 韬沃 ').map(item => item.label), ['韬沃声学', '韬沃旗舰店']);
  assert.equal(searchSuggestions(state, '耳机')[0].label, '头戴耳机');
  assert.deepEqual(categoryPath(state.products[0]), ['影音设备', '耳机']);
  assert.deepEqual(categoryPath({ categoryId: 'home', title: '陶瓷手冲咖啡壶' }), ['饮具与桌面', '杯壶茶具']);
  state.shops[0].active = false;
  assert.deepEqual(searchSuggestions(state, '韬沃'), []);
});
