import {browser,binary} from './runtime.mjs';
import {spawn,execFileSync} from 'node:child_process';
import {once} from 'node:events';
import fs from 'node:fs';
import path from 'node:path';
const b=JSON.parse(fs.readFileSync('cut.json','utf8').replace(/^\uFEFF/,''));
for(const k of ['hook','turn','before','after','proof'])if(!Array.isArray(b[k])||b[k].length!==2||b[k].some(x=>!x.trim()))throw Error('Write two lines for '+k);
for(const k of ['name','domain','action','cta'])if(!b[k]?.trim())throw Error('Missing '+k);
if(!['console','gallery','zine'].includes(b.mode))throw Error('Check mode');
for(const k of ['accent','ink','paper','second'])if(!/^#[\da-f]{6}$/i.test(b[k]))throw Error('Use a six-digit hex for '+k);
const preview=process.argv[2]==='preview',out='out/launch.mp4';
fs.mkdirSync('out',{recursive:true});
const images={};
for(const name of new Set([b.home,b.detail,b.logo,...b.items].filter(Boolean))){
 if(path.basename(name)!==name||!/\.(png|jpe?g|webp)$/i.test(name))throw Error('Use an image filename from media');
 images[name]='data:image/'+name.split('.').pop().replace('jpg','jpeg')+';base64,'+fs.readFileSync('media/'+name).toString('base64');
}
const app=await browser();
let encoder;
try{
 const p=await app.newPage();
 p.on('pageerror',console.error);
 await p.setContent('<canvas width="1920" height="1080"></canvas>');
 await p.addScriptTag({path:'film.js'});
 await p.evaluate(async ({b,images,font})=>{
  if(font){const f=new FontFace('Brand','url('+font+')',{weight:'100 900'});document.fonts.add(await f.load())}
  const assets={};for(const [id,src] of Object.entries(images)){const im=new Image();im.src=src;await im.decode();assets[id]=im}
  window.draw=makeFilm(b,assets);
 },{b,images,font:fs.existsSync('media/display.woff2')?'data:font/woff2;base64,'+fs.readFileSync('media/display.woff2').toString('base64'):null});
 const checks=[0,40,81,98,133,167,203,241,266,298,336,378,405,449,480,500,522,547,570,599];
 const sheet=await p.evaluate(frames=>{
  const board=document.createElement('canvas');board.width=1920;board.height=1350;
  const ctx=board.getContext('2d');
  for(const [i,f] of frames.entries()){draw(f);ctx.drawImage(document.querySelector('canvas'),480*(i%4),270*Math.floor(i/4),480,270)}
  return board.toDataURL('image/jpeg',.94).split(',')[1];
 },checks);
 fs.writeFileSync('out/board.jpg',Buffer.from(sheet,'base64'));
 if(!preview){
  const music=b.sound?['-i',path.resolve(b.sound),'-c:a','aac','-b:a','192k']:['-an'];
  encoder=spawn(binary('ffmpeg'),['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','60','-vcodec','mjpeg','-i','pipe:0',...music,'-t','10','-c:v','libx264','-threads','6','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
  const done=once(encoder,'close');
  encoder.stdin.on('error',e=>console.error(e.message));
  for(let start=0;start<600;start+=6){
   const batch=await p.evaluate(start=>{
    const c=document.querySelector('canvas');
    return Array.from({length:6},(_,i)=>{draw(start+i);return c.toDataURL('image/jpeg',.96).split(',')[1]});
   },start);
   for(const frame of batch){
    if(encoder.stdin.destroyed)throw Error('Encoder closed');
    if(!encoder.stdin.write(Buffer.from(frame,'base64')))await Promise.race([once(encoder.stdin,'drain'),done]);
   }
   if(start%120===0)console.log(start,'of 600 frames');
  }
  encoder.stdin.end();if((await done)[0]!==0)throw Error('Encoding failed');
  const streams=JSON.parse(execFileSync(binary('ffprobe'),['-loglevel','error','-show_streams','-of','json',out])).streams;
  const v=streams.find(s=>s.codec_type==='video'),a=streams.find(s=>s.codec_type==='audio');
  if(+v.nb_frames!==600||v.width!==1920||v.height!==1080||+v.duration!==10||v.avg_frame_rate!=='60/1'||(b.sound&&(!a||+a.duration<9.9)))throw Error('Check export duration, video and audio');
  console.log(out,v.codec_name,v.duration,v.nb_frames,a?.codec_name||'silent');
 }
}finally{if(encoder&&encoder.exitCode===null)encoder.kill();await app.close()}
