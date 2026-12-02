const fs=require('node:fs'),path=require('node:path');
const ART=process.env.ARTIFACTS_DIR||path.resolve('artifacts');fs.mkdirSync(ART,{recursive:true});
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']});
 const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(process.env.GAME_URL||'http://127.0.0.1:3000');
 for(const lv of [1,10,30,60])await p.locator(`[data-preview-level="${lv}"]`).click();
 await p.locator('#btn-start-game').click();await p.waitForFunction(()=>document.querySelector('#game-canvas').dataset.playerX);
 const canvas=p.locator('#game-canvas');if(await canvas.getAttribute('data-renderer')!=='pixel-art-2d')throw Error('Wrong renderer');
 const before=Number(await canvas.getAttribute('data-player-x'));await p.keyboard.down('d');await p.waitForTimeout(800);await p.keyboard.up('d');
 await p.waitForFunction(x=>Number(document.querySelector('#game-canvas').dataset.playerX)>x+5,before);
 await p.locator('#skill-btn-basic').click();await p.locator('#skill-btn-fireball').click();await p.waitForTimeout(250);
 await p.locator('#btn-skill-tray').click();if(await p.locator('#btn-skill-tray').getAttribute('aria-expanded')!=='true')throw Error('Tray closed');
 for(const id of ['icelance','lightning','clones','meteor'])await p.locator('#skill-btn-'+id).click();
 await p.locator('#btn-skill-tray').click();
 for(const id of ['stats','farm','pets','market','forge','jewels','disciple','map']){
  await p.locator('#btn-menu-tray').click();await p.locator('#btn-open-'+id).click();await p.locator('#game-modal').waitFor({state:'visible'});
  if(id==='map'&&await p.locator('.map-node').count()!==34)throw Error('Map count');
  await p.locator('#btn-modal-close').click();
 }
 await p.screenshot({path:path.join(ART,'wizard-village-fantasy-tested.png')});
 // Exercise destination rebuilding and old save compatibility through the normal Continue flow.
 await p.evaluate(async()=>{const {createInitialState,saveState}=await import('/js/state.js');const {PROVINCES}=await import('/js/data/provinces.js');const s=createInitialState();s.level=120;s.visitedProvinces=PROVINCES.map(p=>p.id);saveState(s);});
 await p.reload();await p.locator('#btn-continue-game').click();await p.waitForFunction(()=>document.querySelector('#game-canvas').dataset.form==='archmage');
 await p.keyboard.press('m');await p.locator('[data-prov="caobang"]').first().click();await p.waitForFunction(()=>document.querySelector('#game-canvas').dataset.province==='caobang');
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(250);
 for(const id of ['joystick-base','skill-btn-basic','skill-btn-fireball','btn-menu-tray']){
  const r=await p.locator('#'+id).boundingBox();if(!r||r.x<0||r.y<0||r.x+r.width>391||r.y+r.height>845)throw Error('Offscreen control '+id+JSON.stringify(r));
 }
 await p.screenshot({path:path.join(ART,'wizard-village-fantasy-tested-mobile.png')});
 const hasEmoji=await p.evaluate(()=>/\p{Extended_Pictographic}/u.test(document.querySelector('#screen-game').innerText));if(hasEmoji)throw Error('Emoji remains');
 if(errors.length)throw Error(errors.join('\n'));
 console.log('PASS: 2D pixel-art rendering, four evolution previews, movement, attack/spells, skill tray, 8 menus, 34 destinations, save/continue, province rebuild, mobile controls, no emoji or runtime errors');
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
