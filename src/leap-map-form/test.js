// Headless check of leap-map-form.js in jsdom. Usage: node test.js <form.js> <jsdom-module-dir>
'use strict';
const fs = require('fs');
const assert = require('assert/strict');
const { JSDOM } = require(require('path').join(process.argv[3], 'jsdom'));
const SRC = fs.readFileSync(process.argv[2], 'utf8');

function boot(opts) {
  opts = opts || {};
  const dom = new JSDOM(
    '<!doctype html><html><head></head><body><div id="lm-root" data-connectors="' + (opts.conn || 'leap:on') +
      '" style="font:14px system-ui">Loading the Leap Map form.</div></body></html>',
    { runScripts: 'dangerously', pretendToBeVisual: true },
  );
  const w = dom.window;
  const sent = [];
  if (!opts.noSend) w.sendPrompt = (m) => sent.push(m);
  const s = w.document.createElement('script');
  s.textContent = SRC;
  w.document.body.appendChild(s);
  const $ = (id) => w.document.getElementById(id);
  const key = (el, k) => el.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true }));
  const typePick = (id, text) => { const i = $(id + '-in'); i.focus(); i.value = text; i.dispatchEvent(new w.Event('input')); key(i, 'Enter'); i.blur(); };
  const chip = (boxId, v) => $(boxId).querySelector('[data-v="' + v + '"]');
  const setVal = (id, v) => { $(id).value = v; $(id).dispatchEvent(new w.Event('input')); };
  return { w, $, sent, key, typePick, chip, setVal };
}
function parse(msg) {
  const lines = msg.split('\n');
  assert.equal(lines[1], '```json');
  assert.equal(lines[lines.length - 1], '```');
  return { first: lines[0], json: JSON.parse(lines.slice(2, -1).join('\n')) };
}
let n = 0;
function t(name, f) { f(); n++; console.log('ok', n, name); }

t('renders the form with labelled fields', () => {
  const { w, $ } = boot();
  const root = $('lm-root');
  assert.equal(root.className, 'lm');
  assert.equal(root.querySelector('h2').textContent, 'Leap Map');
  assert.equal($('lm-country').value, 'United States of America');
  assert.equal($('lm-sectors').children.length, 7);
  assert.equal($('lm-layers').children.length, 4);
  assert.equal($('lm-overlays').children.length, 6);
  assert.equal($('lm-points').value, '25000');
  assert.equal($('lm-int').textContent, 'form leap-map-v3');
  assert.match($('lm-conn').textContent, /Leap ✓/);
  for (const lab of root.querySelectorAll('label[for]')) assert.ok($(lab.getAttribute('for')), 'label target ' + lab.getAttribute('for'));
  assert.equal($('lm-states-in').getAttribute('role'), 'combobox');
  assert.ok(!/gis|package|shapefile|geopackage|qgis/i.test(root.textContent), 'no internal or package wording visible');
  assert.ok(!/gis-map|gm-/i.test(root.innerHTML), 'no old ids in markup');
  assert.ok(w.document.querySelector('style').textContent.includes('prefers-color-scheme:dark'));
});

