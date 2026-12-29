// PCM16 WAV mixer. Timeline in seconds, gains in dB. No network or plugins needed to re-edit a mix.
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
const conf=read('mix.json'),rate=48000,samples=10*rate;
const mix=new Float32Array(samples*2);
function decode(file){
 const bytes=fs.readFileSync(file);
 if(bytes.toString('ascii',8,12)!=='WAVE')throw Error(file+' must be a PCM WAV');
 let info,data;
 for(let pos=12;pos+8<=bytes.length;){
  const tag=bytes.toString('ascii',pos,pos+4),len=bytes.readUInt32LE(pos+4),chunk=bytes.subarray(pos+8,pos+8+len);
  if(tag==='fmt ')info=chunk;
  if(tag==='data')data=chunk;
  pos+=8+len+(len%2);
 }
 if(!info||!data||info.readUInt16LE(0)!==1||info.readUInt16LE(14)!==16)throw Error('Expected PCM16 WAV');
 const r=info.readUInt32LE(4),channels=info.readUInt16LE(2);
 return {r,channels,n:Math.floor(data.length/2/channels),value:(i,ch)=>data.readInt16LE(2*(channels*i+ch%channels))/32768};
}
const clips=new Map();
for(const cue of conf){
 const {file,at=0,from=0,duration=10,db=0,pan=0,fade=.025,speed=1}=cue;
 if(!clips.has(file))clips.set(file,decode(file));
 const src=clips.get(file);
 if(!(from>=0&&speed>0&&duration>0&&at>=0&&at<10&&from*src.r<src.n))throw Error('Check cue timing for '+file);
 const n=Math.floor(rate*Math.min(duration,10-at,(src.n/src.r-from)/speed));
 for(let i=0;i<n;i++){
  const base=2*(Math.round(at*rate)+i),p=(from+i/rate*speed)*src.r,k=Math.floor(p);
  const g=10**(db/20)*Math.min(1,i/120,(n-i)/Math.max(1,fade*rate));
  for(let ch=0;ch<2;ch++){
   const a=src.value(k,ch),b=src.value(Math.min(src.n-1,k+1),ch);
   mix[base+ch]+=(a+(b-a)*(p-k))*g*Math.sqrt(1+(ch?pan:-pan));
  }
 }
}
const peak=mix.reduce((m,x)=>Math.max(m,Math.abs(x)),0);
if(!Number.isFinite(peak)||peak<.001)throw Error('Empty or invalid mix');
const out=Buffer.alloc(44+samples*4);out.write('RIFF');out.writeUInt32LE(out.length-8,4);out.write('WAVEfmt ',8);
out.writeUInt32LE(16,16);out.writeUInt16LE(1,20);out.writeUInt16LE(2,22);out.writeUInt32LE(rate,24);
out.writeUInt32LE(4*rate,28);out.writeUInt16LE(4,32);out.writeUInt16LE(16,34);out.write('data',36);out.writeUInt32LE(samples*4,40);
for(let i=0;i<mix.length;i++)out.writeInt16LE(Math.round(29204*Math.tanh(mix[i]*1.28/peak)/Math.tanh(1.28)),44+2*i);
fs.mkdirSync('out',{recursive:true});fs.writeFileSync('out/mix.wav',out);
console.log('Stereo mix written to out/mix.wav');
