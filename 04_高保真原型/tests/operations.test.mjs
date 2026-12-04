import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createState } from '../src/seed/state.mjs';
import { apply, quote, settlement, visibleLedger, visibleOrders } from '../src/domain/index.mjs';
import {
  activeCoupons, activePromotions, buyerAppearance, effectiveVariant, supplierSettlement,
  visibleApplications, visibleStaff, visibleSupplierProducts
} from '../src/domain/operations.mjs';

const platform = { role: 'platform', id: '15000223499' };
const merchant = { role: 'merchant', id: '15000223498', merchantId: 'huadong' };
const store = { role: 'shop', id: '13600000006', shopId: 'flagship' };
const otherStore = { role: 'shop', id: 'self-shop', shopId: 'self' };
const buyer = { role: 'buyer', id: 'lin-jiacheng', channel: 'h5' };
const supplier = { role: 'supplier', id: 'supplier-nobody', supplierId: 'supply-qiyu' };
const live = (startOffset = -60_000, endOffset = 60_000) => ({
  startsAt: new Date(Date.now() + startOffset).toISOString(),
  endsAt: new Date(Date.now() + endOffset).toISOString()
});

test('L4 atomically approves one application, activates new identities and scopes profiles and staff', () => {
  const state = createState();
  const app = apply(state, platform, 'merchant.apply', {
    name: '榆岚生活贸易', contact: '郑叶', phone: '15612387610', shopName: '榆岚家居浦东店', address: '上海市浦东新区浦东南路999号', categoryId: 'home'
  });
  assert.equal(app.status, '待审核');
  assert.ok(visibleApplications(state, platform).some(item => item.id === app.id));
  assert.equal(visibleApplications(state, merchant).some(item => item.id === app.id), false);
  assert.throws(() => apply(state, store, 'merchant.review', { applicationId: app.id, approved: true }), /权限/);
  const approved = apply(state, platform, 'merchant.review', { applicationId: app.id, approved: true });
  const again = apply(state, platform, 'merchant.review', { applicationId: app.id, approved: true });
  assert.equal(again.shopId, approved.shopId);
  assert.equal(state.merchants.filter(item => item.id === approved.merchantId).length, 1);
  assert.equal(state.shops.filter(item => item.id === approved.shopId).length, 1);
  assert.equal(state.shops.find(item => item.id === approved.shopId).active, true);
  const manager = { role: 'merchant', id: approved.merchantAccount, merchantId: approved.merchantId };
  assert.throws(() => apply(state, merchant, 'shop.save', { shopId: approved.shopId, returnAddress: '外部地址' }), /权限|范围/);
  apply(state, manager, 'shop.save', { shopId: approved.shopId, returnAddress: '上海市浦东新区浦东南路997号' });
  apply(state, manager, 'staff.save', { shopId: approved.shopId, name: '林宁', phone: '15108120099', role: '履约' });
  assert.equal(visibleStaff(state, manager).length, 2);
  assert.ok(visibleStaff(state, merchant).every(item => item.merchantId === merchant.merchantId));
  assert.equal(visibleOrders(state, manager).length, 0);
  assert.equal(state.shops.find(item => item.id === approved.shopId).returnAddress, '上海市浦东新区浦东南路997号');
});