t('sample selection sends the expected message', () => {
  const { $, sent, typePick, chip, setVal, key } = boot();
  typePick('lm-states', 'texas');
  typePick('lm-states', 'Oklahoma');
  chip('lm-sectors', 'Solar').click();
  key(chip('lm-sectors', 'Solar+Battery'), 'Enter');
  chip('lm-sectors', 'Battery').click();
  typePick('lm-stages', 'operational');
  typePick('lm-stages', 'in constr');
  setVal('lm-mw-min', '50');
  setVal('lm-mw-max', '500');
  assert.equal($('lm-dc').hidden, true);
  chip('lm-layers', 'data_centers').click();
  assert.equal($('lm-dc').hidden, false);
  chip('lm-dc-st', 'Planned').click();
  chip('lm-dc-st', 'In Construction').click();
  setVal('lm-dc-mi', '10');
  chip('lm-overlays', 'plants').click();
  $('lm-go').click();
  assert.equal($('lm-errs').textContent, '');
  assert.equal(sent.length, 1);
  const { first, json } = parse(sent[0]);
  console.log('   first line:', first);
  console.log('   json:', JSON.stringify(json));
  assert.equal(first, 'Map projects: Solar (includes Solar+Battery), Battery · 50–500 MW · United States of America: Oklahoma, Texas · Operational, In construction · layers: Projects, Data centers (Planned, In Construction; no Leap project within 10 miles) · overlays: Transmission lines, Power plants (conventional), State boundaries · up to 25,000 points per layer · show the counts first, then the map and the download');
  assert.deepEqual(json, {
    form: 'leap-map-v3',
    integrity: 'OK',
    criteria: {
      country: 'United States of America',
      states: ['Oklahoma', 'Texas'],
      sectors: ['Solar', 'Battery'],
      life_cycles: ['Operational', 'In construction'],
      mw_min: 50,
      mw_max: 500,
      max_points: 25000,
      layers: ['projects', 'data_centers'],
      data_center_statuses: ['Planned', 'In Construction'],
      data_centers_without_project_within_miles: 10,
      overlays: ['transmission', 'plants', 'boundaries_states'],
    },
  });
  // sent once only
  $('lm-go').click();
  assert.equal(sent.length, 1);
  assert.equal($('lm-go').getAttribute('aria-disabled'), 'true');
});

t('empty submit shows errors and sends nothing', () => {
  const { $, sent } = boot();
  $('lm-go').click();
  assert.equal(sent.length, 0);
  assert.match($('lm-errs').textContent, /Pick at least one sector\. Pick at least one lifecycle stage\./);
});

t('MW and points validation', () => {
  const { $, sent, chip, typePick, setVal } = boot();
  chip('lm-sectors', 'Wind').click();
  typePick('lm-stages', 'Operational');
  setVal('lm-mw-min', '600'); setVal('lm-mw-max', '500');
  $('lm-go').click();
  assert.match($('lm-errs').textContent, /MW min must not be above MW max/);
  setVal('lm-mw-min', ''); setVal('lm-points', '60000');
  $('lm-go').click();
  assert.match($('lm-errs').textContent, /Max points must be a whole number from 1 to 50,000/);
  assert.equal(sent.length, 0);
});

t('whole US: per-state overlays and substations are off, state boundaries on', () => {
  const { $, sent, chip, typePick } = boot();
  chip('lm-sectors', 'Wind').click();
  typePick('lm-stages', 'Operational');
  assert.equal(chip('lm-overlays', 'transmission').getAttribute('aria-disabled'), 'true');
  assert.equal(chip('lm-overlays', 'transmission').getAttribute('aria-checked'), 'false');
  assert.equal(chip('lm-layers', 'substations').getAttribute('aria-disabled'), 'true');
  chip('lm-layers', 'substations').click(); // ignored while disabled
  chip('lm-layers', 'ferc_pricing').click();
  assert.equal($('lm-ovnote').hidden, false);
  $('lm-go').click();
  const { first, json } = parse(sent[0]);
  assert.match(first, /United States of America \(all states\)/);
  assert.deepEqual(json.criteria.layers, ['projects', 'ferc_pricing']);
  assert.deepEqual(json.criteria.overlays, ['boundaries_states']);
  assert.equal(json.criteria.states, undefined);
  assert.equal(json.integrity, 'OK');
});

t('non-US country: projects only, no overlays, no states', () => {
  const { $, sent, chip, typePick, setVal } = boot();
  setVal('lm-country', 'Spain');
  chip('lm-sectors', 'Solar').click();
  typePick('lm-stages', 'Early');
  assert.equal(chip('lm-layers', 'data_centers').getAttribute('aria-disabled'), 'true');
  assert.equal($('lm-lynote').hidden, false);
  $('lm-go').click();
  const { first, json } = parse(sent[0]);
  assert.match(first, /Spain · Early-stage · layers: Projects \(the other layers and the overlays are US only\) · no overlays/);
  assert.deepEqual(json.criteria, { country: 'Spain', sectors: ['Solar'], life_cycles: ['Early-stage'], max_points: 25000, layers: ['projects'], overlays: [] });
  assert.equal(json.integrity, 'OK');
});

