// All positions are film pixels. Absolute time makes every frame seekable.
function makeFilm(b,assets) {
 const canvas=document.querySelector('canvas'),c=canvas.getContext('2d',{alpha:false});
 const {ink:K,paper:W,accent:A,second:B}=b,Z=b.mode==='zine',D=b.mode==='console';
 const sans='Brand,Arial,sans-serif',mono='Consolas,"Courier New",monospace',serif='Georgia,serif';
 const light=hex=>[1,3,5].reduce((n,i,j)=>n+[.2126,.7152,.0722][j]*(parseInt(hex.slice(i,i+2),16)/255)**2.2,0);
 const on=col=>((light(W)+.05)/(light(col)+.05)>(light(col)+.05)/(light(K)+.05))?W:K;
 const head=Z?sans:D?mono:serif;
 const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>1-(1-clamp(x))**4,back=x=>1-(1-clamp(x))**3*Math.cos(5*clamp(x));
 const mix=(x,y,p)=>x+(y-x)*p;
 let f=0;
 const at=(x,y,r,s,fn)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore()};
 const rect=(x,y,w,h,r,color,edge,lw=2)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(color){c.fillStyle=color;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=lw;c.stroke()}};
 const line=(pts,color,lw=3)=>{c.beginPath();for(const [x,y]of pts)c.lineTo(x,y);c.lineWidth=lw;c.lineCap='round';c.lineJoin='round';c.strokeStyle=color;c.stroke()};
 const circle=(x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=color;c.fill()};
 function txt(str,x,y,size,color,max=1800,font=head,weight=Z?900:600,align='center',spacing=-.046){
  c.save();c.font=weight+' '+size+'px '+font;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;
  c.wordSpacing=(size*.048)+'px';c.letterSpacing=size*(font===mono?-.035:spacing)+'px';
  const w=c.measureText(str).width;c.translate(x,y);c.scale(Math.min(1,max/Math.max(1,w)),1);
  c.fillText(str,0,0);c.restore();
 }
 const label=(s,x,y,col,max=500,sz=28)=>txt(s,x,y,sz,col,max,mono,700);
 const picture=(im,x,y,w,h,r=0)=>{c.save();rect(x,y,w,h,r);c.clip();const a=Math.max(w/im.width,h/im.height);c.drawImage(im,x+(w-im.width*a)/2,y+(h-im.height*a)/2,im.width*a,im.height*a);c.restore()};
 const fade=(opacity,fn)=>{c.save();c.globalAlpha*=clamp(opacity);fn();c.restore()};
 const rng=n=>{const v=Math.sin(n*2343.241+0.39)*45873;return v-Math.floor(v)};
 const grain=document.createElement('canvas');grain.width=512;grain.height=512;
 const gc=grain.getContext('2d'),px=gc.createImageData(512,512);
 for(let i=0;i<px.data.length;i+=4){px.data[i]=px.data[i+1]=px.data[i+2]=rng(i)*255;px.data[i+3]=255}gc.putImageData(px,0,0);
 const pat=c.createPattern(grain,'repeat');
 function bg(col,texture=true){
  c.fillStyle=col;c.fillRect(0,0,1920,1080);
  if(!texture)return;
  const pen=col===K?W:K;
  fade(.10,()=>{if(D){
   for(let x=f%70;x<1920;x+=70)line([[x,0],[x,1080]],pen,1);
   for(let y=0;y<1080;y+=70)line([[0,y],[1920,y]],pen,1);
  }else if(Z){
   for(let y=0;y<1080;y+=18)for(let x=0;x<1920;x+=18){
    const a=Math.sin(x/250+y/150+f/23)*.6+.4; if(a>0)circle(x,y,a*3.4,pen);
   }
  }else{for(let i=0;i<12;i++){c.strokeStyle=pen;c.lineWidth=2;c.beginPath();c.ellipse(1540,740,330+i*37,600+i*51,f/300,0,7);c.stroke()}}});
 }
 function mark(x,y,size){
  const im=assets[b.logo];if(!im)return;
  const k=size/Math.max(im.width,im.height);c.drawImage(im,x-im.width*k/2,y-im.height*k/2,im.width*k,im.height*k);
 }
 function cursor(x,y,s=1,col=W){
  at(x,y,-.22,s,()=>{
   line([[0,0],[0,91],[23,70],[40,112],[60,103],[43,61],[76,59],[0,0]],K,9);c.fillStyle=col;c.fill();
   line([[3,8],[3,83]],W,3);
  });
 }
 function sticker(x,y,s,r){
  at(x,y,r,s,()=>{
   if(!Z){
    rect(-112,-112,224,224,D?24:112,B,K,6);
    txt(D?'</>':'✳',0,4,108,K,190,sans,800);return;
   }
   const points=Array.from({length:36},(_,i)=>{const t=i*Math.PI/18,l=i%2?115:151;return [Math.cos(t)*l,Math.sin(t)*l]});
   points.push(points[0]);line(points,K,14);c.fillStyle=B;c.fill();
   for(let i of [-1,1]){rect(i*40-18,-66,36,76,18,K);circle(i*40+6,-46,6,W)}
   c.beginPath();c.arc(0,3,76,.30,Math.PI-.30);c.strokeStyle=K;c.lineWidth=10;c.stroke();
   line([[-82,32],[-62,20]],K,8);line([[82,32],[62,20]],K,8);
  });
 }
 function tape(y,rot,col,text,dir){
  at(960,y,rot,1,()=>{
   rect(-1220,-48,2440,96,0,col,K,4);
   for(let i=-4;i<5;i++){
    const x=i*580+((f*5)%580)*dir;label(text,x,2,K,458,37);txt('✳',x+290,0,52,K,60,sans,900)
   }
  })
 }
 function brush(x,y,w,col,t){
  const n=Math.ceil(60*clamp(t));if(n<2)return;
  line(Array.from({length:n},(_,i)=>[x+i*w/60,y-22*Math.sin(i/23)+Math.sin(i*.5)*3+rng(i)*5]),col,16);
  if(t>1)line([[x+w*.95,y-3],[x+w*.2,y+15]],col,6);
 }
 function frameTitle(s,x,y,col,size,width,n){
  const p=ease(n/12);
  at(x,y+(1-p)*135,Z?-.026:0,.88+.12*p,()=>{
   fade(.53+.47*p,()=>txt(s,0,0,size,col,width))
  });
 }
 function hook(t){
  bg(K);
  const a=t/90;
  if(Z){
   fade(.24,()=>{for(let i=-1;i<2;i++){
    at(140+i*75,500+i*485+t*1.4,-.28,.9,()=>txt('?',0,0,530,A));
    at(1780+i*55,500+i*510-t*1.4,.22,.9,()=>txt('?',0,0,530,A));
   }});
  }
  at(960,535,Z?-.035+.018*a:0,1+.04*a+.4*clamp((t-80)/10)**3,()=>{
   frameTitle(b.hook[0],0,-155,W,222,1490,t+6);
   frameTitle(b.hook[1],0,106,A,310,1480,t-10);
   if(Z)brush(-515,283,1080,W,(t-26)/21);
  });
  if(Z)sticker(1590+150*(1-ease((t-25)/16)),211+Math.sin(t/7)*9,.91*back((t-21)/21),.24+Math.sin(t/10)*.1);
  if(D){label('▍',290,828,A,140,96);label(b.domain,960,955,W)}
  if(Z||D)cursor(mix(1950,1320,ease((t-42)/33)),mix(1160,724,ease((t-42)/33)),1.61-.4*clamp((t-75)/5),W);
 }
 function pivot(t){
  bg(A);
  if(Z){tape(68,-.053,B,b.action.toUpperCase(),1);tape(1010,-.053,B,b.action.toUpperCase(),-1)}
  const angle=Z?.105*(1-ease(t/20))-.04:0;
  at(960,540,angle,1+.58*(1-ease(t/18))+.04*t/75,()=>{
   txt(b.turn[0],0,-115,240,on(A),1530);
   at(0,121,0,back((t+2)/16),()=>txt(b.turn[1],0,0,270,Z?W:on(A),1540));
   if(Z)brush(-415,263,872,K,(t-10)/17);
  });
  if(!Z)mark(960,143,112);
 }

 const samples=(b.items.length?b.items:[b.detail]).map(k=>assets[k]);
 function demo(t){
  bg(K);
  const hero=samples[0],w=Math.min(920,705*hero.width/hero.height),h=w*hero.height/hero.width;
  const pan=1-ease(t/59),push=ease((t-50)/28);
  if(Z&&samples.length>1){
   at(960,540,-.15*pan-.024,(.69+push*.42),()=>{
    for(let row=-2;row<=2;row++)for(let i=-3;i<=3;i++){
     const idx=(i+row*3+90*samples.length)%samples.length;
     const x=(w+32)*(i+pan*(row%2?-1.2:1.2)),y=row*(h+34)+pan*150;
     if(Math.abs(x)>2150||Math.abs(y)>1400)continue;
     const center=!row&&!i;
     at(x,y,0,center?1+.06*push:1-.06*push,()=>{
      fade(center?1:1-.67*push,()=>picture(samples[idx],-w/2,-h/2,w,h,27));
      if(center)rect(-w/2,-h/2,w,h,27,null,A,7);
     })
    }
   });
  }else{
   const im=assets[b.detail],width=1420+push*305;
   at(960,540+200*pan,D?0:-.06+.07*push,1,()=>picture(im,-width/2,-width*.31,width,width*.62,24));
  }
  const target=b.target||[.83,.87];
  const cx=Z&&samples.length>1?960+(target[0]-.5)*w*1.15:960+(target[0]-.5)*1725;
  const cy=Z&&samples.length>1?540+(target[1]-.5)*h*1.15:540+(target[1]-.5)*1069;
  const p=ease((t-39)/49);
  if(t>=39)cursor(mix(1850,cx,p),mix(1150,cy,p),1.08-.28*Math.sin(Math.PI*clamp((t-87)/12)),B);
  if(t>=91){
   const q=clamp((t-91)/14);
   fade(1-q,()=>{for(let j=0;j<14;j++)at(cx,cy,j*Math.PI/7,1,()=>line([[50+180*q,0],[86+180*q,0]],B,9))});
   circle(cx,cy,1950*q**4,W);
  }
 }
 function remix(t){
  bg(W);
  const change=clamp((t-43)/20);
  if(D){
   rect(145,156,1630,768,30,K);
   label(b.action,474,245,A,575,45);
   line([[220,325],[1700,325]],W,2);
   for(let i=0;i<2;i++){
    const str=t<54?b.before[i]:b.after[i];
    const r=t<54?clamp((t-14*i)/18):clamp((t-54-6*i)/10);
    const reveal=str.slice(0,Math.ceil(str.length*r))+(r<1?'_':'');
    txt(reveal,225,435+i*110,71,i?B:W,1430,mono,650,'left');
   }
   at(960,760,0,1-.13*Math.sin(clamp((t-40)/12)*Math.PI),()=>{
     rect(-168,-65,336,130,18,t<47?W:A);label(t<47?'ENTER':'↵',0,0,t<47?K:on(A),256,57)
   });
   return;
  }
  const top=Z?-0.028:0;
  at(960,536,top,(1+.17*(1-ease(t/13)))*(1-.035*Math.sin(change*Math.PI)),()=>{
   rect(-764,-310+18,1550,660,38,K);
   rect(-780,-335,1550,660,38,W,K,7);
   circle(-704,-254,17,A);circle(-651,-254,17,B);circle(-598,-254,17,K);
   label(b.action.toUpperCase(),360,-253,K,660,31);
   line([[-780,-174],[770,-174]],K,5);
   for(let i=0;i<2;i++){
    const y=-44+i*188;
    const q=ease((t-42-i*6)/15);
    c.save();c.beginPath();c.rect(-745,y-95,1480,190);c.clip();
    if(q<1)txt(b.before[i],0,y-196*q,148,K,1400);
    if(q>0)txt(b.after[i],0,y+196*(1-q),148,i&&(light(W)+.05)/(light(A)+.05)>2.5?A:K,1400);
    c.restore();
   }
   if(change<1){
    const sel=clamp((t-19)/17)*(1-change);
    fade(.35,()=>rect(-710,-131,1420*sel,354,12,A));
    if(t>18)cursor(-705+1420*sel,193,1,B);
   }else if(Z)brush(-510,261,1040,A,(t-67)/16);
  });
  if(Z)sticker(1722,851,back((t-66)/16)*.88,.24+.09*Math.sin(t*.17));
 }
 function proof(t){
  bg(K);
  const im=assets[b.home],p=ease(t/21);
  if(Z){tape(144,-.11,A,b.cta,1);tape(979,-.11,B,b.cta,-1)}
  at(1390+(1-p)*810,554, Z?.068+.017*Math.sin(t/14):D?0:-.05,1+.07*t/120,()=>{
   const w=906,h=w*im.height/im.width;
   rect(-w/2-10,-h/2-50,w+20,h+60,24,W);
   for(let i=0;i<3;i++)circle(-w/2+22+i*24,-h/2-25,7,[A,K,B][i]);
   label(b.domain,40,-h/2-25,K,586,20);
   picture(im,-w/2,-h/2,w,h,14);
  });
  at(456,552,Z?-.05:0,.95+.05*back(t/19),()=>{
   txt(b.proof[0],0,-116,224,A,785);
   txt(b.proof[1],0,85,144,W,785);
   if(Z)brush(-325,193,650,B,(t-11)/17);else label(b.cta,0,243,W,780,46)
  });
  if(t>96){
   const q=clamp((t-96)/24);
   for(let j=0;j<8;j++){
    const x=1920*clamp((q*1.64-j*.074)**2*(q*1.64>j*.074?1:0));
    rect(0,j*135,x,136,0,j%2?A:B);
   }
  }
 }
 function outro(t){
  bg(K,false);
  const p=ease(t/17);
  for(let i=0;i<8;i++){
   const x=1921*ease((t-(7-i)*.72)/12);
   rect(x,i*135,1921,136,0,i%2?A:B);
  }
  at(960,525+104*(1-p),0,.65+.35*back(t/23),()=>{
   fade(p,()=>{
    mark(0,-212,162);
    txt(b.name,0,16,178,W,1620,sans,820);
    const w=Math.min(1590,Math.max(620,32*b.domain.length+210));
    rect(-w/2,176,w,108,54,A);
    label(b.domain,-28,231,on(A),w-152,48);
    const x=w/2-84;line([[x-15,248],[x+19,214],[x-10,214]],on(A),6);line([[x+19,214],[x+19,243]],K,6);
   });
  });
  if(Z||D)cursor(1780-465*ease((t-15)/44),1135-381*ease((t-15)/44),.87-.22*Math.sin(Math.PI*clamp((t-53)/10)),W);
 }
 return frame=>{
  f=frame;
  if(f<90)hook(f);else if(f<165)pivot(f-90);else if(f<270)demo(f-165);else if(f<390)remix(f-270);else if(f<510)proof(f-390);else outro(f-510);
  fade(Z?.038:.019,()=>{c.fillStyle=pat;c.fillRect(0,0,2200,1400)});
 };
}
