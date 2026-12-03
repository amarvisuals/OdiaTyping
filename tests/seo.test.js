const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const publicPages = [
  'index.html',
  'learn.html',
  'guide.html',
  'about.html',
  'contact.html',
  'odia-typing-government-exam.html',
  'odia-dtp-online.html',
  'odia-inscript-vs-akruti.html',
  'privacy.html'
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

  // 2. Title and meta description present
  assert.ok(/<title>[^<]+<\/title>/i.test(html), `${file} missing <title>`);
  assert.ok(/<meta\s+name="description"\s+content="[^"]+"/i.test(html), `${file} missing meta description`);
  assert.ok(html.includes('favicon.svg'), `${file} missing favicon.svg`);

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
