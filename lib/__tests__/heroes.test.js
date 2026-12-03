const { test, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { createHeroes, jsonResponse } = require('./fixtures');

const HEROES_MODULE = require.resolve('../heroes');
const originalFetch = global.fetch;

let fetchCalls;

// lib/heroes.js keeps its cache in module state, so every test gets a fresh copy of the module.
const loadHeroes = (fetchImpl = async () => jsonResponse(createHeroes())) => {
  global.fetch = async (...args) => {
    fetchCalls += 1;
    return fetchImpl(...args);
  };
  delete require.cache[HEROES_MODULE];
  return require('../heroes');
};

beforeEach(() => {
  fetchCalls = 0;
});

afterEach(() => {
  global.fetch = originalFetch;
  delete process.env.HERO_CACHE_TTL_MS;
  delete require.cache[HEROES_MODULE];
});

test('pages through every hero once, across gaps in the id range', async () => {
  const { findHeroesPage } = loadHeroes();
  const seen = [];
  let offset = 1;
  let page;

  do {
    page = await findHeroesPage({ offset });
    seen.push(...page.characters.map((hero) => hero.id));
    offset = page.nextOffset;
  } while (!page.ended);

  const expected = createHeroes().map((hero) => hero.id).sort((a, b) => a - b);
  assert.deepEqual(seen, expected);
});

test('a page may start inside a gap of missing ids', async () => {
  const { findHeroesPage } = loadHeroes();

  // 13-16 do not exist; this used to fail with "The first three superhero IDs could not be loaded"
  const page = await findHeroesPage({ offset: 13 });

  assert.equal(page.characters[0].id, 17);
  assert.equal(page.characters.length, 9);
  assert.equal(page.nextOffset, 26);
  assert.equal(page.ended, false);
});

test('the last page is marked as ended', async () => {
  const { findHeroesPage } = loadHeroes();

  const page = await findHeroesPage({ offset: 26 });

  assert.deepEqual(page.characters.map((hero) => hero.id), [26, 27, 28, 35]);
  assert.equal(page.ended, true);
});

test('an offset past the last hero returns an empty, ended page', async () => {
  const { findHeroesPage } = loadHeroes();

  assert.deepEqual(await findHeroesPage({ offset: 500 }), {
    characters: [],
    nextOffset: 500,
    ended: true,
  });
});

test('an invalid offset starts at the beginning', async () => {
  const { findHeroesPage } = loadHeroes();

  for (const offset of [undefined, 'abc', -5, 0, 2.5]) {
    const page = await findHeroesPage({ offset });
    assert.equal(page.characters[0].id, 1, `offset ${offset}`);
  }
});

test('finds a hero by id and returns null for gaps and invalid ids', async () => {
  const { findHeroById } = loadHeroes();

  assert.equal((await findHeroById('17')).name, 'Batman');
  assert.equal(await findHeroById(13), null);
  assert.equal(await findHeroById('abc'), null);
  assert.equal(await findHeroById(-1), null);
});

test('search ranks the exact name first, then prefixes, then later words, then substrings', async () => {
  const { findHeroesByName } = loadHeroes();

  const thor = await findHeroesByName('thor');
  assert.deepEqual(thor.map((hero) => hero.name), ['Thor', 'Thor Girl', 'Lex Luthor']);

  // Equal rank and length: the lower id wins
  const hulk = await findHeroesByName('  HULK ');
  assert.deepEqual(hulk.map((hero) => hero.name), ['Hulk', 'She-Hulk', 'Red Hulk']);
});

test('search ignores spaces and punctuation in names', async () => {
  const { findHeroesByName } = loadHeroes();

  for (const query of ['spider man', 'Spiderman', 'SPIDER-MAN']) {
    const [best] = await findHeroesByName(query);
    assert.equal(best.name, 'Spider-Man', `query "${query}"`);
  }

  assert.equal((await findHeroesByName('she hulk'))[0].name, 'She-Hulk');
  assert.deepEqual(await findHeroesByName('---'), []);
});

test('search for an empty query returns nothing without loading data', async () => {
  const { findHeroesByName } = loadHeroes();

  assert.deepEqual(await findHeroesByName('   '), []);
  assert.equal(fetchCalls, 0);
});

test('a random hero always exists', async () => {
  const { findRandomHero } = loadHeroes();
  const ids = new Set(createHeroes().map((hero) => hero.id));

  for (let i = 0; i < 50; i += 1) {
    assert.ok(ids.has((await findRandomHero()).id));
  }
});

test('concurrent requests share one upstream download', async () => {
  const { findHeroById, findHeroesPage, findHeroesByName } = loadHeroes();

  await Promise.all([findHeroById(1), findHeroesPage(), findHeroesByName('man')]);
  await findHeroById(2);

  assert.equal(fetchCalls, 1);
});

test('serves stale data when a refresh fails', async () => {
  process.env.HERO_CACHE_TTL_MS = '1';
  let failing = false;
  const { findHeroById } = loadHeroes(async () => (
    failing ? jsonResponse(null, 503) : jsonResponse(createHeroes())
  ));

  assert.equal((await findHeroById(1)).name, 'A-Bomb');

  failing = true;
  await new Promise((resolve) => setTimeout(resolve, 5));
  const originalConsoleError = console.error;
  console.error = () => {};

  try {
    assert.equal((await findHeroById(1)).name, 'A-Bomb');
  } finally {
    console.error = originalConsoleError;
  }

  assert.equal(fetchCalls, 2);
});

test('fails when the first download fails', async () => {
  const { findHeroById } = loadHeroes(async () => jsonResponse(null, 503));

  await assert.rejects(findHeroById(1), /status 503/);
});
