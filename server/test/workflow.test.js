import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { openDatabase } from '../src/db.js';
import { exhibitsRepository } from '../src/repository.js';

test('后台草稿发布、撤回与公众展馆可见性', async t => {
  const db = await openDatabase({ mysqlUrl: process.env.TEST_MYSQL_URL, sqlitePath: ':memory:' });
  let server;
  let recordId;
  t.after(async () => {
    if (server?.listening) await new Promise(resolve => server.close(resolve));
    try {
      if (recordId) await db.run('DELETE FROM exhibits WHERE id = ?', [recordId]);
    } finally {
      await db.close();
    }
  });
  t.diagnostic('数据库引擎：' + db.engine);
  await exhibitsRepository(db).seed();
  const account = { username: 'teacher-test', password: 'temporary-test-password' };
  server = createApp(db, account).listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port;
  let token;
  async function call(path, status = 200, { method = 'GET', body, authenticated = false } = {}) {
    const headers = {};
    if (body) headers['Content-Type'] = 'application/json';
    if (authenticated) headers.Authorization = 'Bearer ' + token;
    const response = await fetch(base + '/api' + path, { method, headers, body: JSON.stringify(body) });
    const json = await response.json();
    assert.equal(response.status, status, JSON.stringify(json));
    assert.equal(json.code, status < 300 ? 0 : status);
    return json.data;
  }
  assert.equal((await call('/health')).database, process.env.TEST_MYSQL_URL ? 'MySQL' : 'SQLite');
  const culture = await call('/culture');
  assert.equal(culture.timeline.length, 5);
  const hero = await fetch(base + culture.hero.image);
  assert.equal(hero.status, 200);
  assert.equal(hero.headers.get('content-type'), 'image/webp');
  await hero.arrayBuffer();
  await call('/exhibits?pageSize=21', 400);
  await call('/admin/exhibits', 401);
  const login = await call('/auth/login', 200, { method: 'POST', body: account });
  token = login.token;
  const content = { title: '测试展品', summary: '测试摘要', body: '测试正文', observation: '观察轮廓' };
  const record = await call('/admin/exhibits', 201, { method: 'POST', body: content, authenticated: true });
  recordId = record.id;
  assert.equal(record.status, 'draft');
  const publicPath = '/exhibits/' + record.id;
  const adminPath = '/admin' + publicPath;
  async function checkVisibility(expectedStatus, expectedVisible) {
    const [persisted] = await db.all('SELECT status FROM exhibits WHERE id = ?', [recordId]);
    assert.equal(persisted.status, expectedStatus);
    const detail = await call(publicPath, expectedVisible ? 200 : 404);
    if (expectedVisible) assert.equal(detail.title, content.title);
    const list = await call('/exhibits?pageSize=20');
    assert.equal(list.items.some(item => item.id === recordId), expectedVisible);
    assert(list.items.every(item => item.status === 'published'));
    t.diagnostic('数据库状态 ' + persisted.status + '，公开详情 ' + (expectedVisible ? '200，列表显示' : '404，列表隐藏'));
  }
  await checkVisibility('draft', false);
  const change = status => call(adminPath, 200, { method: 'PUT', body: { ...content, status }, authenticated: true });
  await change('published');
  await checkVisibility('published', true);
  await change('draft');
  await checkVisibility('draft', false);
  await call('/auth/logout', 200, { method: 'POST', authenticated: true });
  await call('/admin/exhibits', 401, { authenticated: true });
});
