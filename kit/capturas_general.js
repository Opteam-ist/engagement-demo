// Capturas del demo general para la guía web (opteam-ist.github.io/engagement-demo/guia/)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const D = process.env.DEMO || '', out = '/home/claude/engagement-demo/' + D + 'guia/img/', K = process.env.KEY ?? 'raiz:op-ses'; const errs = [];
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1.5 });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e)));
  const U = 'http://localhost:8770/' + D + 'index.html';
  const J = async (n, o = {}) => p.screenshot({ path: out + n, quality: 80, ...o });
  await p.goto(U); await p.evaluate(K => sessionStorage.setItem(K, JSON.stringify({ n: '', v: null })), K);
  await p.reload(); await p.waitForSelector('#home:not([hidden])'); await p.waitForTimeout(500); await J('g_inicio.jpg');
  await p.click('#dbar [data-dv=av]'); await p.waitForSelector('#avx', { timeout: 30000 }); await p.waitForTimeout(500); await J('g_avance.jpg');
  await p.click('#avx [data-avd="3"]'); await p.click('#avx [data-avx^="3:"]'); await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector('#avx').scrollIntoView({ block: 'start' })); await p.waitForTimeout(300); await J('g_avance_cruzado.jpg');
  await p.click('#dbar [data-dv=admin]'); await p.waitForSelector('.kps', { timeout: 30000 }); await p.waitForTimeout(400); await p.click('#clr').catch(()=>{});
  await p.evaluate(() => window.scrollTo(0, 0)); await J('g_resumen.jpg');
  await p.click('#tabs button[data-t=energia]'); await p.waitForTimeout(600); await p.evaluate(() => window.scrollTo(0, 0)); await J('g_energia.jpg');
  await p.click('#tabs button[data-t=palancas]'); await p.waitForTimeout(600); await p.evaluate(() => document.querySelector('.mxv').scrollIntoView({ block: 'start' })); await p.waitForTimeout(300);
  { const bx = await p.evaluate(() => { const a = document.querySelector('.mxv').getBoundingClientRect(), c = document.querySelector('#mx + .lg').getBoundingClientRect(); return { x: a.left - 4, y: a.top - 4, width: a.width + 8, height: c.bottom - a.top + 10 } }); await p.screenshot({ path: out + 'g_mapa.png', clip: bx }); }
  await p.evaluate(() => window.scrollTo(0, document.querySelector('#view .row .dfn').getBoundingClientRect().top + scrollY - 260)); await p.click('#view .row .dfn'); await p.waitForTimeout(400); await J('g_tarjeta.jpg'); await p.keyboard.press('Escape');
  await p.click('#tabs button[data-t=comentarios]'); await p.waitForTimeout(500); await p.evaluate(() => window.scrollTo(0, 0));
  await p.click('#view .row .dfn[data-dfn^="t"]'); await p.waitForTimeout(400); await J('g_comentarios.jpg'); await p.keyboard.press('Escape');
  await p.click('#tabs button[data-t=acciones]'); await p.waitForTimeout(500); await p.evaluate(() => window.scrollTo(0, 0)); await J('g_acciones.jpg');
  await p.goto(U + '#r/K7QM-2XP9'); await p.waitForTimeout(1200); await p.evaluate(() => { try { localStorage.clear() } catch (e) {} }); await p.reload(); await p.waitForTimeout(1200);
  await p.click('#svr').catch(()=>{}); await p.click('[data-sv]').catch(()=>{}); await p.waitForTimeout(500); await p.evaluate(() => window.scrollTo(0, 0)); await J('g_encuesta.jpg');
  const m = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); m.on('pageerror', e => errs.push(String(e)));
  await m.goto(U); await m.evaluate(K => sessionStorage.setItem(K, JSON.stringify({ n: '', v: 'admin' })), K); await m.goto(U + '#resumen'); await m.reload(); await m.waitForTimeout(1500);
  await m.screenshot({ path: out + 'g_tel_resumen.jpg', quality: 80 });
  await m.goto(U + '#palancas'); await m.waitForTimeout(1200); await m.screenshot({ path: out + 'g_tel_palancas.jpg', quality: 80 });
  console.log('errores', JSON.stringify(errs)); await b.close();
})();
