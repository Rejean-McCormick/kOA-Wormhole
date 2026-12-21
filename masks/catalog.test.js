'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {fromWorkshops, fromRoleFiles, summary} = require('./catalog');
const routes = require('./routes.json');
const data = ['../source/data', '../data'].map(p => path.resolve(__dirname, p))
  .find(dir => fs.existsSync(path.join(dir, 'cases.json')));
const originals = [...require(path.join(data, 'cases.json')), require(path.join(data, 'furniture.json'))];

// A small navigation-only fixture in the format of a role file. No real records.
function example(id = 'W031') {
  return {
    id, title: 'Regional notice', role: 'Cabinet minister',
    steps: [
      {id: 'D01', actor: 'Cabinet minister', place: 'Orgo · Pilot → Scope', proof: 'unused'},
      {id: 'D02', actor: 'Web editor', place: 'Orgo · Notices → Konnaxion · Regions'},
      {id: 'D03', actor: 'Cabinet minister', place: 'Orgo · Approval'}
    ],
    exception: {before: 'D02', actor: 'Web editor', place: 'Konnaxion · Homepage → Tiles'}
  };
}

test('all 170 workshop decisions have only their intended navigation fields', () => {
  const result = fromWorkshops(originals, routes);
  assert.equal(result.length, 14);
  assert.equal(result.flatMap(c => c.steps).length, 170);
  for (const [i, c] of result.entries()) {
    const original = originals[i];
    assert.deepEqual(Object.keys(c).sort(), ['id', 'steps', 'title']);
    assert.equal(c.id, original.id);
    assert.equal(c.title, original.title);
    assert.equal(c.steps.length, original.steps.length);
    for (const [j, s] of c.steps.entries()) {
      const {id, actor} = original.steps[j];
      const role = original.roles.find(r => r.name === actor).role;
      const [app, area, support] = routes[c.id][id];
      assert.deepEqual(s, {id, actor, role, app, area, support});
      assert.notEqual(s.support, support);
      assert.equal(new Set([app, ...support]).size, 1 + support.length);
      // The source step and participant explicitly name Konnaxion, missing from systems.
      const union = c.id === 'ksm-hospital-ops' && s.id === 'D11';
      if (union) assert.deepEqual([s.app, ...s.support], ['Konnaxion']);
      else for (const dest of [app, ...support]) assert.ok(original.systems.includes(dest));
    }
  }
});

test('summary separates all 73 participants, including classmates with the same role', () => {
  const rows = summary(fromWorkshops(originals, routes));
  assert.equal(rows.length, 73);
  assert.deepEqual(rows.filter(r => r.caseId === 'ksm-ekole' && r.role === 'student in class')
    .map(r => r.actor), ['Amira', 'Lou']);
  assert.deepEqual(rows.find(r => r.caseId === 'ksm-roadworks' && r.actor === 'Joëlle'),
    {caseId: 'ksm-roadworks', actor: 'Joëlle', role: 'city coordinator',
     apps: ['Konnaxion', 'Orgo'], steps: ['D02', 'D09', 'D12']});
  assert.equal(rows.flatMap(r => r.steps).length, 170);
  for (const r of rows) assert.equal(r.apps.length, new Set(r.apps).size);
});

test('explicit app labels support cross-app steps and interruptions in order', () => {
  const source = example();
  const before = JSON.stringify(source);
  const result = fromRoleFiles([example('W100'), source]);
  assert.deepEqual(result.map(c => c.id), ['W031', 'W100']);
  assert.equal(JSON.stringify(source), before);
  const steps = result[0].steps;
  assert.deepEqual(steps.map(s => s.id), ['D01', 'R1', 'D02', 'D03']);
  assert.deepEqual(steps[1], {id: 'R1', actor: 'Web editor', role: 'Web editor',
    app: 'Konnaxion', area: 'Homepage → Tiles', support: [], before: 'D02'});
  assert.deepEqual(steps[2], {id: 'D02', actor: 'Web editor', role: 'Web editor',
    app: 'Orgo', area: 'Notices → Regions', support: ['Konnaxion']});
  assert.ok(!JSON.stringify(result).includes('unused'));
  assert.deepEqual(summary(result)[1].apps, ['Konnaxion', 'Orgo']);
});

