import {
  buyerStorageKey, demoMember, groups, readBuyerState, getProducts, getShops, getCoupons,
  cartLines, calculateCheckout, stockFor, money, fulfillmentNames
} from './buyer-data.mjs';

const escape = value => String(value ?? '').replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

const symbols = {
  bag: '<path d="M5 8h14l1 12H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/>',
  arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
  pin: '<path d="M19 10c0 4.5-7 10-7 10s-7-5.5-7-10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.2"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>'
};

const icon = name => '<svg class="buyer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + symbols[name] + '</svg>';
const button = (action, label, primary = false) => '<button class="btn' + (primary ? ' primary' : '') + '" type="button" data-buyer-action="' + action + '">' + label + '</button>';

export function bindStore(root) {
  if (root.dataset.buyerReady === 'true') return;
  root.dataset.buyerReady = 'true';
  const channel = root.dataset.channel === 'h5' ? 'h5' : 'pc';
  const decoration = [
    ['title', root.querySelector('[data-buyer-cms-title]')],
    ['announcement', root.querySelector('[data-buyer-cms-announcement]')]
  ].filter(([,element]) => element).map(([key,element]) => ({ key, element, original: [...element.childNodes], current: '' }));
  let data = readBuyerState();
  let filters = { query: '', category: 'all', brand: 'all', price: 'any', sort: 'default', shop: '' };
  let expanded = false;
  let view = '';
  let activeProduct = null;
  let activeVariant = null;
  let quantity = 1;
  let quickLine = null;
  let reviewedQuote = null;
  let payment = '微信支付';
  let deliveryAddress = '上海市徐汇区桂平路555号';
  let pendingMember = '';
  let lastTrigger = null;
  let noticeTimer;
  const dialog = document.createElement('dialog');
  dialog.className = 'buyer-dialog';
  dialog.setAttribute('aria-labelledby', 'buyer-dialog-title');
  root.append(dialog);
  const notice = document.createElement('div');
  notice.className = 'buyer-notice';
  notice.setAttribute('role', 'status');
  notice.hidden = true;
  root.append(notice);
  try {
    if (!JSON.parse(localStorage.getItem(buyerStorageKey) || '{}').saleEndsAt) {
      localStorage.setItem(buyerStorageKey, JSON.stringify(data));
    }
  } catch {}

  function store(change) {
    const latest = readBuyerState();
    change(latest);
    localStorage.setItem(buyerStorageKey, JSON.stringify(latest));
    data = latest;
  }

  function notify(message) {
    if (dialog.open) {
      const status = dialog.querySelector('.buyer-notice-inline');
      status.textContent = message;
      status.hidden = false;
      status.scrollIntoView({ block: 'nearest' });
      return;
    }
    notice.textContent = message;
    notice.hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { notice.hidden = true; }, 3500);
  }

  function goCatalog() {
    root.querySelector('#catalog, #h5-catalog, [data-buyer-products]')?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  function shopMarkup(shop) {
    const label = groups.find(group => group.id === shop.category)?.name || '精选门店';
    return '<button type="button" class="buyer-shop-card" data-buyer-shop="' + escape(shop.id) + '">' +
      '<span class="buyer-shop-type">' + escape(label) + '</span><strong>' + escape(shop.name) + '</strong>' +
      '<small>' + escape(shop.district) + ' · ' + escape(shop.distance) + ' km</small><span class="buyer-shop-link">浏览店内商品 ' + icon('arrow') + '</span></button>';
  }

  function productCard(product, shopIndex) {
    const visibleStock = product.variants.some(variant => stockFor(data, variant) > 0);
    const shop = shopIndex.get(product.shopId);
    return '<article class="buyer-card"><button type="button" class="buyer-card-media" data-buyer-product="' + escape(product.id) + '" aria-label="查看 ' + escape(product.name) + '">' +
      '<img src="' + escape(product.image) + '" alt="" width="320" height="320" loading="lazy" decoding="async"></button>' +
      '<div class="buyer-card-body"><p class="buyer-card-shop">' + escape(shop?.name || product.brand) + '</p>' +
      '<h3><button type="button" data-buyer-product="' + escape(product.id) + '">' + escape(product.name) + '</button></h3>' +
      '<p class="buyer-card-description">' + escape(product.description) + '</p>' +
      '<div class="buyer-card-foot"><span><strong>' + money(product.price) + '</strong><small>' + (visibleStock ? '已售 ' + escape(product.sold || 0) : '暂时缺货') + '</small></span>' +
      '<button class="buyer-card-action" type="button" aria-label="选购 ' + escape(product.name) + '" data-buyer-product="' + escape(product.id) + '">' + icon('bag') + '</button></div></div></article>';
  }

  function couponMarkup(coupon, compact = false) {
    const used = data.usedCoupons.includes(coupon.id);
    const claimed = data.claimed.includes(coupon.id);
    const caption = coupon.shopId ? '指定门店商品可用' : '适用于多门店合并结算';
    return '<article class="buyer-coupon' + (compact ? ' buyer-coupon-compact' : '') + '">' +
      '<span class="buyer-coupon-value">¥' + escape(coupon.discount) + '</span><div><strong>' + escape(coupon.name) + '</strong><p>' + caption + '</p></div>' +
      '<button class="btn' + (claimed || used ? '' : ' primary') + '" type="button" data-buyer-claim="' + escape(coupon.id) + '"' + (claimed || used ? ' disabled' : '') + '>' + (used ? '已使用' : claimed ? '已领取' : '领取') + '</button></article>';
  }

  function featuredOrder(items) {
    const groupRows = groups.map(group => items.filter(item => item.category === group.id));
    const longest = Math.max(0, ...groupRows.map(rows => rows.length));
    return Array.from({ length: longest }, (_, index) => groupRows.map(rows => rows[index]).filter(Boolean)).flat();
  }

  function renderCatalogue() {
    for (const field of decoration) {
      const stored = data.appearance?.[channel]?.[field.key];
      const value = typeof stored === 'string' ? stored.trim() : '';
      if (value === field.current) continue;
      if (value) field.element.textContent = value;
      else field.element.replaceChildren(...field.original);
      field.current = value;
    }
    const shopItems = getShops(data);
    const shopIndex = new Map(shopItems.map(shop => [shop.id, shop]));
    let catalogue = getProducts(data).filter(product => shopIndex.has(product.shopId));
    const scoped = catalogue.filter(product => (filters.category === 'all' || product.category === filters.category) &&
      (!filters.shop || product.shopId === filters.shop));
    const brands = [...new Set(scoped.map(product => product.brand))].sort((a, b) => a.localeCompare(b, 'zh-CN'));
    if (!brands.includes(filters.brand)) filters.brand = 'all';
    const query = filters.query.toLowerCase();
    catalogue = scoped.filter(product => {
      if (filters.brand !== 'all' && filters.brand !== product.brand) return false;
      if (query && ![product.name, product.brand, product.description, product.id, shopIndex.get(product.shopId)?.name].join(' ').toLowerCase().includes(query)) return false;
      if (filters.price === 'under50') return product.price < 50;
      if (filters.price === '50to100') return product.price >= 50 && product.price <= 100;
      if (filters.price === 'over100') return product.price > 100;
      return true;
    });
    if (filters.sort === 'popular') catalogue.sort((a, b) => b.sold - a.sold);
    else if (filters.sort === 'price-asc') catalogue.sort((a, b) => a.price - b.price);
    else if (filters.sort === 'price-desc') catalogue.sort((a, b) => b.price - a.price);
    else if (filters.category === 'all') catalogue = featuredOrder(catalogue);

    const chips = (items, type, selected) => items.map(({ id, name }) =>
      '<button class="buyer-chip" type="button" data-buyer-' + type + '="' + escape(id) + '" aria-pressed="' + (id === selected) + '">' + escape(name) + '</button>').join('');
    for (const mount of root.querySelectorAll('[data-buyer-categories]')) {
      mount.innerHTML = chips([{ id: 'all', name: '全部' }, ...groups], 'category', filters.category);
    }
    for (const mount of root.querySelectorAll('[data-buyer-brands]')) {
      mount.innerHTML = chips([{ id: 'all', name: '全部品牌' }, ...brands.map(name => ({ id: name, name }))], 'brand', filters.brand);
    }
    for (const mount of root.querySelectorAll('[data-buyer-count]')) {
      const shop = shopIndex.get(filters.shop)?.name;
      mount.textContent = (shop ? shop + ' · ' : '') + '共 ' + catalogue.length + ' 件商品';
    }
    for (const mount of root.querySelectorAll('[data-buyer-products]')) {
      const defaultLimit = Number(mount.dataset.limit || (channel === 'h5' ? 4 : catalogue.length));
      const compact = !expanded && !query && filters.category === 'all' && filters.brand === 'all' && filters.price === 'any' && !filters.shop && filters.sort === 'default';
      const visible = compact ? catalogue.slice(0, defaultLimit) : catalogue;
      mount.innerHTML = visible.length ? visible.map(product => productCard(product, shopIndex)).join('') +
        (visible.length < catalogue.length ? '<div class="buyer-all-products">' + button('more', '查看更多商品 ' + icon('arrow')) + '</div>' : '') :
        '<div class="buyer-empty"><h3>暂未找到匹配商品</h3><p>换个关键词，或清除分类和价格筛选。</p>' + button('clear', '清除筛选') + '</div>';
    }
    for (const mount of root.querySelectorAll('[data-buyer-featured]')) {
      const saleIds = ['d-earbuds', 'h-lamp', 'c-handcream', 'f-coffee'];
      const index = new Map(getProducts(data).filter(product => product.regularPrice).map(product => [product.id, product]));
      const visible = saleIds.slice(0, Number(mount.dataset.limit || saleIds.length)).map(id => index.get(id)).filter(Boolean);
      mount.innerHTML = visible.map(product =>
        '<button class="buyer-deal" type="button" data-buyer-product="' + escape(product.id) + '"><img src="' + escape(product.image) +
        '" alt="" width="120" height="120" loading="lazy"><span>' + escape(product.name) + '</span><strong>' + money(product.price) +
        ' <s>' + money(product.regularPrice) + '</s></strong></button>'
      ).join('') || '<p>本场特惠已结束，可前往领券中心。</p>';
    }
    for (const mount of root.querySelectorAll('[data-buyer-sale-end]')) {
      const remaining = data.saleEndsAt - Date.now();
      const hours = Math.ceil(remaining / 3600000);
      mount.textContent = hours > 0 ? '约 ' + hours + ' 小时后结束' : '本场已结束';
    }
    for (const mount of root.querySelectorAll('[data-buyer-shops]')) {
      const featured = Number(mount.dataset.limit) > 0;
      const unique = [...new Map([...shopItems].reverse().map(shop => [shop.category, shop])).values()].reverse();
      mount.innerHTML = (featured ? unique.slice(0, Number(mount.dataset.limit)) : shopItems).map(shopMarkup).join('');
    }
    for (const mount of root.querySelectorAll('[data-buyer-coupons]')) mount.innerHTML = getCoupons(data).map(coupon => couponMarkup(coupon, true)).join('');
    for (const mount of root.querySelectorAll('[data-buyer-cart-count]')) {
      const count = data.memberId === demoMember.id ? data.cart.reduce((sum, row) => sum + row.qty, 0) : 0;
      mount.textContent = channel === 'h5' && !count ? '' : String(count);
    }
    for (const picker of root.querySelectorAll('[data-buyer-price]')) picker.value = filters.price;
    for (const picker of root.querySelectorAll('[data-buyer-sort]')) picker.value = filters.sort;
  }

  function setDialog(title, body, footer = '') {
    const opening = !dialog.open;
    dialog.innerHTML = '<header class="buyer-dialog-head"><h2 id="buyer-dialog-title">' + title + '</h2><button class="buyer-dialog-close" type="button" data-buyer-action="close" aria-label="关闭">' + icon('close') + '</button></header>' +
      '<div class="buyer-dialog-content">' + body + '<p class="buyer-notice-inline" role="status" hidden></p></div>' +
      (footer ? '<footer class="buyer-dialog-foot">' + footer + '</footer>' : '');
    if (opening) dialog.showModal();
  }

  function requireMember(next) {
    if (data.memberId === demoMember.id) return false;
    pendingMember = next;
    view = 'guest';
    setDialog('进入会员商城', '<p>使用林嘉诚的展示会员资料继续。购物车、优惠券与订单会保存在当前浏览器。</p>',
      button('login', '使用展示会员继续', true));
    return true;
  }

  function showProduct(id, preserve = false) {
    const product = getProducts(data).find(item => item.id === id);
    const shop = getShops(data).find(item => item.id === product?.shopId);
    if (!product || !shop) {
      notify('商品暂不可购买，请返回商品列表。');
      return;
    }
    view = 'product';
    if (!preserve || activeProduct !== id) {
      activeProduct = id;
      activeVariant = product.variants.find(variant => stockFor(data, variant) > 0)?.id || product.variants[0].id;
      quantity = 1;
    }
    const variant = product.variants.find(item => item.id === activeVariant) || product.variants[0];
    const stock = stockFor(data, variant);
    quantity = Math.max(1, Math.min(stock || 1, quantity));
    const variants = product.variants.map(item => '<button type="button" class="buyer-chip" data-buyer-variant="' + escape(item.id) +
      '" aria-pressed="' + (variant.id === item.id) + '"' + (stockFor(data, item) ? '' : ' disabled') + '>' + escape(item.name) + '</button>').join('');
    const description = '<div class="buyer-product-detail"><img class="buyer-detail-photo" src="' + escape(product.image) + '" width="420" height="420" alt="">' +
      '<div class="buyer-detail-description"><p class="buyer-details-shop">' + escape(shop.name) + '</p><p>' + escape(product.description) + '</p><div class="buyer-detail-price"><strong>' +
      money(variant.price) + '</strong>' + (variant.regularPrice ? '<s>' + money(variant.regularPrice) + '</s>' : '') +
      '<small>' + (stock ? '库存 ' + stock + ' 件' : '当前规格缺货') + '</small></div><div class="buyer-options"><strong>规格</strong><div>' + variants +
      '</div></div><div class="buyer-options"><label for="buyer-detail-qty">数量</label><input type="number" id="buyer-detail-qty" min="1" max="' + Math.max(1, stock) + '" step="1" value="' + quantity +
      '"' + (stock ? '' : ' disabled') + '></div><p class="buyer-details-shop">' + (shop.pickup ? '到店自提 · ' : '') + '满 ' + escape(shop.freeOver) + ' 元免配送费</p></div></div>';
    const purchase = stock ? button('add', '加入购物车') + button('buy', '立即购买', true) : '<button class="btn" type="button" disabled>暂时缺货</button>';
    setDialog(escape(product.name), description, button('coupons', '查看优惠券') + purchase);
  }

  function showCoupons() {
    view = 'coupons';
    const cards = getCoupons(data);
    setDialog('领券中心', cards.map(coupon => couponMarkup(coupon)).join('') || '<p>当前暂无可领取优惠券。</p>',
      (activeProduct ? button('product-back', '返回商品') : '') + button('cart', '查看购物车'));
  }

  function claim(id) {
    const coupon = getCoupons(data).find(item => item.id === id);
    if (!coupon) return;
    if (requireMember('claim:' + id)) return;
    if (data.claimed.includes(id) || data.usedCoupons.includes(id)) return;
    store(state => { state.claimed.push(id); });
    renderCatalogue();
    showCoupons();
    notify('已领券，满足条件时结算自动使用。');
  }

  function showShops() {
    view = 'shops';
    const items = [...getShops(data)].sort((a, b) => a.distance - b.distance);
    setDialog('附近门店', '<p class="buyer-sheet-intro">以上海徐汇为参照，按距离查看可选门店。</p><div class="buyer-nearby">' + items.map(shop =>
      '<article><div><strong>' + icon('pin') + escape(shop.name) + '</strong><p>' + escape(shop.distance) + ' km · ' + escape(shop.address) + '</p><small>' +
      escape(shop.hours) + ' · ' + (shop.pickup ? '可到店自提、送货上门' : '仅配送') + '</small></div>' +
      '<button class="btn" type="button" data-buyer-shop="' + escape(shop.id) + '">进店逛逛</button></article>').join('') + '</div>');
  }

  function changeCart(variantId, delta) {
    const row = cartLines(data).find(item => item.variantId === variantId);
    if (delta > 0 && (!row?.variant || row.qty + delta > stockFor(data, row.variant))) {
      notify('该规格的可用库存不足。');
      return;
    }
    store(state => {
      const item = state.cart.find(entry => entry.variantId === variantId);
      if (!item) return;
      item.qty += delta;
      if (item.qty < 1) state.cart = state.cart.filter(entry => entry.variantId !== variantId);
    });
    renderCatalogue();
    showCart();
  }

  function showCart() {
    if (requireMember('cart')) return;
    view = 'cart';
    quickLine = null;
    const items = cartLines(data);
    const quote = calculateCheckout(data);
    const shops = getShops(data);
    const index = new Map(shops.map(shop => [shop.id, shop]));
    const group = new Map();
    for (const item of items) {
      const key = item.product?.shopId || '';
      if (!group.has(key)) group.set(key, []);
      group.get(key).push(item);
    }
    const rows = [...group].map(([shopId, lines]) => '<section class="buyer-order-shop"><h3>' + escape(index.get(shopId)?.name || '已下架商品') + '</h3>' + lines.map(item => {
      const name = item.product?.name || '商品已下架';
      const label = escape(name);
      const id = escape(item.variantId);
      return '<article class="buyer-cart-row"><input type="checkbox" aria-label="结算 ' + label + '" data-buyer-check="' + id + '"' + (item.selected === false ? '' : ' checked') + (item.variant ? '' : ' disabled') + '>' +
        (item.product ? '<img src="' + escape(item.product.image) + '" width="64" height="64" alt="">' : '') +
        '<div><strong>' + label + '</strong><small>' + escape(item.variant?.name || '请移出购物车') + '</small></div>' +
        (item.variant ? '<span class="buyer-line-price">' + money(item.variant.price * item.qty) + '</span><div class="buyer-stepper">' +
          '<button type="button" data-buyer-adjust="' + id + '" data-delta="-1" aria-label="减少 ' + label + ' 数量">−</button><span>' + item.qty + '</span>' +
          '<button type="button" data-buyer-adjust="' + id + '" data-delta="1" aria-label="增加 ' + label + ' 数量">+</button></div>' : '') +
        '<button type="button" class="buyer-link" data-buyer-remove="' + id + '">移除</button></article>';
    }).join('') + '</section>').join('');
    const empty = '<div class="buyer-empty"><h3>购物车还没有商品</h3><p>挑选所需商品和规格后，即可按门店结算。</p></div>';
    setDialog('购物车', rows || empty, items.length ?
      '<span class="buyer-total">预估合计 <strong>' + money(quote.payAmount) + '</strong></span>' +
      (!quote.shops.length || quote.unavailable.length ? '<button class="btn" type="button" disabled>去结算</button>' : button('checkout', '去结算', true)) :
      button('browse', '继续选购', true));
  }

  function addProduct(buyNow) {
    const product = getProducts(data).find(item => item.id === activeProduct);
    const variant = product?.variants.find(item => item.id === activeVariant);
    if (!variant) return;
    if (requireMember(buyNow ? 'buy' : 'add')) return;
    const input = dialog.querySelector('#buyer-detail-qty');
    if (input) quantity = Number(input.value);
    if (!Number.isInteger(quantity) || quantity < 1) {
      notify('请输入大于 0 的整数数量。');
      return;
    }
    const existing = data.cart.find(item => item.variantId === variant.id)?.qty || 0;
    if (quantity + (buyNow ? 0 : existing) > stockFor(data, variant)) {
      notify('该规格的可用库存不足，请调整数量。');
      return;
    }
    if (buyNow) {
      quickLine = { variantId: variant.id, qty: quantity };
      showCheckout();
      return;
    }
    store(state => {
      const row = state.cart.find(item => item.variantId === variant.id);
      if (row) { row.qty += quantity; row.selected = true; }
      else state.cart.push({ variantId: variant.id, qty: quantity, selected: true });
    });
    renderCatalogue();
    showProduct(activeProduct, true);
    notify('商品已加入购物车。');
  }

  function totalsMarkup(quote) {
    return '<dl class="buyer-totals"><div><dt>商品小计</dt><dd>' + money(quote.goodsSubtotal) +
      '</dd></div><div><dt>门店满减</dt><dd>−' + money(quote.promoDiscount) + '</dd></div><div><dt>优惠券</dt><dd>−' + money(quote.couponDiscount) +
      '</dd></div><div><dt>配送费</dt><dd>' + money(quote.freightAmount) + '</dd></div><div class="buyer-totals-final"><dt>合计应付</dt><dd>' + money(quote.payAmount) + '</dd></div></dl>';
  }

  function showCheckout() {
    if (requireMember('checkout')) return;
    view = 'checkout';
    const quote = calculateCheckout(data, quickLine);
    reviewedQuote = quote;
    if (quote.unavailable.length || !quote.shops.length) {
      setDialog('核对订单', '<p>所选商品库存有变或已下架，请核对购物车。</p>', button('cart', '返回购物车', true));
      return;
    }
    const hasDelivery = quote.shops.some(group => group.fulfillment === 'delivery');
    const rows = quote.shops.map(({ shop, items, fulfillment, freightAmount }) =>
      '<section class="buyer-order-shop"><div class="buyer-section-heading"><h3>' + escape(shop.name) + '</h3><label>履约方式 <select data-buyer-fulfillment="' + escape(shop.id) +
      '"><option value="delivery">送货上门</option>' + (shop.pickup ? '<option value="pickup"' + (fulfillment === 'pickup' ? ' selected' : '') + '>到店自提</option>' : '') +
      '</select></label></div><ul>' + items.map(item => '<li><span>' + escape(item.product.name) + ' · ' + escape(item.variant.name) + ' × ' + item.qty + '</span><strong>' +
      money(item.variant.price * item.qty) + '</strong></li>').join('') + '</ul><p>' + (fulfillment === 'pickup' ? '自提地址 · ' + escape(shop.address) : '配送费 ' + money(freightAmount)) + '</p></section>'
    ).join('');
    setDialog('核对订单', '<p class="buyer-sheet-intro">共 ' + quote.shops.length + ' 家门店，付款后分别履约。</p>' + rows +
      (hasDelivery ? '<label class="buyer-field">收货地址<input type="text" data-buyer-address required maxlength="80" value="' + escape(deliveryAddress) + '"></label>' : '') +
      '<label class="buyer-field">模拟支付方式<select data-buyer-payment>' + ['微信支付', '支付宝', '线下转账'].map(option => '<option' +
      (payment === option ? ' selected' : '') + '>' + option + '</option>').join('') + '</select></label>' + totalsMarkup(quote),
      button(quickLine ? 'product-back' : 'cart', quickLine ? '返回商品' : '返回购物车') + button('pay', '模拟付款 ' + money(quote.payAmount), true));
  }

  async function submitOrder() {
    if (view !== 'checkout') return;
    const address = dialog.querySelector('[data-buyer-address]');
    if (address && !address.value.trim()) {
      address.setCustomValidity('请填写收货地址。');
      address.reportValidity();
      return;
    }
    if (address) deliveryAddress = address.value.trim();
    const reviewed = reviewedQuote;
    const complete = () => {
      const latest = readBuyerState();
      if (latest.memberId !== demoMember.id) {
        data = latest;
        return requireMember('checkout');
      }
      const quote = calculateCheckout(latest, quickLine);
      const signature = value => JSON.stringify(value.shops.map(group => [
        group.shop.id, group.fulfillment, group.payAmount, group.items.map(item => [item.variant.id, item.qty])
      ]));
      if (!reviewed || !quote.shops.length || quote.unavailable.length || signature(quote) !== signature(reviewed)) {
        data = latest;
        showCheckout();
        notify('结算信息已更新，请重新核对后付款。');
        return;
      }
      const now = new Date();
      const parentId = 'TW' + now.getTime() + String(Math.floor(Math.random() * 90 + 10));
      const newOrders = quote.shops.map((group, index) => {
        const { shop, items, goodsSubtotal, promoDiscount, couponDiscount, pointDeduct, freightAmount, payAmount, fulfillment } = group;
        return {
          id: parentId + '-' + String(index + 1).padStart(2, '0'), parentId, buyerId: demoMember.id, shopId: shop.id,
          merchantId: shop.merchantId, shopName: shop.name, createdAt: now.toISOString(), channel, fulfillment,
          address: fulfillment === 'pickup' ? shop.address : deliveryAddress, payment, paidAt: now.toISOString(),
          goodsSubtotal, promoDiscount, couponDiscount, pointDeduct, freightAmount, payAmount, refundedAmount: 0, status: '待发货',
          items: items.map(({ product, variant, qty }) => ({ sku: variant.id, productId: product.id, name: product.name, variantName: variant.name, qty, unitPrice: variant.price }))
        };
      });
      for (const group of quote.shops) for (const { variant, qty } of group.items) latest.stock[variant.id] = stockFor(latest, variant) - qty;
      const bought = new Set(newOrders.flatMap(order => order.items.map(item => item.sku)));
      if (!quickLine) latest.cart = latest.cart.filter(item => !bought.has(item.variantId));
      latest.usedCoupons = [...new Set([...latest.usedCoupons, ...quote.shops.flatMap(group => group.applied)])];
      latest.orders = [...newOrders, ...latest.orders];
      localStorage.setItem(buyerStorageKey, JSON.stringify(latest));
      data = latest;
      quickLine = null;
      renderCatalogue();
      view = 'paid';
      setDialog('模拟付款完成', '<p>已按门店生成 ' + newOrders.length + ' 笔子订单。合计 ' + money(quote.payAmount) +
        '，各门店将分别履约。</p><ul class="buyer-paid-orders">' + newOrders.map(order =>
        '<li><span>' + escape(order.shopName) + '</span><strong>' + money(order.payAmount) + '</strong><small>' + escape(order.id) + '</small></li>').join('') +
        '</ul>', button('browse', '继续选购') + button('orders', '查看我的订单', true));
    };

    view = 'submitting';
    const submission = dialog.querySelector('[data-buyer-action=pay]');
    if (submission) submission.disabled = true;
    try {
      if (navigator.locks) await navigator.locks.request(buyerStorageKey, complete);
      else complete();
    } catch {
      data = readBuyerState();
      showCheckout();
      notify('暂未保存订单，请重试。');
    }
  }

  function showAccount() {
    if (requireMember('account')) return;
    view = 'account';
    setDialog('会员中心', '<section class="buyer-account-summary"><strong>' + demoMember.name + ' · ' + demoMember.level +
      '</strong><p>可用积分 ' + data.points + ' · 待用优惠券 ' + data.claimed.filter(id => !data.usedCoupons.includes(id)).length + ' 张</p></section>',
      button('logout', '退出会员') + button('coupons', '我的优惠券') + button('orders', '我的订单', true));
  }

  function showOrders() {
    if (requireMember('orders')) return;
    view = 'orders';
    const visible = data.orders.filter(order => order.buyerId === demoMember.id);
    setDialog('我的订单', visible.length ? '<div class="buyer-order-records">' + visible.map(order => {
      const logistics = order.tracking ? '<p>物流：' + escape(order.tracking.company) + ' ' + escape(order.tracking.number) + '</p>' : '';
      const eligible = ['待发货', '待收货', '已完成'].includes(order.status) && !order.afterSale;
      return '<article class="buyer-order-shop"><div class="buyer-section-heading"><h3>' + escape(order.shopName) + '</h3><span class="buyer-status">' + escape(order.status) +
        '</span></div><small>' + escape(order.id) + ' · ' + escape(fulfillmentNames[order.fulfillment]) + '</small><ul>' + order.items.map(item =>
          '<li><span>' + escape(item.name) + ' · ' + escape(item.variantName) + ' × ' + item.qty + '</span><strong>' + money(item.unitPrice * item.qty) + '</strong></li>').join('') +
        '</ul>' + logistics + (order.afterSale ? '<p>售后：' + escape(order.afterSale.type) + ' · ' + escape(order.afterSale.status) + '</p>' : '') +
        '<div class="buyer-order-actions"><strong>' + money(order.payAmount) + '</strong>' +
        (order.status === '待收货' && !order.afterSale ? '<button class="btn" type="button" data-buyer-receive="' + escape(order.id) + '">确认收货</button>' : '') +
        (eligible ? '<button class="btn" type="button" data-buyer-aftersale="' + escape(order.id) + '">申请售后</button>' : '') + '</div></article>';
    }).join('') + '</div>' : '<p>还没有可查看的订单。</p>', button('browse', '继续选购'));
  }

  function showAfterSale(id) {
    view = 'aftersale';
    const order = data.orders.find(item => item.id === id && item.buyerId === demoMember.id);
    if (!order || order.afterSale) { showOrders(); return; }
    setDialog('申请售后', '<form data-buyer-after-form data-order="' + escape(order.id) + '" class="buyer-after-form"><p>' + escape(order.shopName) +
      ' · ' + escape(order.id) + '</p><label class="buyer-field">服务类型<select name="type"><option>仅退款</option><option>退货退款</option></select></label>' +
      '<label class="buyer-field">申请原因<textarea name="reason" required maxlength="120" rows="3" placeholder="说明遇到的问题"></textarea></label>' +
      '<button class="btn primary" type="submit">提交申请</button></form>', button('orders', '返回订单'));
  }

  function browseShop(id) {
    if (!getShops(data).some(shop => shop.id === id)) return;
    store(state => { state.selectedShop = id; });
    filters = { ...filters, category: 'all', brand: 'all', price: 'any', query: '', shop: id };
    clearSearchInputs();
    if (dialog.open) dialog.close();
    renderCatalogue();
    goCatalog();
  }

  function clearSearchInputs() {
    for (const field of root.querySelectorAll('[data-buyer-search] input[name=query]')) field.value = filters.query;
  }

  function action(name) {
    switch (name) {
      case 'close': dialog.close(); break;
      case 'browse': dialog.close(); goCatalog(); break;
      case 'clear':
        filters = { query: '', category: 'all', brand: 'all', price: 'any', sort: 'default', shop: '' };
        if (data.selectedShop) store(state => { state.selectedShop = null; });
        expanded = false;
        clearSearchInputs();
        renderCatalogue();
        break;
      case 'more': expanded = true; renderCatalogue(); break;
      case 'shops': showShops(); break;
      case 'coupons': showCoupons(); break;
      case 'cart': showCart(); break;
      case 'checkout': showCheckout(); break;
      case 'account': showAccount(); break;
      case 'orders': showOrders(); break;
      case 'product-back': showProduct(activeProduct, true); break;
      case 'add':
      case 'buy': addProduct(name === 'buy'); break;
      case 'pay': submitOrder(); break;
      case 'logout':
        store(state => { state.memberId = null; });
        dialog.close();
        renderCatalogue();
        notify('已退出会员。');
        break;
      case 'login': {
        const next = pendingMember;
        pendingMember = '';
        store(state => { state.memberId = demoMember.id; });
        renderCatalogue();
        if (next.startsWith('claim:')) claim(next.slice(6));
        else if (next === 'add' || next === 'buy') {
          showProduct(activeProduct, true);
          addProduct(next === 'buy');
        } else action(next || 'account');
        break;
      }
    }
  }

  root.addEventListener('click', event => {
    const control = event.target.closest('[data-buyer-category],[data-buyer-brand],[data-buyer-shop],[data-buyer-product],[data-buyer-action],[data-buyer-variant],[data-buyer-claim],[data-buyer-adjust],[data-buyer-remove],[data-buyer-receive],[data-buyer-aftersale]');
    if (!control || control.disabled) return;
    const attributes = control.dataset;
    if (!dialog.open) lastTrigger = control;
    if (attributes.buyerCategory) {
      filters = { ...filters, category: attributes.buyerCategory, brand: 'all', shop: '' };
      renderCatalogue();
      queueMicrotask(() => [...root.querySelectorAll('[data-buyer-categories] [data-buyer-category]')].find(button => button.dataset.buyerCategory === filters.category)?.focus({ preventScroll: true }));
    } else if (attributes.buyerBrand) {
      filters.brand = attributes.buyerBrand;
      renderCatalogue();
      [...root.querySelectorAll('[data-buyer-brand]')].find(button => button.dataset.buyerBrand === filters.brand)?.focus({ preventScroll: true });
    } else if (attributes.buyerShop) browseShop(attributes.buyerShop);
    else if (attributes.buyerProduct) showProduct(attributes.buyerProduct);
    else if (attributes.buyerVariant) { activeVariant = attributes.buyerVariant; showProduct(activeProduct, true); }
    else if (attributes.buyerClaim) claim(attributes.buyerClaim);
    else if (attributes.buyerAdjust) changeCart(attributes.buyerAdjust, Number(attributes.delta));
    else if (attributes.buyerRemove) {
      store(state => { state.cart = state.cart.filter(item => item.variantId !== attributes.buyerRemove); });
      renderCatalogue();
      showCart();
    } else if (attributes.buyerReceive) {
      store(state => {
        const order = state.orders.find(item => item.id === attributes.buyerReceive && item.buyerId === state.memberId && item.status === '待收货' && !item.afterSale);
        if (!order) return;
        order.status = '已完成';
        state.points += Math.floor(order.payAmount);
      });
      showOrders();
    } else if (attributes.buyerAftersale) showAfterSale(attributes.buyerAftersale);
    else if (attributes.buyerAction) {
      if (control.tagName === 'A') event.preventDefault();
      action(attributes.buyerAction);
    }
  });

  root.addEventListener('submit', event => {
    if (event.target.matches('[data-buyer-search]')) {
      event.preventDefault();
      filters = { ...filters, category: 'all', brand: 'all', shop: '', query: String(new FormData(event.target).get('query') || '').trim().slice(0, 80) };
      clearSearchInputs();
      renderCatalogue();
      goCatalog();
    } else if (event.target.matches('[data-buyer-after-form]')) {
      event.preventDefault();
      const form = new FormData(event.target);
      const reason = String(form.get('reason')).trim();
      if (!reason) return;
      store(state => {
        const order = state.orders.find(item => item.id === event.target.dataset.order && item.buyerId === state.memberId);
        if (!order || order.afterSale || !['待发货', '待收货', '已完成'].includes(order.status)) return;
        order.afterSale = { type: String(form.get('type')), reason, status: '待审核', createdAt: new Date().toISOString() };
      });
      showOrders();
      notify('售后申请已提交门店审核。');
    }
  });

  root.addEventListener('input', event => {
    if (event.target.matches('[data-buyer-address]')) {
      event.target.setCustomValidity('');
      deliveryAddress = event.target.value;
    }
    if (event.target.id === 'buyer-detail-qty') quantity = Number(event.target.value);
  });

  root.addEventListener('change', event => {
    const control = event.target;
    if (control.matches('[data-buyer-price], [data-buyer-sort]')) {
      filters[control.matches('[data-buyer-price]') ? 'price' : 'sort'] = control.value;
      renderCatalogue();
    } else if (control.matches('[data-buyer-fulfillment]')) {
      store(state => { state.fulfillment[control.dataset.buyerFulfillment] = control.value; });
      showCheckout();
    } else if (control.matches('[data-buyer-payment]')) payment = control.value;
    else if (control.matches('[data-buyer-check]')) {
      store(state => {
        const line = state.cart.find(item => item.variantId === control.dataset.buyerCheck);
        if (line) line.selected = control.checked;
      });
      showCart();
    }
  });

  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    view = '';
    pendingMember = '';
    activeProduct = null;
    quickLine = null;
    reviewedQuote = null;
    if (lastTrigger?.isConnected) lastTrigger.focus({ preventScroll: true });
  });
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  window.addEventListener('storage', event => {
    if (event.key !== buyerStorageKey && event.key !== null) return;
    data = readBuyerState();
    renderCatalogue();
    if (!dialog.open) return;
    if (view === 'orders') showOrders();
    else if (view === 'cart') showCart();
    else if (view === 'checkout') showCheckout();
    else if (view === 'coupons') showCoupons();
    else if (view === 'product') showProduct(activeProduct, true);
  });

  renderCatalogue();
}

if (typeof document !== 'undefined') for (const root of document.querySelectorAll('[data-buyer]')) bindStore(root);

