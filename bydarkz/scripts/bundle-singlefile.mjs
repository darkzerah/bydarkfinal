import fs from 'fs';
import path from 'path';

const distDir = path.resolve('dist');
const htmlPath = path.join(distDir, 'index.html');

if (!fs.existsSync(htmlPath)) {
  console.error('dist/index.html not found. Run npm run build first.');
  process.exit(1);
}

let html = fs.readFileSync(htmlPath, 'utf-8');

// Replace CSS link with inline <style>
html = html.replace(/<link rel="stylesheet"[^>]*href="\/assets\/([^"]+)"[^>]*>/g, (match, filename) => {
  const cssPath = path.join(distDir, 'assets', filename);
  if (fs.existsSync(cssPath)) {
    const cssContent = fs.readFileSync(cssPath, 'utf-8');
    return `<style>\n${cssContent}\n</style>`;
  }
  return match;
});

// Replace JS module script with inline <script type="module">
html = html.replace(/<script type="module"[^>]*src="\/assets\/([^"]+)"[^>]*><\/script>/g, (match, filename) => {
  const jsPath = path.join(distDir, 'assets', filename);
  if (fs.existsSync(jsPath)) {
    const jsContent = fs.readFileSync(jsPath, 'utf-8');
    // Escape closing script tags inside JS content just in case
    const safeJs = jsContent.replace(/<\/script>/gi, '<\\/script>');
    return `<script type="module">\n${safeJs}\n</script>`;
  }
  return match;
});

// Embed the image asset directly as Base64 so index-standalone.html has the photo inside it
const imgCandidates = [
  '830299404_1463873165628289_9008377580111556806_n.jpg',
  'public/830299404_1463873165628289_9008377580111556806_n.jpg'
];
let base64Photo = '';
for (const p of imgCandidates) {
  if (fs.existsSync(p)) {
    const buf = fs.readFileSync(p);
    base64Photo = 'data:image/jpeg;base64,' + buf.toString('base64');
    break;
  }
}

if (base64Photo) {
  // Replace references so the photo is physically inside the single HTML file
  html = html.replaceAll('./830299404_1463873165628289_9008377580111556806_n.jpg', base64Photo);
  html = html.replaceAll('/830299404_1463873165628289_9008377580111556806_n.jpg', base64Photo);
  console.log('Successfully embedded photo into standalone HTML (length:', base64Photo.length, 'bytes)');
}

// Embed Dark-Photoroom favicon icon as Base64 into standalone HTML
const faviconCandidates = [
  'public/Dark-Photoroom.png',
  'Dark-Photoroom.png'
];
let base64Favicon = '';
for (const p of faviconCandidates) {
  if (fs.existsSync(p)) {
    const buf = fs.readFileSync(p);
    base64Favicon = 'data:image/png;base64,' + buf.toString('base64');
    break;
  }
}
if (base64Favicon) {
  html = html.replaceAll('/Dark-Photoroom.png', base64Favicon);
  html = html.replaceAll('Dark-Photoroom.png', base64Favicon);
  console.log('Successfully embedded Dark-Photoroom.png favicon into standalone HTML!');
}

// Embed tiktok-cover.jpg as Base64 into standalone HTML
const tiktokCoverCandidates = [
  'public/tiktok-cover.jpg',
  'tiktok-cover.jpg'
];
let base64TiktokCover = '';
for (const p of tiktokCoverCandidates) {
  if (fs.existsSync(p)) {
    const buf = fs.readFileSync(p);
    base64TiktokCover = 'data:image/jpeg;base64,' + buf.toString('base64');
    break;
  }
}
if (base64TiktokCover) {
  html = html.replaceAll('/tiktok-cover.jpg', base64TiktokCover);
  console.log('Successfully embedded tiktok-cover.jpg into standalone HTML!');
}

// Embed Hero graffiti SVG logo as Base64 into standalone HTML
const heroLogoCandidates = [
  'public/assets/aistudio/fontmeme-1795183924776_17cffa69.svg',
  'assets/aistudio/fontmeme-1795183924776_17cffa69.svg'
];
for (const p of heroLogoCandidates) {
  if (fs.existsSync(p)) {
    const buf = fs.readFileSync(p);
    const base64HeroLogo = 'data:image/svg+xml;base64,' + buf.toString('base64');
    html = html.replaceAll('/assets/aistudio/fontmeme-1795183924776_17cffa69.svg', base64HeroLogo);
    console.log('Successfully embedded hero SVG logo into standalone HTML!');
    break;
  }
}

// Write standalone file in root, dist, and public
fs.writeFileSync('index-standalone.html', html, 'utf-8');
fs.writeFileSync(path.join(distDir, 'index-standalone.html'), html, 'utf-8');
if (fs.existsSync('public')) {
  fs.writeFileSync('public/index-standalone.html', html, 'utf-8');
}

console.log('Successfully generated index-standalone.html (single standalone HTML file)!');
