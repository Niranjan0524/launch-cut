import {browser} from './runtime.mjs';
import fs from 'node:fs';
const [url,cardSelector,logoSelector]=process.argv.slice(2);
const site=new URL(url);
if(!['http:','https:'].includes(site.protocol)||site.username||site.password) throw Error('Use a public product URL');
const dir='media/';
fs.mkdirSync(dir,{recursive:true});
const app=await browser();
try {
 const visit=async mobile=>{
  const p=await app.newPage({viewport:mobile?{width:402,height:874}:{width:1440,height:940},isMobile:mobile,deviceScaleFactor:mobile?2:1.5,reducedMotion:'reduce'});
  const r=await p.goto(site.href,{waitUntil:'load',timeout:60000});
  if(!r?.ok()) throw Error('Page returned '+r?.status());
  await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(1200);
  return p;
 };
 const [p,m]=await Promise.all([visit(false),visit(true)]);
 await p.screenshot({path:dir+'home.png'});await m.screenshot({path:dir+'phone.png'});
 const facts=await p.evaluate(()=>{
  const all=q=>[...document.querySelectorAll(q)].filter(e=>e.getBoundingClientRect().width);
  const uniq=a=>[...new Set(a)].filter(Boolean);
  const titles=all('h1,h2,h3').map(e=>e.innerText.trim()).filter(Boolean);
  const buttons=all('button,a').map(e=>e.innerText.trim()).filter(t=>t.length<65);
  const root=getComputedStyle(document.documentElement);
  const palette=Object.fromEntries([...root].filter(k=>k.startsWith('--')&&/^#[a-f\d]{3,8}$/i.test(root.getPropertyValue(k).trim())).map(k=>[k,root.getPropertyValue(k).trim()]));
  const hero=document.querySelector('h1')||document.body;
  const colors=uniq(all('h1, h1 *, header, button, a, main, body').flatMap(el=>{const s=getComputedStyle(el);return [s.color,s.backgroundColor]})).slice(0,25);
  const elements=all('header a, header svg, header img, article, [class*="card"], main button').slice(0,30).map(el=>[el.tagName,el.getAttribute('class'),el.textContent.trim().slice(0,36)]);
  return {url:location.href,title:document.title,site:document.querySelector('meta[property="og:site_name"]')?.content,description:document.querySelector('meta[name=description]')?.content,titles,buttons:uniq(buttons).slice(0,70),palette,colors,fonts:[getComputedStyle(hero).fontFamily, getComputedStyle(document.body).fontFamily],elements,copy:document.body.innerText.slice(0,6000)};
 });
 const domain=new URL(facts.url).hostname.replace(/^www\./,'');
 const source=[facts.title,facts.description,...facts.titles.slice(0,5)].join(' ').toLowerCase();
 const scores=Object.entries({console:/\b(sql|terminal|developer|code|compiler|database|api|editor)\b/g,zine:/\b(tweet|creator|viral|social|post|video|memes?|hooks?|content|templates?)\b/g,gallery:/\b(shop|design|clothing|fashion|interiors|photo|portfolio|art)\b/g}).map(([key,re])=>[key,source.match(re)?.length||0]).sort((a,b)=>b[1]-a[1]);
 facts.suggested=scores[0][1]?scores[0][0]:'gallery';
 fs.writeFileSync(dir+'site.json',JSON.stringify(facts,null,2));
 const marker=p.locator(logoSelector||'header .brand-mark,header a svg,header a img,nav a img, [class*="logo"] svg').first();
 let logo='';
 if(await marker.count()){
  const svg=await marker.evaluate(el=>{
   if(el.localName!=='svg')return null;
   const copy=el.cloneNode(true);
   copy.setAttribute('xmlns','http://www.w3.org/2000/svg');
   copy.setAttribute('color',getComputedStyle(el).color);
   const {width,height}=el.getBoundingClientRect();
   copy.setAttribute('width',512);copy.setAttribute('height',Math.round(512*height/width));
   return copy.outerHTML;
  });
  if(svg){
   const data=await p.evaluate(async s=>{
    const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);await img.decode();
    const cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height;
    cv.getContext('2d').drawImage(img,0,0);return cv.toDataURL().split(',')[1];
   },svg).catch(()=>null);
   if(data){fs.writeFileSync(dir+'mark.png',Buffer.from(data,'base64'));logo='mark.png'}
  }
  if(!logo&&await marker.isVisible()){await marker.screenshot({path:dir+'mark.png'});logo='mark.png'}
 }
 await p.evaluate(()=>scrollTo({top:innerHeight*.86,behavior:'instant'}));await p.waitForTimeout(500);
 await p.screenshot({path:dir+'detail.png'});
 const cards=p.locator(cardSelector||'main article');
 const samples=[];
 for(let i=0;i<Math.min(9,await cards.count());i++){
  const card=cards.nth(i),box=await card.boundingBox();
  if(!box||box.width<100||box.height<60||box.height>850)continue;
  await card.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(180);
  const file='item-'+i+'.png';await card.screenshot({path:dir+file,timeout:6000});samples.push(file);
 }
 const plan={mode:facts.suggested,name:facts.site||facts.title.split(/ [|–—-] /)[0],domain,logo,home:'home.png',detail:'detail.png',items:samples,ink:'#111014',paper:'#fff9ee',accent:facts.palette['--accent']||facts.palette['--color-accent']||'#ff4c88',second:'#cbfc52',hook:['',''],turn:['',''],action:'',before:['',''],after:['',''],proof:['',''],cta:'',sound:''};
 if(!fs.existsSync('cut.json'))fs.writeFileSync('cut.json',JSON.stringify(plan,null,2));
 console.log(domain,facts.suggested,logo,samples.length,'items. Review media/site.json and edit cut.json.');
}finally{await app.close()}
