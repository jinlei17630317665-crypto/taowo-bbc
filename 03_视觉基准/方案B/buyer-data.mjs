export const buyerStorageKey = 'taowo-bbc-buyer-v1';
export const demoMember = { id: 'lin-jiacheng', name: '林嘉诚', level: 'SVIP' };

export const groups = [
  { id: 'digital', name: '数码3C' },
  { id: 'home', name: '品质家居' },
  { id: 'care', name: '植萃个护' },
  { id: 'food', name: '臻选食品' }
];

export const shops = [
  { id: 'self', merchantId: 'taowo', name: '韬沃严选自营店', district: '徐汇区', address: '徐汇区桂平路555号', distance: 2.1, hours: '09:30–21:00', pickup: true, delivery: true, freight: 6, freeOver: 99, promoAt: 399, reduction: 30, category: 'digital' },
  { id: 'flagship', merchantId: 'huadong', name: '韬沃严选1号旗舰店', district: '闵行区', address: '闵行区莲花路1555号', distance: 3.8, hours: '10:00–21:30', pickup: true, delivery: true, freight: 8, freeOver: 129, promoAt: 149, reduction: 15, category: 'home' },
  { id: 'jingan', merchantId: 'huadong', name: '云栖静安体验店', district: '静安区', address: '静安区万航渡路50号', distance: 5.4, hours: '10:00–21:00', pickup: true, delivery: true, freight: 8, freeOver: 129, promoAt: 199, reduction: 15, category: 'home' },
  { id: 'qingyan', merchantId: 'qingyan', name: '清研个护专营店', district: '长宁区', address: '长宁区长宁路1018号', distance: 4.6, hours: '10:00–21:30', pickup: true, delivery: true, freight: 6, freeOver: 89, promoAt: 119, reduction: 10, category: 'care' },
  { id: 'hewei', merchantId: 'hewei', name: '禾味长三角冷链仓店', district: '松江区', address: '松江区九新公路1005号', distance: 13.2, hours: '08:30–18:00', pickup: false, delivery: true, freight: 12, freeOver: 139, promoAt: 159, reduction: 12, category: 'food' },
  { id: 'community', merchantId: 'hewei', name: '禾味社区优选店', district: '徐汇区', address: '徐汇区田林路140号', distance: 1.3, hours: '08:00–20:00', pickup: true, delivery: true, freight: 6, freeOver: 89, promoAt: 109, reduction: 8, category: 'food' }
];

