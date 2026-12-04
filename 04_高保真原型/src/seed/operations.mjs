export function operationSeed(now = Date.now()) {
  const createdAt = new Date(now - 6 * 3600000).toISOString();
  const applications = [
    { id: 'AP-1001', name: '秋木生活商贸', contact: '陈诗凡', phone: '15316031208', merchantAccount: '15316031208', shopAccount: '15316031208',
      shopName: '秋木浦东生活店', address: '上海市浦东新区张杨路1728号', categoryId: 'home', status: '待审核', reviewReason: '', createdAt },
    { id: 'AP-1002', name: '与野贸易', contact: '邱岳', phone: '15006228819', merchantAccount: '15006228819', shopAccount: '15006228819',
      shopName: '与野周边选物店', address: '上海市宝山区共和新路5219号', categoryId: 'digital', status: '已驳回',
      reviewReason: '请补充营业执照经营范围', createdAt }
  ];
  const staff = [
    { id: 'EMP-1001', shopId: 'flagship', merchantId: 'huadong', account: '13600000006', name: '徐沐', phone: '13600000006', role: '店长', active: true, createdAt },
    { id: 'EMP-1002', shopId: 'flagship', merchantId: 'huadong', account: '13816830190', name: '叶松', phone: '13816830190', role: '履约', active: true, createdAt },
    { id: 'EMP-1003', shopId: 'jingan', merchantId: 'huadong', account: '13618410862', name: '钟晴', phone: '13618410862', role: '店员', active: true, createdAt }
  ];
  const appearance = {
    pc: { title: '把好物选进日常', notice: '', banner: 'assets/hero_retail.png', theme: 'blue', publishedAt: null },
    h5: { title: '把好物选进日常', notice: '', banner: 'assets/hero_retail.png', theme: 'blue', publishedAt: null }
  };
  const suppliers = [
    { id: 'supply-qiyu', name: '栖屿生活用品', account: '13916830119', active: true },
    { id: 'supply-beishan', name: '北山食品供应链', account: '13701647128', active: true },
    { id: 'supply-jiuye', name: '九野消费电子', account: '13621749602', active: true }
  ];
  const supplierRecords = [
    ['SUP-1001', 'supply-qiyu', '半透釉陶瓷烤盘', '栖屿', 'home', '待平台审核', [['长方 25cm', 7900, 4100, 52], ['长方 31cm', 9800, 5200, 31]]],
    ['SUP-1002', 'supply-jiuye', 'USB-C 磁吸收纳线', '九野', 'digital', '销售中', [['1m 岩灰', 4900, 2100, 68], ['2m 冰川蓝', 6600, 2850, 42]]],
    ['SUP-1003', 'supply-beishan', '海盐燕麦薄脆', '北山', 'food', '销售中', [['180g', 3900, 1700, 72], ['360g', 6900, 3250, 40]]],
    ['SUP-1004', 'supply-qiyu', '玻璃冷萃随行杯', '栖屿', 'home', '已驳回', [['350mL', 6900, 3100, 36]]]
  ];
  const supplierProducts = supplierRecords.map(([id, supplierId, title, brand, categoryId, status, records]) => ({
    id, supplierId, title, name: title, brand, categoryId, image: 'assets/cat_' + categoryId + '.png',
    status, createdAt, reviewReason: status === '已驳回' ? '请确认耐热玻璃说明' : '',
    variants: records.map(([label, price, cost, stock], index) => ({ id: id + '-' + (index + 1), label, name: label, price, cost, stock }))
  }));
  const promotions = [{
    id: 'PROM-1001', title: '氮化镓桌面快充限时直减', type: '限时特惠', active: true,
    shopId: 'self', productId: 'TW-1002', discount: 2000, price: null, threshold: 0,
    startsAt: new Date(now - 3600000).toISOString(), endsAt: new Date(now + 72 * 3600000).toISOString(), createdAt
  }];
  return { applications, staff, appearance, suppliers, supplierProducts, promotions };
}

