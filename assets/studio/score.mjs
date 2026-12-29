// Each hit is positioned by its measured attack offset, including the leading whoosh.
import fs from 'node:fs';
const plan=JSON.parse(fs.readFileSync('cut.json','utf8').replace(/^\uFEFF/,''));
const cues=[],music=process.argv[2];
if(music)cues.push({file:music,db:-8,fade:.17});
const peak={keys:.04,click:.036,swipe:.63,shuffle:.08,snap:.39,ping:.025,chime:.041};
function hit(name,frame,db=-7,pan=0,speed=1,duration=10){
 const at=Math.max(0,frame/60-peak[name]/speed);
 cues.push({file:'foley/'+name+'.wav',at:+at.toFixed(4),duration,db,pan,speed});
}
if(plan.mode==='zine'){
 hit('keys',3,-5,-.1);hit('ping',24,-10,.18,1.3);hit('swipe',90,-5);
 hit('shuffle',165,-6,-.3);hit('shuffle',190,-9,.3,1.34);
 hit('click',256,-4,.12);hit('snap',270,-6);hit('shuffle',292,-10,-.3,1.5,.27);
 hit('ping',328,-7,.1,1.1);hit('swipe',390,-6,.1,1.16);hit('shuffle',493,-9);
}else if(plan.mode==='console'){
 hit('keys',3,-6);hit('click',90,-4);hit('swipe',165,-10,0,1.5);
 hit('click',257,-6,.16);hit('keys',272,-6,0,1.32,.64);
 hit('click',317,-3,0,.78);hit('ping',333,-8);hit('swipe',390,-9,0,1.15);
}else{
 hit('snap',28,-9,-.2,.88);hit('swipe',90,-10);hit('shuffle',165,-11,.21,.8);
 hit('snap',269,-7);hit('swipe',325,-10,0,1.12);hit('ping',390,-10,.15,.85);
}
hit('swipe',510,-9,-.1,.95);hit('chime',521,-7,.1);
if(plan.mode!=='gallery')hit('click',568,-6);
fs.writeFileSync('mix.json',JSON.stringify(cues,null,2)+'\n',{flag:'wx'});
plan.sound='out/mix.wav';
fs.writeFileSync('cut.json',JSON.stringify(plan,null,2)+'\n');
console.log('Review mix.json, then run node mix.mjs.');
