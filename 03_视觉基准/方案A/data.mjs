// 韬沃 BBC 多商户商城系统｜方案 A 共享真实业务数据（24 SKU / 4 商户 / 3 后台完整菜单 / 12 订单 / 结算 / 优惠券）

export const BRAND = {
  company: '韬沃科技',
  product: '韬沃 BBC 多商户商城系统',
  shortName: '韬沃 BBC',
  hotline: '400-616-2108',
  address: '上海市徐汇区桂平路555号',
  copyright: '© 2026 韬沃科技 · 沪ICP备17015232号-3',
};

export const PORTAL_MENUS = {
  platform: {
    id: 'platform',
    label: '平台管理端',
    account: '15000223499',
    role: '平台超级管理员',
    org: '韬沃科技运营总部',
    modules: [
      { id: 'dashboard', name: '概况', icon: 'grid', subs: ['经营大盘'] },
      { id: 'goods', name: '商品', icon: 'box', subs: ['自营商品', '商户商品审核', '管理分类', '销售分类', '商品标签', '商品规格', '商品品牌', '商品参数'] },
      { id: 'order', name: '订单', icon: 'file', subs: ['订单列表', '自营订单', '批量发货', '售后列表', '订单设置', '售后原因', '商品限购'] },
      { id: 'member', name: '会员', icon: 'users', subs: ['会员列表', '会员等级', '付费记录', '积分规则', '积分流水', '客户标签', '会员触达'] },
      { id: 'merchant', name: '商户', icon: 'store', subs: ['商户类目', '商户列表', '入驻审核', '入驻店铺', '退货地址', '店铺标签', '附近门店'] },
      { id: 'supplier', name: '供应', icon: 'truck', subs: ['供应商商品', '供货审核', '供应商列表', '供应商账号'] },
      { id: 'marketing', name: '营销', icon: 'tag', subs: ['券管理', '满折满减', '限时特惠', '组合购', '拼团秒杀', '分销推广'] },
      { id: 'content', name: '内容', icon: 'edit', subs: ['软文列表', '素材管理', 'UGC笔记', '商品评价'] },
      { id: 'finance', name: '财务', icon: 'wallet', subs: ['交易单', '退款单', '退款失败', '结算汇总', '结算配置', '线下转账审核', '开票申请'] },
      { id: 'data', name: '数据', icon: 'chart', subs: ['商品统计', '交易统计', '会员统计', '店铺统计', '导出记录'] },
      { id: 'decorate', name: '装修', icon: 'layout', subs: ['移动首页', '移动分类', '商城配色', 'PC模板', 'PC导航'] },
      { id: 'points', name: '积分商城', icon: 'gift', subs: ['积分商品', '积分订单', '基础配置'] },
      { id: 'apps', name: '应用', icon: 'layers', subs: ['斗拱分账', '企业购', '导购助手', '社区团购', '应用市场'] },
      { id: 'setting', name: '设置', icon: 'settings', subs: ['平台账号', '系统角色', '菜单管理', '支付配置', '运费模板', '操作日志'] },
    ],
  },
  merchant: {
    id: 'merchant',
    label: '商家管理端',
    account: '15000223498',
    role: '华东品牌商户主理人',
    org: '云栖生活商贸有限公司（旗下 2 门店）',
    modules: [
      { id: 'dashboard', name: '概况', icon: 'grid', subs: ['商户经营大盘'] },
      { id: 'order', name: '交易', icon: 'file', subs: ['实物订单', '售后列表', '交易单', '退款单', '退款失败日志'] },
      { id: 'merchant', name: '商家', icon: 'store', subs: ['商家信息', '店铺列表', '售后地址'] },
      { id: 'finance', name: '统计', icon: 'chart', subs: ['交易统计', '店铺统计', '商品统计', '结算汇总', '配送员业绩'] },
      { id: 'setting', name: '设置', icon: 'settings', subs: ['店铺管理员', '配送员', '账号管理', '权限审批', '导出列表', '操作日志'] },
      { id: 'apps', name: '应用', icon: 'layers', subs: ['斗拱分账-进件', '斗拱分账-明细'] },
    ],
  },
  shopadmin: {
    id: 'shopadmin',
    label: '入驻门店端',
    account: '13600000006',
    role: '门店店长',
    org: '韬沃严选1号旗舰店（上海徐汇仓）',
    modules: [
      { id: 'goods', name: '商品', icon: 'box', subs: ['商品管理', '商品导入', '商品品牌', '店铺分类', '商品标签', '商品评价', '素材管理'] },
      { id: 'order', name: '交易', icon: 'file', subs: ['全部订单', '交易单', '售后列表', '退款单', '运费模板', '配送管理'] },
      { id: 'member', name: '会员', icon: 'users', subs: ['会员列表', '群发优惠券', '打标签', '会员导出'] },
      { id: 'merchant', name: '店铺', icon: 'store', subs: ['店铺信息'] },
      { id: 'marketing', name: '营销', icon: 'tag', subs: ['优惠券管理', '限时优惠', '满减满折', '组合购', '社区团购'] },
      { id: 'finance', name: '报表', icon: 'chart', subs: ['店铺统计', '结算汇总'] },
      { id: 'apps', name: '应用', icon: 'layers', subs: ['斗拱分账', 'Adapay分账', '企业购'] },
      { id: 'setting', name: '设置', icon: 'settings', subs: ['店铺管理员', '店铺角色', '配送员', '导出列表', '脱敏申请'] },
    ],
  },
};