const assortment = [
  ['d-headphones', '头戴式无线降噪耳机', '漫音', 'digital', 'self', 1, 399, 27, 183, '包耳式设计，支持无线和有线连接。', ['午夜蓝', '暖沙色']],
  ['d-earbuds', '降噪真无线耳机', '漫音', 'digital', 'self', 2, 259, 48, 290, '通勤降噪与通透模式，配充电盒。', ['雾白', '岩灰']],
  ['d-keyboard', '低轴无线机械键盘', '岸线', 'digital', 'self', 3, 289, 19, 156, '紧凑布局，支持蓝牙及接收器切换。', ['奶白 · 茶轴', '雾蓝 · 红轴']],
  ['d-speaker', '便携蓝牙音箱', '野声', 'digital', 'self', 4, 149, 76, 410, '带织物挂绳，支持 USB-C 充电。', ['苔绿', '砂灰']],
  ['d-earbuds-lite', '半入耳通勤蓝牙耳机', '漫音', 'digital', 'self', 2, 129, 44, 231, '轻量半入耳结构，双设备连接。', ['雾白', '云灰']],
  ['d-travel-speaker', '双单元户外便携音箱', '野声', 'digital', 'self', 4, 229, 36, 242, '适合露营与桌面低音量播放。', ['苔绿', '炭灰']],
  ['d-keypad', '紧凑无线办公键盘', '岸线', 'digital', 'self', 3, 109, 8, 79, '紧凑键位，适合移动办公。', ['奶白', '青灰']],
  ['h-lamp', '暖光雪花石台灯', '云栖', 'home', 'flagship', 5, 169, 24, 195, '半透灯罩柔化暖光，旋钮连续调光。', ['暖白', '暖白 · 加高']],
  ['h-mug', '手感釉陶瓷马克杯', '云栖', 'home', 'flagship', 7, 49, 69, 316, '浮釉陶瓷，适合咖啡和热茶。', ['340mL 青瓷绿', '420mL 燕麦白']],
  ['h-throw', '亲肤针织沙发毯', '栖白', 'home', 'jingan', 6, 129, 30, 142, '轻柔混纺纹理，适合沙发休息与午睡。', ['130×170cm', '150×200cm']],
  ['h-carafe', '耐热玻璃冷泡壶', '栖白', 'home', 'jingan', 8, 79, 18, 96, '带滤网的玻璃壶，适合冷泡茶。', ['750mL', '1L']],
  ['h-ceramic-set', '叠放釉面早餐杯组', '云栖', 'home', 'flagship', 7, 99, 44, 115, '成组好收纳，适合家庭日常早餐。', ['2 只装', '4 只装']],
  ['h-table-lamp', '床头柔光小台灯', '云栖', 'home', 'flagship', 5, 139, 33, 78, '半透灯罩柔化光线，适合床头和小边几。', ['暖白', '米杏色']],
  ['h-soft-throw', '短绒小憩披毯', '栖白', 'home', 'jingan', 6, 89, 19, 127, '轻量短绒，适合空调房和办公椅。', ['100×150cm', '120×170cm']],
  ['c-wash', '迷迭香净润沐浴露', '清研', 'care', 'qingyan', 9, 69, 63, 363, '清新草木香，提供日常沐浴规格。', ['300mL', '500mL']],
  ['c-handcream', '玫瑰润手霜', '清研', 'care', 'qingyan', 10, 42, 68, 248, '便携规格，适合日常洗手后使用。', ['45g', '80g']],
  ['c-toothbrush', '便携声波电动牙刷', '清研', 'care', 'qingyan', 11, 129, 38, 198, '两档振动，配便携防护盖。', ['白色 · 单刷头', '白色 · 三刷头']],
  ['c-cleanser', '燕麦植物氨基酸洁面泡沫', '本植', 'care', 'qingyan', 12, 79, 44, 170, '按压即出细密泡沫，适合日常清洁。', ['150mL', '240mL']],
  ['c-handwash', '柑橘净手洗手液', '清研', 'care', 'qingyan', 9, 38, 72, 185, '带泵设计，适合厨卫台面。', ['280mL', '450mL 补充装']],
  ['c-cleanser-mild', '低香柔润洁面乳', '本植', 'care', 'qingyan', 12, 108, 22, 82, '乳状质地，按压瓶日常使用。', ['180mL', '300mL']],
  ['c-handcream-rich', '乳木果润手霜', '本植', 'care', 'qingyan', 10, 54, 34, 111, '丰润质地，适合手部干燥时补涂。', ['45g', '80g']],
  ['f-coffee', '日晒中焙拼配咖啡豆', '禾味', 'food', 'community', 13, 68, 58, 266, '坚果与焦糖香调，适合手冲或意式。', ['200g', '500g']],
  ['f-tea', '金桂滇红袋泡茶', '禾味', 'food', 'community', 14, 58, 48, 98, '带熟果香调，适合办公随手冲泡。', ['10 袋装', '20 袋装']],
  ['f-nuts', '轻焙每日混合坚果', '禾味', 'food', 'hewei', 15, 59, 87, 325, '含扁桃仁、腰果和核桃仁。', ['250g', '500g']],
  ['f-granola', '蜂蜜燕麦脆谷物', '朝禾', 'food', 'community', 16, 45, 63, 203, '混合烘烤燕麦与果干，可搭配牛奶。', ['350g', '650g']],
  ['f-coffee-estate', '单一产区浅焙咖啡豆', '禾味', 'food', 'community', 13, 88, 48, 98, '明亮柑橘香调，适合手冲。', ['200g', '400g']],
  ['f-nuts-almond', '原味烘焙扁桃仁', '朝禾', 'food', 'hewei', 15, 52, 33, 108, '配料为扁桃仁，密封罐装。', ['180g', '320g']],
  ['f-granola-cocoa', '可可烤燕麦脆', '朝禾', 'food', 'community', 16, 48, 16, 120, '可可与烤燕麦混合，适合搭配牛奶。', ['300g', '600g']]
];

export const products = assortment.map(([id, name, brand, category, shopId, asset, price, stock, sold, description, specs]) => ({
  id, name, brand, category, shopId, price, sold, description, status: '销售中',
  image: `assets/product-${String(asset).padStart(2, '0')}.webp`,
  variants: specs.map((label, index) => ({
    id: `${id}-${index + 1}`, name: label, price: price + (index === 0 ? 0 : Math.round(price * .18)),
    stock: index === 0 ? stock : Math.floor(stock * .6)
  }))
}));

