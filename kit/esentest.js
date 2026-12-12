const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch(); const errs=[];
  for (const [t, prof] of [['pc', { viewport: { width: 1366, height: 860 } }], ['tel', devices['iPhone 13']]]) {
    const p = await (await b.newContext(prof)).newPage(); p.on('pageerror',e=>errs.push(t+' '+e)); p.on('console',m=>{if(m.type()==='error')errs.push(t+' '+m.text())});
    await p.goto('http://localhost:8770/esencial/'); await p.waitForSelector('.claves'); await p.waitForTimeout(400);
    for (const g of ['lid','dir','org']) { await p.selectOption('#g', g); await p.waitForTimeout(300);
      if (g==='lid') { const cb = await p.$$('[data-a]'); await cb[0].check(); await cb[4].check(); }
      await p.screenshot({ path: `/tmp/es_${t}_${g}.png`, fullPage: t==='tel' });
      console.log(t, g, await p.$eval('.dice', d => d.innerText.split('\n')[0]), '| claves:', await p.$$eval('.k h3', a => a.map(x => x.textContent).join(' / ')), '| alto', await p.evaluate(()=>document.documentElement.scrollHeight)); } }
  console.log('errores', JSON.stringify(errs)); await b.close(); })();