export const SHOPS = [
  { id: 'SH-01', name: '韬沃严选自营店', merchant: '韬沃科技直营', type: '平台自营', rating: 4.9, city: '上海徐汇', fans: '8.4万', commission: '0%' },
  { id: 'SH-02', name: '韬沃严选1号旗舰店', merchant: '云栖生活商贸', type: '品牌旗舰店', rating: 4.9, city: '上海静安', fans: '5.2万', commission: '5.0%' },
  { id: 'SH-03', name: '清研植萃个护专营店', merchant: '清研生物科技', type: '品牌专营店', rating: 4.8, city: '杭州滨江', fans: '3.9万', commission: '6.0%' },
  { id: 'SH-04', name: '禾味臻选食品旗舰店', merchant: '禾味供应链集团', type: '冷链旗舰店', rating: 4.9, city: '苏州园区', fans: '6.1万', commission: '4.5%' },
];

export const PRODUCTS = [
  { id: 'TW-1001', title: '星曜 Air Pro 主动降噪头戴耳机', cat: '数码3C', brand: '声域 SoundLab', shopId: 'SH-01', shop: '韬沃严选自营店', price: 899, vipPrice: 829, marketPrice: 1199, stock: 142, sales: 1860, status: '销售中', tag: '自营直降', specs: ['钛银灰', '深空蓝', '云雾白'], img: 'assets/cat_digital.png', promo: '满800减80' },
  { id: 'TW-1002', title: '140W 氮化镓四口桌面快充工作站', cat: '数码3C', brand: '韬沃智造', shopId: 'SH-01', shop: '韬沃严选自营店', price: 259, vipPrice: 239, marketPrice: 329, stock: 318, sales: 3240, status: '销售中', tag: '限时特惠', specs: ['星河银/2m线', '曜石灰/2m线'], img: 'assets/cat_digital.png', promo: '领券立减20' },
  { id: 'TW-1003', title: '铝合金护眼智能屏幕挂灯 Pro', cat: '数码3C', brand: '明境 Lumen', shopId: 'SH-01', shop: '韬沃严选自营店', price: 329, vipPrice: 299, marketPrice: 399, stock: 86, sales: 1120, status: '销售中', tag: '热销榜', specs: ['标准无线旋钮版', '双光源感应版'], img: 'assets/cat_digital.png', promo: '满300减30' },
  { id: 'TW-1004', title: '磁吸无线三合一折叠充底座', cat: '数码3C', brand: '韬沃智造', shopId: 'SH-02', shop: '韬沃严选1号旗舰店', price: 199, vipPrice: 179, marketPrice: 269, stock: 12, sales: 940, status: '库存预警', tag: '企业购专享', specs: ['冰川蓝', '冷岩灰'], img: 'assets/cat_digital.png', promo: '满2件9折' },
  { id: 'TW-1005', title: '机械矮轴三模静音办公键盘 84键', cat: '数码3C', brand: '键语 KeyCraft', shopId: 'SH-02', shop: '韬沃严选1号旗舰店', price: 469, vipPrice: 439, marketPrice: 549, stock: 64, sales: 785, status: '待平台审核', tag: '新品首发', specs: ['静音茶轴/白蓝', '红轴/深海灰'], img: 'assets/cat_digital.png', promo: '新品满减50' },
  { id: 'TW-1006', title: '便携固态硬盘 1TB USB3.2 高速版', cat: '数码3C', brand: '存曜 DataCore', shopId: 'SH-01', shop: '韬沃严选自营店', price: 549, vipPrice: 519, marketPrice: 649, stock: 95, sales: 1510, status: '销售中', tag: '自营保障', specs: ['1TB 银灰', '2TB 银灰'], img: 'assets/cat_digital.png', promo: '赠收纳保护套' },

  { id: 'TW-2001', title: '云栖极简手作陶瓷手冲咖啡壶礼盒', cat: '品质家居', brand: '云栖 YunQi', shopId: 'SH-02', shop: '韬沃严选1号旗舰店', price: 368, vipPrice: 338, marketPrice: 458, stock: 94, sales: 1420, status: '销售中', tag: '品牌推荐', specs: ['月白釉 600ml', '青瓷釉 600ml'], img: 'assets/cat_home.png', promo: '满300减40' },
  { id: 'TW-2002', title: '恒温控温拉丝不锈钢细口手冲壶', cat: '品质家居', brand: '云栖 YunQi', shopId: 'SH-02', shop: '韬沃严选1号旗舰店', price: 429, vipPrice: 395, marketPrice: 529, stock: 57, sales: 890, status: '销售中', tag: '限时特惠', specs: ['0.8L 哑光银', '1.0L 奶霜白'], img: 'assets/cat_home.png', promo: '领券减40' },
  { id: 'TW-2003', title: '新疆长绒棉 80支贡缎四件套', cat: '品质家居', brand: '素眠 Loom', shopId: 'SH-02', shop: '韬沃严选1号旗舰店', price: 599, vipPrice: 549, marketPrice: 799, stock: 41, sales: 2130, status: '销售中', tag: '爆款复购', specs: ['1.5m床 浅雾蓝', '1.8m床 燕麦白'], img: 'assets/cat_home.png', promo: '满500减60' },
  { id: 'TW-2004', title: '雪松琥珀无火藤条香薰 200ml', cat: '品质家居', brand: '云栖 YunQi', shopId: 'SH-02', shop: '韬沃严选1号旗舰店', price: 158, vipPrice: 142, marketPrice: 198, stock: 8, sales: 1650, status: '库存预警', tag: '组合购', specs: ['雨后雪松', '白茶佛手柑'], img: 'assets/cat_home.png', promo: '加29元换购替换装' },
  { id: 'TW-2005', title: '可折叠实木岩板边几茶桌', cat: '品质家居', brand: '木言 Studio', shopId: 'SH-02', shop: '韬沃严选1号旗舰店', price: 680, vipPrice: 628, marketPrice: 860, stock: 26, sales: 310, status: '待平台审核', tag: '门店自提', specs: ['白蜡木原色', '胡桃木深色'], img: 'assets/cat_home.png', promo: '满600减80' },
  { id: 'TW-2006', title: '食品级316L真空保温闷烧壶', cat: '品质家居', brand: '云栖 YunQi', shopId: 'SH-01', shop: '韬沃严选自营店', price: 139, vipPrice: 125, marketPrice: 189, stock: 210, sales: 2640, status: '销售中', tag: '自营热卖', specs: ['550ml 雾蓝', '750ml 浅灰'], img: 'assets/cat_home.png', promo: '满2件减30' },

  { id: 'TW-3001', title: '清研植萃积雪草修护精华液 50ml', cat: '植萃个护', brand: '清研 PureLab', shopId: 'SH-03', shop: '清研植萃个护专营店', price: 288, vipPrice: 258, marketPrice: 368, stock: 165, sales: 3420, status: '销售中', tag: '口碑第一', specs: ['50ml 正装', '50ml+15ml礼盒'], img: 'assets/cat_care.png', promo: '买赠同款小样' },
  { id: 'TW-3002', title: '氨基酸云朵净澈洁面慕斯 180ml', cat: '植萃个护', brand: '清研 PureLab', shopId: 'SH-03', shop: '清研植萃个护专营店', price: 118, vipPrice: 105, marketPrice: 158, stock: 420, sales: 5180, status: '销售中', tag: '满减爆品', specs: ['单瓶装', '双瓶囤货装'], img: 'assets/cat_care.png', promo: '第2件半价' },
  { id: 'TW-3003', title: '尤加利控油蓬松植萃洗发露 500ml', cat: '植萃个护', brand: '森语 Botanica', shopId: 'SH-03', shop: '清研植萃个护专营店', price: 148, vipPrice: 132, marketPrice: 188, stock: 132, sales: 1920, status: '销售中', tag: '店铺券可用', specs: ['控油蓬松型', '柔顺滋养型'], img: 'assets/cat_care.png', promo: '满199减30' },
  { id: 'TW-3004', title: '声波变频护龈电动牙刷礼盒', cat: '植萃个护', brand: '净齿 OralPro', shopId: 'SH-01', shop: '韬沃严选自营店', price: 299, vipPrice: 269, marketPrice: 399, stock: 74, sales: 1340, status: '销售中', tag: '自营直降', specs: ['冰海蓝+4刷头', '珍珠白+4刷头'], img: 'assets/cat_care.png', promo: '赠旅行盒' },
  { id: 'TW-3005', title: '神经酰胺屏障保湿身体乳 300ml', cat: '植萃个护', brand: '清研 PureLab', shopId: 'SH-03', shop: '清研植萃个护专营店', price: 136, vipPrice: 119, marketPrice: 168, stock: 14, sales: 980, status: '库存预警', tag: '换季必囤', specs: ['无香敏感肌', '白桃乌龙香'], img: 'assets/cat_care.png', promo: '满200减30' },
  { id: 'TW-3006', title: '防晒隔离清透水感乳液 SPF50+', cat: '植萃个护', brand: '清研 PureLab', shopId: 'SH-03', shop: '清研植萃个护专营店', price: 168, vipPrice: 149, marketPrice: 218, stock: 88, sales: 1190, status: '待平台审核', tag: '新品提报', specs: ['50g 轻透版', '50g 润色版'], img: 'assets/cat_care.png', promo: '新品领券减25' },

  { id: 'TW-4001', title: '禾味冷萃阿拉比卡精品咖啡礼罐 18颗', cat: '臻选食品', brand: '禾味 HeWei', shopId: 'SH-04', shop: '禾味臻选食品旗舰店', price: 168, vipPrice: 149, marketPrice: 218, stock: 240, sales: 4120, status: '销售中', tag: '限时特惠', specs: ['综合风味18颗', '深烘醇厚18颗'], img: 'assets/cat_food.png', promo: '满150减20' },
  { id: 'TW-4002', title: '武夷正岩大红袍明前乌龙礼盒 150g', cat: '臻选食品', brand: '茶源 ChaYuan', shopId: 'SH-04', shop: '禾味臻选食品旗舰店', price: 298, vipPrice: 268, marketPrice: 368, stock: 63, sales: 870, status: '销售中', tag: '商务伴手礼', specs: ['150g 礼罐装', '300g 礼盒装'], img: 'assets/cat_food.png', promo: '满299减40' },
  { id: 'TW-4003', title: '长白山原生态椴树雪蜜 500g', cat: '臻选食品', brand: '禾味 HeWei', shopId: 'SH-04', shop: '禾味臻选食品旗舰店', price: 118, vipPrice: 106, marketPrice: 148, stock: 185, sales: 2380, status: '销售中', tag: '产地直采', specs: ['500g 玻璃瓶', '1000g 家庭装'], img: 'assets/cat_food.png', promo: '满2件88折' },
  { id: 'TW-4004', title: '低温烘焙每日混合坚果礼箱 30包', cat: '臻选食品', brand: '禾味 HeWei', shopId: 'SH-04', shop: '禾味臻选食品旗舰店', price: 149, vipPrice: 135, marketPrice: 189, stock: 310, sales: 6250, status: '销售中', tag: '企业福利热销', specs: ['750g/30包', '1500g/60包'], img: 'assets/cat_food.png', promo: '满200减30' },
  { id: 'TW-4005', title: '冷链鲜制低糖手工生巧礼盒 24枚', cat: '臻选食品', brand: '可可实验室', shopId: 'SH-04', shop: '禾味臻选食品旗舰店', price: 128, vipPrice: 115, marketPrice: 158, stock: 9, sales: 1540, status: '库存预警', tag: '顺丰冷链', specs: ['抹茶+原味双拼', '72%黑巧纯享'], img: 'assets/cat_food.png', promo: '冷链包邮' },
  { id: 'TW-4006', title: '有机五常稻花香新米 5kg 真空装', cat: '臻选食品', brand: '禾味 HeWei', shopId: 'SH-04', shop: '禾味臻选食品旗舰店', price: 109, vipPrice: 98, marketPrice: 139, stock: 176, sales: 3890, status: '销售中', tag: '社区团购爆品', specs: ['5kg 真空装', '10kg 家庭装'], img: 'assets/cat_food.png', promo: '团购立减15' },
];