test('L5 active store and platform coupons and timed price connect checkout with same display; expiry and disable gate properly', () => {
  const state = createState();
  assert.throws(() => apply(state, store, 'coupon.save', { shopId: 'self', title: '跨店冒用', threshold: 5000, discount: 1000 }), /权限|范围/);
  const coupon = apply(state, store, 'coupon.save', { title: '家居满 150 减 10', threshold: 15000, discount: 1000, ...live() });
  apply(state, buyer, 'coupon.claim', { couponId: coupon.id });
  const product = state.products.find(item => item.id === 'TW-2001');
  const variant = product.variants[0];
  const sale = apply(state, store, 'promotion.save', {
    title: '日用器皿特惠', type: '限时特惠', productId: product.id, discount: 5000, ...live()
  });
  const discount = apply(state, platform, 'promotion.save', { title: '全场购物满减', type: '满减', threshold: 20000, discount: 1500, ...live() });
  assert.ok(activePromotions(state).some(item => item.id === sale.id));
  const price = effectiveVariant(state, product, variant).price;
  assert.equal(price, variant.price - 5000);
  const inCart = { lines: [{ productId: product.id, variantId: variant.id, qty: 1 }] };
  const preview = quote(state, buyer, inCart);
  assert.equal(preview.items[0].unitPrice, price);
  assert.equal(preview.promoDiscount, 1500);
  assert.equal(preview.couponDiscount, 1000);
  assert.equal(preview.payAmount, price - 2500);
  apply(state, platform, 'promotion.enable', { promotionId: discount.id, active: false });
  apply(state, store, 'coupon.enable', { couponId: coupon.id, active: false });
  assert.equal(activeCoupons(state, buyer).some(item => item.id === coupon.id), false);
  assert.throws(() => quote(state, buyer, { ...inCart, couponId: coupon.id }), /不可用/);
  assert.equal(quote(state, buyer, inCart).payAmount, price);
  apply(state, store, 'promotion.save', { promotionId: sale.id, ...live(-120_000, -60_000) });
  assert.equal(effectiveVariant(state, product, variant).price, variant.price);
  assert.equal(quote(state, buyer, inCart).items[0].unitPrice, variant.price);
});

test('L5 decorates only the published channel and accepts only frozen local banner and themes', () => {
  const state = createState();
  const oldMobile = buyerAppearance(state, 'h5');
  assert.throws(() => apply(state, store, 'appearance.save', { channel: 'pc', title: '无权装修' }), /权限/);
  assert.throws(() => apply(state, platform, 'appearance.save', {
    channel: 'pc', title: '家居新季', banner: ['https:', '', 'external.example/banner.png'].join('/')
  }), /请选择系统内置主图素材/);
  assert.throws(() => apply(state, platform, 'appearance.save', {
    channel: 'pc', banner: 'assets/cat_home.png', rotationBanner: 'assets/cat_home.png'
  }), /轮播图须选择与主图不同的素材/);
  apply(state, platform, 'appearance.save', {
    channel: 'pc', title: '家居新季', notice: '本周器皿上新', banner: 'assets/cat_home.png', theme: 'teal',
    rotationBanner: 'assets/cat_food.png', openingNotice: 'PC 不展示开屏公告'
  });
  assert.equal(buyerAppearance(state, 'pc').title, '家居新季');
  assert.equal(buyerAppearance(state, 'pc').banner, 'assets/cat_home.png');
  assert.equal(buyerAppearance(state, 'pc').rotationBanner, 'assets/cat_food.png');
  assert.equal(buyerAppearance(state, 'pc').openingNotice, '');
  assert.deepEqual(buyerAppearance(state, 'h5'), oldMobile);
  apply(state, platform, 'appearance.save', {
    channel: 'h5', openingNotice: '本周新品到店', rotationBanner: 'assets/cat_food.png'
  });
  assert.equal(buyerAppearance(state, 'h5').openingNotice, '本周新品到店');
  assert.equal(buyerAppearance(state, 'h5').rotationBanner, '');
});

