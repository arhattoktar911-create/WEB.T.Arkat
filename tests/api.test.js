'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

// Tests work with a copy of the data, the real file is not changed
process.env.DATA_FILE = path.join(os.tmpdir(), `menu-test-${process.pid}.json`);
fs.copyFileSync(path.join(__dirname, '..', 'data', 'menu-items.json'), process.env.DATA_FILE);
const request = require('supertest');
const app = require('../app');

const valid = { name: 'Test Dish', category: 'main', price: '1000', weightG: '200' };
const post = (body, url = '/menu-items') => request(app).post(url).type('form').send(body);

test('GET /api/menu-items returns at least 8 items', async () => {
  const res = await request(app).get('/api/menu-items').expect(200);
  assert.ok(res.body.length >= 8);
});
test('filter and sort work together', async () => {
  const res = await request(app).get('/api/menu-items?category=pizza&sort=price&order=desc').expect(200);
  assert.deepEqual(res.body.map((i) => i.price), [3400, 2900]);
});
test('invalid sort returns 400', async () => {
  await request(app).get('/api/menu-items?sort=id').expect(400);
});
test('unknown id returns JSON 404', async () => {
  const res = await request(app).get('/api/menu-items/nope').expect(404);
  assert.equal(res.body.error, 'NotFound');
});
test('invalid form returns 400 and keeps the values', async () => {
  const res = await post({ ...valid, price: '-5' }).expect(400);
  assert.match(res.text, /must be at least 1/);
  assert.match(res.text, /value="Test Dish"/);
});
test('create redirects with 303, duplicate name gives 409', async () => {
  const res = await post(valid).expect(303);
  assert.match(res.headers.location, /msg=created/);
  await post({ ...valid, name: 'test dish' }).expect(409);
});
test('update and delete redirect with 303', async () => {
  const id = (await post({ ...valid, name: 'Temp' })).headers.location.split(/[/?]/)[2];
  await post({ ...valid, name: 'Temp 2' }, `/menu-items/${id}`).expect(303);
  await post({}, `/menu-items/${id}/delete`).expect(303);
  await request(app).get(`/menu-items/${id}`).expect(404);
});
test('user input is escaped', async () => {
  const res = await post({ ...valid, name: '<script>alert(1)</script>' }).expect(303);
  const page = await request(app).get(res.headers.location);
  assert.ok(!page.text.includes('<script>alert(1)'));
  assert.ok(page.text.includes('&lt;script&gt;'));
});