export const ORDERS = [
  { id: 'TW202612040018', shop: '韬沃严选1号旗舰店', merchant: '云栖生活商贸', buyer: '林嘉诚 (SVIP)', phone: '138****4920', item: '云栖极简手作陶瓷手冲咖啡壶礼盒 ×2', qty: 2, amount: 676.00, freight: 0, payType: '微信支付', status: '待发货', time: '2026-12-04 10:28', address: '上海市徐汇区桂平路555号A座9楼' },
  { id: 'TW202612040017', shop: '韬沃严选自营店', merchant: '韬沃科技直营', buyer: '周敏仪 (VIP)', phone: '139****1823', item: '星曜 Air Pro 主动降噪头戴耳机 ×1', qty: 1, amount: 829.00, freight: 0, payType: '支付宝', status: '待发货', time: '2026-12-04 09:54', address: '杭州市滨江区网商路699号3栋' },
  { id: 'TW202612040016', shop: '清研植萃个护专营店', merchant: '清研生物科技', buyer: '陈思远 (普通)', phone: '186****7731', item: '清研植萃积雪草修护精华液 ×2', qty: 2, amount: 546.00, freight: 8, payType: '微信支付', status: '售后中', time: '2026-12-04 09:15', address: '南京市建邺区江东中路222号' },
  { id: 'TW202612040015', shop: '禾味臻选食品旗舰店', merchant: '禾味供应链集团', buyer: '吴建明 (企业购)', phone: '136****6044', item: '低温烘焙每日混合坚果礼箱 ×10', qty: 10, amount: 1350.00, freight: 0, payType: '对公线下转账', status: '待收货', time: '2026-12-04 08:42', address: '苏州市工业园区星湖街328号' },
  { id: 'TW202612030094', shop: '韬沃严选1号旗舰店', merchant: '云栖生活商贸', buyer: '许清禾 (SVIP)', phone: '137****9012', item: '新疆长绒棉 80支贡缎四件套 ×1', qty: 1, amount: 549.00, freight: 0, payType: '微信支付', status: '已完成', time: '2026-12-03 21:10', address: '上海市静安区南京西路1266号' },
  { id: 'TW202612030089', shop: '清研植萃个护专营店', merchant: '清研生物科技', buyer: '何文博 (VIP)', phone: '158****3318', item: '氨基酸云朵净澈洁面慕斯 ×3', qty: 3, amount: 315.00, freight: 0, payType: '支付宝', status: '退款失败待处理', time: '2026-12-03 19:45', address: '深圳市南山区高新南九道10号' },
  { id: 'TW202612030082', shop: '韬沃严选自营店', merchant: '韬沃科技直营', buyer: '赵婉清 (SVIP)', phone: '150****8821', item: '140W 氮化镓四口桌面快充工作站 ×2', qty: 2, amount: 478.00, freight: 0, payType: '微信支付', status: '已完成', time: '2026-12-03 16:33', address: '北京市朝阳区建国门外大街1号' },
  { id: 'TW202612030076', shop: '禾味臻选食品旗舰店', merchant: '禾味供应链集团', buyer: '郑浩然 (普通)', phone: '189****2209', item: '禾味冷萃阿拉比卡精品咖啡礼罐 ×2', qty: 2, amount: 316.00, freight: 0, payType: '微信支付', status: '待付款', time: '2026-12-03 14:20', address: '广州市天河区珠江东路16号' },
];

