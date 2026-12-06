const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const path=require('node:path');
const out=path.resolve('visual-preview');
fs.mkdirSync(out,{recursive:true});
for(const viewport of [{width:1440,height:1000},{width:390,height:844}]){
 test('capture redesign at '+viewport.width,async({page})=>{
  await page.setViewportSize(viewport);
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const name of ['index','gallery','artist','play']){
   await page.goto('/'+name+'.html');
   await page.evaluate(()=>document.fonts.ready);
   await page.screenshot({path:path.join(out,name+'-'+viewport.width+'.png'),animations:'disabled'});
   if(name==='index'){
    await page.locator('.exhibition-scene').scrollIntoViewIfNeeded();
    await page.screenshot({path:path.join(out,'exhibition-'+viewport.width+'.png'),animations:'disabled'});
    await page.locator('#artistsDesk').scrollIntoViewIfNeeded();
    await expect.poll(()=>page.locator('#inkFlow').evaluate(el=>el.width===el.height)).toBe(true);
    await page.screenshot({path:path.join(out,'ink-studio-'+viewport.width+'.png'),animations:'disabled'});
   }
   if(name==='gallery'){
    await page.locator('.art').first().click();
    await expect(page.locator('#lightbox')).toHaveClass(/is-open/);
    await expect.poll(()=>page.locator('#lbImg').evaluate(el=>el.complete&&el.naturalWidth>0)).toBe(true);
    await page.screenshot({path:path.join(out,'artwork-viewer-'+viewport.width+'.png'),animations:'disabled'});
   }
   if(name==='play'){
    await page.locator('#pour').scrollIntoViewIfNeeded();
    await page.screenshot({path:path.join(out,'paint-studio-'+viewport.width+'.png'),animations:'disabled'});
   }
  }
 });
}
for(const viewport of [{width:1440,height:1000},{width:390,height:844}]){
 test('capture living gallery depth at '+viewport.width,async({page})=>{
  await page.setViewportSize(viewport);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/index.html');
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(1500);
  for(const y of [0,160,320]){
   await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);
   await page.waitForTimeout(200);
   await page.screenshot({path:path.join(out,'motion-'+viewport.width+'-'+y+'.png')});
  }
  for(const [name,selector] of [['letter','.living-letter'],['flowers','.trail-chapter'],['whiskers','.trail-chapter:nth-of-type(2)'],['colour','.trail-chapter:nth-of-type(3)']]){
   const el=page.locator(selector).first();
   if(!await el.count())continue;
   await el.evaluate(el=>scrollTo({top:el.getBoundingClientRect().top+scrollY-70,behavior:'instant'}));
   await page.waitForTimeout(300);
   await page.screenshot({path:path.join(out,name+'-'+viewport.width+'.png')});
  }
 });
}
