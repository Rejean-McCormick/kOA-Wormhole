'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const W = require('./ui/routes');
const reg = W.make(require('./data/index.json'));
const rows = type => reg.all.filter(r => r.type === type);
const find = (q, origin = W.START, profile = 'lab', scope = null) =>
  W.search(reg, profile, q, origin, [], [], scope);
const get = (addr, profile = 'lab') => W.resolve(reg, profile, addr);
const civicUCKK = 'kx/konvergence-koali/uckk';
const city = 'kx/levis/levis-genie';
const mosaic = 'kx/koali-scenario-mosaic/';

test('Every destination has a unique address and an existing parent where applicable', () => {
  assert.equal(reg.all.length, reg.by.size);
  for (const r of reg.all) {
    assert.equal(reg.by.get(r.id), r);
    if (r.parent) assert.ok(reg.by.has(r.parent), r.id);
    assert.equal(get(r.id)?.id, r.id);
  }
});

test('The seven source universes expose 68 distinct worlds, including all 13 Mosaic cases', () => {
  assert.equal(rows('universe').length, 7);
  assert.equal(rows('world').length, 68);
  const linked = rows('world').filter(r => r.link);
  assert.equal(linked.length, 13);
  for (const w of linked) {
    assert.equal(w.id, mosaic + w.world);
    assert.equal(w.link.id, w.world);
    assert.equal(get('run/' + w.world).type, 'studio');
  }
});

test('The two independent school catalogues contain 234 lessons and remain distinct from the three campuses', () => {
  assert.equal(rows('school').length, 2);
  assert.equal(rows('lesson').length, 234);
  assert.equal(rows('lesson').filter(r => r.pack === 'primaire-qc').length, 202);
  assert.equal(rows('lesson').filter(r => r.pack === 'ecole-pastorale').length, 32);
  assert.deepEqual(rows('campus').map(r => r.site).sort(), ['math', 'ucc', 'uckk']);
  assert.equal(find('École Québec')[0], 'pack/primaire-qc');
  assert.equal(find('ekole pastorale')[0], 'pack/ecole-pastorale');
  assert.equal(find('École Québec boulangerie')[0], 'pack/primaire-qc/qc-pri-ma-008');
  assert.equal(find('Mila')[0], W.START);
  assert.equal(find('QC-PRI-MA-009')[0], W.START);
});

test('UCCKK and Kristal Farms expose each matching kind without merging their identities', () => {
  assert.deepEqual(find('UCCKK'), find('UCKK'));
  assert.deepEqual(find('UCCKK').slice(0, 2).sort(), [civicUCKK, 'uc/uckk'].sort());
  assert.equal(find('UCCKK université')[0], 'uc/uckk');
  assert.equal(find('Connaxion UCCKK')[0], civicUCKK);
  assert.equal(get('uc/uckk').type, 'campus');
  assert.equal(get(civicUCKK).type, 'world');
  assert.deepEqual(find('Kristal Farms').slice(0, 2).sort(),
    ['kx/kristal-farms', 'kx/konvergence-koali/kristal-farms'].sort());
});

test('A shared Moodle path always retains the requested site identity', () => {
  const examples = [
    ['UC math cours', 'math'], ['UC maths cours', 'math'],
    ['UCChrétien cours', 'ucc'], ['UC chrétienne cours', 'ucc'], ['UCCKK cours', 'uckk']
  ];
  for (const [q, site] of examples) {
    const hit = get(find(q)[0]);
    assert.equal(hit.id, 'uc/' + site + '/courses', q);
    assert.equal(hit.site, site);
    assert.equal(hit.route, '/local/uckk/courses.php');
  }
});

test('Search goes directly to a world view and can retain or explicitly change the current view', () => {
  const source = city + '@decision';
  for (const q of ['Lévis génie décisions', 'levis genie decisions', 'Connaxion Lévis génie décisions']) {
    assert.equal(find(q)[0], source, q);
  }
  assert.equal(get(source).route, '/u/levis/w/levis-genie/ethikos/decide/results');
  assert.equal(find('Lévis mobilité', source)[0], 'kx/levis/levis-mobilite@decision');
  assert.equal(find('UNESCO éducation', source)[0], 'kx/unesco/unesco-education@decision');
  assert.equal(find('Lévis mobilité impact', source)[0], 'kx/levis/levis-mobilite@impact');
  assert.equal(find('Lévis génie aperçu', source)[0], city);
  assert.equal(get(city + '@reports').route, '/u/levis/w/levis-genie/reports');
  assert.equal(get(city).route, '/u/levis/w/levis-genie/ethikos/insights');
});

