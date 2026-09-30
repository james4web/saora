// Gather the motion graphic's images: one painting, three template views, one Studio phone screen.
import { chromium } from 'playwright';
import { createRequire } from 'node:module';
const sharp = createRequire('/Users/jamesdoran/Desktop/claude-webflow/saora/engine/')('sharp');
const A = new URL('./assets/', import.meta.url).pathname;
const M = '/Users/jamesdoran/Desktop/claude-webflow/art-assets/Charles Rennie Mackintosh 30 High Resolution Watercolour Landscapes/Mackintosh, Charles R (1868-1928) - ';
await sharp(M + 'Collioure 1925-6.jpg').resize(1800).jpeg({ quality: 90 }).toFile(A + 'collioure.jpg');
const b = await chromium.launch({ channel: 'chrome', headless: true });
for (const [name, url, y] of [['editorial', 'https://saora-editorial.netlify.app/', 480], ['gallery', 'https://saora-sidebar.netlify.app/', 0], ['collection', 'https://saora-collection.netlify.app/', 700]]) {
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })).newPage();
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.addStyleTag({ content: '#spPanel{display:none!important}' });
  await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(2500);
  await sharp(await p.screenshot()).jpeg({ quality: 90 }).toFile(A + name + '.jpg');
}
await b.close();
await sharp('/Users/jamesdoran/Desktop/claude-design-workflow/3-waiting-to-publish.png').jpeg({ quality: 92 }).toFile(A + 'phone.jpg');
console.log('ok');