test('L6 supplier approval gates store imports and a multi-store concurrent order cannot oversell the source', () => {
  const state = createState();
  const source = apply(state, supplier, 'supplier.submit', {
    title: '便携叠放便当盒', brand: '栖屿', categoryId: 'home', variants: [{ label: '650mL', price: 8900, cost: 4200, stock: 3 }]
  });
  assert.equal(source.status, '待平台审核');
  assert.ok(visibleSupplierProducts(state, supplier).every(item => item.supplierId === supplier.supplierId));
  assert.throws(() => apply(state, store, 'supplier.import', { supplierProductId: source.id }), /审核|可代销/);
  assert.throws(() => apply(state, supplier, 'supplier.review', { supplierProductId: source.id, approved: true }), /权限/);
  apply(state, platform, 'supplier.review', { supplierProductId: source.id, approved: true });
  const first = apply(state, store, 'supplier.import', { supplierProductId: source.id });
  const other = apply(state, otherStore, 'supplier.import', { supplierProductId: source.id });
  assert.equal(first.status, '销售中');
  assert.equal(first.supplierId, supplier.supplierId);
  const line = (item, qty) => ({ productId: item.id, variantId: item.variants[0].id, qty });
  assert.throws(() => quote(state, buyer, { lines: [line(first, 2), line(other, 2)] }), /库存/);
  const result = apply(state, buyer, 'checkout.pay', { lines: [line(first, 2), line(other, 1)] });
  assert.equal(result.orders.length, 2);
  assert.equal(state.supplierProducts.find(item => item.id === source.id).variants[0].stock, 0);
  assert.equal(state.products.find(item => item.id === other.id).variants[0].stock, 0);
  const after = supplierSettlement(state, platform).find(row => row.supplierId === supplier.supplierId);
  assert.equal(after.netSupplyAmount, 12600);
  assert.equal(after.orderCount, 2);
  const order = result.orders.find(item => item.shopId === store.shopId);
  const refund = apply(state, buyer, 'refund.request', { orderId: order.id, type: '仅退款', reason: '未发货订单改买其他规格' });
  apply(state, store, 'refund.review', { refundId: refund.id, approved: true });
  const settled = supplierSettlement(state, supplier).find(row => row.supplierId === supplier.supplierId);
  assert.equal(settled.returnedQty, 2);
  assert.equal(settled.refundSupplyAmount, 8400);
  assert.equal(settled.netSupplyAmount, 4200);
  assert.equal(state.supplierProducts.find(item => item.id === source.id).variants[0].stock, 2);
  assert.equal(effectiveVariant(state, first, first.variants[0]).stock, 2);
  assert.equal(supplierSettlement(state, store).find(row => row.supplierId === supplier.supplierId).netSupplyAmount, 0);
  assert.equal(supplierSettlement(state, buyer).length, 0);
});

test('L6 keeps consigned SKU links while revised supply waits for approval, then refreshes prices and new specs', () => {
  const state = createState();
  const source = state.supplierProducts.find(item => item.id === 'SUP-1002');
  const imported = apply(state, store, 'supplier.import', { supplierProductId: source.id, markupBps: 1000 });
  const oldVariantId = imported.variants[0].id;
  const newSource = apply(state, platform, 'supplier.submit', {
    supplierProductId: source.id,
    variants: [
      { ...source.variants[0], price: 5200 },
      source.variants[1],
      { label: '3m 奶白', price: 7900, cost: 3500, stock: 20 }
    ]
  });
  assert.equal(newSource.status, '待平台审核');
  assert.equal(state.products.find(item => item.id === imported.id).status, '供货审核中');
  assert.throws(() => quote(state, buyer, { lines: [{ productId: imported.id, variantId: oldVariantId, qty: 1 }] }), /不可购买/);
  apply(state, platform, 'supplier.review', { supplierProductId: source.id, approved: true });
  const listing = state.products.find(item => item.id === imported.id);
  assert.equal(listing.status, '销售中');
  assert.equal(listing.variants[0].id, oldVariantId);
  assert.equal(listing.variants[0].price, 5720);
  assert.equal(listing.variants[2].label, '3m 奶白');
  assert.equal(listing.variants[2].stock, 20);
});

