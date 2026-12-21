'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {project} = require('./visibility.js');
const {resolve, advance, names, stages, products, panels, tabs} = require('./road.js');
const orgo = require('./orgo.json').map(([id]) => id);
const civic = ['My street', 'Notices', 'Decisions', 'Feedback', 'Activity'];
const roles = Object.keys(names);
const view = (person, n, app, expand = false) => resolve(person, n, app, expand, orgo);
const workflow = [
  ['luc', 'Orgo'],
  ['joelle', 'Konnaxion'],
  ['nadia', 'Orgo'],
  ['joelle', 'Konnaxion'],
  ['mireille', 'Konnaxion']
];
const grants = {
  luc: ['Orgo', 'Konnaxion', 'Kristal'],
  nadia: ['Orgo', 'Konnaxion', 'Kristal', 'Kor'],
  joelle: ['Orgo', 'Konnaxion', 'Kor'],
  mireille: ['Konnaxion', 'Kor'],
  admin: ['Orgo', 'Konnaxion', 'Kristal', 'Kor', 'EkoH']
};

test('A required descendant reveals its ancestors in inventory order, never its siblings', () => {
  const tree = [
    {id: 'app'}, {id: 'tab', parent: 'app'}, {id: 'field', parent: 'tab'},
    {id: 'button', parent: 'tab'}, {id: 'exit'}, {id: 'other'}
  ];
  const ids = tree.map(x => x.id);
  const focus = ['exit', 'field', 'field', 'unknown'];
  assert.deepEqual(project(tree, ids, focus), {
    visible: ['app', 'tab', 'field', 'exit'], hidden: ['button', 'other'], excluded: []
  });
  assert.deepEqual(project(tree, ids, [], {essential: ['field']}).visible, ['app', 'tab', 'field']);
  assert.deepEqual(project(tree, ids, focus, {expand: true}).visible, ids);
  for (const expand of [false, true]) {
    const denied = project(tree, ids.filter(id => id !== 'tab'), focus,
      {expand, essential: ['field', 'button']});
    assert.deepEqual(denied.excluded, ['tab', 'field', 'button']);
    const blocked = project(tree, ids.slice(1), focus, {expand});
    assert.deepEqual(blocked.excluded, ['app', 'tab', 'field', 'button']);
    assert.deepEqual(project(tree, [], focus, {expand, essential: ids}).excluded, ids);
  }
});

test('A broken inventory fails before rendering', () => {
  for (const tree of [[{}], [{id: ''}], [{id: 'x'}, {id: 'x'}]]) {
    assert.throws(() => project(tree, [], []), /duplicate|missing/i);
  }
  for (const tree of [[{id: 'x', parent: 'x'}], [{id: 'x', parent: 'y'}, {id: 'y'}]]) {
    assert.throws(() => project(tree, [], []), /parents/i);
  }
});

// Each result is an ordered, disjoint partition of the original product surface.
function checkPartition(result, inventory, expanded, context) {
  const all = ['visible', 'hidden', 'excluded'].flatMap(key => {
    const set = new Set(result[key]);
    assert.deepEqual(result[key], inventory.filter(id => set.has(id)), context);
    return result[key];
  });
  assert.deepEqual(all.sort(), [...inventory].sort(), context);
  if (expanded) assert.deepEqual(result.hidden, [], context);
}

test('Every profile, stage, app request and mode respects admission, fallback and stage ownership', t => {
  assert.deepEqual([...roles].sort(), Object.keys(grants).sort());
  assert.equal(orgo.length, 26);
  assert.equal(stages.length, workflow.length + 1);
  assert.deepEqual(products, grants.admin);
  let count = 0;
  for (const person of roles) for (const [n] of stages.entries()) {
    for (const request of [...products, 'Unknown destination']) {
      for (const expand of [false, true]) {
        const v = view(person, n, request, expand);
        const context = [person, n, request, expand].join(' / ');
        const isOrgo = v.product === 'Orgo', isCivic = v.product === 'Konnaxion';
        checkPartition(v.apps, products, expand, context);
        checkPartition(v.nav, isOrgo ? orgo : isCivic ? civic : ['Reference'], expand, context);
        checkPartition(v.lenses, tabs, expand, context);
        checkPartition(v.slots, panels, expand, context);
        assert.deepEqual(v.apps.excluded, products.filter(id => !grants[person].includes(id)), context);
        assert.ok(v.apps.visible.includes(v.home), context);
        assert.equal(v.product, v.apps.visible.includes(request) ? request : v.home, context);
        assert.equal(v.ref, person === 'admin', context);
        const [actor, destination] = workflow[n] || [];
        assert.equal(v.owner, person === actor, context);
        assert.equal(v.canAct, person === actor && v.product === destination, context);
        if (!isOrgo) assert.deepEqual(v.lenses.excluded, tabs, context);
        if (!isOrgo && !isCivic) assert.deepEqual(v.slots.excluded, panels, context);
        if (isOrgo) assert.ok(v.slots.excluded.includes('delivery'), context);
        if (isCivic) for (const slot of ['team', 'revision']) {
          assert.ok(v.slots.excluded.includes(slot), context);
        }
        // Compare the same destination. A hidden app request can resolve to a different home.
        if (!expand) {
          const full = view(person, n, v.product, true);
          for (const field of ['apps', 'nav', 'lenses', 'slots']) {
            assert.deepEqual(v[field].excluded, full[field].excluded, context);
            assert.deepEqual(full[field].visible.filter(id => v[field].visible.includes(id)),
              v[field].visible, context);
          }
        }
        count++;
      }
    }
  }
  t.diagnostic(count + ' projections including unknown destinations');
});

