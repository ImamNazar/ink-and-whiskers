const { test, expect } = require('@playwright/test');
const pages = ['index.html','gallery.html','artist.html','play.html'];
for (const path of pages) {
  for (const width of [320,375,430,768,1024,1280]) {
    test(path + ' responsive ' + width, async ({ page }) => {
      await page.setViewportSize({width,height:850});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto('/'+path);
      await expect(page.locator('.nav-mark')).toBeVisible();
      await expect(page.locator('body')).toBeVisible();
      await expect.poll(async()=>{
        const layout=await page.evaluate(()=>{
          const width=innerWidth;
          const overflow=[...document.querySelectorAll('body *')].filter(el=>{
            const rect=el.getBoundingClientRect();
            const css=getComputedStyle(el);
            return css.position!=='fixed' && css.display!=='none' && rect.width>0 && (rect.right>width+2 || rect.left< -2);
          }).slice(0,12).map(el=>({tag:el.tagName,cls:String(el.className).slice(0,80),left:Math.round(el.getBoundingClientRect().left),right:Math.round(el.getBoundingClientRect().right)}));
          return {fits:document.documentElement.scrollWidth<=width+2,scrollWidth:document.documentElement.scrollWidth,width,overflow};
        });
        if(!layout.fits) console.log('MOBILE OVERFLOW DIAGNOSTICS',path,width,JSON.stringify(layout));
        return layout.fits;
      }).toBe(true);
      if(width<=720){
        const toggle=page.locator('.nav-toggle');
        await expect(toggle).toBeVisible();
        await toggle.click();
        await expect(toggle).toHaveAttribute('aria-expanded','true');
        await expect(page.locator('#primaryNav')).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(toggle).toHaveAttribute('aria-expanded','false');
      }
      expect(errors).toEqual([]);
    });
  }
}
test('gallery keyboard lightbox and filter',async({page})=>{
  await page.goto('/gallery.html');
  const art=page.locator('.art').first();
  await art.focus();await page.keyboard.press('Enter');
  await expect(page.locator('#lightbox')).toHaveClass(/is-open/);
  await expect(page.locator('#lbImg')).toHaveAttribute('src',/.+/);
  await page.keyboard.press('Escape');
  await expect(page.locator('#lightbox')).not.toHaveClass(/is-open/);
  await expect(art).toBeFocused();
  const filter=page.locator('.filter').last();await filter.click();
  await expect(filter).toHaveAttribute('aria-pressed','true');
});
test('artist desk palettes and studio cat',async({page})=>{
  await page.goto('/index.html');
  const desk=page.locator('#artistsDesk');
  await expect(desk).toBeVisible();
  await desk.locator('[data-ink]').nth(2).click();
  await expect(desk.locator('.desk-color-name')).toHaveText('garden light');
  await expect(desk.locator('[data-ink]').nth(2)).toHaveAttribute('aria-pressed','true');
  await page.locator('#sketchCat').click();
  await expect(page.locator('#sketchCatNote')).toBeVisible();
});
test('reduced motion retains usable content',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/index.html');
  await expect(page.locator('#artistsDesk')).toBeVisible();
  await expect(page.locator('.easel-card').first()).toBeVisible();
});

test('artwork images load successfully', async ({page}) => {
  for (const path of pages) {
    await page.goto('/'+path);
    const images=page.locator('img[src]:not([src=""])');
    const count=await images.count();
    for(let i=0;i<count;i++){
      const img=images.nth(i);
      await img.evaluate(el=>{el.loading='eager';});
    }
    await expect.poll(async()=>page.locator('img[src]:not([src=""])').evaluateAll(imgs=>
      imgs.filter(img=>!img.complete).length
    ),{timeout:10000}).toBe(0);
    const broken=await images.evaluateAll(imgs=>imgs.filter(img=>img.naturalWidth===0).map(img=>img.getAttribute('src')));
    expect(broken, path+' broken images').toEqual([]);
  }
});
test('touch navigation works on narrow phones',async({browser})=>{
  const context=await browser.newContext({viewport:{width:320,height:700},hasTouch:true,isMobile:true});
  const page=await context.newPage();
  await page.goto('/index.html');
  const toggle=page.locator('.nav-toggle');
  await toggle.tap();
  await expect(toggle).toHaveAttribute('aria-expanded','true');
  await page.locator('#primaryNav a[href="gallery.html"]').tap();
  await expect(page).toHaveURL(/gallery.html$/);
  await context.close();
});


test('desktop exhibition is pinned and navigable', async ({page}) => {
  await page.setViewportSize({width:1280,height:850});
  await page.goto('/index.html');
  const scene=page.locator('.exhibition-scene');
  await expect(scene).toHaveClass(/is-pinned/);
  await scene.evaluate(el=>window.scrollTo(0,el.offsetTop));
  await expect.poll(()=>scene.evaluate(el=>getComputedStyle(el.querySelector('.exhibition-stage')).position)).toBe('sticky');
  await page.locator('[data-scene-step="1"]').click();
  await expect.poll(()=>scene.evaluate(el=>Number(el.style.getPropertyValue('--scene-progress')))).toBeGreaterThan(.3);
  await expect(page.locator('.exhibition-label span').last()).toHaveText('02 / 03');
});

test('mobile exhibition swipes and retains all works', async ({page}) => {
  await page.setViewportSize({width:375,height:780});
  await page.goto('/index.html');
  await expect(page.locator('.exhibition-scene')).not.toHaveClass(/is-pinned/);
  const track=page.locator('.exhibition-track');
  await page.locator('[data-scene-step="1"]').click();
  await expect.poll(()=>track.evaluate(el=>el.scrollLeft)).toBeGreaterThan(100);
  await expect(page.locator('.exhibition-panel')).toHaveCount(3);
});