test('bank transfer holds split inventory and deductions, confirms once, and only then appears in settlement', () => {
  const state = createState();
  const openingPoints = state.members[0].points;
  const merchantSettlement = () => settlement(state, merchant).reduce((sum, item) => sum + item.payAmount, 0);
  const baseline = merchantSettlement();
  const source = state.supplierProducts.find(item => item.id === 'SUP-1002');
  const original = source.variants[0].stock;
  const consigned = apply(state, store, 'supplier.import', { supplierProductId: source.id });
  apply(state, buyer, 'coupon.claim', { couponId: 'CP-01' });
  const { parentId, orders } = apply(state, buyer, 'checkout.pay', {
    lines: [
      { productId: 'TW-1001', variantId: 'TW-1001-1', qty: 1 },
      { productId: consigned.id, variantId: consigned.variants[0].id, qty: 1 }
    ],
    pointDeduct: 100, payment: '对公线下转账'
  });
  const target = orders[0];
  const member = () => state.members.find(item => item.id === buyer.id);
  const siblingOrders = () => state.orders.filter(item => item.parentId === parentId);
  assert.ok(orders.every(item => item.status === '待付款' && item.transferStatus === '待提交凭证' && !item.paidAt && item.reservedStock));
  assert.equal(state.supplierProducts.find(item => item.id === source.id).variants[0].stock, original - 1);
  assert.equal(member().points, openingPoints - 100);
  assert.equal(member().coupons[0].status, '已锁定');
  assert.equal(visibleLedger(state, platform).filter(item => item.parentId === parentId).length, 0);
  assert.equal(supplierSettlement(state, platform).find(item => item.supplierId === source.supplierId), undefined);
  assert.equal(merchantSettlement(), baseline);
  assert.throws(() => apply(state, buyer, 'order.transferProof', { orderId: target.id, reference: '无效' }), /流水号/);
  assert.throws(() => apply(state, { ...buyer, id: 'zhou-minyi' }, 'order.transferProof', { orderId: target.id, reference: 'BANK-230021' }), /权限|范围/);
  apply(state, buyer, 'order.transferProof', { orderId: target.id, reference: 'BANK-230021' });
  assert.ok(siblingOrders().every(item => item.transferStatus === '待审核'));
  assert.throws(() => apply(state, buyer, 'order.cancel', { orderId: target.id }), /审核/);
  assert.throws(() => apply(state, store, 'order.transferReview', { orderId: target.id, approved: true }), /权限/);
  apply(state, platform, 'order.transferReview', { orderId: target.id, approved: false, reason: '请核对流水号' });
  assert.ok(siblingOrders().every(item => item.transferStatus === '已驳回' && item.transferReason === '请核对流水号'));
  apply(state, buyer, 'order.transferProof', { orderId: target.id, reference: 'BANK-230022' });
  apply(state, platform, 'order.transferReview', { orderId: target.id, approved: true });
  assert.ok(siblingOrders().every(item => item.status === '待发货' && item.transferStatus === '已核验' && item.paidAt && !item.reservedStock));
  assert.throws(() => apply(state, platform, 'order.transferReview', { orderId: target.id, approved: true }), /审核|核验/);
  assert.equal(member().coupons[0].status, '已使用');
  assert.equal(visibleLedger(state, platform).filter(item => item.parentId === parentId).length, 2);
  assert.equal(supplierSettlement(state, platform).find(item => item.supplierId === source.supplierId).soldQty, 1);
  assert.ok(merchantSettlement() > baseline);
  const repeated = apply(state, buyer, 'checkout.pay', {
    lines: [{ productId: 'TW-1001', variantId: 'TW-1001-1', qty: 1 }], payment: '线下转账'
  });
  assert.throws(() => apply(state, buyer, 'order.transferProof', {
    orderId: repeated.orders[0].id, reference: 'bank-230022'
  }), /重复|已提交/);
});

test('cancelling held siblings returns each stock and points, and only releases a shared coupon once', () => {
  const state = createState();
  const openingPoints = state.members[0].points;
  const source = state.supplierProducts.find(item => item.id === 'SUP-1002');
  const original = source.variants[0].stock;
  const consigned = apply(state, store, 'supplier.import', { supplierProductId: source.id });
  apply(state, buyer, 'coupon.claim', { couponId: 'CP-01' });
  const { orders, parentId } = apply(state, buyer, 'checkout.pay', {
    lines: [
      { productId: 'TW-1001', variantId: 'TW-1001-1', qty: 1 },
      { productId: consigned.id, variantId: consigned.variants[0].id, qty: 1 }
    ],
    pointDeduct: 100, payment: '线下转账'
  });
  const [first, second] = orders;
  const member = () => state.members.find(item => item.id === buyer.id);
  apply(state, buyer, 'order.cancel', { orderId: first.id });
  assert.equal(member().points, openingPoints - 100 + first.pointDeduct);
  assert.equal(member().coupons[0].status, '已锁定');
  apply(state, buyer, 'order.cancel', { orderId: second.id });
  assert.equal(member().points, openingPoints);
  assert.equal(member().coupons[0].status, '可用');
  assert.equal(state.supplierProducts.find(item => item.id === source.id).variants[0].stock, original);
  assert.throws(() => apply(state, buyer, 'order.cancel', { orderId: second.id }), /待付款/);
  assert.equal(visibleLedger(state, platform).filter(item => item.parentId === parentId).length, 0);
});

