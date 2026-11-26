// Builds leap-map-form.js (Leap Map criteria form v3) from src.js + form.css + mark.b64.
// Usage: node build.js <out-file>
'use strict';
const fs = require('fs');
const path = require('path');
const here = __dirname;
const out = process.argv[2];
if (!out) throw new Error('usage: node build.js <out-file>');

const read = (f) => fs.readFileSync(path.join(here, f), 'utf8').replace(/\r\n/g, '\n');
const mark = read('mark.b64').trim();
if (!/^[A-Za-z0-9+/=]+$/.test(mark)) throw new Error('mark.b64 is not base64');
const css = read('form.css').split('\n').map((l) => l.trim()).filter(Boolean).join('').replace('__MARK__', () => mark);

const US_STATES = ['Alabama','Alaska','Arizona','Arkansas','California','Colorado','Connecticut','Delaware','District of Columbia','Florida','Georgia','Hawaii','Idaho','Illinois','Indiana','Iowa','Kansas','Kentucky','Louisiana','Maine','Maryland','Massachusetts','Michigan','Minnesota','Mississippi','Missouri','Montana','Nebraska','Nevada','New Hampshire','New Jersey','New Mexico','New York','North Carolina','North Dakota','Ohio','Oklahoma','Oregon','Pennsylvania','Rhode Island','South Carolina','South Dakota','Tennessee','Texas','Utah','Vermont','Virginia','Washington','West Virginia','Wisconsin','Wyoming'];

const data = {
  form: 'leap-map-v3',
  country_default: 'United States of America',
  us_states: US_STATES,
  // export_map_layers `sectors` values (search_projects sector labels + "Solar+Battery").
  sectors: [
    { v: 'Solar', l: 'Solar' },
    { v: 'Wind', l: 'Wind' },
    { v: 'Battery', l: 'Battery' },
    { v: 'Solar+Battery', l: 'Solar+Battery', t: 'Solar with co-located storage' },
    { v: 'Hydro', l: 'Hydro' },
    { v: 'Hydrogen', l: 'Hydrogen' },
    { v: 'CCS', l: 'CCS' },
  ],
  // `life_cycles` values: Leap's stored lifecycle labels, most advanced first.
  stages: ['Operational', 'Construction complete', 'In construction', 'Ready-to-build', 'Late-stage', 'Early-stage', 'Suspended', 'Cancelled', 'Decommissioned'],
  // `layers` (export_map_layers and render_map), canonical order.
  layers: [
    { v: 'projects', l: 'Projects', src: 'Leap', fixed: true },
    { v: 'ferc_pricing', l: 'FERC PPA pricing', src: 'Leap, from FERC Electric Quarterly Reports' },
    { v: 'data_centers', l: 'Data centers', src: 'Leap' },
    { v: 'substations', l: 'Substations', src: 'HIFLD 2023 public copy, for illustration · only on accounts that include them', state: true },
  ],
  layers_default: ['projects'],
  dc_statuses: ['Planned', 'In Construction', 'Operational', 'Suspended', 'Cancelled'],
  dc_miles_max: 50,
  // render_map `overlays` (display order); `state` = loads per US state.
  overlays: [
    { v: 'transmission', l: 'Transmission lines', src: 'HIFLD, public domain', state: true },
    { v: 'plants', l: 'Power plants (conventional)', src: 'EIA-860M, Sep 2026, public domain', state: true },
    { v: 'gas_pipelines', l: 'Gas pipelines', src: 'EIA, 2020, public domain', state: true },
    { v: 'gas_pipelines_planned', l: 'Planned gas pipelines', src: 'Global Energy Monitor, CC BY 4.0', state: true },
    { v: 'boundaries_states', l: 'State boundaries', src: 'US Census Bureau, public domain' },
    { v: 'boundaries_iso_rto', l: 'ISO/RTO regions', src: 'HIFLD archive, 2020' },
  ],
  // render_map's canonical overlay order (what the JSON carries).
  overlay_order: ['transmission', 'gas_pipelines', 'gas_pipelines_planned', 'plants', 'boundaries_iso_rto', 'boundaries_states'],
  overlays_default: ['transmission', 'boundaries_states'],
  max_points_default: 25000,
  max_points_limit: 50000,
  mw_limit: 1000000,
};

