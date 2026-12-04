import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { menusByRole, routesFor, getRoute } from '../src/seed/menus.mjs';

const sources = { platform: ['platform', 14, 185], merchant: ['merchant', 6, 22], shop: ['shopadmin', 8, 52] };
const leavesOf = (nodes) => nodes.flatMap((node) => node.children?.length ? leavesOf(node.children) : [node]);

for (const [role, [source, groups, expected]] of Object.entries(sources)) {
  test(role + ' registers and binds every baseline leaf, including repeated source paths', async () => {
    const file = new URL('../../00_客户资料/shopex_' + source + '_menus.json', import.meta.url);
    const original = JSON.parse(await readFile(file, 'utf8')).menus;
    const registered = routesFor(role);
    assert.equal(menusByRole[role].length, groups);
    assert.equal(registered.length, expected);
    assert.equal(new Set(registered.map((entry) => entry.id)).size, expected);
    const key=(path,alias)=>JSON.stringify([path,alias]);
    assert.deepEqual(registered.map(route=>key(route.sourcePath,route.alias)).sort(),
      leavesOf(original).map(entry=>key(entry.url,entry.alias_name)).sort());
    assert.ok(registered.every((route) => route.view && route.name && route.group && getRoute(role, route.id) === route));
  });
}

test('admin approval actions and sales routes are role-scoped', () => {
  assert.equal(getRoute('platform', 'entity.goods.goodsaudit').view, 'product-review');
  assert.equal(getRoute('shop', 'entity.goodsphysical').view, 'product-submit');
  assert.equal(getRoute('shop', 'order.tradenormalorders').view, 'orders');
  assert.equal(getRoute('shop', 'order.aftersaleslist').view, 'refunds');
  assert.equal(getRoute('merchant', 'companydata.financial.settlement.summary').view, 'finance');
  assert.equal(getRoute('merchant', 'entity.goods.goodsaudit'), undefined);
  assert.equal(getRoute('shop', 'entity.goods.goodsaudit'), undefined);
  assert.deepEqual(routesFor('unknown'), []);
});
