const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch(); const errs=[];
  const p = await (await b.newContext({ viewport: { width: 1366, height: 860 } })).newPage(); p.on('pageerror',e=>errs.push(String(e))); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.goto('http://localhost:8770/esencial/'); await p.waitForSelector('.claves'); await p.waitForTimeout(300);
  for (const g of ['lid','lidp','dir','org']) { await p.selectOption('#g', g); await p.waitForTimeout(300);
    console.log(g, '|', await p.$eval('#m', m => m.innerText.replace(/\s+/g,' ').slice(0, 520)));
    await p.screenshot({ path: `/tmp/es2_${g}.png`, fullPage: true }); }
  await p.selectOption('#g','dir'); await p.click('.lst button.it'); await p.waitForTimeout(300); console.log('drill |', await p.$eval('#m', m => m.innerText.replace(/\s+/g,' ').slice(0, 300)));
  console.log('errores', JSON.stringify(errs)); await b.close(); })();