export const coupons = [
  { id: 'platform-20', name: '全场满 159 减 20', threshold: 159, discount: 20, shopId: null, active: true },
  { id: 'home-10', name: '旗舰店满 129 减 10', threshold: 129, discount: 10, shopId: 'flagship', active: true },
  { id: 'care-8', name: '个护满 89 减 8', threshold: 89, discount: 8, shopId: 'qingyan', active: true }
];

const timedOffers = new Map([['d-earbuds', 20], ['h-lamp', 10], ['c-handcream', 5], ['f-coffee', 8]]);

export const fulfillmentNames = { delivery: '送货上门', pickup: '到店自提' };
export const money = value => `¥${Number(value).toFixed(2)}`;
const cents = value => Math.round(Number(value) * 100);
const yuan = value => value / 100;

function seedOrders() {
  const statuses = ['待付款', '待发货', '待收货', '已完成', '已取消', '已关闭（售后完成）'];
  return Array.from({ length: 32 }, (_, index) => {
    const product = products[index % products.length];
    const shop = shops.find(item => item.id === product.shopId);
    const variant = product.variants[index % product.variants.length];
    const qty = 1 + index % 3;
    const status = statuses[index % statuses.length];
    const goodsSubtotal = variant.price * qty;
    const fulfillment = (shop.pickup && index % 4 === 0) ? 'pickup' : 'delivery';
    const freightAmount = fulfillment === 'delivery' && goodsSubtotal < shop.freeOver ? shop.freight : 0;
    const refundedAmount = status === '已关闭（售后完成）' ? goodsSubtotal + freightAmount : 0;
    return {
      id: `TW${24120051 + index}-01`, parentId: `TW${24120051 + index}`, shopId: shop.id, shopName: shop.name,
      merchantId: shop.merchantId, buyerId: index < 4 ? demoMember.id : `member-${101 + index}`,
      createdAt: new Date(Date.now() - (Math.floor(index / 3) * 24 + index % 3 + 1) * 3600000).toISOString(),
      items: [{ sku: variant.id, productId: product.id, name: product.name, variantName: variant.name, qty, unitPrice: variant.price }],
      fulfillment, address: fulfillment === 'pickup' ? shop.address : '上海市徐汇区桂平路555号',
      goodsSubtotal, promoDiscount: 0, couponDiscount: 0, pointDeduct: 0, freightAmount,
      payAmount: goodsSubtotal + freightAmount, refundedAmount, status, channel: index % 2 ? 'pc' : 'h5',
      ...(status === '待收货' ? { tracking: { company: '顺丰速运', number: `SF24301852${index + 10}` } } : {}),
      ...(status === '已关闭（售后完成）' ? { afterSale: { type: '仅退款', status: '退款完成', reason: '商品信息与实际不符' } } : {}),
      ...([2, 8].includes(index) ? { afterSale: { type: index === 2 ? '仅退款' : '退货退款', status: '待审核', reason: index === 2 ? '收到的颜色与订单不符' : '收到的杯面有破损' } } : {})
    };
  });
}

export function initialBuyerState() {
  return {
    orders: seedOrders(), cart: [], claimed: [], memberId: null, selectedShop: null,
    fulfillment: {}, stock: {}, points: 520, favorites: [], publishedProducts: [], usedCoupons: [],
    saleEndsAt: Date.now() + 72 * 3600000
  };
}

export function readBuyerState() {
  try {
    return { ...initialBuyerState(), ...JSON.parse(globalThis.localStorage?.getItem(buyerStorageKey) || '{}') };
  } catch {
    return initialBuyerState();
  }
}

export function getShops(state) {
  return [...new Map([...shops, ...(state.shops || [])].map(shop => [shop.id, shop])).values()];
}

export function getProducts(state) {
  const offerActive = state.saleEndsAt > Date.now();
  return [...new Map([...products, ...(state.publishedProducts || [])].map(item => [item.id, item])).values()]
    .filter(item => item.status === '销售中' && Array.isArray(item.variants) && item.variants.length)
    .map(item => {
      const discount = offerActive ? timedOffers.get(item.id) : 0;
      if (!discount) return item;
      return {
        ...item, price: item.price - discount, regularPrice: item.price,
        variants: item.variants.map(variant => ({
          ...variant, price: variant.price - discount, regularPrice: variant.price
        }))
      };
    });
}