test('All 765 original Studio anchors retain actor, place and exact case-scoped IDs', () => {
  assert.equal(reg.data.work.length, 114);
  const counts = {roles: 0, workshops: 0};
  const anchors = new Set();
  for (const c of reg.data.work) {
    assert.equal(get('run/' + c.id)?.codeRef, c.id);
    for (const [step, actor, place] of c.steps) {
      const anchor = c.id + '/' + step;
      const r = get('run/' + anchor);
      assert.match(step, /^D\d\d$/);
      assert.equal(r.codeRef + '/' + r.step, anchor);
      assert.equal(r.actor, actor);
      assert.equal(r.title, place);
      anchors.add(anchor);
      counts[c.id.startsWith('W') ? 'roles' : 'workshops']++;
    }
  }
  assert.equal(anchors.size, 765);
  assert.deepEqual(counts, {roles: 595, workshops: 170});
  assert.equal(rows('step').length, 765);
});

test('Exact Studio references outrank similar words or IDs embedded in the place label', () => {
  for (const ref of ['W031/D06', 'ksm-roadworks/D13', 'ksm-ekole/D02', 'ksm-ekole/D07', 'ksm-jeremie/D10']) {
    assert.equal(find(ref)[0], 'run/' + ref, ref);
  }
  assert.equal(find('W 031 D06')[0], 'run/W031/D06');
  assert.equal(find('W031')[0], 'run/W031');
  assert.equal(get('run/W031/R1'), null);
});

test('Child searches, pins, recents and direct addresses stay inside the three selected lessons', () => {
  const allowed = ['008', '009', '010'].map(n => 'pack/primaire-qc/qc-pri-ma-' + n);
  assert.deepEqual(reg.all.filter(r => W.admitted('child', r)).map(r => r.id).sort(), allowed);
  const denied = [city, civicUCKK, 'uc/uckk', 'pack/ecole-pastorale', 'run/W031/D06', 'map/koali'];
  for (const address of denied) assert.equal(get(address, 'child'), null);
  const results = W.search(reg, 'child', 'Ékole', W.START, denied, denied);
  assert.deepEqual(results.slice().sort(), allowed);
  assert.deepEqual(W.search(reg, 'child', 'UCCKK', civicUCKK, denied, denied), []);
  assert.deepEqual(find('cours', W.START, 'child', 'uc/uckk'), []);
});

test('A school profile can reach permitted Mosaic learning, while restricted views stay absent', () => {
  const world = mosaic + 'ksm-ekole';
  assert.equal(get(world + '@learning', 'school').view, 'learning');
  for (const addr of [world + '@kontrol', world + '@decision', 'pack/ecole-pastorale', city, civicUCKK]) {
    assert.equal(get(addr, 'school'), null, addr);
  }
  assert.deepEqual(find('École pastorale', W.START, 'school'), []);
  assert.equal(find('UCCKK', W.START, 'school')[0], 'uc/uckk');
  assert.deepEqual(find('Konnaxion UCKK', W.START, 'school'), []);
});

test('Unrecognized identities and malformed destinations cannot grant access', () => {
  for (const p of ['', 'unknown', null]) {
    assert.equal(get(W.START, p), null);
    assert.deepEqual(find('Ékole', W.START, p), []);
  }
  for (const addr of ['uc/uckk@decision', 'pack/unknown', city + '@', city + '@missing',
    city + '@impact@reports', 'https://example.invalid/', '__proto__']) {
    assert.equal(get(addr), null, addr);
  }
});

test('The app name reveals primary contexts first, without flooding the initial results',()=>{
  assert.equal(find('Konnaxion').length,7);
  assert.deepEqual(find('École').sort(),['pack/ecole-pastorale','pack/primaire-qc']);
  assert.equal(find('université').length,3);
  assert.equal(find('','', 'child', 'school').length,3);
  assert.equal(find('', W.START, 'school','civic').length,2);
});
test('Searching every full reference ranks the correct destination first',()=>{
  for(const w of reg.data.work)for(const [step] of w.steps){
    const ref=w.id+'/'+step;
    assert.equal(find(ref)[0],'run/'+ref,ref);
  }
});
