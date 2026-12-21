'use strict';
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,args:['--disable-gpu']});
 try{
 const p=await b.newPage({viewport:{width:1360,height:850}});
 const errors=[];p.setDefaultTimeout(4500);
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('unexpected request '+r.url())});
 await p.goto(pathToFileURL(path.join(__dirname,'kOA-Wormhole-v2.html')).href);
 const ev=s=>p.evaluate(s), press=k=>p.keyboard.press(k),click=s=>p.locator(s).first().click();
 const open=async()=>{if(!await ev("$('holes').open"))await click('#logo')};
 const lookup=async q=>{await open();await p.fill('#q',q)};
 const jump=async q=>{await lookup(q);await press('Enter')};
 const at=async key=>assert.equal(await ev('here'),key);
 const back=()=>click('button[data-a="back"]');
 await ev('document.fonts.ready');
 assert.equal(await ev('document.activeElement.id'),'q');
 await press('Escape');assert.equal(await ev('document.activeElement.id'),'logo');
 await p.fill('#draft','Draft in Québec only');await click('[data-a="divide"]');
 await lookup('UCCKK');await press('ArrowDown');await press('Enter');await at('kx/konvergence-koali/uckk');
 await back();await at('pack/primaire-qc/qc-pri-ma-009');assert.equal(await p.inputValue('#draft'),'Draft in Québec only');assert.equal(await p.locator('.box').count(),4);
 await jump('Pastorale Cana');await at('pack/ecole-pastorale/EPC-FOI-001');assert.equal(await p.inputValue('#draft'),'');
 await jump('UCChrétien cours');await at('uc/ucc/courses');await jump('UC math cours');await at('uc/math/courses');await back();await at('uc/ucc/courses');
 await jump('levis genie decisions');await at('kx/levis/levis-genie@decision');await p.fill('#draft','Confined to this view');
 await jump('UNESCO education');await at('kx/unesco/unesco-education@decision');assert.equal(await p.inputValue('#draft'),'');await back();assert.equal(await p.inputValue('#draft'),'Confined to this view');
 await lookup('finances lévis');await click('#items .star');const key=await ev('pins[0]');
 assert.equal(key,'kx/levis/levis-finances@decision');await press('Escape');await open();assert.ok((await p.locator('#items').innerText()).includes('Finances'));
 await click('[data-a="browse"][data-k="*"]');await click('[data-a="browse"][data-k="civic"]');assert.equal(await p.locator('.result').count(),7);
 await click('[data-k="kx/levis"].jump');await p.fill('#q','génie');await press('Enter');await at('kx/levis/levis-genie@decision');
 await jump('W031 D06');
 const studio=p.frameLocator('#studio');
 await studio.locator('#app').getByText('Publish a version',{exact:true}).first().waitFor();
 assert.equal(await p.frames()[1].evaluate('id+"/"+sel'),'W031/D06');
 await jump('Ékole Québec');await at('pack/primaire-qc');await back();
 assert.equal(await p.frames()[1].evaluate('id+"/"+sel'),'W031/D06');
 await jump('ksm-roadworks D13');await p.frames()[1].waitForFunction('id==="ksm-roadworks"&&sel==="D13"');
 await jump('rue Maple');await p.frameLocator('#street').locator('#draft').fill('Maple draft');
 await open();await click('[data-a="within"][data-k="Konnaxion"]');
 await p.waitForFunction('pilotLinks.now==="Konnaxion"');await open();await click('[data-a="within"][data-k="Orgo"]');
 await p.waitForFunction('pilotLinks.now==="Orgo"');
 await jump('Mila');await back();assert.equal(await p.frameLocator('#street').locator('#draft').inputValue(),'Maple draft');
 await jump('Mila');await p.selectOption('#profile','child');await click('[data-a=apply]');await lookup('ucckk');assert.equal(await p.locator('.result').count(),0);
 await p.fill('#q','');await press('Escape');assert.equal(await p.locator('#draft').count(),0);assert.equal(await p.locator('iframe').count(),0);
 await p.selectOption('#profile','lab');await click('[data-a=apply]');await press('Escape');await click('[data-a=lang]');assert.equal(await ev('language'),'en');
 for(const width of [320,375,430,700,980,1390]){
  await p.setViewportSize({width,height:820});
  const bad=await p.evaluate(()=>{
   const bad=[];for(const lang of ['fr','en']){
    language=lang;
    for(const key of [W.START,'uc/math','kx/levis/levis-mobilite@decision','map/ekole']){
     here=key;render();
     if(document.documentElement.scrollWidth>innerWidth+1)bad.push([lang,key,'body']);
     for(const q of ['','uckk','Kristal Farms','cours','Mila','Lévis génie décisions','W031 D06']){
      modal(q);if($('holes').scrollWidth>$('holes').clientWidth+1||$('items').scrollWidth>$('items').clientWidth+1)bad.push([lang,key,q]);close()
     }
    }
   }return bad
  });
  if(bad.length)errors.push([width,bad.slice(0,3)])
 }
 assert.deepEqual(errors,[]);
 console.log('Passed keyboard, word aliases, choice of site, two pack isolation, scoped drafts, world continuity, favourite, browse, Studio, pilot, profile change, no network, six widths and both shell languages.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