const html = [
  '<div class="lm-hd"><h2 class="lm-h2">Leap Map</h2><div class="lm-lockup"><span class="lm-mark" aria-hidden="true"></span><span class="lm-word">Enerdatics</span><span class="lm-brand">LEAP</span></div></div>',
  '<p class="lm-desc">Pick your criteria and press Submit. Claude counts the projects that can be mapped first, then shows them on a map in the chat with a GeoJSON file of the points to download.</p>',
  '<div class="lm-conn" id="lm-conn"></div>',
  '<div class="lm-grid">',
  '<div class="lm-f"><label class="lm-lb" for="lm-country">Country</label><input id="lm-country" autocomplete="off"></div>',
  '<div class="lm-f"><label class="lm-lb" for="lm-states-in">US states (empty = all)</label><div class="lm-ms" id="lm-states" data-ph="All states, or search to pick" data-lb="US states"></div></div>',
  '<div class="lm-f lm-w2"><span class="lm-lb" id="lm-sec-lb">Sector</span><div class="lm-chips" id="lm-sectors" role="group" aria-labelledby="lm-sec-lb"></div></div>',
  '<div class="lm-f"><span class="lm-lb" id="lm-mw-lb">Capacity (MW)</span><div class="lm-row" role="group" aria-labelledby="lm-mw-lb"><input id="lm-mw-min" type="number" min="0" step="any" placeholder="Min" aria-label="Minimum capacity in MW"><input id="lm-mw-max" type="number" min="0" step="any" placeholder="Max" aria-label="Maximum capacity in MW"></div></div>',
  '<div class="lm-f"><label class="lm-lb" for="lm-stages-in">Lifecycle stage</label><div class="lm-ms" id="lm-stages" data-ph="Search stages" data-lb="Lifecycle stages"></div></div>',
  '<div class="lm-f"><label class="lm-lb" for="lm-points">Max points per layer</label><input id="lm-points" type="number" min="1" step="1"></div>',
  '<div class="lm-f lm-w2"><span class="lm-lb" id="lm-ly-lb">Leap layers</span><div class="lm-lyg" id="lm-layers" role="group" aria-labelledby="lm-ly-lb"></div><div class="lm-hint" id="lm-lynote" hidden></div>',
  '<div class="lm-sub" id="lm-dc" role="group" aria-labelledby="lm-dc-lb" hidden><span class="lm-lb" id="lm-dc-lb">Data center filters (optional)</span><span class="lm-lyd" id="lm-dcs-lb">Status (none picked = all statuses)</span><div class="lm-chips" id="lm-dc-st" role="group" aria-labelledby="lm-dcs-lb"></div><div class="lm-row"><label class="lm-lyd" for="lm-dc-mi">Only sites with no Leap renewable or storage project within</label><input id="lm-dc-mi" type="number" min="1" step="any" placeholder="1–50"><span class="lm-lyd">miles</span></div></div></div>',
  '<div class="lm-f lm-w2"><span class="lm-lb" id="lm-ov-lb">Map overlays</span><div class="lm-lyg" id="lm-overlays" role="group" aria-labelledby="lm-ov-lb"></div><div class="lm-hint" id="lm-ovnote" hidden></div></div>',
  '</div>',
  '<div class="lm-hint">Solar includes Solar+Battery hybrids. Projects without a usable location are counted, not mapped. Overlays are drawn on the map in the chat; the download holds the points. For other filters (owner, power market, sub-sector), other sectors or a region, type them in the chat.</div>',
  '<div class="lm-errs" id="lm-errs" role="alert"></div>',
  '<div class="lm-bar"><div class="lm-go" id="lm-go" role="button" tabindex="0">Submit</div><span id="lm-st" class="lm-hint" role="status"></span><span id="lm-int" class="lm-ver"></span></div>',
  '<pre class="lm-pre" id="lm-copy" hidden></pre>',
].join('\n');

let js = read('src.js');
for (const [k, v] of [['__CSS__', JSON.stringify(css)], ['__DATA__', JSON.stringify(data)], ['__HTML__', JSON.stringify(html)]]) {
  if (js.split(k).length !== 2) throw new Error('placeholder ' + k + ' must appear exactly once');
  js = js.replace(k, () => v);
}
// ASCII-only output: every non-ASCII char sits inside a string literal, so \\uXXXX is exact.
js = js.replace(/[^\x00-\x7e]/g, (ch) => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0'));
if (/__[A-Z]+__/.test(js)) throw new Error('unreplaced placeholder');
for (const bad of [/gis-?map/i, /quickbase/i, /\bQB\b/, /\bFID/, /wattmore/i, /aniket/i]) {
  if (bad.test(js)) throw new Error('forbidden text in output: ' + bad);
}
fs.writeFileSync(out, js.endsWith('\n') ? js : js + '\n', { encoding: 'ascii' });
console.log('wrote', out, Buffer.byteLength(js, 'ascii'), 'bytes');
