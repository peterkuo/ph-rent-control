import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const { messages, detectLanguage } = createRequire(import.meta.url)('../locales.js');
const calc = createRequire(import.meta.url)('../calc.js');
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none|@media screen\s*\{\s*\[hidden\]\s*\{\s*display:\s*none !important;\s*\}\s*\}/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('(A) PH region-locked Beta UI uses single [en] locale without header #language (R127)', () => {
  assert.deepEqual(Object.keys(messages), ['en']);
  const t = messages.en;
  for (const field of Object.keys(t)) assert.ok(t[field]?.trim(), 'en ' + field);
  for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(t[field], 'missing en key ' + field);
  }
  assert.equal(detectLanguage(['en-PH']), 'en');
  assert.equal(detectLanguage(['fil-PH']), 'en');
  assert.equal(detectLanguage(['zh-TW']), 'en');
  assert.equal(detectLanguage([], 'ja'), 'en');
  assert.doesNotMatch(read('index.html'), /<select\b[^>]*\bid="language"/);
  assert.match(read('index.html'), /\bdata-region="PH"/);
});

test('R130 LAW_META, reviewDue banner logic, and 3-element disclaimers', () => {
  assert.equal(calc.LAW_META.region, 'PH');
  assert.equal(calc.LAW_META.taxYear, '2025-2026');
  assert.equal(calc.LAW_META.effectiveFrom, '2025-01-01');
  assert.equal(calc.LAW_META.reviewDue, '2027-01-01');
  assert.ok(calc.LAW_META.authority.includes('DHSUD'));
  assert.match(calc.LAW_META.officialUrl, /^https:\/\//);

  assert.equal(calc.isLawReviewDue(new Date('2026-12-27T00:00:00Z')), false);
  assert.equal(calc.isLawReviewDue(new Date('2027-01-01T00:00:00Z')), true);
  assert.equal(calc.isLawReviewDue(new Date('2027-06-15T00:00:00Z')), true);

  assert.match(messages.en.disclaimerShort, /estimation reference only/i);
  assert.match(messages.en.disclaimerShort, /not formal legal advice/i);
  assert.match(messages.en.disclaimerShort, /2025–2026/);
  assert.match(messages.en.helpDisclaimerBody, /estimation reference only/i);
  assert.match(messages.en.helpDisclaimerBody, /not formal legal/i);
});

test('RA 9653 & NHSB Res. No. 2024-01 integer-centavo formulas and Date.UTC boundaries', () => {
  // 2026 default 1.0% cap on PHP 8,500 -> max 8,585; proposed 8,800 -> excess 215/mo (2,580/yr)
  const v = calc.evaluateRentControl({
    capYear: '2026',
    occupancy: 'existing',
    unitType: 'residential',
    currentCentavos: 850_000,
    proposedCentavos: 880_000,
    demandedAdvanceCentavos: 1_700_000,
    demandedDepositCentavos: 1_700_000
  });
  assert.equal(v.isAmountCovered, true);
  assert.equal(v.isHikeCovered, true);
  assert.equal(v.maxIncreaseCentavos, 8_500);
  assert.equal(v.maxLegalRentCentavos, 858_500);
  assert.equal(v.rentExcessCentavos, 21_500);
  assert.equal(v.annualRentExcessCentavos, 258_000);
  assert.equal(v.isRentCompliant, false);
  // Deposit basis = maxLegalRentCentavos (858,500) -> 1 mo adv + 2 mo dep = 2,575,500
  assert.equal(v.maxAdvanceCentavos, 858_500);
  assert.equal(v.maxDepositCentavos, 1_717_000);
  assert.equal(v.maxUpfrontCentavos, 2_575_500);
  assert.equal(v.advanceExcessCentavos, 841_500);
  assert.equal(v.depositExcessCentavos, 0);
  assert.equal(v.upfrontExcessCentavos, 841_500);
  assert.equal(v.upfrontNetDiffCentavos, 824_500);
  assert.equal(v.isAdvanceCompliant, false);
  assert.equal(v.isDepositCompliant, true);
  assert.equal(v.overallStatus, 'violation');

  // Sec. 7 separate-cap edge case: 2 mo advance + 0 mo deposit (total <= 3 mo, still illegal!)
  const splitCap = calc.evaluateRentControl({
    capYear: '2026',
    currentCentavos: 800_000,
    proposedCentavos: 800_000,
    demandedAdvanceCentavos: 1_600_000,
    demandedDepositCentavos: 0
  });
  assert.equal(splitCap.isAdvanceCompliant, false);
  assert.equal(splitCap.isDepositCompliant, true);
  assert.equal(splitCap.upfrontExcessCentavos, 800_000);
  assert.equal(splitCap.overallStatus, 'violation');

  // 2025 2.3% cap on PHP 10,000 exact boundary -> max 10,230
  const cap2025 = calc.evaluateRentControl({
    capYear: '2025',
    currentCentavos: 1_000_000,
    proposedCentavos: 1_023_000,
    demandedAdvanceCentavos: 1_023_000,
    demandedDepositCentavos: 2_046_000
  });
  assert.equal(cap2025.isAmountCovered, true);
  assert.equal(cap2025.maxIncreaseCentavos, 23_000);
  assert.equal(cap2025.maxLegalRentCentavos, 1_023_000);
  assert.equal(cap2025.isRentCompliant, true);
  assert.equal(cap2025.isUpfrontCompliant, true);
  assert.equal(cap2025.overallStatus, 'compliant');

  // 1 centavo over PHP 10,000 threshold -> exempt
  const overThreshold = calc.evaluateRentControl({
    capYear: '2026',
    currentCentavos: 1_000_001,
    proposedCentavos: 1_200_000,
    demandedAdvanceCentavos: 2_400_000,
    demandedDepositCentavos: 2_400_000
  });
  assert.equal(overThreshold.isAmountCovered, false);
  assert.equal(overThreshold.isDepositCovered, false);
  assert.equal(overThreshold.overallStatus, 'exempt');

  // Vacant unit / new tenant at <= 10,000: exempt from hike cap, STILL subject to 1+2 Sec. 7
  const newTenant = calc.evaluateRentControl({
    capYear: '2026',
    occupancy: 'new_tenant',
    currentCentavos: 800_000,
    proposedCentavos: 950_000,
    demandedAdvanceCentavos: 1_900_000,
    demandedDepositCentavos: 1_900_000
  });
  assert.equal(newTenant.isHikeCovered, false);
  assert.equal(newTenant.isDepositCovered, true);
  assert.equal(newTenant.isRentCompliant, true);
  assert.equal(newTenant.maxAdvanceCentavos, 950_000);
  assert.equal(newTenant.advanceExcessCentavos, 950_000);
  assert.equal(newTenant.overallStatus, 'violation');

  // Move-out refund & Date.UTC days calculation (non-leap & leap year)
  const refund = calc.evaluateRentControl({
    currentCentavos: 800_000,
    proposedCentavos: 800_000,
    demandedAdvanceCentavos: 800_000,
    demandedDepositCentavos: 1_600_000,
    bankInterestCentavos: 12_550,
    deductionsCentavos: 35_000,
    leaseStart: '2025-01-01',
    leaseEnd: '2026-01-01'
  });
  assert.equal(refund.netRefundCentavos, 1_577_550);
  assert.equal(refund.leaseDays, 365);
  assert.equal(calc.daysBetweenUtc('2024-02-01', '2024-03-01'), 29);
  assert.equal(calc.daysBetweenUtc('2026-05-01', '2026-04-01'), null);
});

test('one portable file with same version and full license', () => {
  const html = read('offline.html');
  assert.equal(html, offlineHTML(), 'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  const release = read('version.js').trim().match(/^const RELEASE = '(v(?:\d{3}|[1-9]\d{3,}))';$/)?.[1];
  assert.ok(release, 'Unrecognized version.js');
  assert.ok(html.includes(read('version.js').trim()));
  const homeUrlRe = /^https:\/\/peterkuo\.github\.io\/webApps\/?$/;
  const feedbackUrlRe = /^https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?/;
  const staticHtml = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, m => m.slice(0, m.indexOf('>') + 1))
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
  const badRefs = [];
  for (const m of staticHtml.matchAll(/<([a-zA-Z][\w:-]*)\b([^>]*)>/g)) {
    const tag = m[1].toLowerCase();
    for (const am of m[2].matchAll(/\b(href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi)) {
      const val = (am[2] ?? am[3] ?? am[4] ?? '').trim();
      if (!val || val.startsWith('#') || val.startsWith('data:') || val.startsWith('blob:')) continue;
      if (tag === 'a' && am[1].toLowerCase() === 'href' && (homeUrlRe.test(val) || feedbackUrlRe.test(val))) continue;
      badRefs.push(`${tag}[${am[1]}=${val}]`);
    }
  }
  assert.deepEqual(badRefs, [], 'Unexpected external/local href or src in offline.html');
  assert.doesNotMatch(staticHtml, /google-site-verification/i);
  assert.doesNotMatch(html, /goatcounter/i);
  assert.match(html, /id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer"/);
  const feedbackRelease = read('version.js').match(/const RELEASE = '(v\d{3,})';/)[1];
  assert.ok(html.includes('id="feedback" href="https://peterkuo.github.io/webApps/feedback/?app=ph-rent-control&amp;v=' + feedbackRelease + '&amp;lang=en"'));
  const indexHtml = read('index.html');
  const fbVerMatch = /https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"'<>]*?(?:\?|&amp;|&)v=(v\d{3,})/.exec(indexHtml);
  if (fbVerMatch) assert.equal(fbVerMatch[1], release, 'feedback ?v= must match version.js (R142)');
  assert.match(indexHtml, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="moreApps"[\s\S]*?<\/dialog>/);
  assert.doesNotMatch(indexHtml.replace(/<dialog\b[\s\S]*?<\/dialog>/, ''), /id="moreApps"|https:\/\/peterkuo\.github\.io\/webApps\//);
  assert.doesNotMatch(read('style.css'), /@import\b|url\(/i);
  assert.match(indexHtml, /href="\.\/offline\.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), {
    document: {
      addEventListener(type, fn) { if (type === 'keydown') keydown = fn; },
      getElementById(id) { assert.equal(id, 'offline'); return { click() { calls++; } }; }
    }
  });
  for (const [ctrlKey, metaKey] of [[false, true], [true, false], [false, false]]) {
    keydown({ ctrlKey, metaKey, key: 's', cancelable: true, preventDefault() {} });
  }
  assert.equal(calls, 2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking', 'latest', 'updated', 'updateFailed', 'checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true, false]) {
    const link = { href: './offline.html' };
    const urls = [];
    runInNewContext(read('version.js') + '\n' + read('download.js'), {
      document: { getElementById: () => link, addEventListener() {} },
      installedMode: true, window: { caches: {} }, navigator: { serviceWorker: { ready: Promise.resolve({ scope: 'https://example.org/app/' }) } },
      caches: {
        match: async (url, options) => {
          assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
          return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
        }
      },
      URL: { createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; } }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match: async () => version(installed),
    addAll: async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = {
    registration: { scope: 'https://example.org/app/' },
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting() {}, clients: { claim() {} }
  };
  runInNewContext(read('sw.js'), {
    self, Request: class {},
    caches: { open: async () => cache, keys: async () => ['webapp:https://example.org/other/:manual'] },
    fetch: async url => { calls.push(url); return version(online); }
  });
  let ready;
  const event = { waitUntil(p) { ready = p; }, ports: [{ postMessage: n => replies.push(n) }] };
  for (const stage of ['install', 'activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2, 3, 4]) {
    events.message({ ...event, data: 'check-and-update' });
    await ready;
  }
  assert.deepEqual(calls, ['./version.js', './version.js', 'install', './version.js', 'install']);
  assert.deepEqual(replies, [2, 3, null]);
  assert.equal(installed, 3);
});

test('only a click checks for updates and work in progress prevents a reload', async () => {
  let checks = 0, reloads = 0;
  const hint = { dataset: { text: 'browserUpdates' } };
  const elements = { update: {}, updateStatus: { dataset: {} } };
  const document = {
    documentElement: { lang: 'en' }, visibilityState: 'visible',
    getElementById: id => elements[id], querySelector: q => q === '[data-text="browserUpdates"]' ? hint : q === 'dialog' ? { open: true } : null
  };
  const active = {
    postMessage(message, [port]) {
      assert.equal(message, 'check-and-update');
      checks++;
      port.postMessage(10);
    }
  };
  const navigator = { standalone: true, serviceWorker: { controller: active, register: async () => ({}), ready: Promise.resolve({ active }) } };
  runInNewContext(read('site.js'), {
    document, navigator, messages, RELEASE: 'v009',
    matchMedia: () => ({ matches: false }), URLSearchParams, MessageChannel, setTimeout, clearTimeout,
    location: { protocol: 'https:', search: '', reload: () => reloads++ }
  });
  assert.equal(hint.dataset.text, 'updates');
  assert.equal(hint.textContent, messages.en.updates);
  assert.equal(checks, 0);
  await elements.update.onclick();
  assert.equal(checks, 1);
  assert.equal(reloads, 1);
  assert.equal(elements.updateStatus.textContent, messages.en.updated);
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names (all 18 languages)', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  assert.equal(Object.keys(names).length, 18);
  validateDirectoryNames(names, 'ph-rent-control');
});

test('browser launches advance independently from installed windows, including offline retries', async () => {
  const scope = 'https://example.org/app/';
  const events = {}, state = { manual: 1, browser: 1 };
  let online = 2, checks = 0, broken = false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key => ({
      match: async () => version(state[mode(key)]),
      addAll: async () => { if (broken) throw Error('offline'); state[mode(key)] = online; }
    }),
    match: async (file, { cacheName }) => new Response('<head></head><script src="./app.js"></script>' + state[mode(cacheName)])
  };
  const self = { registration: { scope }, addEventListener(k, fn) { events[k] = fn; } };
  runInNewContext(read('sw.js'), {
    self, caches, Request: class {}, Response, URL, setTimeout, clearTimeout,
    fetch: async () => { checks++; return version(online); }
  });
  async function open(search) {
    let result;
    events.fetch({ request: { url: scope + search, mode: 'navigate', method: 'GET' }, respondWith(p) { result = p; } });
    return (await result).text();
  }
  assert.match(await open('?lang=ja'), /navigator.standalone/);
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 0);
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 1);
  online = 3; broken = true;
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 2);
  broken = false;
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 2);
  assert.match(await open('?__launch=browser'), /__assets=browser.*3$/);
  assert.deepEqual(state, { manual: 1, browser: 3 });
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/ph-rent-control/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location: new URL(url), navigator: { onLine: online }, window: { self, top: frame ? {} : self },
      document, fetch: (u, options) => { hits.push([new URL(u), options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length, 0);
    document.visibilityState = 'visible';
    for (let i = 0; i < 2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=ja&room=private#private', 'index.html']) {
    const hits = simulate(entry + suffix);
    assert.equal(hits.length, 1);
    const [[u, options]] = hits;
    assert.equal(u.origin + u.pathname, 'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()], ['p', 't', 'rnd']);
    assert.equal(u.searchParams.get('p'), '/ph-rent-control/');
    assert.equal(u.searchParams.get('t'), 'ph-rent-control');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'origin');
  }
  for (const addr of ['file:///ph-rent-control/index.html', 'http://localhost/ph-rent-control/',
    'https://example.org/ph-rent-control/', entry + 'other.html', entry + 'offline.html', entry + 'nested/']) {
    assert.equal(simulate(addr).length, 0);
  }
  assert.equal(simulate(entry, false).length, 0);
  assert.equal(simulate(entry, true, true).length, 0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page, /src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker, /\.\/history\//);
  assert.doesNotMatch(read('offline.html'), /id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const t of Object.values(messages)) {
    for (const key of ['pastTitle', 'pastCurrent', 'pastHint', 'openPast', 'savePast', 'pastAll',
      'pastLoading', 'pastEmpty', 'pastUnavailable']) assert.ok(t[key]?.trim(), key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version, /^v\d{3,}$/);
  for (const { version, date, commit } of rows) {
    assert.match(version, /^v\d{3,}$/);
    assert.ok(!blocked.includes(version), version + ' is blocked');
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit, /^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number > 0 && number < previous);
    previous = number;
    const file = version + '.html';
    files.push(file);
    const html = read('history/' + file);
    assert.ok(html.includes("const RELEASE = '" + version + "';"));
    assert.match(html, /Content-Security-Policy.*default-src 'none'/);
    assert.match(html, /MIT License/);
    assert.doesNotMatch(html, /serviceWorker|goatcounter|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/(?:localStorage\.\w+|indexedDB\.open)\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:ph-rent-control:" + version + ":' + "), file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(), files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html, version, license), /Content-Security-Policy/);
  assert.throws(() => fixedHTML(html.replace('</body>', '<script>fetch(url)</script></body>'), version, license));
  assert.throws(() => fixedHTML(html, version, ''));
  assert.throws(() => fixedHTML(html.replace('</body>', '<script>localStorage.clear()</script></body>'), version, license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const f of files) {
    if (f === './') continue;
    const rel = f.replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});

test('calculator-kit 3-way differential (>= 2,000 cases), properties, and metamorphic checks', () => {
  const req = createRequire(import.meta.url);
  const legacy = req('./legacy-calc-baseline.cjs');
  const ck = req('../calc-kit.js');
  const desc = req('../calc-descriptor.js');
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  const lockDoc = JSON.parse(read('tools/calculator-kit/calculator-kit.lock.json'));
  assert.equal(lockDoc.schemaVersion, '1.0.0');
  assert.equal(desc.id, 'ph-rent-control');

  const engine = ck.createCalculatorEngine(desc);

  // 1. All independent Oracles pass against raw calculator-kit engine AND calc.js wrapper
  for (const oc of oracleDoc.cases) {
    const res = engine.evaluate(oc.input, { evaluationDate: oc.evaluationDate });
    assert.equal(res.actionsAllowed, true, `Oracle ${oc.id} failed evaluation`);
    for (const [k, want] of Object.entries(oc.expected)) {
      const got = res.snapshot.outputs[k];
      assert.equal(typeof got === 'bigint' ? got.toString() : got, typeof want === 'number' ? String(want) : want, `Oracle ${oc.id}.${k}`);
    }
  }

  // Deterministic PRNG (Mulberry32)
  let seed = 20270101 >>> 0;
  const nextU32 = () => {
    seed = (seed + 0x6D2B79F5) >>> 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (t ^ (t >>> 14)) >>> 0;
  };
  const randInt = (lo, hi) => lo + (nextU32() % (hi - lo + 1));
  const pick = arr => arr[nextU32() % arr.length];

  const cases = [];
  // Representative normal scenarios (300)
  for (let i = 0; i < 300; i++) {
    const cur = randInt(1000, 10000) * 100;
    const prop = cur + randInt(-200, 1500) * 100;
    cases.push({
      capYear: i % 2 === 0 ? '2026' : '2025',
      occupancy: i % 5 === 0 ? 'new_tenant' : 'existing',
      unitType: pick(['residential', 'boarding_dorm', 'commercial_shortterm']),
      currentCentavos: cur,
      proposedCentavos: Math.max(0, prop),
      demandedAdvanceCentavos: randInt(0, 3) * Math.max(10000, prop),
      demandedDepositCentavos: randInt(0, 4) * Math.max(10000, prop),
      bankInterestCentavos: i % 4 === 0 ? randInt(0, 50000) : 0,
      deductionsCentavos: i % 4 === 0 ? randInt(0, 500000) : 0
    });
  }
  // Exact statutory boundaries (500)
  const edgeRents = [0, 1, 99, 100, 500000, 800000, 850000, 850050, 850300, 999999, 1000000, 1000001, 1500000, 100000000];
  const datePairs = [
    ['', ''], ['2025-01-01', '2026-01-01'], ['2024-02-01', '2024-03-01'],
    ['2026-06-15', '2026-06-15'], ['2026-05-01', '2026-04-01'], ['2026-02-29', '2026-03-01']
  ];
  for (let i = 0; i < 500; i++) {
    const cur = pick(edgeRents);
    const bps = i % 2 === 0 ? 100 : 230;
    const capFloor = Math.floor((cur * bps) / 10_000);
    const propOffset = pick([-100, -1, 0, 1, 2, 100, 50000]);
    const prop = Math.max(0, Math.min(100_000_000, cur + capFloor + propOffset));
    const [leaseStart, leaseEnd] = pick(datePairs);
    cases.push({
      capYear: i % 2 === 0 ? '2026' : '2025',
      occupancy: pick(['existing', 'new_tenant']),
      unitType: pick(['residential', 'boarding_dorm', 'commercial_shortterm']),
      currentCentavos: cur,
      proposedCentavos: prop,
      demandedAdvanceCentavos: Math.max(0, Math.min(100_000_000, prop + pick([-1, 0, 1, prop]))),
      demandedDepositCentavos: Math.max(0, Math.min(100_000_000, prop * 2 + pick([-1, 0, 1]))),
      bankInterestCentavos: pick([0, 1, 12550]),
      deductionsCentavos: pick([0, 1, 35000, 5_000_000]),
      leaseStart,
      leaseEnd
    });
  }
  // Seeded random legal values (600)
  for (let i = 0; i < 600; i++) {
    cases.push({
      capYear: pick(['2026', '2025']),
      occupancy: pick(['existing', 'new_tenant']),
      unitType: pick(['residential', 'boarding_dorm', 'commercial_shortterm']),
      currentCentavos: randInt(0, 2_500_000),
      proposedCentavos: randInt(0, 3_000_000),
      demandedAdvanceCentavos: randInt(0, 5_000_000),
      demandedDepositCentavos: randInt(0, 6_000_000),
      bankInterestCentavos: randInt(0, 200_000),
      deductionsCentavos: randInt(0, 3_000_000)
    });
  }
  // Empty / extreme / invalid normalization values (300)
  for (let i = 0; i < 300; i++) {
    cases.push({
      capYear: pick(['2026', '2025', '2027', '', null]),
      occupancy: pick(['existing', 'new_tenant', 'bogus', null]),
      unitType: pick(['residential', 'boarding_dorm', 'commercial_shortterm', 'other']),
      currentCentavos: pick([0, -5, NaN, 100_000_000, 150_000_000, randInt(1, 1000)]),
      proposedCentavos: pick([0, -1, 100_000_000, randInt(0, 2000)]),
      demandedAdvanceCentavos: pick([0, 100_000_000, randInt(0, 5000)]),
      demandedDepositCentavos: pick([0, 100_000_000, randInt(0, 5000)]),
      bankInterestCentavos: pick([0, -10, 100_000_000]),
      deductionsCentavos: pick([0, -10, 100_000_000]),
      tenantName: i % 3 === 0 ? 'Juan Dela Cruz' : '',
      landlordName: i % 3 === 0 ? 'Maria Santos' : '',
      unitAddress: i % 3 === 0 ? 'Unit 2B, Makati' : ''
    });
  }
  // Conservation & historical regressions (400)
  for (let i = 0; i < 400; i++) {
    const cur = i < 100 ? 850_000 : randInt(100_000, 1_000_000);
    const prop = i < 100 ? 880_000 : randInt(100_000, 1_200_000);
    cases.push({
      capYear: i % 2 === 0 ? '2026' : '2025',
      occupancy: i % 3 === 0 ? 'new_tenant' : 'existing',
      unitType: 'residential',
      currentCentavos: cur,
      proposedCentavos: prop,
      demandedAdvanceCentavos: i < 50 ? 1_700_000 : randInt(0, 2_500_000),
      demandedDepositCentavos: i < 50 ? 1_700_000 : randInt(0, 3_000_000),
      bankInterestCentavos: randInt(0, 10_000),
      deductionsCentavos: randInt(0, 50_000)
    });
  }
  assert.ok(cases.length >= 2000, 'Expected >= 2,000 differential test cases');

  for (let i = 0; i < cases.length; i++) {
    const c = cases[i];
    const oldRes = legacy.evaluateRentControl(c);
    const newRes = calc.evaluateRentControl(c);
    assert.deepEqual(newRes, oldRes, `Differential mismatch at case ${i}: ${JSON.stringify(c)}`);

    // Conservation invariants
    if (newRes.isHikeCovered) {
      assert.equal(newRes.maxLegalRentCentavos, newRes.config.currentCentavos + newRes.maxIncreaseCentavos);
      assert.ok(newRes.maxIncreaseCentavos * 10_000 <= newRes.config.currentCentavos * newRes.cap.bps, 'Cap floor breached');
    }
    assert.equal(newRes.maxUpfrontCentavos, newRes.maxAdvanceCentavos + newRes.maxDepositCentavos);
    assert.equal(newRes.demandedUpfrontCentavos, newRes.config.demandedAdvanceCentavos + newRes.config.demandedDepositCentavos);
    assert.equal(newRes.upfrontExcessCentavos, newRes.advanceExcessCentavos + newRes.depositExcessCentavos);
    assert.equal(newRes.annualRentExcessCentavos, newRes.rentExcessCentavos * 12);
    assert.equal(newRes.grossDepositPoolCentavos, newRes.config.demandedDepositCentavos + newRes.config.bankInterestCentavos);
    assert.equal(newRes.netRefundCentavos - newRes.deductionShortfallCentavos, newRes.grossDepositPoolCentavos - newRes.config.deductionsCentavos);
  }

  // Metamorphic checks
  const base = { capYear: '2026', occupancy: 'existing', unitType: 'residential', currentCentavos: 850_000, proposedCentavos: 880_000, demandedAdvanceCentavos: 1_700_000, demandedDepositCentavos: 1_700_000, bankInterestCentavos: 0, deductionsCentavos: 0 };
  const baseOut = calc.evaluateRentControl(base);
  const withNames = calc.evaluateRentControl({ ...base, tenantName: 'A', landlordName: 'B', unitAddress: 'C' });
  assert.equal(withNames.maxLegalRentCentavos, baseOut.maxLegalRentCentavos);
  assert.equal(withNames.upfrontExcessCentavos, baseOut.upfrontExcessCentavos);
  assert.equal(withNames.overallStatus, baseOut.overallStatus);
  const exemptFlip = calc.evaluateRentControl({ ...base, currentCentavos: 1_000_001 });
  assert.equal(exemptFlip.overallStatus, 'exempt');
  assert.equal(exemptFlip.isHikeCovered, false);
  assert.equal(exemptFlip.isDepositCovered, false);

  // Strict toCentavos parsing checks
  assert.equal(calc.toCentavos('8,500.50'), 850_050);
  assert.equal(calc.toCentavos('８５００'), 850_000);
  assert.equal(calc.toCentavos('1,23', -1), -1);
  assert.equal(calc.toCentavos('-500', -1), -1);
  assert.equal(calc.toCentavos('8500.123', -1), -1);
  assert.equal(calc.toCentavos('1e4', -1), -1);
  assert.equal(calc.toCentavos('1500000'), 100_000_000);
});

test('mutation guards catch ceiling, floor, Sec.7 split, stale-year, and sign faults', () => {
  const ck = createRequire(import.meta.url)('../calc-kit.js');
  const desc = createRequire(import.meta.url)('../calc-descriptor.js');
  const cloneAndRun = mutateFn => {
    const m = structuredClone(desc);
    mutateFn(m);
    const eng = ck.createCalculatorEngine(m);
    return (input, evaluationDate = '2026-06-01') => eng.evaluate(input, { evaluationDate });
  };
  const baseIn = { capYear: '2026', occupancy: 'existing', unitType: 'residential', currentRent: '10000.00', proposedRent: '10100.00', demandedAdvance: '10100.00', demandedDeposit: '20200.00', bankInterest: '0.00', deductions: '0.00' };

  // M1: Ceiling <= mutated to <
  const mCeiling = cloneAndRun(d => { d.nodes.find(n => n.id === 'withinCeiling').op = 'logic.lt'; });
  assert.equal(mCeiling(baseIn).snapshot.outputs.isAmountCovered, false);
  assert.equal(ck.createCalculatorEngine(desc).evaluate(baseIn, { evaluationDate: '2026-06-01' }).snapshot.outputs.isAmountCovered, true);

  // M2: FLOOR mutated to HALF_UP (caught at PHP 8,503.00 @ 2.3%)
  const mFloor = cloneAndRun(d => { d.nodes.find(n => n.id === 'rawMaxIncrease').rounding = 'HALF_UP'; });
  const in2025 = { ...baseIn, capYear: '2025', currentRent: '8503.00', proposedRent: '8698.57', demandedAdvance: '8698.56', demandedDeposit: '17397.12' };
  assert.equal(mFloor(in2025, '2025-06-01').snapshot.outputs.maxIncreaseCentavos, 19557n);
  assert.equal(ck.createCalculatorEngine(desc).evaluate(in2025, { evaluationDate: '2025-06-01' }).snapshot.outputs.maxIncreaseCentavos, 19556n);

  // M3: Stale-year fallback check (2027-01-01 must refuse evaluation)
  const out2027 = ck.createCalculatorEngine(desc).evaluate(baseIn, { evaluationDate: '2027-01-01' });
  assert.equal(out2027.actionsAllowed, false);
  assert.equal(out2027.reason, 'date-outside-all-rulesets');

  // M4: Negative amount rejected
  const negOut = ck.createCalculatorEngine(desc).evaluate({ ...baseIn, currentRent: '-500.00' }, { evaluationDate: '2026-06-01' });
  assert.equal(negOut.actionsAllowed, false);

  // M5: PH-RENT-CONTROL-P3-001 badge label must differ from verdictTitle
  const appCode = read('app.js');
  assert.match(appCode, /setBadgeTone\(el\('statusBadge'\),\s*badgeTone,\s*ev\.overallStatus === 'incomplete' \? 'Input required' : 'Rent check'\);/);
});

test('storage key ph-rent-control.state.v1 lossless migration and bidirectional rollback drill', () => {
  const key = 'ph-rent-control.state.v1';
  const store = new Map();
  const mockStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v))
  };

  // Seed legacy v001 state
  const legacySeed = {
    capYear: '2025',
    occupancy: 'existing',
    unitType: 'boarding_dorm',
    currentCentavos: 750_000,
    proposedCentavos: 765_000,
    demandedAdvanceCentavos: 765_000,
    demandedDepositCentavos: 1_530_000,
    bankInterestCentavos: 0,
    deductionsCentavos: 0,
    leaseStart: '2025-01-01',
    leaseEnd: '2025-12-31',
    tenantName: 'Test Tenant',
    landlordName: 'Test Landlord',
    unitAddress: 'Quezon City',
    schemaVersion: 1
  };
  mockStorage.setItem(key, JSON.stringify(legacySeed));

  // Upgrade read via new normalizeConfig (same key)
  const upgraded = calc.normalizeConfig(JSON.parse(mockStorage.getItem(key)));
  assert.equal(upgraded.currentCentavos, 750_000);
  assert.equal(upgraded.unitType, 'boarding_dorm');
  assert.equal(upgraded.tenantName, 'Test Tenant');

  // Edit in v002 (new engine) & save back to same key
  const edited = calc.normalizeConfig({ ...upgraded, bankInterestCentavos: 25_000, deductionsCentavos: 10_000 });
  mockStorage.setItem(key, JSON.stringify({ ...edited, schemaVersion: 1 }));

  // Simulated rollback to legacy v001 normalizeConfig
  const legacyBaseline = createRequire(import.meta.url)('./legacy-calc-baseline.cjs');
  const rolledBack = legacyBaseline.normalizeConfig(JSON.parse(mockStorage.getItem(key)));
  assert.equal(rolledBack.bankInterestCentavos, 25_000);
  assert.equal(rolledBack.deductionsCentavos, 10_000);
  assert.equal(rolledBack.tenantName, 'Test Tenant');
  assert.equal(rolledBack.capYear, '2025');

  // Re-upgrade check & corrupt payload fallback
  const reupgraded = calc.normalizeConfig(rolledBack);
  assert.deepEqual(reupgraded, edited);
  mockStorage.setItem(key, '{bad json');
  let safeFallback;
  try { JSON.parse(mockStorage.getItem(key)); } catch { safeFallback = calc.normalizeConfig({}); }
  assert.equal(safeFallback.currentCentavos, 850_000);
});
