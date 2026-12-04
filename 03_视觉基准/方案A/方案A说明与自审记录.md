# 韬沃 BBC 多商户商城系统｜方案 A「韬沃蓝境」视觉说明与两轮自审记录

## 1. 方案定位与核心视觉令牌
- **方向命名**：**方案 A · 韬沃蓝境（明亮云台 SaaS 与通透精品商城风）**
- **设计理念**：直接延续韬沃科技官网（`www.taowokeji.cn`）的明亮专业企业级科技感，以冷冰蓝云台画布 `#F2F7FF` 承托纯白工作区与商品卡，使用品牌主蓝 `#0874C9`（悬停 `#065CA4`）统一全系统核心主按钮与激活导航，商务青绿 `#176D63` 表达审核通过/增长/在售正状态，尊享暖金 `#AF8545` 表达 SVIP 会员与结算权益，墨炭字 `#272B2E` 保障长时办公高对比低疲劳。
- **核心令牌真源**：[tokens.css](file:///D:/RequirementPrototypeFolder/taowo-bbc/03_视觉基准/方案A/tokens.css) / [base.css](file:///D:/RequirementPrototypeFolder/taowo-bbc/03_视觉基准/方案A/base.css)
- **四核心基准页**（本地端口 **`4101`**，`启动预览.cmd` 一键启动）：
  1. [login.html](file:///D:/RequirementPrototypeFolder/taowo-bbc/03_视觉基准/方案A/login.html)：三端登录门户（平台管理端 / 商家管理端 / 入驻门店端切换 + 演示账号回填 + 前台直达）
  2. [admin.html](file:///D:/RequirementPrototypeFolder/taowo-bbc/03_视觉基准/方案A/admin.html)：三端管理后台（双栏白底图标轨 + 冰蓝子菜单、单行顶栏三端胶囊切换、经营概况 KPI/7天趋势图/待办预警、商品审核表+抽屉、订单履约表+发货抽屉、结算分账表）
  3. [store-pc.html](file:///D:/RequirementPrototypeFolder/taowo-bbc/03_视觉基准/方案A/store-pc.html)：PC 端买家商城前台（左类目 + 中主视觉 + 右 SVIP 券包三栏首屏、4 家入驻品牌旗舰店带、24 款四品类商品矩阵、SKU 规格抽屉与跨店拆单结算）
  4. [store-h5.html](file:///D:/RequirementPrototypeFolder/taowo-bbc/03_视觉基准/方案A/store-h5.html)：移动端 H5 商城前台（390px 精致机壳预览、LBS 门店切换、金刚区、领券条、双列瀑布流、底部 4 Tab 交互）

## 2. 两轮真实浏览器截图自审与修订记录

### 静态前置门禁（V1.2 `_tools/static_web_audit.py`）
- `node --check` 校验 `data.mjs` / `server.mjs` 0 语法错误；
- 0 纯黑 `#000` / 0 纯灰 `#808080` / 0 外部 URL / 0 界面可见内部编号 / 0 低质测试占位词 / 0 竞品词（ECShopX/Shopex/商派）泄露；
- 全部 7 项本地图片资源（1 张官网官方 PNG Logo + 6 张商业棚拍级 PNG 产品/场景图）存在性 100% 通过。

### 第一轮自审（R1：`r1_*.png`，1440px & 1280px）发现与整改
1. **1280px 顶栏换行修复**（`r1_admin_merchant_1280.png`）：原三端胶囊与搜索框在 1280px 宽度下出现两行折行 → 收紧胶囊文案为 `平台端·14模块 / 商家端·6模块 / 门店端·8模块`，全顶栏控件加 `white-space: nowrap` 与紧凑搜索宽度，R2 实测 1280px 严格单行零折行。
2. **双栏菜单状态同步与品牌措辞净空**（`r1_admin_goods.png` / `r1_admin_merchant_1280.png`）：URL 直达 `?view=goods` / `?view=orders` 时左侧主/次导航自动联动展开 `商品(8项)` 与 `交易(5项)`；同步清除副标题中的旧参考系统字样，100% 统一为韬沃科技品牌表述。
3. **前台首屏商品摄影四品类交错呈现**（`r1_store_pc.png` / `r1_store_h5.png`）：默认「综合推荐」改为数码3C / 品质家居 / 植萃个护 / 臻选食品交错排列，使 PC 首行 4 列与 H5 首屏 2 列同时展示不同品类的精美实景棚拍图。
4. **H5 图标矢量规范化**（`r1_store_h5.png`）：将 H5 定位、搜索及底部 4 Tab 栏的 Emoji 全部升级为统一 `1.8px` 描边单色 SVG 矢量图标，激活态精准响应 `#0874C9` 主蓝。

### 第二轮复验（R2：`r2_*.png`）结论
- 6 张多视口真机截图（`r2_login.png`、`r2_admin_overview.png`、`r2_admin_goods.png`、`r2_admin_merchant_1280.png`、`r2_store_pc.png`、`r2_store_h5.png`）全部逐张目视核验通过：无溢出、无截断、无裂图、无竞品水印，完全满足 V4.1 第五章八条及格线与附录 C 标准。
