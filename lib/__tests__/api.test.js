const { test, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { createHeroes, jsonResponse } = require('./fixtures');

const originalFetch = global.fetch;
const MODULES = [require.resolve('../heroes'), require.resolve('../api')];

let api;

const loadApi = (fetchImpl) => {
  global.fetch = fetchImpl;
  MODULES.forEach((modulePath) => delete require.cache[modulePath]);
  return require('../api');
};

beforeEach(() => {
  api = loadApi(async () => jsonResponse(createHeroes()));
});

afterEach(() => {
  global.fetch = originalFetch;
  MODULES.forEach((modulePath) => delete require.cache[modulePath]);
});

test('a hero by id is cacheable', async () => {
  const result = await api.getHeroById('17');

  assert.equal(result.status, 200);
  assert.equal(result.body.name, 'Batman');
  assert.match(result.cacheControl, /s-maxage=/);
});

test('an unknown id is a 404 that is not cached', async () => {
  for (const id of ['13', 'abc', '']) {
    const result = await api.getHeroById(id);

    assert.equal(result.status, 404, `id "${id}"`);
    assert.equal(result.body.response, 'error');
    assert.equal(result.cacheControl, 'no-store');
  }
});

test('"random" is answered by the id route and never cached', async () => {
  const result = await api.getHeroByIdOrRandom('random');

  assert.equal(result.status, 200);
  assert.ok(result.body.name);
  assert.equal(result.cacheControl, 'no-store');
});

test('search returns the best matches first, capped, with the total count', async () => {
  const result = await api.searchHeroes('man');

  assert.equal(result.status, 200);
  assert.equal(result.body.response, 'success');
  assert.equal(result.body.total, 12);
  assert.equal(result.body.results.length, api.MAX_SEARCH_RESULTS);
  assert.deepEqual(
    result.body.results.slice(0, 3).map((hero) => hero.name),
    ['Man-Bat', 'Mandarin', 'Manhunter'],
  );
});

test('a search without matches keeps the documented error shape', async () => {
  const result = await api.searchHeroes('qqqq');

  assert.equal(result.status, 200);
  assert.deepEqual(result.body, {
    response: 'error',
    error: 'character with given name not found',
    total: 0,
    results: [],
  });
});

test('search accepts encoded names and a literal percent sign', async () => {
  assert.equal((await api.searchHeroes('Spider%2DMan')).body.results[0].name, 'Spider-Man');
  assert.equal((await api.searchHeroes('100%')).body.total, 0);
});

test('pages report where to continue', async () => {
  const result = await api.getHeroesPage('1');

  assert.equal(result.status, 200);
  assert.equal(result.body.characters.length, 9);
  assert.equal(result.body.nextOffset, 13);
  assert.equal(result.body.ended, false);
});

test('an upstream failure becomes a 502', async () => {
  api = loadApi(async () => jsonResponse(null, 500));

  for (const result of [
    await api.getHeroById('1'),
    await api.getRandomHero(),
    await api.getHeroesPage('1'),
    await api.searchHeroes('thor'),
  ]) {
    assert.equal(result.status, 502);
    assert.match(result.body.error, /status 500/);
    assert.equal(result.cacheControl, 'no-store');
  }
});

test('sendResult writes status, header and JSON body', () => {
  const calls = [];
  const res = {
    setHeader: (name, value) => calls.push(['header', name, value]),
    status(code) {
      calls.push(['status', code]);
      return this;
    },
    json: (body) => calls.push(['json', body]),
  };

  api.sendResult(res, { status: 404, body: { error: 'x' }, cacheControl: 'no-store' });

  assert.deepEqual(calls, [
    ['header', 'Cache-Control', 'no-store'],
    ['status', 404],
    ['json', { error: 'x' }],
  ]);
});
