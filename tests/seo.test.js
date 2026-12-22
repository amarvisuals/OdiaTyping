const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const publicPages = [
  'index.html',
  'learn.html',
  'odia-typing-test.html',
  'guide.html',
  'about.html',
  'contact.html',
  'odia-typing-government-exam.html',
  'odia-inscript-typing.html',
  'odia-conjuncts.html',
  'odia-dtp-online.html',
  'odia-inscript-vs-akruti.html',
  'akruti-odia-keyboard-layout-pdf.html',
  'odia-typing-speed-tips.html',
  'how-to-reach-40-wpm-english-typing.html',
  'guides.html',
  'osssc-junior-assistant-typing-test-guide.html',
  'akruti-to-unicode-odia-typing-guide.html',
  '500-common-odia-words-typing-practice.html',
  'odia-typing-game.html',
  'english-typing.html',
  'english-typing-test.html',
  'privacy.html',
  'terms.html'
];

const bannedPatterns = [
  /25-30 WPM/i,
  /official layout/i,
  /Join thousands/i
];

for (const file of publicPages) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');

  // 1. Exactly one <h1> per page
  const h1s = html.match(/<h1[\s>]/gi) || [];
  assert.strictEqual(h1s.length, 1, `${file} should have exactly 1 <h1>, found ${h1s.length}`);

  // 2. Title, meta description, favicon, and og:image present & well-sized
  const tMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  assert.ok(tMatch && tMatch[1].trim().length > 0, `${file} missing <title>`);
  assert.ok(tMatch[1].trim().length <= 70, `${file} <title> too long (${tMatch[1].trim().length})`);
  const dMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
  assert.ok(dMatch && dMatch[1].length > 0, `${file} missing meta description`);
  assert.ok(dMatch[1].length <= 160, `${file} meta description too long (${dMatch[1].length})`);
  assert.ok(html.includes('favicon.svg'), `${file} missing favicon.svg`);
  assert.ok(html.includes('og-image.png'), `${file} missing og:image (og-image.png)`);
  assert.ok(html.includes('apple-touch-icon.png'), `${file} missing apple-touch-icon.png`);
  assert.ok(/<meta\s+name="robots"/i.test(html), `${file} missing robots meta`);
  assert.ok(/<link\s+rel="canonical"/i.test(html), `${file} missing canonical link`);
  assert.ok(/property="og:url"/i.test(html), `${file} missing og:url`);
  assert.ok(/property="og:title"/i.test(html), `${file} missing og:title`);
  assert.ok(/property="og:description"/i.test(html), `${file} missing og:description`);
  if (file !== 'privacy.html') {
    assert.ok(html.includes('privacy.html'), `${file} missing privacy.html link`);
  }
  assert.ok(!/Sponsored \/ Ad Placement/i.test(html), `${file} contains unfinished ad placeholder`);

  // 2b. All target="_blank" links must include rel="noopener"
  const missingNoopener = [...html.matchAll(/target="_blank"[^>]*>/gi)].filter((m) => !/noopener/i.test(m[0]));
  assert.strictEqual(missingNoopener.length, 0, `${file} has target="_blank" without rel="noopener"`);

  // 3. No banned / contradictory claims
  for (const rx of bannedPatterns) {
    assert.ok(!rx.test(html), `${file} contains banned pattern ${rx}`);
  }

  // 4. No broken internal .html or blog/ links
  const hrefs = [...html.matchAll(/href="([^"]+)"/gi)].map((m) => m[1]);
  for (const href of hrefs) {
    if (href.startsWith('http') || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) continue;
    const target = href.replace(/^\//, '').split('#')[0];
    if (target.endsWith('.html')) {
      assert.ok(fs.existsSync(path.join(root, target)), `${file} has broken internal link: ${href}`);
    }
    assert.ok(!href.includes('blog/'), `${file} links to non-existent blog/: ${href}`);
  }

  // 5. All JSON-LD blocks must parse cleanly
  const ldMatches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  for (const m of ldMatches) {
    assert.doesNotThrow(() => JSON.parse(m[1]), `${file} has invalid JSON-LD`);
  }
}

// 5. Sitemap namespace must be http://www.sitemaps.org/schemas/sitemap/0.9
const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
assert.ok(sitemap.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'), 'sitemap.xml has invalid xmlns');
assert.ok(!sitemap.includes('/blog/'), 'sitemap.xml should not list non-existent /blog/ URLs');

console.log(`PASS: All ${publicPages.length} public pages and sitemap.xml passed SEO & claim checks.`);