test('missing product names stay unmapped and never become destinations', () => {
  for (const place of ['Check in', 'Unclear → Orgo · Tasks', 'Kor · ', 'Kor · Trips →', 'https://link · Trip']) {
    const source = example();
    source.steps[0].place = source.steps[2].place = place;
    const out = fromRoleFiles([source]);
    const missing = out[0].steps[0];
    assert.equal(missing.unmapped, true);
    assert.equal(missing.raw, place);
    assert.equal(missing.app, 'Needs review');
    assert.deepEqual(summary(out)[0].apps, []);
  }
  const source = example();
  source.steps[0].place = 'Ékole Québec · My class → Ékole Québec · Mission';
  assert.deepEqual(fromRoleFiles([source])[0].steps[0].support, []);
});

test('bad IDs, duplicate cases, duplicate steps, partial data and oversize input are refused', () => {
  for (const id of ['W000', 'w001', 'W01', 'W101', 'W031.json', '../W031', ' D01', 'W031 ', null]) {
    assert.throws(() => fromRoleFiles([example(id)]), TypeError);
  }
  for (const files of [[], null, {}, [null], [{}], [example(), example()], Array(101).fill(example())]) {
    assert.throws(() => fromRoleFiles(files), TypeError);
  }
  for (const mutate of [
    x => x.steps[1].id = 'D01', x => x.steps[0].actor = '<img>', x => x.title = '',
    x => x.extra = 'a'.repeat(65536), x => x.steps = Array(33).fill(x.steps[0]),
    x => delete x.exception, x => x.exception.before = 'D99', x => x.exception.actor = 'Other',
    x => x.steps[1].place = {}, x => x.role = 'Unknown', x => x.steps[0].place = 'a'.repeat(241)
  ]) {
    const source = example();
    mutate(source);
    assert.throws(() => fromRoleFiles([source]), TypeError);
  }
  const table = structuredClone(routes);
  delete table['ksm-roadworks'].D01;
  assert.throws(() => fromWorkshops(originals, table), TypeError);
  assert.throws(() => fromWorkshops(originals.slice(1), routes), TypeError);
});

test('the portable browser API works without require or module globals', () => {
  const context = {window: {}};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'catalog.js'), 'utf8'), context);
  const api = context.window.KoaCatalog;
  const allRoles = Array.from({length:100}, (_, i) => example('W' + String(i+1).padStart(3, '0')));
  const cases = [...api.fromWorkshops(originals, routes), ...api.fromRoleFiles(allRoles)];
  assert.equal(api.summary(cases).length, 73 + 200);
});

const roleDir = path.join(data, 'roles');
if (fs.existsSync(roleDir)) {
  test('additional local W files project every baseline decision and interruption', () => {
    const roles = fs.readdirSync(roleDir).filter(name => /^W\d{3}\.json$/.test(name)).sort()
      .map(name => require(path.join(roleDir, name)));
    const result = fromRoleFiles(roles);
    assert.equal(result.length, roles.length);
    result.forEach((c, i) => assert.equal(c.steps.length, roles[i].steps.length + 1));
  });
}
test('Proposed controls preserve baseline dependencies and require owner review',()=>{
 const hints=require('./suggestions');
 const out=hints.suggest(fromWorkshops(originals,routes),{...require(path.join(data,'mapping.json')),'pilote-meubles':require(path.join(data,'furniture-map.json'))});
 for(const s of out.flatMap(c=>c.steps)){
   assert.ok(Array.isArray(s.proposal.after));
   assert.equal(s.proposal.ownerReviewRequired,true);
   assert.equal(s.proposal.controls.includes('Explicit sign-off'),s.proposal.guard);
 }
 const raw=example();raw.steps[1].needs=['D01'];
 const steps=hints.imported(fromRoleFiles([raw]),[raw])[0].steps;
 assert.deepEqual(steps[1].proposal.after,['D01']);
 assert.deepEqual(steps[2].proposal.after,['R1']);
 assert.deepEqual(raw.steps[1].needs,['D01']);
 assert.ok(!JSON.stringify(steps).includes('unused'));
});
