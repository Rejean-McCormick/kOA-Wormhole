/* Navigation proposals only. These labels grant no access and are never executable links. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.KoaCatalog = api;
})(typeof window === 'object' ? window : null, function () {
  'use strict';

  const roleId = /^W(?:00[1-9]|0[1-9]\d|100)$/;
  const workshopId = /^(?:ksm-[a-z0-9]+(?:-[a-z0-9]+)*|pilote-meubles)$/;
  const decisionId = /^D(?:0[1-9]|[1-9]\d)$/;
  const product = /^[\p{L}\p{N}][\p{L}\p{M}\p{N} ._()+’'&-]{0,55}$/u;
  const REVIEW = 'Needs review';

  function requireThat(ok, field) {
    if (!ok) throw new TypeError('Invalid workflow catalogue: ' + field);
  }
  function record(value, field) {
    requireThat(value && typeof value === 'object' && !Array.isArray(value), field);
    return value;
  }
  function list(items, field, max, min = 1) {
    requireThat(Array.isArray(items) && items.length >= min && items.length <= max, field);
    return Array.from(items); // Sparse entries must also undergo validation.
  }
  function label(value, field, max = 100) {
    requireThat(typeof value === 'string' && value.length <= max && value.trim() &&
      !/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069<>]/u.test(value), field);
    return value.trim();
  }
  function identifier(value, pattern, seen, field) {
    requireThat(typeof value === 'string' && value.length <= 64 && pattern.test(value), field);
    requireThat(!seen.has(value), 'duplicate ' + field + ' ' + value);
    seen.add(value);
    return value;
  }
  function names(primary, others) {
    const all = [primary, ...list(others, 'support', 12, 0)];
    requireThat(all.every(a => typeof a === 'string' && a === a.trim() &&
      product.test(a) && a !== REVIEW) && new Set(all).size === all.length, 'application names');
    return all.slice(1);
  }

  // Workshop routes are manually mapped. Match them by stable IDs, never by row index.
  function fromWorkshops(cases, routes) {
    const seen = new Set();
    record(routes, 'routes');
    requireThat(Object.keys(routes).length === 14, 'workshop route count');
    const result = list(cases, '14 workshops', 14, 14).map(c => {
      record(c, 'workshop');
      const id = identifier(c.id, workshopId, seen, 'workshop ID');
      const table = record(routes[id], 'routes for ' + id);
      const actors = new Map(), ids = new Set();
      for (const r of list(c.roles, 'roles', 64)) {
        record(r, 'participant');
        const actor = label(r.name, 'participant name');
        requireThat(!actors.has(actor), 'duplicate participant');
        actors.set(actor, label(r.role, 'participant role'));
      }
      const steps = list(c.steps, 'decisions', 99).map(s => {
        record(s, 'decision');
        const key = identifier(s.id, decisionId, ids, 'decision ID');
        const actor = label(s.actor, 'actor');
        requireThat(actors.has(actor), 'participant for ' + id + '/' + key);
        const [app, title, support] = list(table[key], id + '/' + key, 3, 3);
        return {id: key, actor, role: actors.get(actor), app,
          area: label(title, 'work area'), support: names(app, support)};
      });
      requireThat(Object.keys(table).length === steps.length, 'unmatched routes for ' + id);
      return {id, title: label(c.title, 'title', 180), steps};
    });
    requireThat(seen.has('pilote-meubles'), 'furniture pilot');
    return result;
  }

  // Only explicit "Product · area" labels establish product names. Preserve ambiguous
  // input for human review. A support product is a candidate destination, never a grant.
  function placeOf(value) {
    const text = label(value, 'place', 240);
    const unknown = {app: REVIEW, area: REVIEW, support: [], unmapped: true, raw: value};
    const route = text.split('→');
    if (route.length > 8) return unknown;
    const apps = new Set(), areas = [];
    for (const segment of route) {
      const parts = segment.split('·').map(p => p.trim());
      if (parts.length > 2 || parts.includes('')) return unknown;
      if (parts.length === 2) {
        const app = parts.shift();
        if (!product.test(app) || app === REVIEW) return unknown;
        apps.add(app);
      }
      if (!apps.size) return unknown;
      areas.push(parts[0]);
    }
    const [app, ...support] = apps;
    return {app, area: areas.join(' → '), support};
  }

  // Import the original W001–W100 source JSON, not session logs or resolved plans.
  // Bound the serialized input as well as the projected fields. File readers should
  // also check byte size before parsing. No narrative, proof or clinical data is copied.
  function fromRoleFiles(files) {
    const seen = new Set();
    return list(files, 'role file count', 100).map(c => {
      record(c, 'role file');
      const id = identifier(c.id, roleId, seen, 'role file ID');
      requireThat(JSON.stringify(c).length <= 65536, 'oversized role file ' + id);
      const lead = label(c.role, 'lead role');
      const ids = new Set();
      function project(s, key) {
        const actor = label(s.actor, 'actor');
        return {id: key, actor, role: actor, ...placeOf(s.place)};
      }
      const steps = list(c.steps, 'role decisions', 32).map(s => {
        record(s, 'role decision');
        return project(s, identifier(s.id, decisionId, ids, 'decision ID'));
      });
      requireThat(steps.some(s => s.actor === lead), 'missing lead actor in ' + id);
      const extra = record(c.exception, 'interruption');
      const index = steps.findIndex(s => s.id === extra.before);
      requireThat(index >= 0, 'interruption target for ' + id);
      const checkpoint = project(extra, 'R1');
      requireThat(steps.some(s => s.actor === checkpoint.actor), 'interruption actor for ' + id);
      steps.splice(index, 0, {...checkpoint, before: extra.before});
      return {id, title: label(c.title, 'title', 180), steps};
    }).sort((a, b) => a.id.localeCompare(b.id));
  }

  // Group within a workshop only. Two participants can hold the same role.
  function summary(cases) {
    const seen = new Set(), rows = [];
    for (const c of list(cases, 'catalogue size', 114, 0)) {
      record(c, 'case');
      const caseId = identifier(c.id, roleId.test(c.id) ? roleId : workshopId, seen, 'case ID');
      const participants = new Map(), ids = new Set();
      for (const s of list(c.steps, 'steps', 100)) {
        record(s, 'step');
        identifier(s.id, s.id === 'R1' ? /^R1$/ : decisionId, ids, 'step ID');
        const actor = label(s.actor, 'actor'), role = label(s.role, 'role');
        if (!participants.has(actor)) {
          const row = {caseId, actor, role, apps: [], steps: []};
          participants.set(actor, row);
          rows.push(row);
        }
        const row = participants.get(actor);
        requireThat(row.role === role, 'inconsistent actor role in ' + caseId);
        row.steps.push(s.id);
        if (s.unmapped) continue;
        for (const app of [s.app, ...names(s.app, s.support)]) {
          if (!row.apps.includes(app)) row.apps.push(app);
        }
      }
    }
    return rows;
  }
  return Object.freeze({fromWorkshops, fromRoleFiles, summary});
});