export const SETTLEMENTS = [
  { batch: 'JS-202612-01', merchant: '云栖生活商贸', shop: '韬沃严选1号旗舰店', orders: 148, gross: 72480.00, refund: 1860.00, commission: 3531.00, net: 67089.00, channel: '斗拱自动分账', status: '已结算打款' },
  { batch: 'JS-202612-02', merchant: '清研生物科技', shop: '清研植萃个护专营店', orders: 214, gross: 58920.00, refund: 2410.00, commission: 3390.60, net: 53119.40, channel: '斗拱自动分账', status: '待财务复核' },
  { batch: 'JS-202612-03', merchant: '禾味供应链集团', shop: '禾味臻选食品旗舰店', orders: 312, gross: 64350.00, refund: 920.00, commission: 2854.35, net: 60575.65, channel: 'Adapay分账', status: '已结算打款' },
  { batch: 'JS-202612-04', merchant: '韬沃科技直营', shop: '韬沃严选自营店', orders: 189, gross: 96420.00, refund: 1580.00, commission: 0.00, net: 94840.00, channel: '平台直营入账', status: '自动归集' },
];

export const COUPONS = [
  { id: 'CP-01', title: '全平台通用满减券', discount: 40, min: 300, scope: '跨店通用', tag: '平台补贴' },
  { id: 'CP-02', title: 'SVIP 会员专享券', discount: 80, min: 600, scope: '数码/家居可用', tag: 'SVIP专享' },
  { id: 'CP-03', title: '云栖旗舰店店铺券', discount: 25, min: 199, scope: '韬沃严选1号旗舰店', tag: '店铺券' },
];