test('Work moves from inspection to the city and back to the site without moving authority', () => {
  const site = view('luc', 0, 'Orgo');
  assert.ok(site.apps.visible.includes('Kristal'));
  assert.ok(site.slots.visible.includes('revision'));
  assert.ok(site.slots.visible.includes('inspection'));
  assert.deepEqual(view('luc', 1, 'Kristal').apps.hidden, ['Kristal']);
  const city = view('joelle', 1, 'Konnaxion');
  assert.deepEqual(city.nav.visible, ['Notices', 'Decisions']);
  assert.ok(city.slots.visible.includes('authorization'));
  assert.equal(view('joelle', 1, 'Orgo', true).canAct, false);
  const field = view('nadia', 2, 'Orgo');
  assert.deepEqual(field.lenses.visible, ['Overview', 'Actions', 'Evidence']);
  assert.ok(field.slots.visible.includes('observation'));
  assert.equal(view('nadia', 2, 'Konnaxion', true).canAct, false);
  assert.ok(view('joelle', 3, 'Konnaxion').slots.visible.includes('coordination'));
  assert.ok(view('nadia', 3, 'Orgo', true).slots.excluded.includes('coordination'));
  assert.deepEqual(view('nadia', 3, 'Orgo').lenses.visible, ['Overview', 'Timeline']);
});

test('The public visitor cannot enter Orgo, inspect staff records or reveal another app through expansion', () => {
  for (const [n] of stages.entries()) for (const expand of [false, true]) {
    const v = view('mireille', n, 'Orgo', expand);
    assert.equal(v.product, 'Konnaxion');
    assert.deepEqual(v.apps.visible, expand ? ['Konnaxion', 'Kor'] : ['Konnaxion']);
    assert.deepEqual(v.slots.visible, ['map', 'public', 'assignment', 'delivery']);
    assert.deepEqual(v.slots.hidden, []);
    assert.deepEqual(v.nav.excluded, ['Decisions', 'Activity']);
    assert.deepEqual(v.lenses.visible, []);
  }
});

test('The design reference shows every Orgo section but can never advance a case', () => {
  for (const [n] of stages.entries()) {
    const ref = view('admin', n, 'Orgo');
    assert.deepEqual(ref.nav.visible, orgo);
    assert.deepEqual(ref.lenses.visible, tabs);
    assert.deepEqual(ref.apps.visible, products);
    assert.equal(ref.canAct, false);
    for (const product of products) assert.throws(() =>
      advance({person: 'admin', n, product}, [true, true]));
  }
});

test('Only the assigned person at the right station with both confirmations can advance', () => {
  for (const [n] of stages.entries()) for (const person of roles) for (const product of products) {
    const state = {person, n, product};
    if (workflow[n]?.[0] === person && workflow[n][1] === product) {
      assert.equal(advance(state, [true, true]), n + 1);
    } else assert.throws(() => advance(state, [true, true]));
    for (const checks of [undefined, null, [], [true], [true, false], [false, true], [1, true], [true, 'yes']]) {
      assert.throws(() => advance(state, checks));
    }
  }
});

test('Unknown identities, inherited object keys and invalid stages fail closed', () => {
  for (const person of ['nobody', 'constructor', '__proto__', 'toString', null, undefined]) {
    assert.throws(() => view(person, 0, 'Orgo', true), /Unknown context/);
    assert.throws(() => advance({person, n: 0, product: 'Orgo'}, [true, true]));
  }
  for (const n of [-1, 0.5, '0', NaN, stages.length, null]) {
    assert.throws(() => view('luc', n, 'Orgo', true), /Unknown context/);
    assert.throws(() => advance({person: 'luc', n, product: 'Orgo'}, [true, true]));
  }
});
test('Malformed identities and confirmation objects cannot substitute for expected types',()=>{
  assert.throws(()=>view(['admin'],0,'Orgo'));
  assert.throws(()=>advance({person:'luc',n:0,product:'Orgo'},{0:true,1:true}));
});
test('The field mask can reveal an extra action but cannot give a shopkeeper an internal field',()=>{
 const list=(who,n,p,expand)=>view(who,n,p,expand).fields.visible;
 assert.ok(list('nadia',2,'Orgo',false).includes('Private working note'));
 assert.ok(!list('nadia',2,'Orgo',false).includes('Case reference'));
 assert.ok(list('nadia',2,'Orgo',true).includes('Case reference'));
 assert.ok(!list('mireille',4,'Konnaxion',true).includes('Case reference'));
 assert.ok(!list('joelle',3,'Konnaxion',true).includes('Private working note'));
 assert.deepEqual(list('admin',2,'Orgo',true),[]);
});
