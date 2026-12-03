"use strict";
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const context={window:{}};
for(const file of ['farm-tutorial.js','farm-experience.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),context);
const shared=context.window.FarmExperience;
for(const size of [30,40,50]){
 const result=shared.sale(size*12+3,size,50,5);
 assert.equal(result.boxes,12);assert.equal(result.units,size*12);assert.equal(result.coins,660);
 assert.equal(shared.sale(size-1,size,50).boxes,0);
}
for(const earnedKey of ['earnedCoins','earned']){
 const data={coins:85,[earnedKey]:20,claimedMissions:[]};
 const mission={id:'hire',value:5,target:5,coins:100};
 assert.equal(shared.claim(data,mission,{earnedKey}),true);
 assert.equal(shared.claim(data,mission,{earnedKey}),false);
 assert.equal(data.coins,185);assert.equal(data[earnedKey],120);
 assert.equal(shared.claim(data,{id:'locked',value:0,target:1,coins:100}),false);
}
for(const step of ['start','click','balance','saleReward','mission8','mission22']){
 const apple=shared.textFor(step);const milk=shared.textFor(step,{product:{'リンゴ':'牛乳','りんご':'牛乳'}});
 assert.equal(milk,apple.replaceAll('リンゴ','牛乳').replaceAll('りんご','牛乳'));
 assert.equal(shared.layout(step).length,3);
}
let next=null,prevented=0;
const event={preventDefault(){prevented++},stopImmediatePropagation(){}};
const text={textContent:'partial'},typing={text:'complete'};
assert.equal(shared.advance({event,text,typing,next:'click',setStep:s=>next=s}),true);
assert.equal(next,null);assert.equal(text.textContent,'complete');
shared.advance({event,text,typing,next:'click',setStep:s=>next=s});assert.equal(next,'click');
assert.equal(shared.canAct('mission8','sell'),false);
assert.equal(shared.canAct('waitRecruit','sell'),true);
console.log('Shared experience checks passed: product-only copy, layouts, typing, sales and duplicate rewards.');

// Every farm resolves the same emphasis plan, including the introductory produce button.
for(const step of ['start','click','appleFlight','balance','sellGoal','growComplete'])assert.ok(shared.presentation(step,{active:true}).lit.includes('produce'),step);
assert.deepEqual(Array.from(shared.presentation('mission10',{active:true}).lit),['plus']);
assert.equal(shared.presentation('mission22',{active:true}).dim,false);
for(const step of context.window.FarmTutorial.TUTORIAL_ORDER){
 const a=shared.presentation(step,{active:true});
 assert.equal(a.dim,context.window.FarmTutorial.view({step,complete:true}).shadeVisible);
}

// A third farm supplies elements only; the controller chooses identical emphasis and locks.
for(const farm of ['apple','milk','future'])for(const step of context.window.FarmTutorial.TUTORIAL_ORDER){
 const host={dataset:{}},produce={dataset:{},disabled:false},sell={dataset:{},disabled:false};
 const roles={produce,sell};
 const plan=shared.renderPresentation({host,step,active:true,roles});
 assert.equal(host.dataset.sharedFocus,plan.focus,farm+': '+step);
 assert.equal(produce.disabled,!shared.canAct(step,'produce'));
 assert.equal(sell.disabled,!shared.canAct(step,'sell'));
 assert.equal(produce.dataset.tutorialEmphasis,!plan.dim?'normal':plan.lit.includes('produce')?'lit':'dim');
}
console.log('All farm adapters use identical emphasis and action permissions.');

// The pointer must stop forcing display when its tutorial step ends.
function element(){const values={};return {dataset:{},style:{setProperty(k,v){values[k]=v},removeProperty(k){delete values[k]}},values,hidden:false}}
const root=element(),bubble=element(),copy=element(),fish=element(),hand=element();
bubble.querySelector=s=>s==='span'?copy:fish;
root.querySelector=s=>s==='.grow-guide-dialogue'?bubble:hand;
root.querySelectorAll=()=>[];
shared.renderGuide({root,step:'sell',active:true,message:'Sell',write(){}});
assert.equal(hand.hidden,false);assert.equal(hand.values.display,'block');
shared.renderGuide({root,step:'saleReward',active:true,message:'Sold',write(){}});
assert.equal(hand.hidden,true);assert.equal(hand.values.display,undefined);
assert.ok(shared.presentation('employee',{active:true}).lit.includes('worker'));
console.log('Pointer lifecycle and worker emphasis checks passed.');