export const KPI_BY_PORTAL = {
  platform: [
    { label: '今日实付金额', value: '¥148,620.00', sub: '昨日 ¥131,450.00', trend: '+13.1%', tone: 'blue' },
    { label: '实付订单数', value: '362', sub: '昨日 318', trend: '+13.8%', tone: 'teal' },
    { label: '全平台客单价', value: '¥410.55', sub: '昨日 ¥413.36', trend: '-0.7%', tone: 'gold' },
    { label: '实付会员数', value: '294', sub: '含 SVIP 86 人', trend: '+18.4%', tone: 'blue' },
    { label: '退款金额', value: '¥3,180.00', sub: '昨日 ¥4,260.00', trend: '-25.4%', tone: 'teal' },
    { label: '售后订单数', value: '9', sub: '1 笔退款失败待处理', trend: '需跟进', tone: 'danger' },
  ],
  merchant: [
    { label: '商户今日成交额', value: '¥42,890.00', sub: '旗下 2 家门店汇总', trend: '+16.2%', tone: 'blue' },
    { label: '实物实付订单', value: '94', sub: '待发货 11 笔', trend: '+9.3%', tone: 'teal' },
    { label: '待结算净额', value: '¥67,089.00', sub: '斗拱分账周期 T+1', trend: '正常', tone: 'gold' },
    { label: '旗下活跃店铺', value: '2 / 2', sub: '100% 在线营业', trend: '健康', tone: 'teal' },
    { label: '商户退款额', value: '¥1,240.00', sub: '退款率 2.89%', trend: '优于均值', tone: 'blue' },
    { label: '售后工单数', value: '3', sub: '2 笔待验货', trend: '处理中', tone: 'danger' },
  ],
  shopadmin: [
    { label: '本店今日实付', value: '¥28,460.00', sub: '韬沃严选1号旗舰店', trend: '+19.5%', tone: 'blue' },
    { label: '待发货订单', value: '14', sub: '含同城自提 3 笔', trend: '今日必发', tone: 'gold' },
    { label: '在售 SKU 数量', value: '18', sub: '2 款待平台审核', trend: '2 款预警', tone: 'teal' },
    { label: '门店新增会员', value: '47', sub: '领券核销率 38.2%', trend: '+22.0%', tone: 'blue' },
    { label: '本店退款金额', value: '¥680.00', sub: '昨日 ¥940.00', trend: '-27.6%', tone: 'teal' },
    { label: '售后待处理', value: '2', sub: '全部在 24h 时效内', trend: '及时', tone: 'danger' },
  ],
};

export const TREND_7D = {
  users: [124, 158, 146, 189, 212, 245, 294],
  vip: [32, 41, 38, 52, 64, 71, 86],
  svip: [11, 14, 15, 22, 26, 31, 38],
  dates: ['11/28', '11/29', '11/30', '12/01', '12/02', '12/03', '12/04'],
};
