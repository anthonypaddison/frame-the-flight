const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(__dirname+'/index.html').href;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME});
 try{
 const p=await b.newPage({offline:true,viewport:{width:1440,height:810}});
 let errors=[];p.on('pageerror',e=>{errors.push(String(e));console.error(e)});
 p.on('request',r=>{if(!r.url().startsWith('file:'))errors.push(r.url())});
 await p.addInitScript(()=>window.requestAnimationFrame=()=>1);
 await p.goto(url);
 const get=()=>p.evaluate(()=>JSON.parse(render_game_to_text())),tick=n=>p.evaluate(n=>advanceTime(n),n),press=k=>p.keyboard.press(k);
 const snap=async(n,page=p)=>{if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+n+'.png'})};
 await snap('menu');
 // A blocked spectator popup must never replace an active run with the board.
 await p.evaluate(()=>{window.open=()=>null});
 await press('KeyS');assert.equal((await get()).state,'board');
 await press('Space');await tick(450);
 const flight=await get();
 await press('KeyS');assert.deepEqual(await get(),flight);
 await p.reload();
 await press('KeyM');
 const [w]=await Promise.all([p.waitForEvent('popup',{timeout:5000}),press('KeyS')]);
 w.on('pageerror',e=>errors.push(String(e)));
 assert.equal(await w.title(),'Solstice • Live');
 const spectatorFrame=()=>w.evaluate(()=>document.querySelector('canvas').toDataURL());
 // Only the live inset mirrors the game. The rest of the wall has its own layout.
 const checkInset=async label=>{
  const match=await w.evaluate(()=>{
   const player=window.opener.document.querySelector('canvas');
   const expected=document.createElement('canvas');
   expected.width=992;expected.height=558;
   const reference=expected.getContext('2d');
   reference.drawImage(player,0,0,992,558);
   const a=reference.getImageData(0,0,992,558).data;
   const b=document.querySelector('canvas').getContext('2d').getImageData(44,99,992,558).data;
   let different=0;
   for(let i=0;i<a.length;i+=4){
    if(Math.abs(a[i]-b[i])>8||Math.abs(a[i+1]-b[i+1])>8||Math.abs(a[i+2]-b[i+2])>8)different++
   }
   return different/(992*558)
  });
  assert.ok(match<.01,'spectator inset differs at '+label+' ('+(match*100).toFixed(2)+'% of pixels)');
 };
 await tick(10);
 await checkInset('title');
 await press('Space');
 for(let i=0;i<6;i++){
  const [x,y,ms]=await p.evaluate(()=>[...target,crossing*1000]);
  await p.mouse.move(x,y);await tick(ms);await snap('pass'+i);
  await checkInset('formation '+(i+1));
  if(i===3)await snap('wall',w);
  await p.mouse.click(x,y);await tick(850);
  const {result}=await get();console.log(i,result.total,result.n);
  assert.equal(result.total,1000);assert.equal(result.n,[3,4,5,5,6,9][i]);
  if(i===5)await snap('score');
  await tick(1500)
 }
 await snap('album');assert.equal((await get()).total,6000);
 assert.deepEqual((await get()).board,[6000]);
 assert.ok(await spectatorFrame()===await p.evaluate(()=>screenCanvas.toDataURL()),'gallery differs between displays');
 await tick(550);await press('Space');await tick(100);
 assert.equal((await get()).total,0);assert.deepEqual((await get()).board,[6000]);
 await checkInset('next player');
 await w.close();
 await p.keyboard.down('ArrowLeft');await tick(300);await p.keyboard.up('ArrowLeft');
 assert.equal((await get()).aim.x,574.5);
 await press('Space');await tick(2400);await tick(7400);await tick(2400);await tick(7400);
 assert.equal((await get()).state,'ready');assert.equal((await get()).total,0);
 await p.reload();assert.deepEqual((await get()).board,[6000]);
 await press('KeyB');await tick(20);assert.equal((await get()).state,'board');await tick(17000);
 await press('KeyR');await press('KeyC');await press('Space');await press('Space');assert.equal((await get()).state,'play');
 await press('Escape');assert.equal((await get()).state,'ready');
 const v=await p.evaluate(()=>{
  const p={x:500,y:400,a:0,bank:1,flip:1},g=[p,p,p];
  return [score(g,p,crossing).total,score(g,p,crossing-.75).total,score(g,p,crossing+.75).total,score(g,{x:638,y:400},crossing).total,score([],p,0).total,score([p,{...p,x:950},p],p,crossing).total,inside({...p,x:690},p),inside({...p,x:680},p)]
 });
 assert.deepEqual(v,[1000,925,925,875,0,667,false,true]);
 await p.evaluate(()=>{
  muted=true;
  for(let run=0;run<100;run++){
   start();if(shots.length||sum())throw Error('carryover');
   for(let i=0;i<6;i++){
    aim={x:target[0]+run%18,y:target[1]};step(crossing);shoot();step(2.3)
   }
   if(state!=='album'||shots.length!==6||sum()<5000)throw Error('album '+sum());
   step(17);if(state!=='ready'||shots.length)throw Error('reset')
  }
 });
 assert.equal((await get()).board.length,10);
 await p.evaluate(()=>{localStorage.setItem(key,'broken');loadDay();if(board.length||storageOK)throw Error('bad storage');localStorage.setItem(key,JSON.stringify({day:'yesterday',board:[5000]}));loadDay();if(board.length)throw Error('wrong date')});
 assert.deepEqual(errors,[]);console.log('PASS offline, scoring, spectator, persistence, controls, abandonment, daily rollover, 100 full runs')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
