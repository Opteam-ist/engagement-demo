const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [d, K] of [['', 'raiz:op-ses'], ['biodist/', 'op-ses'], ['developmind/', 'raiz:op-ses']]) {
    for (const [t, prof] of [['pc', { viewport: { width: 1366, height: 900 } }], ['tel', devices['iPhone 13']]]) {
      const ctx = await b.newContext(prof); const p = await ctx.newPage(); const U = 'http://localhost:8770/' + d + 'index.html';
      await p.goto(U); await p.evaluate(K => sessionStorage.setItem(K, JSON.stringify({ n: '', v: null })), K); await p.reload(); await p.waitForTimeout(1200);
      if (t === 'tel') { await p.click('#mmenu'); await p.waitForTimeout(300); }
      const [g] = await Promise.all([ctx.waitForEvent('page'), p.click(t === 'tel' ? '#msh [data-guia]' : '#dbar [data-guia]')]);
      g.on('pageerror', e => errs.push(d + t + ' ' + e)); await g.waitForLoadState('load'); await g.waitForTimeout(600);
      const info = await g.evaluate(() => [location.pathname + location.search, document.documentElement.className, document.querySelector('.kick').textContent, document.querySelector('#novedades .note') ? document.querySelector('#novedades .note').textContent : '', [...document.images].filter(i => i.complete && i.naturalWidth === 0 && getComputedStyle(i).display !== 'none').length, getComputedStyle(document.body).fontFamily.slice(0, 9), document.fonts.check('16px "STK Serif"')]);
      console.log(d || 'general', t, JSON.stringify(info));
      if (t === 'tel') await g.screenshot({ path: `/tmp/gb_${d.replace('/', '') || 'general'}.png` });
      await ctx.close();
    }
  }
  console.log('errores', JSON.stringify(errs)); await b.close(); })();
