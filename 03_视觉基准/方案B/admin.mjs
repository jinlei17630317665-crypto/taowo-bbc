import { shops, products, coupons, buyerStorageKey, readBuyerState } from './buyer-data.mjs';

const $ = (id) => document.getElementById(id);
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);
const money = (value = 0) => '¥' + new Intl.NumberFormat('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value) || 0);
const qty = (value) => new Intl.NumberFormat('zh-CN').format(value);
const rounded = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;
const cnDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? '—' : new Intl.DateTimeFormat('zh-CN', { timeZone:'Asia/Shanghai', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).format(date);
};
const localStateKey = 'taowo-bbc-admin-v1';
const scope = {
  platform: { title: '平台管理端', label: '平台运营', name: '总部运营中心', description: '全平台经营数据', initial: '平' },
  merchant: { title: '商家管理端', label: '商家管理', name: '华东品牌商户', description: '旗下关联门店经营数据', initial: '商' },
  shop: { title: '入驻门店端', label: '门店经营', name: '韬沃严选1号旗舰店', description: '当前门店经营数据', initial: '店' }
};
const phase = {
  '待付款': 'wait', '待发货': 'wait', '待收货': 'blue', '已发货': 'blue', '已完成': 'good',
  '已关闭（售后完成）': 'neutral', '已取消': 'neutral', '待平台审核': 'wait', '待审核': 'wait',
  '待退货': 'wait', '待验收': 'blue', '已退款': 'good', '退款完成':'good', '已驳回': 'bad', '已通过': 'good',
  '销售中': 'good', '已下架': 'neutral', '启用': 'good', '停用': 'neutral', '已保存': 'good'
};

const glyphs = {
  overview: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  goods: '<path d="m3 7 9-4 9 4-9 4-9-4Zm0 0v10l9 4 9-4V7M12 11v10"/>',
  orders: '<path d="M8 4h8m-8 0V2m8 2V2m-8 2H5v17h14V4h-3M8 10h8m-8 5h8"/>',
  people: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  shop: '<path d="M4 10h16l-2-5H6l-2 5Zm1 1v9h14v-9M10 20v-5h4v5"/>',
  supply: '<path d="M3 5h12v12H3V5Zm12 5h4l2 3v4h-6"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
  tag: '<path d="M4 4h8l8 8-8 8-8-8V4Z"/><circle cx="8.5" cy="8.5" r=".8"/>',
  content: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8m-8 5h8"/>',
  money: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 12h2m6 0h2"/><circle cx="12" cy="12" r="2"/>',
  chart: '<path d="M4 19h16M7 16v-4m5 4V6m5 10V9"/>',
  design: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18m-12 0v11"/>',
  star: '<path d="m12 3 2.6 5.6 6.1.8-4.5 4.4 1.1 6.2-5.3-2.9L6.7 20l1.1-6.2-4.5-4.4 6.1-.8L12 3Z"/>',
  app: '<path d="M4 5h6v6H4zM14 5h6v6h-6zM4 15h6v6H4zM17 15v6m-3-3h6"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M9 3h6l1 3 3 1 2 4-2 3 .5 3-4.5 3-3-1-3 1-4.5-3 .5-3-2-3 2-4 3-1 1-3Z"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
  bell: '<path d="M5 17h14l-2-3V9A5 5 0 0 0 7 9v5l-2 3Zm5 3h4"/>',
  calendar: '<rect x="4" y="6" width="16" height="15" rx="2"/><path d="M8 3v6m8-6v6M4 11h16"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  trend: '<path d="m4 16 6-6 4 4 6-8m-5 0h5v5"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  exit: '<path d="M11 5H5v14h6m1-7h9m-4-4 4 4-4 4"/>',
  check: '<path d="m5 12 4 4 10-10"/>',
  shield: '<path d="m12 3 8 3v5c0 4-3 8-8 10-5-2-8-6-8-10V6l8-3Z"/><path d="m8 12 3 3 5-6"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  filter: '<path d="M4 6h16l-6 7v6l-4-2v-4l-6-7Z"/>'
};
const icon = (name, css = '') => '<svg class="adm-icon ' + css + '" viewBox="0 0 24 24" aria-hidden="true">' + (glyphs[name] ?? glyphs.overview) + '</svg>';
const groupIcons = {
  overview: 'overview', entity: 'goods', order: 'orders', member: 'people', sellers: 'shop',
  store: 'shop', supply: 'supply', marketing: 'tag', site: 'content', financial: 'money',
  companydata: 'chart', statistics: 'chart', wxapp: 'design', rewardsstore: 'star',
  applications: 'app', setting: 'settings', shopsetting: 'settings'
};
const params = new URLSearchParams(location.search);
let role = Object.hasOwn(scope, params.get('role')) ? params.get('role') : 'platform';
let menus;
let catalog;
let selected = '';
let expandedGroup = '';
let tabs = [];
let range = 7;
let scopeShop = '';
let filter = { query: '', status: '' };
let openRecord;
const overview = { id: 'overview', name: '经营概况', guide: ['经营概况'] };

const merchantsSeed = [
  { id: 'ms-219', name: '榫合家居品牌有限公司', contact: '林雨', type: '品牌旗舰', category: '家居生活', status: '待审核', date: '2026-11-30T10:40:00', credit: '91310104MA28C5307P', shopName: '榫合家居官方店', city: '上海' },
  { id: 'ms-218', name: '知味食品供应链有限公司', contact: '许晨', type: '品牌专营', category: '美食生鲜', status: '待审核', date: '2026-11-29T14:20:00', credit: '91330103MA2CH7305J', shopName: '知味食品臻选店', city: '杭州' },
  { id: 'ms-217', name: '栖光数码科技有限公司', contact: '周航', type: '品牌旗舰', category: '数码家电', status: '待审核', date: '2026-11-28T09:35:00', credit: '91320508MA2JU7213Q', shopName: '栖光数码旗舰店', city: '苏州' },
  { id: 'huadong', name: '华东品牌商户', contact: '陈一舟', type: '品牌旗舰', category: '品质百货', status: '已通过', date: '2026-11-24T10:00:00', credit: '91310104MA1H82137J', city: '上海' },
  { id: 'qingyan', name: '轻研生活品牌商户', contact: '赵青', type: '品牌旗舰', category: '个护美妆', status: '已通过', date: '2026-11-23T10:00:00', city: '上海' },
  { id: 'hewei', name: '禾味食品品牌商户', contact: '顾伟', type: '品牌专营', category: '美食生鲜', status: '已通过', date: '2026-11-21T10:00:00', city: '苏州' }
];
const auditTemplate = [
  ['TW-P2411','静谧降噪无线耳机','数码家电','flagship',329,68,'d-headphones'],
  ['TW-P2412','燕麦色棉织披毯','家居生活','jingan',169,128,'h-throw'],
  ['TW-P2413','温和氨基酸沐浴露','个护美妆','qingyan',89,260,'c-wash'],
  ['TW-P2414','每日坚果分享装','美食生鲜','hewei',79,340,'f-nuts']
];
const auditSeed = auditTemplate.map(([id,name,category,shopId,price,stock,reference], index) => ({
  id,name,category,shopId,price,stock,image:products.find((p) => p.id === reference)?.image ?? '',
  brand:'韬沃甄选',description:'供应资质与商品价格由门店提交，平台审核后进入销售。',
  date:'2026-11-' + (30-index) + 'T10:05:00',status:'待平台审核',sold:0,
  variants:[{id:id+'-01',name:'标准规格',price,stock}]
}));
const seedStatus = ['待发货','已完成','待收货','待发货','已完成','待付款','已完成','待收货','已完成','已取消','已完成','待发货'];
const givenNames = ['顾遥','何言','程书','沈芮','林嘉诚','钱可','俞涛','周炎','王果','郑翊','马青','许诺'];
const carriers = ['顺丰速运','中通快递','京东物流','圆通速递','申通快递'];
const seedShopIds = ['flagship','jingan','qingyan','hewei','self','community'];
const simDay = new Date();
const dateBefore = (days, hours = 10) => {
  const localToday=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(simDay);
  return new Date(Date.parse(localToday+'T00:00:00+08:00')+(hours*60+days*7%60+13)*60000-days*86400000).toISOString();
};
const ordersSeed = Array.from({ length: 42 }, (_, index) => {
  const shopId = seedShopIds[index % seedShopIds.length];
  const shop = shops.find((item) => item.id === shopId);
  const product = products.find((item) => item.shopId === shopId && item.price > 55) ?? products[index % products.length];
  const count = index % 4 + 1;
  const unitPrice = product?.price ?? 159;
  const freightAmount = index % 3 === 1 ? 8 : 0;
  const couponDiscount = index % 4 === 1 ? 20 : 0;
  const goodsSubtotal = rounded(unitPrice * count);
  const payAmount = rounded(goodsSubtotal - couponDiscount + freightAmount);
  const status = seedStatus[(index + Math.floor(index / 6)) % seedStatus.length];
  const id = 'TW' + new Date(dateBefore(0)).toISOString().slice(0,10).replaceAll('-','') + String(6418-index).padStart(5,'0');
  const createdAt = dateBefore(Math.floor(index / 3), 16 - index % 7);
  const buyerName = givenNames[index % givenNames.length];
  const afterSale = (index === 2 || index === 14 || index === 43) ? {
    type:index === 14 ? '退货退款' : '仅退款', status:'待审核', reason:index === 14 ? '商品规格选错' : '协商退差价',
    amount:Math.min(payAmount,29), createdAt
  } : null;
  return {
    id,parentId:'TX' + id.slice(2,12),shopId,merchantId:shop?.merchantId ?? (['flagship','jingan'].includes(shopId) ? 'huadong' : shopId),
    shopName:shop?.name ?? shopId,buyerName,createdAt,goodsSubtotal,couponDiscount,promoDiscount:0,pointDeduct:0,freightAmount,payAmount,status,
    fulfillment:index%5===3?'pickup':'delivery',channel:index%2?'微信支付':'支付宝',items:[{productId:product?.id,sku:product?.variants?.[0]?.id,name:product?.name ?? '家庭生活礼盒',qty:count,unitPrice}],
    tracking:status === '待收货' ? { carrier:carriers[index % carriers.length], number:'SF872632' + (101+index) } : null,afterSale
  };
});

const actionSeeds = {
  marketing: [['春日会员关怀','会员复购','启用'],['周末门店活动','门店引流','停用']],
  settings: [['工作日经营规则','全渠道','启用']],
  content: [['门店服务说明','商城前台','启用']],
  other: [['日常经营配置','当前经营范围','启用']]
};
const blankState = () => ({ orders:{}, audits:{}, merchants:{}, modules:{}, logs:[], exports:[], stores:[] });
function adminData() {
  try { return { ...blankState(), ...JSON.parse(localStorage.getItem(localStateKey) ?? '{}') }; }
  catch { return blankState(); }
}
function saveAdmin(change, label) {
  const latest = adminData();
  change(latest);
  latest.logs.unshift({ name:label, scope:scope[role].name, date:new Date().toISOString() });
  localStorage.setItem(localStateKey,JSON.stringify(latest));
}
function updateBuyer(change) {
  const latest = readBuyerState();
  change(latest);
  localStorage.setItem(buyerStorageKey,JSON.stringify(latest));
}
function allShops() {
  return [...new Map([...shops,...adminData().stores,...(readBuyerState().shops ?? [])].map((shop) => [shop.id,shop])).values()];
}
function qualifies(entry) {
  if (role === 'shop') return entry.shopId === 'flagship';
  if (role === 'merchant' && entry.merchantId !== 'huadong') return false;
  return !scopeShop || entry.shopId === scopeShop;
}
function orderRows() {
  const edits = adminData().orders;
  const live = (readBuyerState().orders ?? []).filter((order) => order && typeof order === 'object');
  const source = live.length ? live : ordersSeed.map((order) => ({...order,...edits[order.id]}));
  return source
    .map((order) => {
      const shop = allShops().find(({id}) => id === order.shopId);
      return {...order, shopName:order.shopName || shop?.name || '未分配门店',
        merchantId:order.merchantId || shop?.merchantId, buyerName:order.buyerName || (order.buyerId==='lin-jiacheng'?'林嘉诚':'会员 '+(order.buyerId?.split('-').at(-1) || '')) };
    }).filter(qualifies).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
}
function updateOrder(id,next,label) {
  if (!orderRows().some((order) => order.id === id)) return;
  if ((readBuyerState().orders ?? []).some((order) => order.id === id)) {
    updateBuyer((state) => { state.orders = state.orders.map((order) => order.id === id ? {...order,...next} : order); });
    saveAdmin(() => {},label);
    return;
  }
  saveAdmin((state) => { state.orders[id] = {...state.orders[id],...next}; },label);
}
function auditRows() {
  const edits = adminData().audits;
  return [...auditSeed.map((product) => ({...product,...edits[product.id]})),
    ...Object.values(edits).filter((product) => product.id && !auditSeed.some((seed) => seed.id === product.id))]
    .map((product) => ({...product,merchantId:allShops().find(({id}) => id === product.shopId)?.merchantId}))
    .filter(qualifies);
}
function merchantRows() {
  const edits = adminData().merchants;
  return merchantsSeed.map((merchant) => ({...merchant,...edits[merchant.id]}));
}
function flatten(nodes, parents = []) {
  return nodes.flatMap((node) => node.children?.length
    ? flatten(node.children,[...parents,node])
    : [{...node,group:parents[0]?.id ?? node.id,guide:[...parents.map(({name}) => name),node.name]}]);
}
function activeLeaf() {
  return catalog.get(selected) ?? overview;
}
function leafLike(pattern) {
  return [...catalog.values()].find(({id}) => pattern.test(id));
}
function groupOf(id) {
  return catalog.get(id)?.group ?? '';
}
function leafId(pattern) {
  return leafLike(pattern)?.id ?? 'overview';
}
function loadTabs() {
  try { tabs = (JSON.parse(sessionStorage.getItem('taowo-bbc-admin-tabs-'+role) ?? '[]')).filter((id) => catalog.has(id)); }
  catch { tabs = []; }
}
function syncTabs() {
  sessionStorage.setItem('taowo-bbc-admin-tabs-'+role,JSON.stringify(tabs));
}
function goto(id, { focus = false } = {}) {
  if (id !== 'overview' && !catalog.has(id)) return;
  selected = id;
  expandedGroup = groupOf(id) || expandedGroup;
  if (id !== 'overview' && !tabs.includes(id)) tabs = [...tabs.slice(-6),id];
  syncTabs();
  const link = new URL(location.href);
  link.searchParams.set('role',role);
  if (id === 'overview') link.searchParams.delete('view');
  else link.searchParams.set('view',id);
  history.replaceState(null,'',link);
  filter = { query:'',status:'' };
  render();
  if (focus) $('admin-work').focus();
}
function pickedGroup(node, index) {
  const active = groupOf(selected) === node.id || node.id === selected;
  const isOpen = expandedGroup === node.id;
  const list = node.children?.length ? node.children.map((child) => child.children?.length ? (
    '<details class="admin-submenu"'+(child.children.some((leaf) => leaf.id === selected) || index === 0 ? ' open' : '')+
    '><summary>'+esc(child.name)+icon('down')+'</summary><ul>'+child.children.map(menuLeaf).join('')+'</ul></details>'
  ) : '<ul class="admin-single">'+menuLeaf(child)+'</ul>').join('') : '';
  return '<div class="admin-menu-group"><button type="button" class="admin-menu-button" data-menu="'+esc(node.id)+'"'
    + (list ? ' aria-expanded="'+isOpen+'"' : '') + (active ? ' data-current' : '') + '>'
    + icon(groupIcons[node.id]) + '<span>'+esc(node.name)+'</span>' + (list ? icon(isOpen?'down':'chevron','group-chevron') : '')
    + '</button>' + (list && isOpen ? '<div class="admin-menu-children">'+list+'</div>' : '') + '</div>';
}
function menuLeaf(leaf) {
  return '<li><a href="?role='+role+'&amp;view='+encodeURIComponent(leaf.id)+'" data-route="'+esc(leaf.id)+'"'
    + (leaf.id === selected ? ' aria-current="page"' : '') + '>'+esc(leaf.name)+'</a></li>';
}
function renderMenu() {
  $('admin-module-count').textContent = menus[role].length+' 个模块';
  $('admin-menu').innerHTML = (role === 'shop'
    ? '<div class="admin-menu-group"><button class="admin-menu-button" data-route="overview" type="button"'+(selected==='overview'?' data-current':'')+'>'+icon('overview')+'<span>工作台</span></button></div>'
    : '')+menus[role].map(pickedGroup).join('');
}
function renderTop() {
  const selectedScope = scope[role];
  const roles = Object.entries(scope).map(([key,value]) => '<a href="./admin.html?role='+key+'"'
    + (key===role?' aria-current="page"':'')+'>'+esc(value.title)+'</a>').join('');
  $('admin-topbar').innerHTML = '<button type="button" aria-label="展开或折叠管理菜单" data-sidebar class="admin-icon-btn">'
    +icon('menu')+'</button><div class="admin-top-scope"><span>'+icon('shield')+'</span><div><strong>'+selectedScope.title
    +'</strong><small>'+selectedScope.name+'</small></div></div><div class="admin-top-actions">'
    +'<button class="admin-top-search" type="button" data-search-menu>'+icon('search')+'<span>查找菜单</span><kbd>/</kbd></button>'
    +'<button type="button" aria-label="查看待办" title="待办事项" data-focus-tasks class="admin-icon-btn admin-bell">'+icon('bell')+'</button>'
    +'<details class="admin-switch"><summary aria-label="切换访问端"><span class="admin-avatar">'+selectedScope.initial+'</span><span><strong>'+selectedScope.label
    +'</strong><small>切换访问端</small></span>'+icon('down')+'</summary><div>'+roles
    +'<a href="./store-pc.html">PC 买家商城</a><a href="./store-h5.html">H5 买家商城</a><a href="./login.html">退出到登录页</a></div></details></div>';
}
function renderHistory() {
  $('admin-history').innerHTML = '<a href="?role='+role+'" data-route="overview"'+(selected==='overview'?' aria-current="page"':'')+'>'
    +icon('overview')+' 工作台</a>' + tabs.map((id) => '<div class="admin-tab"'+(selected===id?' data-active':'')+'>'
    +'<a href="?role='+role+'&amp;view='+encodeURIComponent(id)+'" data-route="'+esc(id)+'"'+(selected===id?' aria-current="page"':'')+'>'
    +esc(catalog.get(id)?.name)+'</a><button type="button" data-close-tab="'+esc(id)+'" aria-label="关闭 '+esc(catalog.get(id)?.name)+'">'+icon('close')+'</button></div>').join('');
}
function btn(label, attributes = '', glyph = '', className = '') {
  return '<button type="button" class="admin-btn '+className+'" '+attributes+'>'+(glyph ? icon(glyph) : '')+esc(label)+'</button>';
}
function status(value) {
  return '<span class="admin-status" data-tone="'+(phase[value] ?? 'neutral')+'">'+esc(value || '待处理')+'</span>';
}
function detailsButton(kind,id,label = '详情') {
  return '<button type="button" class="admin-text-btn" data-record="'+kind+'" data-id="'+esc(id)+'">'+esc(label)+' '+icon('chevron')+'</button>';
}
function table(headers,rows,empty = '当前条件下没有记录。') {
  return '<div class="admin-table-scroll"><table class="admin-table"><thead><tr>'+headers.map((item) => '<th scope="col">'+esc(item)+'</th>').join('')
    +'</tr></thead><tbody>'+(rows.length ? rows.join('') : '<tr><td class="admin-table-empty" colspan="'+headers.length+'">'+esc(empty)+'</td></tr>')+'</tbody></table></div>';
}
function tr(...cells) {
  return '<tr>'+cells.map((cell) => '<td>'+cell+'</td>').join('')+'</tr>';
}
function cellMain(title,detail) {
  return '<span class="admin-cell-main">'+esc(title)+'</span>'+(detail ? '<small>'+esc(detail)+'</small>' : '');
}
function scopedData() {
  const orders=orderRows();
  return { orders, merchantPending:role==='platform'?merchantRows().filter(({status})=>status==='待审核'):[],
    productPending:auditRows().filter(({status})=>status==='待平台审核'),
    refundPending:orders.filter(({afterSale})=>afterSale && ['待审核','待退货','待验收','申请中','处理中'].includes(afterSale.status)),
    shipPending:orders.filter(({status})=>status==='待发货') };
}
function dayKey(value) {
  return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value));
}
function amountOf(orders) {
  return rounded(orders.filter((order) => !['待付款','已取消'].includes(order.status)).reduce((total, order) => total + Number(order.payAmount || 0),0));
}
function dataSeries(orders, count, offset = 0) {
  return Array.from({length:count},(_,i)=>{
    const date=dateBefore(count - 1 - i + offset);
    const rows=orders.filter((order) => dayKey(order.createdAt) === dayKey(date));
    return {date,amount:amountOf(rows),count:rows.length};
  });
}
function chart(orders) {
  const series = dataSeries(orders,range);
  const highest = Math.ceil(Math.max(1,...series.map(({amount})=>amount))/400)*400;
  const width=740,height=213,left=56,top=18,right=15,bottom=28;
  const gridWidth=width-left-right, gridHeight=height-top-bottom;
  const coords = series.map(({amount},index) => [left+(index/(series.length-1))*gridWidth,top+gridHeight-(amount/highest)*gridHeight]);
  const line=coords.map(([x,y],index)=>(index?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)).join(' ');
  const baseline=height-bottom;
  const guides=Array.from({length:5},(_,i)=>{
    const y=top+gridHeight/4*i;
    return '<line x1="'+left+'" x2="'+(width-right)+'" y1="'+y+'" y2="'+y+'" class="admin-chart-rule"/><text x="'+(left-12)+'" y="'+(y+4)+'" text-anchor="end">'+qty(highest-(highest/4*i))+'</text>';
  }).join('');
  const ticks=series.map(({date},index) => (range<=7 || index%2===0 || index===series.length-1)
    ? '<text x="'+coords[index][0]+'" y="'+(height-7)+'" text-anchor="middle">'+new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit'}).format(new Date(date))+'</text>' : '').join('');
  const points=coords.map(([x,y],i) => '<circle class="admin-chart-point" cx="'+x+'" cy="'+y+'" r="'+(series.length<10?4:2.6)+'"><title>'
    +esc(cnDate(series[i].date).slice(0,5)+' 成交额 '+money(series[i].amount))+'</title></circle>').join('');
  return '<svg class="admin-chart" viewBox="0 0 '+width+' '+height+'" role="img" aria-label="最近 '+range+' 天每日成交金额趋势"><defs>'
    +'<linearGradient id="admin-chart-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--brand)" stop-opacity=".17"/><stop offset="100%" stop-color="var(--brand)" stop-opacity=".015"/></linearGradient></defs>'
    +guides+'<path fill="url(#admin-chart-fill)" d="'+line+' L'+coords.at(-1)[0]+' '+baseline+' L'+coords[0][0]+' '+baseline+' Z"/>'
    +'<path class="admin-chart-line" d="'+line+'"/>'+points+ticks+'</svg>';
}
function statPanel({ label, value, foot, glyph, tone='' }) {
  return '<article class="admin-stat '+tone+'"><div class="admin-stat-head"><span>'+label+'</span><span class="admin-stat-icon">'+icon(glyph)+'</span></div>'
    +'<strong>'+value+'</strong><small>'+foot+'</small></article>';
}
function taskItem(glyph,title,caption,count,route,tone) {
  return '<a class="admin-task" data-route="'+esc(route)+'" href="?role='+role+'&amp;view='+encodeURIComponent(route)+'"><span class="admin-task-icon '+tone+'">'
    +icon(glyph)+'</span><span class="admin-task-text"><strong>'+title+'</strong><small>'+caption+'</small></span>'
    +'<strong class="admin-task-count">'+qty(count)+'</strong>'+icon('chevron')+'</a>';
}
function dateSpan(days) {
  const opts = { timeZone:'Asia/Shanghai',month:'long',day:'numeric' };
  const fmt=new Intl.DateTimeFormat('zh-CN',opts);
  return fmt.format(new Date(dateBefore(days-1)))+' – '+fmt.format(new Date(dateBefore(0)));
}
function overviewPage() {
  const {orders,merchantPending,productPending,refundPending,shipPending}=scopedData();
  const current=dataSeries(orders,range).reduce((n,r)=>n+r.amount,0);
  const previous=dataSeries(orders,range,range).reduce((n,r)=>n+r.amount,0);
  const recentCount=dataSeries(orders,range).reduce((n,r)=>n+r.count,0);
  const pending=merchantPending.length+productPending.length+refundPending.length+shipPending.length;
  const settle=orders.filter(({status})=>status==='已完成').reduce((total,order)=>total+settlement(order).net,0);
  const delta=previous?(((current-previous)/previous)*100).toFixed(1):null;
  const orderRoute=leafId(/tradenormalorders$/);
  const refundRoute=leafId(/aftersaleslist$/);
  const productRoute=leafId(/goodsaudit$|entity\.goodsphysical$/);
  const approveRoute=leafId(/salesorganization\.application$/);
  const tasks = (role==='platform'
    ? taskItem('shop','入驻审核','核对商户主体与经营资质',merchantPending.length,approveRoute,'warm')+
      taskItem('goods','商品审核','处理门店提交的上架申请',productPending.length,productRoute,'blue')
    : role==='shop' ? taskItem('goods','商品审核进度','查看提交平台的上架申请',productPending.length,productRoute,'blue') : '')
    + taskItem('supply','待发货订单','核对订单并跟进履约',shipPending.length,orderRoute,'teal')
    + taskItem('orders','售后待处理','复核退款与退货申请',refundPending.length,refundRoute,'warm');
  return '<div class="admin-page-header"><div><div class="admin-crumb">经营管理 '+icon('chevron')+' 工作台</div>'
    +'<h1>经营工作台</h1><p>'+esc(scope[role].description)+' · '+esc(scope[role].name)+'</p></div>'
    +'<div class="admin-page-actions"><label class="admin-date">'+icon('calendar')+'<span>'+dateSpan(range)+'</span><select aria-label="统计时段" data-range>'
    +'<option value="7"'+(range===7?' selected':'')+'>近 7 天</option><option value="14"'+(range===14?' selected':'')+'>近 14 天</option></select></label>'
    +btn('导出概况','data-export="overview"','download')+'</div></div>'
    +'<section class="admin-stat-row" aria-label="关键经营指标">'
    +statPanel({label:'成交金额',value:money(current),foot:delta===null?'近期已成交订单实付额':'较上一周期 '+(Number(delta)>=0?'+':'')+delta+'%',glyph:'money',tone:'stat-main'})
    +statPanel({label:'新增订单',value:qty(recentCount)+' <em>笔</em>',foot:'统计时段内创建的订单',glyph:'orders'})
    +statPanel({label:'待处理事项',value:qty(pending)+' <em>项</em>',foot:'审核、发货与售后',glyph:'bell'})
    +statPanel({label:'已完成订单净额',value:money(settle),foot:'已完成订单扣除退款及佣金',glyph:'chart'})
    +'</section><div class="admin-analytics"><section class="admin-panel admin-trend" aria-labelledby="sales-chart-title">'
    +'<div class="admin-panel-heading"><div><h2 id="sales-chart-title">成交趋势</h2><p>按订单创建日汇总已成交金额</p></div><span class="admin-chart-legend"><i></i>成交金额</span></div>'
    +chart(orders)+'</section><section class="admin-panel admin-tasks" id="admin-tasks" aria-labelledby="tasks-title" tabindex="-1">'
    +'<div class="admin-panel-heading"><div><h2 id="tasks-title">业务待办</h2><p>按当前经营范围汇总</p></div><span class="admin-count-label">'+qty(pending)+' 项</span></div>'
    +'<div class="admin-task-list">'+tasks+'</div></section></div><section class="admin-panel admin-recent">'
    +'<div class="admin-panel-heading"><div><h2>近期订单</h2><p>按下单时间展示当前范围内最近订单</p></div>'
    +'<a href="?role='+role+'&amp;view='+encodeURIComponent(orderRoute)+'" data-route="'+esc(orderRoute)+'" class="admin-text-btn">查看全部订单 '+icon('arrow')+'</a></div>'
    +ordersTable(orders.slice(0,6))+'</section>';
}

const categoryLabels = { digital:'数码家电',home:'家居生活',care:'个护美妆',food:'美食生鲜' };
const categoryKeys = { 数码家电:'digital',家居生活:'home',个护美妆:'care',美食生鲜:'food' };
const refundActive = ['待审核','申请中','处理中','待退货','待验收'];
const isRefundOpen = (value) => value && refundActive.includes(value.status);
const domainRules = [
  [/salesorganization\.application$/,'merchantAudit'], [/salesorganization\.list$|sellers\.merchantinfo$/,'merchants'],
  [/marketingdistributor$/,'stores'], [/goodsaudit$|suppliergoods$/,'productAudit'],
  [/goodsphysical$/,'goods'], [/aftersaleslist$|aftersalesrefundlist$|refunderrorlogs$/,'refunds'],
  [/summary(?:_supplier)?$|bspay\.trades$|adapay_trades$/,'settlement'],
  [/tradenormal(?:shop)?orders$|normalordersupload$/,'orders'], [/servicepayment$|tradepayment$/,'payments'],
  [/membermarketing$/,'coupons'], [/templateedit$|pcmall\.design$|loginpagesetting$/,'appearance'],
  [/operatorlogs$/,'logs'], [/baseexport$/,'exports']
];
const domainFor = (id) => domainRules.find(([pattern]) => pattern.test(id))?.[1] ?? 'settings';
const routeDescriptions = {
  merchantAudit:'复核入驻资料，审批后创建商户及默认门店。',
  merchants:'查看当前经营范围内的商户主体与入驻状态。',
  stores:'查看商户旗下门店的营业时间及配送服务。',
  productAudit:'审核门店提交的商品。通过后同步上架到买家商城。',
  goods:'维护当前经营范围内的商品，提交新商品供平台审核。',
  orders:'查询订单、核对支付与配送信息，跟进发货或自提核销。',
  refunds:'核对售后申请和已退金额，审批并记录处理结果。',
  payments:'按订单查看支付及退款口径，下载当前筛选结果。',
  settlement:'按订单实付、退款和平台佣金计算门店可结算净额。',
  coupons:'维护购物券使用条件，新启用的优惠券同步至买家商城。',
  appearance:'维护当前渠道的商城标题与公告。',
  logs:'查看本浏览器中由当前组织成员执行的管理操作。',
  exports:'查看导出的经营报表与生成时间。',
  settings:'维护本模块的配置记录、适用范围和启停状态。'
};
function shopName(id) {
  return allShops().find((shop) => shop.id === id)?.name ?? '未分配门店';
}
function categoryLabel(value) {
  return categoryLabels[value] ?? value;
}
function candidate(row,fields) {
  const matches = !filter.query || fields.some((value) => String(value ?? '').toLocaleLowerCase().includes(filter.query));
  return matches && (!filter.status || row.status === filter.status);
}
function searchBar(states, placeholder = '输入名称或编号') {
  return '<form class="admin-filter" id="admin-filter"><label class="admin-input-icon">'+icon('search')
    +'<input type="search" aria-label="检索当前列表" name="query" placeholder="'+esc(placeholder)+'" value="'+esc(filter.query)+'"></label>'
    +(states.length ? '<label class="admin-select"><span>状态</span><select name="status"><option value="">全部状态</option>'
      +states.map((state)=>'<option'+(filter.status===state?' selected':'')+'>'+esc(state)+'</option>').join('')+'</select></label>' : '')
    +((role==='merchant' || role==='platform') && ['orders','payments','settlement','refunds','goods','productAudit'].includes(domainFor(selected))
      ? '<label class="admin-select"><span>门店</span><select data-shop-scope><option value="">全部门店</option>'+allShops()
        .filter((shop)=>role==='platform'||shop.merchantId==='huadong')
        .map((shop)=>'<option value="'+esc(shop.id)+'"'+(scopeShop===shop.id?' selected':'')+'>'+esc(shop.name)+'</option>').join('')+'</select></label>' : '')
    +'<button class="admin-btn primary" type="submit">'+icon('filter')+'查询</button>'
    +btn('重置','data-clear-filter')+'</form>';
}
function pageHead(title,description,actions='') {
  const path = activeLeaf().guide.slice(0,-1);
  return '<div class="admin-page-header"><div><div class="admin-crumb"><a href="?role='+role+'" data-route="overview">经营管理</a>'
    +path.map((title) => icon('chevron')+esc(title)).join('')+'</div><h1>'+esc(title)+'</h1><p>'+esc(description)+'</p></div>'
    +'<div class="admin-page-actions">'+actions+'</div></div>';
}
function listPage({domain,headers,rows,states=[],placeholder,actions='',context=''}) {
  return pageHead(activeLeaf().name,routeDescriptions[domain],actions)
    +'<section class="admin-panel admin-list">'+searchBar(states,placeholder)
    +'<div class="admin-list-count">'+qty(rows.length)+' 条记录'+(context ? '<span>'+esc(context)+'</span>' : '')+'</div>'
    +table(headers,rows)+'</section>';
}
function ordersTable(orders) {
  return table(['订单编号 / 买家','经营门店','实付金额','订单状态','下单时间','操作'],orders.map((order)=>tr(
    cellMain(order.id,order.buyerName),cellMain(order.shopName,order.fulfillment==='pickup'?'到店自提':'送货上门'),
    '<strong class="admin-number">'+money(order.payAmount)+'</strong>',status(order.status),esc(cnDate(order.createdAt)),detailsButton('order',order.id)
  )));
}
function orderPage(domain) {
  let orders = orderRows();
  if (selected.endsWith('tradenormalshoporders')) orders = orders.filter((order) => order.shopId==='self');
  if (selected.endsWith('normalordersupload')) orders = orders.filter((order) => order.status==='待发货');
  if (domain==='payments') orders=orders.filter((order)=>!['待付款','已取消'].includes(order.status));
  const states = [...new Set(orders.map(({status})=>status))];
  const matched = orders.filter((order)=>candidate(order,[order.id,order.parentId,order.shopName,order.buyerName,...(order.items??[]).map(({name})=>name)]));
  return pageHead(activeLeaf().name,routeDescriptions[domain],btn('导出列表','data-export="'+domain+'"','download'))
    +'<section class="admin-panel admin-list">'+searchBar(states,'搜索订单号、买家或门店')
    +'<div class="admin-list-count">'+qty(matched.length)+' 条订单</div>'+ordersTable(matched)+'</section>';
}
function merchantPage(domain) {
  const rows=merchantRows().filter((merchant)=>role==='platform'||merchant.id==='huadong');
  return listPage({domain,states:['待审核','已通过','已驳回'],placeholder:'搜索商户名称、编号或联系人',
    actions:btn('导出列表','data-export="'+domain+'"','download'),headers:['商户主体','经营类目','联系人','提交时间','审核状态','操作'],
    rows:rows.filter((row)=>candidate(row,[row.id,row.name,row.contact,row.category])).map((row)=>tr(
      cellMain(row.name,row.id),esc(row.category),esc(row.contact),esc(cnDate(row.date)),status(row.status),
      detailsButton('merchant',row.id,role==='platform' && row.status==='待审核'?'审核':'详情')))});
}
function storesPage() {
  const rows=allShops().map((shop)=>({...shop,shopId:shop.id})).filter(qualifies).filter((shop)=>candidate(shop,[shop.name,shop.address,shop.district]));
  return listPage({domain:'stores',placeholder:'搜索门店名称或地址',headers:['门店','所在区域','营业时间','服务','地址','操作'],
    rows:rows.map((shop)=>tr(cellMain(shop.name,shop.id),esc(shop.district||'—'),esc(shop.hours||'—'),
      esc([shop.delivery?'配送':'',shop.pickup?'自提':''].filter(Boolean).join(' / ')),esc(shop.address||'待完善'),detailsButton('store',shop.id)))});
}
function productPage(domain) {
  const drafts=auditRows();
  const buyerProducts=[...new Map([...products,...(readBuyerState().publishedProducts??[])].map((product)=>[product.id,product])).values()];
  const fromShop=buyerProducts.map((product)=>({...product,merchantId:allShops().find(({id})=>id===product.shopId)?.merchantId})).filter(qualifies);
  const eligible=domain==='productAudit'?drafts:role==='platform'?fromShop.filter((item)=>item.shopId==='self'):[...drafts,...fromShop.filter((item)=>!drafts.some(({id})=>id===item.id))];
  const actionable=domain==='goods'&&(role==='shop'||role==='platform');
  const rows=eligible.filter((row)=>candidate(row,[row.name,row.id,row.brand,shopName(row.shopId),categoryLabel(row.category)]));
  return listPage({domain,states:[...new Set(eligible.map(({status})=>status))],placeholder:'搜索商品名称、编号或门店',
    actions:(actionable?btn('新建商品','data-add="product"','plus','primary'):'')+btn('导出列表','data-export="'+domain+'"','download'),
    headers:['商品','所属门店','销售价','库存','销售状态','操作'],
    rows:rows.map((row)=>tr(
      '<div class="admin-product-cell">'+(row.image?'<img src="'+esc(row.image)+'" alt="" width="40" height="40" loading="lazy">':'')+'<div>'
      +cellMain(row.name,categoryLabel(row.category))+'</div></div>',esc(shopName(row.shopId)),money(row.price),
      qty(row.variants?.reduce((sum,variant)=>sum+Number(variant.stock),0) ?? row.stock ?? 0),
      status(row.status),detailsButton('product',row.id,domain==='productAudit'&&row.status==='待平台审核'?'审核':'详情')))});
}
function refundPage() {
  const unsuccessful=selected.endsWith('refunderrorlogs');
  const finished=selected.endsWith('aftersalesrefundlist');
  const rows=orderRows().filter(({afterSale})=>afterSale && (!finished || ['已退款','退款完成'].includes(afterSale.status))
    && (!unsuccessful || afterSale.status==='退款失败'));
  const matches=rows.filter((row)=>candidate(row.afterSale,[row.id,row.shopName,row.buyerName,row.afterSale.reason]));
  return listPage({domain:'refunds',states:[...new Set(rows.map(({afterSale})=>afterSale.status))],placeholder:'搜索订单号、门店或售后原因',
    actions:btn('导出列表','data-export="refunds"','download'),headers:['关联订单','所在门店','售后类型','申请金额','状态','操作'],
    rows:matches.map((row)=>tr(cellMain(row.id,row.buyerName),esc(row.shopName),cellMain(row.afterSale.type,row.afterSale.reason),
      money(row.afterSale.amount??row.payAmount),status(row.afterSale.status),detailsButton('refund',row.id,isRefundOpen(row.afterSale)&&role!=='merchant'?'处理':'详情')))});
}
function settlement(order) {
  const pay = Number(order.payAmount || 0);
  const refunded = Math.min(pay,Number(order.refundedAmount || 0));
  const fee = rounded((pay-refunded)*.05);
  return {pay,refunded,fee,net:rounded(pay-refunded-fee)};
}
function settlementPage() {
  const orders=orderRows().filter((order)=>!['待付款','已取消'].includes(order.status))
    .filter((order)=>candidate(order,[order.id,order.shopName,order.buyerName]));
  const sums=orders.reduce((sum,order)=>{
    const calc=settlement(order);
    for (const key of Object.keys(sum)) sum[key]+=calc[key];
    return sum;
  },{pay:0,refunded:0,fee:0,net:0});
  return pageHead(activeLeaf().name,routeDescriptions.settlement,btn('导出结算','data-export="settlement"','download','primary'))
    +'<section class="admin-stat-row" aria-label="结算合计">'
    +[['订单实付','pay','money'],['累计退款','refunded','orders'],['平台佣金','fee','chart'],['可结算净额','net','money']]
      .map(([label,key,glyph])=>statPanel({label,value:money(sums[key]),foot:key==='fee'?'按净交易额的 5% 计算':'当前筛选范围',glyph,tone:key==='net'?'stat-main':''})).join('')
    +'</section><section class="admin-panel admin-list">'+searchBar([], '搜索订单或门店')
    +'<div class="admin-list-count">'+qty(orders.length)+' 条交易记录</div>'
    +table(['订单 / 门店','订单实付','累计退款','平台佣金','可结算净额','操作'],orders.map((order)=>{
      const {pay,refunded,fee,net}=settlement(order);
      return tr(cellMain(order.id,order.shopName),money(pay),money(refunded),money(fee),'<strong>'+money(net)+'</strong>',detailsButton('settlement',order.id));
    }))+'</section>';
}
function couponRows() {
  const active=readBuyerState().coupons ?? [];
  return [...new Map([...coupons,...active].map((item)=>[item.id,item])).values()].filter(({shopId})=>role==='platform'||shopId==='flagship');
}
function couponsPage() {
  return listPage({domain:'coupons',states:['启用','停用'],placeholder:'搜索优惠券名称',actions:btn('新建优惠券','data-add="coupon"','plus','primary'),
    headers:['优惠券','门店范围','使用门槛','优惠金额','状态','操作'],rows:couponRows().filter((row)=>candidate({status:row.active?'启用':'停用'},[row.name,shopName(row.shopId)]))
      .map((row)=>tr(cellMain(row.name,row.id),row.shopId?esc(shopName(row.shopId)):'全部门店',money(row.threshold),money(row.discount),
        status(row.active?'启用':'停用'),detailsButton('coupon',row.id,'编辑')))});
}
function appearancePage() {
  const kind=selected.startsWith('wxapp.pcmall')?'pc':'h5';
  const appearance=readBuyerState().appearance?.[kind] ?? {};
  return pageHead(activeLeaf().name,routeDescriptions.appearance)
    +'<section class="admin-panel admin-appearance"><form id="admin-appearance-form" class="admin-form">'
    +'<h2>'+(kind==='pc'?'PC 商城内容':'H5 商城内容')+'</h2>'
    +formField('商城标题','title',appearance.title??'韬沃精选',true,'text','maxlength="40"')
    +'<label>商城公告<textarea name="announcement" rows="3" maxlength="140">'+esc(appearance.announcement??'')+'</textarea></label>'
    +'<div class="admin-form-actions"><a class="admin-btn" href="./store-'+kind+'.html">打开商城 '+icon('arrow')+'</a>'
    +'<button class="admin-btn primary" type="submit">保存配置</button></div></form></section>';
}
function moduleRows() {
  const latest=adminData().modules[role]?.[selected];
  if (latest) return latest;
  const group=activeLeaf().group;
  const seed=actionSeeds[group]??actionSeeds.other;
  return seed.map(([name,area,status],index)=>({id:'rule-'+index,name,area,status,note:'',date:dateBefore(index+2)}));
}
function configPage(domain) {
  const state=adminData();
  if (domain==='logs'||domain==='exports') {
    const data=(domain==='logs'?state.logs:state.exports).filter((row)=>role==='platform'||row.scope===scope[role].name);
    return listPage({domain,headers:['记录','经营范围','时间'],rows:data.filter((row)=>candidate(row,[row.name,row.scope]))
      .map((row)=>tr(esc(row.name),esc(row.scope),esc(cnDate(row.date))))});
  }
  return listPage({domain,states:['启用','停用'],headers:['配置名称','适用范围','当前状态','最近更新','操作'],
    actions:btn('导出列表','data-export="settings"','download')+btn('新建配置','data-add="config"','plus','primary'),
    rows:moduleRows().filter((row)=>candidate(row,[row.name,row.area,row.note])).map((row)=>tr(
      cellMain(row.name,row.note),esc(row.area),status(row.status),esc(cnDate(row.date)),
      detailsButton('config',row.id,'编辑')))});
}
function renderWork() {
  const domain=domainFor(selected);
  let markup;
  if (selected==='overview') markup=overviewPage();
  else if (['orders','payments'].includes(domain)) markup=orderPage(domain);
  else if (['merchantAudit','merchants'].includes(domain)) markup=merchantPage(domain);
  else if (['goods','productAudit'].includes(domain)) markup=productPage(domain);
  else if (domain==='stores') markup=storesPage();
  else if (domain==='refunds') markup=refundPage();
  else if (domain==='settlement') markup=settlementPage();
  else if (domain==='coupons') markup=couponsPage();
  else if (domain==='appearance') markup=appearancePage();
  else markup=configPage(domain);
  $('admin-work').innerHTML=markup;
  document.title=(selected==='overview'?'经营工作台':activeLeaf().name)+' · '+scope[role].title+' · 韬沃 BBC';
}
function render() {
  renderMenu();
  renderHistory();
  renderWork();
}

let noticeTimer;
function notify(message) {
  const notice=$('admin-notice');
  notice.textContent=message;
  notice.hidden=false;
  window.clearTimeout(noticeTimer);
  noticeTimer=window.setTimeout(()=>{notice.hidden=true;},4000);
}
function formField(label,name,value='',required=false,type='text',attributes='') {
  return '<label>'+esc(label)+'<input type="'+type+'" name="'+name+'" value="'+esc(value)+'"'
    +(required?' required':'')+' '+attributes+'></label>';
}
function hiddenField(name,value) {
  return '<input type="hidden" name="'+name+'" value="'+esc(value)+'">';
}
function fields(items) {
  return '<dl class="admin-drawer-fields">'+items.map(([label,value])=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(value||'—')+'</dd></div>').join('')+'</dl>';
}
function section(title,body) {
  return '<section class="admin-drawer-section"><h3>'+esc(title)+'</h3>'+body+'</section>';
}
function actionForm(action,body,label,id='') {
  return '<form class="admin-form" data-drawer-form="'+esc(action)+'">'+(id?hiddenField('id',id):'')
    +body+'<div class="admin-form-actions"><p class="admin-form-error" role="alert" hidden></p>'
    +'<button type="submit" class="admin-btn primary">'+esc(label)+'</button></div></form>';
}
function decisionButtons(kind,id,approveLabel,rejectLabel) {
  const identifier='data-id="'+esc(id)+'"';
  return '<div class="admin-drawer-actions">'+btn(rejectLabel,'data-action="'+kind+'-reject" '+identifier,'','danger')
    +btn(approveLabel,'data-action="'+kind+'-approve" '+identifier,'check','primary')+'</div>';
}
function drawer(title,subtitle,markup,record) {
  const pane=$('admin-drawer');
  openRecord=record;
  pane.innerHTML='<div class="admin-drawer-header"><div><h2 id="admin-drawer-title">'+esc(title)+'</h2><p>'+esc(subtitle)+'</p></div>'
    +'<form method="dialog"><button type="submit" aria-label="关闭详情" class="admin-icon-btn">'+icon('close')+'</button></form></div>'
    +'<div class="admin-drawer-content">'+markup+'</div>';
  pane.querySelector('.admin-drawer-content').scrollTop=0;
  if (!pane.open) pane.showModal();
}
function showMerchant(id) {
  const item=merchantRows().find((row)=>row.id===id&&(role==='platform'||id==='huadong'));
  if(!item)return;
  const action=role==='platform'&&item.status==='待审核';
  drawer(action?'商户入驻审核':'商户主体详情',item.id,
    '<div class="admin-drawer-summary">'+icon('shop')+'<div><h3>'+esc(item.name)+'</h3><p>'+esc(item.type)+' · '+esc(item.category)+'</p></div>'+status(item.status)+'</div>'
    +section('入驻信息',fields([['商户联系人',item.contact],['主体所在城市',item.city],['统一社会信用代码',item.credit],
      ['拟开通门店',item.shopName],['提交时间',cnDate(item.date)],['审核备注',item.reason]]))
    +(action?decisionButtons('merchant',id,'通过并启用门店','驳回申请'):''),['merchant',id]);
}
function showStore(id) {
  const shop=allShops().find((row)=>row.id===id&&qualifies({...row,shopId:row.id}));
  if(!shop)return;
  const form=role==='platform'||role==='merchant'||role==='shop'?actionForm('store',
    formField('营业时间','hours',shop.hours,true,'text','maxlength="64"')
    +formField('售后退货地址','returnAddress',shop.returnAddress ?? shop.address,true,'text','maxlength="100"')
    +'<label class="admin-check"><input type="checkbox" name="delivery" '+(shop.delivery?'checked':'')+'> 支持送货上门</label>'
    +'<label class="admin-check"><input type="checkbox" name="pickup" '+(shop.pickup?'checked':'')+'> 支持到店自提</label>','保存门店信息',id):'';
  drawer('门店信息',shop.name,section('门店地址',fields([['营业地址',shop.address],['所在区域',shop.district]]))
    +section('营业设置',form),['store',id]);
}
function allAdminProducts() {
  return [...new Map([...products,...(readBuyerState().publishedProducts??[]),...auditRows()].map((item)=>[item.id,item])).values()]
    .map((item)=>({...item,merchantId:allShops().find(({id})=>id===item.shopId)?.merchantId})).filter(qualifies);
}
function showProduct(id) {
  const item=allAdminProducts().find((product)=>product.id===id);
  if(!item)return;
  const action=role==='platform'&&item.status==='待平台审核';
  drawer(action?'商户商品审核':'商品详情',item.id,
    '<div class="admin-drawer-summary">'+(item.image?'<img src="'+esc(item.image)+'" alt="" width="56" height="56">':icon('goods'))+
    '<div><h3>'+esc(item.name)+'</h3><p>'+esc(shopName(item.shopId))+'</p></div>'+status(item.status)+'</div>'
    +section('商品信息',fields([['销售类目',categoryLabel(item.category)],['零售价格',money(item.price)],['提交时间',cnDate(item.date)],
      ['品牌',item.brand],['商品说明',item.description],['审核备注',item.reason]]))
    +section('规格与库存',table(['规格','单价','库存'],(item.variants??[]).map((variant)=>tr(
      esc(variant.name),money(variant.price),qty(variant.stock)))))
    +(action?decisionButtons('product',id,'审核通过并上架','驳回商品'):'')
    +(role==='shop'&&['已驳回','销售中'].includes(item.status)?'<div class="admin-drawer-actions">'
      +btn('编辑商品','data-edit-product="'+esc(id)+'"','goods','primary')+'</div>':''),['product',id]);
}
function showProductForm(existing) {
  if (!['platform','shop'].includes(role)) return;
  drawer(existing?'编辑商品':'新建商品','商品提交后进入平台审核队列。',
    actionForm('product',formField('商品名称','name',existing?.name,true,'text','maxlength="60"')
      +'<label>销售类目<select name="category">'+Object.entries(categoryKeys).map(([label,key])=>'<option value="'+key+'"'+(existing?.category===key?' selected':'')+'>'+label+'</option>').join('')+'</select></label>'
      +formField('零售单价（元）','price',existing?.price,true,'number','min="0.01" step="0.01" max="999999"')
      +formField('可售库存','stock',existing?.stock??existing?.variants?.[0]?.stock,true,'number','min="0" max="999999" step="1"')
      +'<label>商品说明<textarea name="description" rows="3" maxlength="200">'+esc(existing?.description??'')+'</textarea></label>','提交平台审核',existing?.id??''),null);
}
function showOrder(id,view='order') {
  const order=orderRows().find((item)=>item.id===id);
  if(!order)return;
  const shipment=role!=='merchant'&&order.status==='待发货'&&!isRefundOpen(order.afterSale);
  const pickup=order.fulfillment==='pickup';
  const fee=settlement(order);
  const list=section('商品明细',table(['商品 / 规格','数量','单价'],(order.items??[]).map((item)=>tr(
    cellMain(item.name,item.variantName),qty(item.qty),money(item.unitPrice)))));
  const flight=shipment?section(pickup?'门店自提核销':'出库与配送',actionForm(pickup?'pickup':'ship',
    pickup?formField('核销码','code','',true,'text','inputmode="numeric" pattern="[0-9]{6}" maxlength="6"')
      : '<label>快递公司<select name="company">'+carriers.map((name)=>'<option>'+name+'</option>').join('')+'</select></label>'
        +formField('物流单号','number','',true,'text','pattern="[A-Za-z0-9-]{6,26}" minlength="6" maxlength="26"'),
    pickup?'确认核销':'确认发货',id)):'';
  const summary='<div class="admin-drawer-summary">'+icon('orders')+'<div><h3>'+esc(order.id)+'</h3><p>'+esc(order.shopName)+'</p></div>'+status(order.status)+'</div>';
  const amounts=section('金额明细',fields([['订单实付',money(fee.pay)],['累计退款',money(fee.refunded)],['平台佣金',money(fee.fee)],['可结算净额',money(fee.net)]]));
  drawer(view==='settlement'?'结算明细':'订单详情',order.parentId||'实物订单',summary
    +section('订单信息',fields([['购买会员',order.buyerName],['下单时间',cnDate(order.createdAt)],['履约方式',pickup?'到店自提':'送货上门'],
      ['收货 / 自提地址',order.address],['快递公司',order.tracking?.company??order.tracking?.carrier],['物流单号',order.tracking?.number]]))
    +list+amounts+(view==='order'?flight:'')+(view==='order'&&order.afterSale?'<div class="admin-drawer-actions">'
      +btn('查看售后','data-record="refund" data-id="'+esc(id)+'"')+'</div>':''),[view,id]);
}
function showRefund(id) {
  const row=orderRows().find((order)=>order.id===id);
  if(!row?.afterSale)return;
  const info=row.afterSale;
  const canAct=role!=='merchant'&&isRefundOpen(info);
  const amount=Math.min(Math.max(0,row.payAmount-(row.refundedAmount??0)),Number(info.amount??row.payAmount));
  const waitReturn=info.type==='退货退款'&&['待审核','申请中','处理中'].includes(info.status);
  const tracking=typeof info.returnTracking==='object'?info.returnTracking?.number:info.returnTracking;
  drawer('售后审核',row.id,
    '<div class="admin-drawer-summary">'+icon('orders')+'<div><h3>'+esc(info.type)+'</h3><p>'+esc(row.shopName)+'</p></div>'+status(info.status)+'</div>'
    +section('申请信息',fields([['申请原因',info.reason],['售后说明',info.note],['退货物流单号',tracking],['订单实付',money(row.payAmount)],
      ['已退款',money(row.refundedAmount??0)],['本次可退',money(amount)],['审核备注',info.decisionNote]]))
    +(canAct&&(info.status==='待退货'&&!tracking)
      ?'<p class="admin-boundary">等待买家填写回寄物流单号，签收验货后可完成退款。</p>'
      :canAct?decisionButtons('refund',id,waitReturn?'同意退货':'确认退款','驳回申请'):''),
    ['refund',id]);
}
function showConfig(id) {
  const row=id?moduleRows().find((item)=>item.id===id):null;
  if(id&&!row)return;
  drawer(id?'编辑配置':'新建配置',activeLeaf().name,
    actionForm('config',formField('配置名称','name',row?.name,true,'text','maxlength="52"')
      +formField('适用范围','area',row?.area??scope[role].name,true,'text','maxlength="52"')
      +'<label>启停状态<select name="status"><option>启用</option><option'+(row?.status==='停用'?' selected':'')+'>停用</option></select></label>'
      +'<label>配置说明<textarea name="note" rows="3" maxlength="160">'+esc(row?.note??'')+'</textarea></label>'
      +'<p class="admin-boundary">配置保存在当前浏览器。跨系统调用将在原型开发阶段接入。</p>','保存配置',id),id?['config',id]:null);
}
function showCoupon(id) {
  const row=id?couponRows().find((item)=>item.id===id):null;
  if(id&&!row)return;
  drawer(id?'编辑优惠券':'新建优惠券','优惠券启用后可在买家商城领取。',actionForm('coupon',
    formField('优惠券名称','name',row?.name,true,'text','maxlength="40"')
    +formField('订单满额（元）','threshold',row?.threshold??129,true,'number','min="1" step="0.01"')
    +formField('优惠金额（元）','discount',row?.discount??10,true,'number','min="0.01" step="0.01"')
    +(role==='platform'?'<label>适用门店<select name="shopId"><option value="">全部门店</option>'
      +allShops().map((shop)=>'<option value="'+esc(shop.id)+'"'+(row?.shopId===shop.id?' selected':'')+'>'+esc(shop.name)+'</option>').join('')+'</select></label>':'')
    +'<label class="admin-check"><input type="checkbox" name="enabled" '+(row?.active!==false?'checked':'')+'> 启用优惠券</label>','保存优惠券',id),id?['coupon',id]:null);
}
function showRecord(kind,id) {
  ({merchant:showMerchant,store:showStore,product:showProduct,order:showOrder,
    settlement:(id)=>showOrder(id,'settlement'),refund:showRefund,config:showConfig,coupon:showCoupon})[kind]?.(id);
}
function rejection(kind,id) {
  const label={merchant:'商户入驻申请',product:'商品审核申请',refund:'售后申请'}[kind];
  drawer('驳回'+label,id,actionForm('reject-'+kind,
    '<label>驳回原因<textarea name="reason" rows="4" required maxlength="200" placeholder="填写业务方可据此补充资料的原因"></textarea></label>','确认驳回',id),null);
}
function approve(kind,id) {
  if (kind==='merchant'&&role==='platform') {
    const merchant=merchantRows().find((row)=>row.id===id&&row.status==='待审核');
    if(!merchant)return;
    const shop={id:id+'-store',merchantId:id,name:merchant.shopName,district:merchant.city,address:merchant.city+'待配置营业地址',
      hours:'10:00–20:00',pickup:true,delivery:true,freight:8,freeOver:129,promoAt:149,reduction:15,category:'home'};
    saveAdmin((state)=>{state.merchants[id]={status:'已通过',reason:''};state.stores.push(shop);},'通过入驻审核：'+merchant.name);
    updateBuyer((state)=>{state.shops=[...(state.shops??[]).filter((row)=>row.id!==shop.id),shop];});
    notify('商户已通过审核，默认门店已创建。');
  } else if (kind==='product'&&role==='platform') {
    const product=auditRows().find((row)=>row.id===id&&row.status==='待平台审核');
    if(!product)return;
    const published={...product,status:'销售中',reason:'',category:categoryKeys[product.category]??product.category};
    saveAdmin((state)=>{state.audits[id]=published;},'上架商品：'+product.name);
    updateBuyer((state)=>{state.publishedProducts=[...(state.publishedProducts??[]).filter((row)=>row.id!==id),published];});
    notify('商品已审核上架，并同步至买家商城。');
  } else if (kind==='refund'&&role!=='merchant') {
    const order=orderRows().find((row)=>row.id===id);
    if(!order||!isRefundOpen(order.afterSale))return;
    const info=order.afterSale;
    if(info.type==='退货退款'&&['待审核','申请中','处理中'].includes(info.status)) {
      updateOrder(id,{afterSale:{...info,status:'待退货'}},'通过退货申请：'+id);
      notify('已同意退货，等待填写回寄信息。');
      renderWork();showRefund(id);return;
    }
    if(info.type==='退货退款'&&!info.returnTracking)return;
    const previous=Number(order.refundedAmount??0);
    const amount=rounded(Math.min(Number(info.amount??order.payAmount),Number(order.payAmount)-previous));
    if(!Number.isFinite(amount)||amount<=0)return;
    const refundedAmount=rounded(previous+amount);
    const fullyRefunded=refundedAmount>=order.payAmount;
    updateOrder(id,{afterSale:{...info,status:'退款完成',amount},refundedAmount,
      ...(fullyRefunded?{status:'已关闭（售后完成）'}:{})},'确认退款：'+id);
    if (fullyRefunded) {
      updateBuyer((state)=>{
        state.stock??={};
        const lineup=[...products,...(state.publishedProducts??[])];
        for (const item of order.items??[]) {
          const source=lineup.find((product)=>product.id===item.productId)?.variants.find((variant)=>variant.id===item.sku);
          if(source) state.stock[item.sku]=(state.stock[item.sku]??source.stock)+Number(item.qty);
        }
      });
    }
    notify('退款已记录，结算净额已更新。');
  } else {
    return;
  }
  renderWork();
  showRecord(kind,id);
}
function showFormError(form,message) {
  const node=form.querySelector('.admin-form-error');
  node.hidden=false;
  node.textContent=message;
}
function saveDrawer(form) {
  const action=form.dataset.drawerForm;
  const data=Object.fromEntries(new FormData(form));
  const id=data.id;
  if(action==='config') {
    if(!data.name.trim()||!data.area.trim())return showFormError(form,'请填写配置名称与适用范围。');
    const rows=moduleRows();
    const record={id:id??'rule-'+Date.now(),name:data.name.trim(),area:data.area.trim(),status:data.status,note:data.note.trim(),date:new Date().toISOString()};
    saveAdmin((state)=>{
      state.modules[role]??={};
      state.modules[role][selected]=[record,...rows.filter((item)=>item.id!==record.id)];
    },'保存配置：'+activeLeaf().name);
  } else if(action==='product'&&['shop','platform'].includes(role)) {
    if(!data.name.trim())return showFormError(form,'请填写商品名称。');
    const shopId=role==='shop'?'flagship':'self';
    const existing=id?allAdminProducts().find((row)=>row.id===id&&row.shopId===shopId):null;
    const name=data.name.trim();
    const rowId=existing?.id??'TW-'+Date.now();
    const price=rounded(data.price),stock=Number(data.stock);
    const related=products.find((product)=>product.category===data.category)??products[0];
    const item={id:rowId,name,category:data.category,shopId,price,stock,brand:existing?.brand??'韬沃甄选',
      image:existing?.image??related?.image,description:data.description.trim(),date:new Date().toISOString(),
      status:role==='platform'?'销售中':'待平台审核',sold:existing?.sold??0,
      variants:[{id:existing?.variants?.[0]?.id??rowId+'-01',name:existing?.variants?.[0]?.name??'标准规格',price,stock}]};
    saveAdmin((state)=>{state.audits[rowId]=item;},'提交商品：'+name);
    if(role==='platform')updateBuyer((state)=>{
      state.publishedProducts=[...(state.publishedProducts??[]).filter((product)=>product.id!==rowId),item];
    });
  } else if(action==='ship'||action==='pickup') {
    const order=orderRows().find((item)=>item.id===id);
    if(!order||role==='merchant'||order.status!=='待发货'||isRefundOpen(order.afterSale))return showFormError(form,'订单状态已变更，请重新核对。');
    if(action==='ship'&&order.fulfillment!=='pickup') {
      updateOrder(id,{status:'待收货',tracking:{company:data.company,number:data.number.trim()}},'确认发货：'+id);
    } else if(action==='pickup'&&order.fulfillment==='pickup') {
      if(order.pickupCode&&data.code!==String(order.pickupCode))return showFormError(form,'核销码与订单不符。');
      updateOrder(id,{status:'已完成',pickupVerifiedAt:new Date().toISOString()},'完成自提核销：'+id);
    }
  } else if(action==='coupon') {
    if(!data.name.trim())return showFormError(form,'请填写优惠券名称。');
    if(Number(data.discount)>=Number(data.threshold))return showFormError(form,'优惠金额须低于使用门槛。');
    const coupon={id:id??'coupon-'+Date.now(),name:data.name.trim(),threshold:rounded(data.threshold),
      discount:rounded(data.discount),shopId:role==='shop'?'flagship':data.shopId||null,active:data.enabled==='on'};
    updateBuyer((state)=>{state.coupons=[...(state.coupons??[]).filter((item)=>item.id!==coupon.id),coupon];});
    saveAdmin(()=>{},'保存优惠券：'+coupon.name);
  } else if(action==='store') {
    const old=allShops().find((row)=>row.id===id&&qualifies({...row,shopId:row.id}));
    if(!old)return;
    const store={...old,hours:data.hours.trim(),returnAddress:data.returnAddress.trim(),delivery:data.delivery==='on',pickup:data.pickup==='on'};
    updateBuyer((state)=>{state.shops=[...(state.shops??[]).filter((item)=>item.id!==id),store];});
    saveAdmin(()=>{},'维护门店：'+old.name);
  } else if(action.startsWith('reject-')) {
    const reason=data.reason.trim();
    if(!reason)return showFormError(form,'请明确填写驳回原因。');
    if(action==='reject-refund'&&role!=='merchant') {
      const order=orderRows().find((item)=>item.id===id&&isRefundOpen(item.afterSale));
      if(!order)return;
      updateOrder(id,{afterSale:{...order.afterSale,status:'已驳回',decisionNote:reason}},'驳回售后：'+id);
    } else if(action==='reject-product'&&role==='platform'&&auditRows().some((item)=>item.id===id&&item.status==='待平台审核')) {
      saveAdmin((state)=>{state.audits[id]={...state.audits[id],status:'已驳回',reason};},'驳回商品：'+id);
    } else if(action==='reject-merchant'&&role==='platform'&&merchantRows().some((item)=>item.id===id&&item.status==='待审核')) {
      saveAdmin((state)=>{state.merchants[id]={status:'已驳回',reason};},'驳回商户：'+id);
    } else return;
  } else return;
  $('admin-drawer').close();
  renderWork();
  notify(action.startsWith('reject-')?'已保存驳回原因。':action==='ship'?'发货信息已保存。':action==='pickup'?'门店自提已核销。':'设置已保存。');
}

function csvEscape(value) {
  const string=String(value??'');
  const safe=/^[=+@-]/.test(string)?'\u0027'+string:string;
  return '"'+safe.replaceAll('"','""')+'"';
}
function exportCurrent(domain) {
  const name=selected==='overview'?'经营概况':activeLeaf().name;
  const first=$('admin-work').querySelector('table');
  const rows=domain==='overview'
    ? [['日期','成交金额','订单量'],...dataSeries(orderRows(),range).map((point)=>[dayKey(point.date),point.amount,point.count])]
    : [...(first?.rows??[])].map((row)=>[...row.cells].slice(0,-1).map((cell)=>cell.innerText.trim()));
  const data='\ufeff'+rows.map((row)=>row.map(csvEscape).join(',')).join('\r\n');
  const link=document.createElement('a');
  const url=URL.createObjectURL(new Blob([data],{type:'text/csv;charset=utf-8'}));
  link.href=url;
  link.download='韬沃BBC-'+name+'-'+dayKey(new Date())+'.csv';
  link.click();
  window.setTimeout(()=>URL.revokeObjectURL(url),2000);
  saveAdmin((state)=>{state.exports.unshift({name,scope:scope[role].name,date:new Date().toISOString()});},'导出：'+name);
  notify('已生成当前范围的报表。');
}
function renderSearch(search) {
  const query=search.trim().toLowerCase();
  const results=[overview,...catalog.values()].filter((item)=>item.guide.join('').toLowerCase().includes(query)).slice(0,query?32:8);
  $('admin-search-results').innerHTML=results.length?results.map((item)=>'<a href="?role='+role+'&amp;view='+encodeURIComponent(item.id)
    +'" data-route="'+esc(item.id)+'"><span>'+esc(item.name)+'</span><small>'+esc(item.guide.slice(0,-1).join(' / ')||'经营管理')+'</small>'+icon('chevron')+'</a>').join('')
    : '<p>未找到匹配菜单。可尝试输入所属模块名称。</p>';
}
function openMenuSearch() {
  const dialog=$('admin-search-dialog');
  if(dialog.open)return;
  dialog.innerHTML='<header><h2 id="admin-search-title">查找菜单</h2><form method="dialog">'
    +'<button type="submit" class="admin-icon-btn" aria-label="关闭搜索">'+icon('close')+'</button></form></header>'
    +'<label class="admin-input-icon">'+icon('search')+'<input type="search" id="admin-search-input" aria-label="输入菜单名称" placeholder="例如：售后列表、结算汇总"></label>'
    +'<div id="admin-search-results" class="admin-search-results"></div>';
  renderSearch('');
  dialog.showModal();
  $('admin-search-input').focus();
}
function bindEvents() {
  document.addEventListener('click',(event)=>{
    const target=event.target.closest('button,a');
    if(!target)return;
    const data=target.dataset;
    if(data.route!==undefined) {
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      if($('admin-search-dialog').open)$('admin-search-dialog').close();
      goto(data.route,{focus:true});
      document.body.classList.remove('admin-mobile-menu');
    } else if(data.menu!==undefined) {
      if(catalog.has(data.menu))goto(data.menu);
      else {
        expandedGroup=expandedGroup===data.menu?'':data.menu;
        renderMenu();
        $('admin-menu').querySelectorAll('[data-menu]').forEach((control)=>{if(control.dataset.menu===data.menu)control.focus();});
      }
    } else if(data.closeTab!==undefined) {
      const index=tabs.indexOf(data.closeTab);
      tabs=tabs.filter((id)=>id!==data.closeTab);
      syncTabs();
      if(selected===data.closeTab)goto(tabs[Math.max(0,index-1)]??'overview');
      else renderHistory();
    } else if(data.sidebar!==undefined) {
      if(window.matchMedia('(max-width:760px)').matches)document.body.classList.toggle('admin-mobile-menu');
      else document.body.classList.toggle('admin-sidebar-collapsed');
    } else if(data.searchMenu!==undefined)openMenuSearch();
    else if(data.focusTasks!==undefined) {
      if(selected!=='overview')goto('overview');
      $('admin-tasks').focus();
      $('admin-tasks').scrollIntoView({block:'center'});
    } else if(data.record!==undefined)showRecord(data.record,data.id);
    else if(data.export!==undefined)exportCurrent(data.export);
    else if(data.add==='config')showConfig('');
    else if(data.add==='product')showProductForm();
    else if(data.add==='coupon')showCoupon('');
    else if(data.editProduct)showProductForm(allAdminProducts().find((row)=>row.id===data.editProduct));
    else if(data.action) {
      const [kind,decision]=data.action.split('-');
      if(decision==='approve')approve(kind,data.id);
      else rejection(kind,data.id);
    } else if(data.clearFilter!==undefined) {
      filter={query:'',status:''};
      scopeShop='';
      renderWork();
    }
  });
  document.addEventListener('input',(event)=>{
    if(event.target.id==='admin-search-input')renderSearch(event.target.value);
  });
  document.addEventListener('change',(event)=>{
    if(event.target.hasAttribute('data-range')) {
      range=Number(event.target.value);
      renderWork();
      $('admin-work').querySelector('[data-range]').focus();
    } else if(event.target.hasAttribute('data-shop-scope')) {
      scopeShop=event.target.value;
      const form=new FormData(event.target.form);
      filter={query:form.get('query')?.trim().toLowerCase()??'',status:form.get('status')??''};
      renderWork();
      $('admin-work').querySelector('[data-shop-scope]')?.focus();
    }
  });
  document.addEventListener('submit',(event)=>{
    const form=event.target;
    if(form.id==='admin-filter') {
      event.preventDefault();
      const input=new FormData(form);
      filter={query:input.get('query').trim().toLowerCase(),status:input.get('status')??''};
      renderWork();
      $('admin-filter').querySelector('input').focus();
    } else if(form.id==='admin-appearance-form') {
      event.preventDefault();
      const input=Object.fromEntries(new FormData(form));
      const kind=selected.startsWith('wxapp.pcmall')?'pc':'h5';
      if(role!=='platform')return;
      updateBuyer((state)=>{state.appearance={...state.appearance,[kind]:{title:input.title.trim(),announcement:input.announcement.trim()}};});
      saveAdmin(()=>{},'保存商城内容：'+kind.toUpperCase());
      notify('商城内容已保存。');
    } else if(form.dataset.drawerForm) {
      event.preventDefault();
      saveDrawer(form);
    }
  });
  document.addEventListener('keydown',(event)=>{
    if(event.key==='/'&&!event.ctrlKey&&!event.altKey&&!event.metaKey
      &&!event.target.matches('input,textarea,select,[contenteditable]')&&!$('admin-drawer').open) {
      event.preventDefault();openMenuSearch();
    }
    if(event.key==='Escape')document.body.classList.remove('admin-mobile-menu');
  });
  window.addEventListener('storage',(event)=>{
    if(![localStateKey,buyerStorageKey,null].includes(event.key))return;
    if($('admin-drawer').open&&openRecord&&!$('admin-drawer').querySelector('input:focus,textarea:focus,select:focus'))showRecord(...openRecord);
    renderWork();
  });
}
async function start() {
  try {
    const response=await fetch('./admin-menus.json');
    if(!response.ok)throw new Error('Menus unavailable');
    menus=await response.json();
    catalog=new Map(flatten(menus[role]).map((node)=>[node.id,node]));
    renderTop();
    $('sidebar-switch-icon').innerHTML=icon('exit');
    loadTabs();
    bindEvents();
    goto(catalog.has(params.get('view'))?params.get('view'):'overview');
  } catch (error) {
    $('admin-work').innerHTML='<div class="admin-panel admin-error"><h1>管理菜单未能加载</h1><p>请从本地预览服务重新打开此页。</p><a class="admin-btn" href="./login.html">返回登录入口</a></div>';
    console.error(error);
  }
}
start();
