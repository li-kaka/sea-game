'use strict';

// Continue the gift on the farm, then guide the existing closet controls.
window.ClosetTutorial=(()=>{
 const renderGame=render;
 const phone=document.querySelector('.phone'),ns='http://www.w3.org/2000/svg';
 const overlay=document.createElement('div');overlay.className='closet-tutorial-overlay';overlay.hidden=true;
 overlay.innerHTML='<svg class="closet-tutorial-shade" aria-hidden="true"><defs><filter id="closetTutorialInk" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0"/></filter><mask id="closetTutorialFocus" maskUnits="userSpaceOnUse"><rect class="closet-mask-base" fill="white"/><g class="closet-mask-holes"></g></mask></defs><rect class="closet-mask-cover" fill="#464646" fill-opacity=".5" mask="url(#closetTutorialFocus)"/></svg><button class="closet-tutorial-continue" aria-label="会話を進める"></button><div class="closet-tutorial-speech"><img src="img/svg/build-guide-fish.svg?v=1.0.301" alt=""><span role="status"></span></div><img class="closet-tutorial-finger" src="img/svg/build-guide-tap.svg?v=1.0.301" alt="">';
 phone.append(overlay);
 const shade=overlay.querySelector('svg'),holes=overlay.querySelector('.closet-mask-holes'),speech=overlay.querySelector('.closet-tutorial-speech'),touch=overlay.querySelector('button'),finger=overlay.querySelector('.closet-tutorial-finger');
 const lines=[
  ['さっそく着てみるのじゃ！','現在就試穿吧！','Let us try it on!'],
  ['ここがおぬしのクローゼットじゃ！','這裡就是你的衣櫃！','This is your closet!'],
  ['おおっ！さっき手に入れた衣装があるぞ！','剛才得到的新衣服就在這裡！','Here is the item you just received!'],
  ['好きな衣装に着替えてみるのじゃ！','選一件喜歡的衣服試穿吧！','Choose an item to try on!'],
  ['ガチャを回したり、','轉動扭蛋，','By playing the gacha,'],
  ['レベルアップしたりすると、','或是提升等級，','or by leveling up,'],
  ['新しい衣装が手に入るぞ！','就能取得新衣服！','you can get new clothes!'],
  ['着替えを間違えても、','如果換錯衣服，','If you change your mind,'],
  ['元に戻せるぞ！','也可以復原上一步！','you can undo your last change!'],
  ['最初の衣装に戻したいときは、','想回到進來時的造型，','To return to your starting outfit,'],
  ['リセットじゃ！','就按 RESET！','press Reset!'],
  ['迷ったときは、','不知道怎樣配搭時，','If you cannot decide,'],
  ['ランダムでコーデを選んでもらうのもいいぞ！','也可以用隨機配搭來選造型！','try a random outfit!'],
  ['着替えは満足したかのう？','對現在的造型滿意嗎？','Happy with your outfit?'],
  ['工場に戻って、またお仕事を頑張るのじゃ！','回到工場繼續努力吧！','Return to the factory and keep up the good work!']
 ];
 let record=null,active=false,demo=false,previousFilter=false;
 const focus={0:['#openGacha','.milk-wardrobe-entry'],2:['#wardrobeCategoryTabs','#wardrobeScroll'],3:['#wardrobeCategoryTabs','#wardrobeScroll'],4:['#wardrobeGacha'],5:['#factoryEntry'],6:['#wardrobeScroll'],7:['#wardrobeUndo'],8:['#wardrobeUndo'],9:['#clearWardrobe'],10:['#clearWardrobe'],11:['#wardrobeShuffle'],12:['#wardrobeShuffle'],14:['#wardrobeBack']};
 function persist(){if(!demo)save()}
 function setStep(step){record.step=step;persist();renderGuide()}
 function highlightRect(rect){
  const box=phone.getBoundingClientRect(),r=document.createElementNS(ns,'rect');
  r.setAttribute('x',Math.max(0,rect.left-box.left-2));r.setAttribute('y',Math.max(0,rect.top-box.top-2));
  r.setAttribute('width',rect.width+4);r.setAttribute('height',rect.height+4);r.setAttribute('rx',6);r.setAttribute('fill','black');holes.append(r);
 }
 function highlightIcon(element){
  const art=element.querySelector('.level-badge-art>svg,.level-badge-art>img,:scope>svg,:scope>img');
  // Some scene controls are transparent hit areas over artwork in the factory SVG.
  const sceneArt=element.dataset.tutorialArt;
  if(!art&&!sceneArt)return;
  const box=phone.getBoundingClientRect(),rect=(art||element).getBoundingClientRect();
  const image=document.createElementNS(ns,'image');
  const source=!art?sceneArt:art.tagName.toLowerCase()==='svg'
   ?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(art))
   :art.currentSrc||art.src;
  image.setAttribute('href',source);image.setAttribute('x',rect.left-box.left);image.setAttribute('y',rect.top-box.top);
  image.setAttribute('width',rect.width);image.setAttribute('height',rect.height);
  image.setAttribute('preserveAspectRatio','xMidYMid meet');image.setAttribute('filter','url(#closetTutorialInk)');
  holes.append(image);
 }
 function renderGuide(){
  if(!active)return;
  const step=record.step,choosing=step==='choose',bright=choosing||step===13;
  phone.dataset.closetTutorialStep=String(step);overlay.hidden=false;shade.toggleAttribute('hidden',bright);speech.hidden=choosing;
  touch.hidden=choosing||[0,3,14].includes(step);
  finger.hidden=![0,3,14].includes(step);
  const fish=document.querySelector('.fish-character');if(fish)fish.inert=!choosing;
  if(!choosing){
   const text=speech.querySelector('span'),copy=lines[step][GameI18n.language==='ja'?0:GameI18n.language==='en'?2:1];
   if(text.textContent!==copy)text.textContent=copy;
  }
  const box=phone.getBoundingClientRect();shade.setAttribute('viewBox',`0 0 ${box.width} ${box.height}`);
  for(const rect of overlay.querySelectorAll('.closet-mask-base,.closet-mask-cover')){rect.setAttribute('width',box.width);rect.setAttribute('height',box.height)}
  holes.replaceChildren();
  let target=null;
  const targets=step===0?[previewFarm==='milk'?'.milk-wardrobe-entry':'#openGacha']:focus[step]||[];
  for(const selector of targets){
   const el=document.querySelector(selector);if(!el||!el.getClientRects().length||getComputedStyle(el).visibility==='hidden')continue;
   const rect=el.getBoundingClientRect();if(!rect.width||!rect.height)continue;
   if(el.matches('button'))highlightIcon(el);else highlightRect(rect);
   target=el;
  }
  if(step===3)highlightRect({left:box.left,top:box.top+box.height*.075,width:box.width,height:box.height*.458});
  if(step===3)target=$('wardrobeSlots').querySelector(`[data-wardrobe-item="${record.reward}"]`);
  if(target&&!finger.hidden){const r=target.getBoundingClientRect();finger.style.left=Math.min(82,(r.right-box.left)/box.width*100-5)+'%';finger.style.top=Math.min(86,(r.top-box.top)/box.height*100+2)+'%'}
 }
 function enter(){
  showWardrobe(true);
  if(previewFarm==='milk')renderLevelBadge($('factoryEntry'),milkBuild.previewLevel||1,false);
  wardrobeUnlockedOnly=true;wardrobeRarity='all';wardrobeGridCategory=null;
  const reward=gachaPool.find(item=>item.key===record.reward);
  if(reward){chooseWardrobeCategory(reward.category);wardrobeSelected=reward.key;renderWardrobe()}
  setStep(1);
  requestAnimationFrame(()=>{
   $('wardrobeSlots').querySelector(`[data-wardrobe-item="${record.reward}"]`)?.scrollIntoView({block:'nearest'});renderGuide();
  });
 }
 function finish(){
  record.done=true;persist();active=false;overlay.hidden=true;delete phone.dataset.closetTutorialStep;
  document.querySelector('.fish-character').inert=false;
  wardrobeUnlockedOnly=previousFilter;wardrobeGridCategory=null;
 }
 function start(reward,{demo:preview=false}={}){
  if(active||!reward)return;
  demo=preview;previousFilter=wardrobeUnlockedOnly;
  const data=wardrobeWallet();record=demo?{step:0,reward,done:false}:(data.closetTutorial??={step:0,reward,done:false});
  if(record.done)return;
  active=true;
  if(record.step!==0&&!wardrobeOpen){
   showWardrobe(true);
   if(previewFarm==='milk')renderLevelBadge($('factoryEntry'),milkBuild.previewLevel||1,false);
   wardrobeUnlockedOnly=true;wardrobeGridCategory=null;
   const item=gachaPool.find(item=>item.key===record.reward);if(item)chooseWardrobeCategory(item.category);
  }
  // Reveal this farm's navigation before measuring its tutorial spotlight.
  if(previewFarm==='milk')window.MilkTutorial?.render();else renderGame();
  persist();renderGuide();
 }
 function advance(){
  if(!active||record.step==='choose'||[0,3,14].includes(record.step))return;
  setStep(record.step===12?'choose':record.step+1);
 }
 touch.onclick=advance;
 // Restrict teaching steps without rebinding the normal wardrobe handlers.
 document.addEventListener('click',event=>{
  if(!active||event.target.closest('.closet-tutorial-overlay'))return;
  const step=record.step,button=event.target.closest('button'),item=event.target.closest('[data-wardrobe-item]');
  const back=button?.id==='wardrobeBack';
  if(step==='choose'){
   if(back){event.preventDefault();event.stopImmediatePropagation();setStep(13)}
   return;
  }
  if(step===14&&back){finish();return}
  if(step===0&&button?.matches('#openGacha,.milk-wardrobe-entry')){
   event.preventDefault();event.stopImmediatePropagation();enter();return;
  }
  if(step===3&&item&&!item.disabled&&document.querySelector('.fish-character')?.contentWindow?.characterWardrobeReady?.()){
   queueMicrotask(()=>{if(active&&record.step===3)setStep(4)});return;
  }
  event.preventDefault();event.stopImmediatePropagation();
 },true);
 document.addEventListener('keydown',event=>{
  if(active&&event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation()}
 },true);
 for(const event of ['resize','scroll'])window.addEventListener(event,()=>{if(active)renderGuide()},true);
 const demoButton=document.createElement('button');demoButton.id='testClosetTutorial';demoButton.textContent='教學：衣櫃換裝';
 $('testPresentTutorial').after(demoButton);
 demoButton.onclick=()=>{
  if(active||window.PresentTutorial?.isActive())return;
  $('mobileDemoDialog').close();
  if(previewFarm==='milk'){
   if(milkBuild.phase!=='complete'||window.MilkTutorial?.getProgress()?.step!=='done')window.MilkTutorial?.fastForward('testTutorialComplete');
  }else if(state.phase!=='operation'||state.tutorial!=='done'){fastForwardFive();finishTutorial();save();renderGame()}
  let reward=wardrobeWallet().presentTutorial?.reward||gachaPool.find(item=>item.category!=='skin'&&isWardrobeItemUnlocked(item.category,item.id))?.key;
  if(!reward){
   const sample=gachaPool.find(item=>item.category==='pants'&&item.id==='jumpsuit');
   if(sample){unlockWardrobeItem(sample.category,sample.id);reward=sample.key}
  }
  if(reward)start(reward,{demo:true});
 };
 return {
  start,isActive:()=>active,
  canChangeView(open){return !active||open||record.step===14},
  update(){
   if(active)return true;
   const data=wardrobeWallet();
   if(data.closetTutorial&&!data.closetTutorial.done&&!wardrobeOpen&&!document.querySelector('dialog[open]'))start(data.closetTutorial.reward);
   return active;
  }
 };
})();