t('US states with a non-US country is an error', () => {
  const { $, sent, chip, typePick, setVal } = boot();
  typePick('lm-states', 'Ohio');
  setVal('lm-country', 'Canada');
  chip('lm-sectors', 'Solar').click();
  typePick('lm-stages', 'Operational');
  $('lm-go').click();
  assert.equal(sent.length, 0);
  assert.match($('lm-errs').textContent, /US states need United States of America/);
});

t('"usa" is read as the United States; substations allowed with a state', () => {
  const { sent, chip, typePick, setVal, $ } = boot();
  setVal('lm-country', 'usa');
  typePick('lm-states', 'ohio');
  chip('lm-sectors', 'Solar').click();
  typePick('lm-stages', 'Ready');
  chip('lm-layers', 'substations').click();
  $('lm-go').click();
  const { json } = parse(sent[0]);
  assert.equal(json.criteria.country, 'United States of America');
  assert.deepEqual(json.criteria.layers, ['projects', 'substations']);
  assert.deepEqual(json.criteria.overlays, ['transmission', 'boundaries_states']);
});

t('keyboard: arrow + Enter picks in the combobox; Backspace removes', () => {
  const { $, key } = boot();
  const i = $('lm-stages-in');
  i.focus();
  key(i, 'ArrowDown'); key(i, 'ArrowDown');
  assert.equal(i.getAttribute('aria-activedescendant'), 'lm-stages-o1');
  key(i, 'Enter');
  assert.match($('lm-stages').textContent, /Construction complete ×/);
  key(i, 'Backspace');
  assert.doesNotMatch($('lm-stages').textContent, /Construction complete ×/);
});

t('picking an option clears the typed text, refreshes the list and keeps focus', () => {
  const { w, $, key } = boot();
  for (const [id, text, v, total] of [['lm-states', 'Arizona', 'Arizona', 51], ['lm-stages', 'Operational', 'Operational', 9]]) {
    const i = $(id + '-in');
    const pop = $(id + '-pop');
    i.focus();
    i.value = text;
    i.dispatchEvent(new w.Event('input'));
    assert.equal(pop.children.length, 1, id + ' filtered to one option');
    const opt = pop.querySelector('[data-v="' + v + '"]');
    const md = new w.MouseEvent('mousedown', { bubbles: true, cancelable: true });
    opt.dispatchEvent(md);
    assert.equal(md.defaultPrevented, true, id + ' mousedown keeps focus');
    assert.match($(id).textContent, new RegExp(v + ' ×'));
    assert.equal(i.value, '', id + ' input cleared after pick');
    assert.equal(w.document.activeElement, i, id + ' focus stays in the input');
    assert.equal(pop.children.length, total, id + ' list refreshed to all options');
    assert.equal(pop.querySelector('[data-v="' + v + '"]').getAttribute('aria-selected'), 'true');
    assert.equal(i.getAttribute('aria-expanded'), 'true');
    // Enter on typed text also clears it
    i.value = id === 'lm-states' ? 'ohio' : 'early';
    i.dispatchEvent(new w.Event('input'));
    key(i, 'Enter');
    assert.equal(i.value, '', id + ' input cleared after Enter');
    assert.equal(pop.children.length, total);
    // Backspace on the empty input removes the last chip only
    key(i, 'Backspace');
    assert.equal($(id).querySelectorAll('.lm-tag').length, 1);
    assert.match($(id).textContent, new RegExp(v + ' ×'));
    i.blur();
    assert.equal(i.getAttribute('aria-expanded'), 'false');
  }
});

t('no sendPrompt: shows the message to copy', () => {
  const { $, chip, typePick } = boot({ noSend: true });
  chip('lm-sectors', 'Solar').click();
  typePick('lm-stages', 'Operational');
  $('lm-go').click();
  assert.equal($('lm-copy').hidden, false);
  assert.match($('lm-copy').textContent, /^Map projects: Solar/);
});

t('connector off shows a warning', () => {
  const { $ } = boot({ conn: 'leap:off' });
  assert.match($('lm-conn').textContent, /Leap off/);
  assert.match($('lm-conn').textContent, /turn on the Leap connector/);
});

console.log('all', n, 'checks passed');
