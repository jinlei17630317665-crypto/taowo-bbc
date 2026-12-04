import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {test} from 'node:test';
import {authenticateAdmin, setActor} from '../src/app/session.mjs';

test('the admin workspace and its tools are unavailable before browser authorization', async () => {
  const html = await readFile(new URL('../admin.html', import.meta.url), 'utf8');
  assert.match(html, /<div [^>]*id="adminApp"[^>]*\shidden(?:\s|>)/);
  assert.doesNotMatch(html, /<script[^>]+src="[^"]*tooling\.mjs"/);
});

test('each unauthenticated admin entry redirects before requesting any workspace element', async () => {
  let destination;
  const data = new Map();
  globalThis.location = {
    pathname: '/admin.html',
    search: '',
    replace(url) { destination = url; }
  };
  globalThis.sessionStorage = {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value)
  };
  globalThis.document = {
    getElementById(id) { assert.fail('Unauthorized content initialization requested #' + id); }
  };
  try {
    async function visit(role, scenario) {
      const search = '?role=' + role + '&view=overview';
      globalThis.location.search = search;
      destination = '';
      await import('../src/pages/admin.mjs?' + scenario + '=' + role);
      const redirect = new URL(destination, 'http://localhost/');
      assert.equal(redirect.pathname, '/login.html');
      assert.equal(redirect.searchParams.get('role'), role);
      assert.equal(redirect.searchParams.get('next'), '/admin.html' + search);
    }
    for(const role of ['platform','merchant','shop'])await visit(role,'guest');
    setActor(authenticateAdmin('platform','15000223499','taowo4173'));
    for(const role of ['merchant','shop'])await visit(role,'platformOnly');
  } finally {
    delete globalThis.document;
    delete globalThis.location;
    delete globalThis.sessionStorage;
  }
});
