'use strict';

// Probability preview uses the real picker, with an isolated counter and no purchases.
(()=>{
 const dialog=document.createElement('dialog');dialog.id='gachaDemoDialog';dialog.setAttribute('aria-label','DEMO 十連抽');
 dialog.innerHTML='<header><h2>DEMO · 十連抽</h2><button class="gacha-demo-close" aria-label="Close">×</button></header><p class="gacha-demo-rule"></p><div class="gacha-demo-running"><img src="img/gacha/machine.svg?v=1.0.301" alt=""><span role="status"></span></div><ol class="gacha-demo-results" aria-live="polite"></ol><footer><p class="gacha-demo-summary" role="status"></p><button class="gacha-demo-replay"></button></footer>';
 document.body.append(dialog);
 const list=dialog.querySelector('ol'),replay=dialog.querySelector('.gacha-demo-replay'),running=dialog.querySelector('.gacha-demo-running'),status=running.querySelector('span'),summary=dialog.querySelector('.gacha-demo-summary');
 let timer=null,draw=0,misses=0,suits=0,guarantees=0;
 const baseChance=gachaPool.filter(item=>item.category==='suit').length/gachaPool.length;
 function next(){
  if(!dialog.open)return;
  const result=selectGachaReward(gachaPool,misses),item=result.item;
  draw++;misses=result.misses;if(item.category==='suit')suits++;if(result.guaranteed)guarantees++;
  const row=document.createElement('li');row.classList.toggle('gacha-demo-suit',item.category==='suit');row.classList.toggle('gacha-demo-guaranteed',result.guaranteed);
  const art=document.createElement('img');art.src=item.icon;art.alt='';
  const body=document.createElement('div'),name=document.createElement('strong'),detail=document.createElement('small');
  name.textContent=`${draw}. ${t(item.name)}`;
  const kind=item.category==='suit'?gachaCopy('套裝','スーツ','Suit'):gachaCopy('單件','単品','Single item');
  const chance=result.guaranteed?'100%':(baseChance*100).toFixed(1)+'%';
  detail.textContent=kind+' · '+(result.guaranteed?gachaCopy('保底','確定枠','Guaranteed'):gachaCopy('隨機','ランダム','Random'))+' · '+gachaCopy('本抽套裝機率 ','この回のスーツ確率 ','Suit chance ')+chance;
  const counter=document.createElement('span');counter.className='gacha-demo-counter';counter.textContent=gachaCopy('未中套裝 ','スーツなし ','Suit misses ')+result.before+' → '+result.misses;
  body.append(name,detail,counter);
  if(item.category==='skin'){const swatch=document.createElement('span');swatch.className='gacha-demo-skin';swatch.append(art);row.append(swatch,body)}
  else row.append(art,body);list.append(row);row.scrollIntoView({block:'nearest'});
  status.textContent=`${draw}/10 · `+gachaCopy('下次套裝保底還有 ','スーツ確定まであと ','Next suit guaranteed within ')+(GACHA_SUIT_GUARANTEE-misses)+gachaCopy(' 抽',' 回',' draws');
  if(draw<10){timer=setTimeout(next,650);return}
  timer=null;replay.disabled=false;running.classList.remove('is-running');
  summary.textContent=gachaCopy('套裝 ','スーツ ','Suits ')+suits+'/10 · '+gachaCopy('保底觸發 ','確定枠 ','Guarantees ')+guarantees+gachaCopy(' 次',' 回',' times');
 }
 function start(){
  clearTimeout(timer);draw=0;misses=0;suits=0;guarantees=0;list.replaceChildren();summary.textContent='';
  replay.disabled=true;running.classList.add('is-running');
  dialog.querySelector('.gacha-demo-rule').textContent=gachaCopy('模擬從 0 開始：連續 3 抽沒套裝，第 4 抽必出；中套裝後歸零。每件物品在一般抽選中等機率。不扣款、不新增收藏、不改正式保底。','0からシミュレーション：3回連続でスーツなしなら4回目は確定。スーツ獲得でリセット。通常枠は各アイテム同確率。コイン・所持品・本番の確定カウントは変わりません。','Starts at zero: after 3 misses, draw 4 guarantees a suit. Suits reset the counter. Normal draws give each item equal odds. Coins, collection and real pity are unchanged.');
  replay.textContent=gachaCopy('再模擬十連抽','もう一度10連','Simulate 10 again');
  next();
 }
 const button=document.createElement('button');button.id='testGachaTen';button.textContent='DEMO：扭蛋十連抽';$('testClosetTutorial').after(button);
 button.onclick=()=>{
  if(window.PresentTutorial?.isActive()||window.ClosetTutorial?.isActive())return;
  $('mobileDemoDialog').close();dialog.showModal();start();
 };
 replay.onclick=start;dialog.querySelector('.gacha-demo-close').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{clearTimeout(timer);timer=null;running.classList.remove('is-running')});
})();