export function getCoupons(state) {
  return [...new Map([...coupons, ...(state.coupons || [])].map(item => [item.id, item])).values()]
    .filter(item => item.active !== false);
}

export function stockFor(state, variant) {
  return Math.max(0, state.stock[variant.id] ?? variant.stock);
}

export function cartLines(state) {
  const lookup = new Map(getProducts(state).flatMap(product => product.variants.map(variant => [variant.id, { product, variant }])));
  return state.cart.map(item => ({ ...item, ...lookup.get(item.variantId) }));
}

export function calculateCheckout(state, quickLine = null) {
  const rows = quickLine ? cartLines({ ...state, cart: [quickLine] }) : cartLines(state).filter(item => item.selected !== false);
  const shopIndex = new Map(getShops(state).map(shop => [shop.id, shop]));
  const grouped = new Map();
  const unavailable = [];
  for (const item of rows) {
    const shop = shopIndex.get(item.product?.shopId);
    if (!shop || !item.variant || !Number.isInteger(item.qty) || item.qty < 1 || item.qty > stockFor(state, item.variant)) {
      unavailable.push(item.variantId);
      continue;
    }
    const group = grouped.get(shop.id) || { shop, items: [], goods: 0 };
    group.items.push(item);
    group.goods += cents(item.variant.price) * item.qty;
    grouped.set(shop.id, group);
  }
  const availableCoupons = getCoupons(state).filter(coupon => state.claimed.includes(coupon.id) && !state.usedCoupons.includes(coupon.id));
  const shopGroups = [...grouped.values()].map(group => {
    const { shop, goods } = group;
    const promo = goods >= cents(shop.promoAt) ? Math.min(goods, cents(shop.reduction)) : 0;
    const coupon = availableCoupons.filter(item => item.shopId === shop.id && goods >= cents(item.threshold))
      .sort((a, b) => b.discount - a.discount)[0];
    const shopDiscount = coupon ? Math.min(goods - promo, cents(coupon.discount)) : 0;
    const fulfillment = shop.pickup && state.fulfillment[shop.id] === 'pickup' ? 'pickup' : 'delivery';
    const freight = fulfillment === 'delivery' && goods < cents(shop.freeOver) ? cents(shop.freight) : 0;
    return { ...group, promo, shopDiscount, freight, fulfillment, applied: shopDiscount ? [coupon.id] : [] };
  });
  const goodsSubtotal = shopGroups.reduce((sum, group) => sum + group.goods, 0);
  const platformCoupon = availableCoupons.filter(item => !item.shopId && goodsSubtotal >= cents(item.threshold))
    .sort((a, b) => b.discount - a.discount)[0];
  const remainingGoods = shopGroups.reduce((sum, group) => sum + group.goods - group.promo - group.shopDiscount, 0);
  let unallocatedDiscount = platformCoupon ? Math.min(remainingGoods, cents(platformCoupon.discount)) : 0;
  let remainingWeight = remainingGoods;
  const shopResults = shopGroups.map(group => {
    const weight = group.goods - group.promo - group.shopDiscount;
    const platformDiscount = remainingWeight ? Math.min(weight, Math.round(unallocatedDiscount * weight / remainingWeight)) : 0;
    unallocatedDiscount -= platformDiscount;
    remainingWeight -= weight;
    const couponDiscount = group.shopDiscount + platformDiscount;
    const payAmount = Math.max(0, group.goods - group.promo - couponDiscount) + group.freight;
    return {
      shop: group.shop, items: group.items, fulfillment: group.fulfillment,
      applied: platformDiscount ? [...group.applied, platformCoupon.id] : group.applied,
      goodsSubtotal: yuan(group.goods), promoDiscount: yuan(group.promo), couponDiscount: yuan(couponDiscount),
      pointDeduct: 0, freightAmount: yuan(group.freight), payAmount: yuan(payAmount)
    };
  });
  const sum = key => yuan(shopResults.reduce((total, group) => total + cents(group[key]), 0));
  return {
    shops: shopResults, goodsSubtotal: yuan(goodsSubtotal), promoDiscount: sum('promoDiscount'),
    couponDiscount: sum('couponDiscount'), freightAmount: sum('freightAmount'), payAmount: sum('payAmount'), unavailable
  };
}