test('ink field recomposes and updates palette', async ({page}) => {
  await page.goto('/index.html');
  const ink=page.locator('#inkFlow');
  await expect.poll(()=>ink.evaluate(el=>el.width)).toBeGreaterThan(280);
  const first=await ink.evaluate(el=>el.toDataURL());
  await page.locator('#inkReset').click();
  await expect.poll(()=>ink.evaluate(el=>el.toDataURL())).not.toBe(first);
  const second=await ink.evaluate(el=>el.toDataURL());
  await page.locator('[data-ink]').nth(1).click();
  await expect.poll(()=>ink.evaluate(el=>el.toDataURL())).not.toBe(second);
  await expect(page.locator('.desk-color-name')).toHaveText('golden afternoon');
});

test('studio pour can be operated using keyboard', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/play.html');
  const canvas=page.locator('#pourCanvas');
  const initial=await canvas.evaluate(el=>el.toDataURL());
  await canvas.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Space');
  expect(await canvas.evaluate(el=>el.toDataURL())).not.toBe(initial);
});

test('first gallery filter is visible on narrow screens',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/gallery.html');
  const first=page.locator('.filter').first();
  expect(await first.evaluate(el=>{const r=el.getBoundingClientRect(),p=el.parentElement.getBoundingClientRect();return r.left>=p.left-1&&r.right<=p.right+1;})).toBe(true);
});

for(const width of [390,1280]){
  test('real independent scroll depth at '+width,async({page})=>{
    await page.setViewportSize({width,height:844});
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto('/index.html');
    await page.evaluate(()=>document.fonts.ready);
    const offset=async(selector)=>page.locator(selector).first().evaluate(el=>parseFloat(getComputedStyle(el).getPropertyValue('--lg-y'))||0);
    await expect.poll(()=>page.locator('.hero-orbit').evaluate(el=>el.style.getPropertyValue('--lg-y'))).toBe('0.00px');
    const a=await offset('.hero-orbit'),b=await offset('.frame-kitten');
    await page.evaluate(()=>scrollTo({top:170,behavior:'instant'}));
    await expect.poll(async()=>Math.abs(await offset('.hero-orbit')-a)).toBeGreaterThan(10);
    await expect.poll(async()=>Math.abs(await offset('.frame-kitten')-b)).toBeGreaterThan(8);
    const c=await offset('.hero-orbit'),d=await offset('.frame-kitten');
    expect((c-a)*(d-b)).toBeLessThan(0);
    await page.locator('.trail-plate').first().scrollIntoViewIfNeeded();
    const plate=page.locator('.trail-plate').first();
    await page.evaluate(()=>scrollBy({top:30,behavior:'instant'}));
    await expect.poll(()=>plate.evaluate(el=>el.style.getPropertyValue('--lg-y'))).not.toBe('');
    await page.waitForTimeout(150);
    const before=await offset('.trail-plate');
    await page.evaluate(()=>scrollBy({top:100,behavior:'instant'}));
    await expect.poll(async()=>Math.abs(await offset('.trail-plate')-before)).toBeGreaterThan(6);
  });
}
test('all pages have independent depth and honour reduced motion',async({page})=>{
  for(const name of ['index','gallery','artist','play']){
    await page.goto('/'+name+'.html');
    await expect(page.locator('.living-scene').first()).toBeVisible();
    expect(await page.locator('.room-paper-leaves').count()).toBeGreaterThan(1);
    await page.emulateMedia({reducedMotion:'reduce'});
    await expect.poll(()=>page.locator('[data-depth]').first().evaluate(el=>getComputedStyle(el).translate)).toBe('none');
    await page.emulateMedia({reducedMotion:'no-preference'});
  }
});

test('gallery hero foreground is legible and cat shortcut works',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/gallery.html');
  expect(await page.locator('.living-cover .page-title').evaluate(el=>getComputedStyle(el).color)).toBe('rgb(251, 244, 230)');
  await page.goto('/index.html');
  const cat=page.locator('.hero-cat');
  await expect(cat).toBeVisible();
  await cat.click();
  await expect(page).toHaveURL(/#artistsDesk$/);
});

test('new October artworks are included, filterable, and open with their original captions',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/index.html');
  await expect(page.locator('#easelTrack .easel-card').first()).toHaveAttribute('href','gallery.html#p19');
  await page.goto('/gallery.html#p19');
  await expect(page.locator('#lightbox')).toHaveClass(/is-open/);
  await expect(page.locator('#lbTitle')).toHaveText('His habit. Her character.');
  await expect(page.locator('#lbWords')).toHaveText('His habit.Her character #doublestandards');
  await page.keyboard.press('Escape');
  await expect(page.locator('.art')).toHaveCount(19);
  await page.locator('[data-filter="figures"]').click();
  await expect(page.locator('.art:not(.is-hidden)')).toHaveCount(2);
  await page.locator('#p18').click();
  await expect(page.locator('#lbTitle')).toHaveText('A lil ink, a lil whisker');
  await expect(page.locator('#lbWords')).toHaveText('A lil ink ,a lil whisker 🐱');
  await page.keyboard.press('Escape');
  await page.locator('[data-filter="cat"]').click();
  await expect(page.locator('#p18')).toBeVisible();
  await expect(page.locator('#p19')).toBeHidden();
});
