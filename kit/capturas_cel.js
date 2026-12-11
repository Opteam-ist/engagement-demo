// Capturas del demo general en el teléfono, para la guía web en su versión de celular
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const D = process.env.DEMO || '', out = '/home/claude/engagement-demo/' + D + 'guia/img/', K = process.env.KEY ?? 'raiz:op-ses'; const errs = [];
  const p = await (await b.newContext(devices['iPhone 13'])).newPage(); p.on('pageerror', e => errs.push(String(e)));
  const U = 'http://localhost:8770/' + D + 'index.html', W = 300;
  const J = async n => { await p.waitForTimeout(450); await p.screenshot({ path: out + n, quality: 78 }); };
  const ses = async v => { await p.goto(U); await p.evaluate(([K, v]) => sessionStorage.setItem(K, JSON.stringify({ n: '', v })), [K, v]); };
  const close = async () => { const x = p.locator('#msh:not([hidden]) .lnk[data-mx]').first(); if (await x.count()) await x.click().catch(()=>{}); await p.keyboard.press('Escape'); await p.waitForTimeout(250); };
  await ses(null); await p.reload(); await p.waitForSelector('#home:not([hidden])'); await J('c_inicio.jpg');
  await p.click('#mmenu'); await J('c_menu.jpg'); await close();
  // Encuesta: una pregunta por pantalla
  await p.goto(U + '#r/K7QM-2XP9'); await p.waitForTimeout(1200); await p.evaluate(() => { try { localStorage.clear() } catch (e) {} }); await p.reload(); await p.waitForTimeout(1200); await J('c_enc_bienvenida.jpg');
  await p.click('[data-mstart]'); await p.waitForTimeout(300); await (await p.$$('.memg .emc'))[0].click(); await (await p.$$('.memg .emc'))[5].click();
  await p.click('[data-mnext]'); await p.fill('textarea', 'Mucho trabajo con el sistema nuevo.'); await p.click('[data-mnext]'); await J('c_enc_pregunta.jpg');
  // Avance cruzado
  await ses(null); await p.goto(U + '#avance'); await p.reload(); await p.waitForSelector('#avx', { timeout: 30000 });
  await p.click('#avx [data-avd="3"]'); await p.click('#avx [data-avx^="3:"]'); await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('#avx').scrollIntoView({ block: 'start' })); await J('c_avance.jpg');
  // Tablero como Superadministrador
  await ses('admin'); await p.goto(U + '#resumen'); await p.reload(); await p.waitForTimeout(1400); await J('c_resumen.jpg');
  await p.click('#mgrp'); await p.waitForTimeout(500); await J('c_filtros.jpg'); await p.goto(U + '#resumen'); await p.reload(); await p.waitForTimeout(1200);
  await p.evaluate(() => { location.hash = 'energia' }); await p.waitForTimeout(900); await J('c_energia.jpg');
  await p.evaluate(() => { location.hash = 'palancas' }); await p.waitForTimeout(900); await J('c_palancas.jpg');
  await p.locator('#view .dfn').first().click(); await J('c_tarjeta.jpg'); await close();
  const mm = p.locator('[data-mmap]').first(); if (await mm.count()) { await mm.click(); await J('c_mapa.jpg'); await close(); }
  await p.evaluate(() => { location.hash = 'comentarios' }); await p.waitForTimeout(900); await p.locator('#view .dfn[data-dfn^="t"]').first().click(); await J('c_comentarios.jpg'); await close();
  await p.evaluate(() => { location.hash = 'acciones' }); await p.waitForTimeout(900); await p.evaluate(() => window.scrollTo(0, 0)); await J('c_acciones.jpg');
  console.log('errores', JSON.stringify(errs)); await b.close();
})();
