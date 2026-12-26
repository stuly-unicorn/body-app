// Draws the view through the window behind the body, once: a giant spiral galaxy, Neptune and a warship.
// art/space.png is for phones, art/space-wide.png for iPads: the same sky, much larger, with everything in it 1.5 times as big.
// Run it again after a change: node tools/make-space.js, node tools/make-space.js wide, then npm run stamp.
// One pixel is one point on the phone. The bottom edge sits on the window sill and the middle behind the body, so phones of
// every size show the part that fits. Kept dark behind the body, so the muscle colors stand out.
import { Canvas, hex, noise } from '../art/pixel.js';
import { savePng } from '../samples/png.js';

const WIDE=process.argv[2]==='wide', K=WIDE?1.5:1, [W,H]=WIDE?[1400,1200]:[560,760], D=H, SILL=H; // node tools/make-space.js wide
const X=(x)=>W/2+(x-196.5)*K, Y=(y)=>H+(y-628)*K; // places are given for a phone 393 points wide, whose sill is at 628
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v, sm=(t)=>t*t*(3-2*t), rgb=(s)=>{const v=hex(s);return [(v>>16)/255,((v>>8)&255)/255,(v&255)/255];}, lerp=(a,b,t)=>a+(b-a)*t, mx=(a,b,t)=>[0,1,2].map(i=>lerp(a[i],b[i],t));
const vn=(x,y,s)=>{const i=Math.floor(x),j=Math.floor(y),u=sm(x-i),v=sm(y-j);return lerp(lerp(noise(i,j,s),noise(i+1,j,s),u),lerp(noise(i,j+1,s),noise(i+1,j+1,s),u),v);};
const fbm=(x,y,s,o=5)=>{let a=.5,t=0,n=0;for(let k=0;k<o;k++){t+=a*vn(x,y,s+k);n+=a;x=x*2.03+7;y=y*2.03+3;a*=.5;}return t/n;};
const grad=(cols,v)=>{v=cl(v)*(cols.length-1);const i=Math.min(cols.length-2,Math.floor(v));return mx(cols[i],cols[i+1],v-i);}, G=(...c)=>c.map(rgb);
class Sky{ constructor(top,low){ this.d=new Float32Array(W*D*3); const a=rgb(top),b=rgb(low); for(let y=0;y<D;y++)for(let x=0;x<W;x++) this.over(x,y,mx(a,b,y/D),1); }
 over(x,y,c,a){ x=Math.round(x);y=Math.round(y); if(x<0||y<0||x>=W||y>=D||a<=0)return; if(a>1)a=1; const i=(y*W+x)*3; for(let k=0;k<3;k++) this.d[i+k]+= (c[k]-this.d[i+k])*a; }
 add(x,y,c,a){ x=Math.round(x);y=Math.round(y); if(x<0||y<0||x>=W||y>=D||a<=0)return; const i=(y*W+x)*3; for(let k=0;k<3;k++) this.d[i+k]+=c[k]*a; }
 glow(X,Y,R,c,k,p=2){ for(let y=Math.max(0,Math.floor(Y-R));y<Math.min(D,Y+R);y++)for(let x=Math.max(0,Math.floor(X-R));x<Math.min(W,X+R);x++){ const d=Math.hypot(x-X,y-Y)/R; if(d<1) this.add(x,y,c,k*(1-d)**p); } }
 stars(n,seed,big){ for(let i=0;i<n;i++){ const x=noise(i,1,seed)*W,y=noise(i,2,seed)*SILL,b=noise(i,3,seed),c=[[.75,.85,1],[1,.95,.85],[1,.8,.9],[.7,.95,1]][Math.floor(noise(i,4,seed)*4)]; this.add(x,y,c,.15+b*b*.75); if(b>.9){ this.add(x+1,y,c,.3);this.add(x,y+1,c,.3);this.add(x-1,y,c,.3);this.add(x,y-1,c,.3);} } for(let i=0;i<big;i++){ const x=noise(i,5,seed)*W,y=noise(i,6,seed)*(SILL-30)+10,l=4+noise(i,7,seed)*9,c=[[.7,.85,1],[1,.85,.95],[1,.95,.75]][i%3]; this.star(x,y,l,c); } }
 star(x,y,l,c){ this.glow(x,y,l*1.7,c,.38); for(let k=-l;k<=l;k++){ const a=(1-Math.abs(k)/l)**1.5; this.add(x+k,y,c,a); this.add(x,y+k,c,a); if(Math.abs(k)<l*.4){this.add(x+k,y+k,c,a*.35);this.add(x+k,y-k,c,a*.35);} } this.over(x,y,[1,1,1],1); this.over(x+1,y,[1,1,1],.8);this.over(x-1,y,[1,1,1],.8);this.over(x,y+1,[1,1,1],.8);this.over(x,y-1,[1,1,1],.8); }
 nebula(cols,k,seed,sc=95,lo=.42){ const g=cols.map(rgb); for(let y=0;y<SILL;y++)for(let x=0;x<W;x++){ const u=x/sc,v=y/sc,qx=fbm(u,v,seed,4),qy=fbm(u+5,v+2,seed+9,4),f=fbm(u+qx*2.4,v+qy*2.4,seed+20,5); const r=1-Math.abs(2*fbm(u*1.7+qy*1.5,v*1.7+qx,seed+40,4)-1); let a=cl((f-lo)*3.2)**1.4; if(a<=0)continue; const c=grad(g,qx*1.5-.25); this.add(x,y,c,a*k*(.45+r**5*1.3)); } }
 galaxy({x:X,y:Y,R,tilt=.45,rot=0,arms=2,twist=3.2,core='#fff0c8',arm='#6fb0ff',edge='#7a3fd0',k=1,seed=1}){ const cs=Math.cos(rot),sn=Math.sin(rot),C=rgb(core),M=rgb(arm),E=rgb(edge),P=rgb('#ff6fa8'); const y0=Math.max(0,Math.floor(Y-R)),y1=Math.min(SILL,Y+R),x0=Math.max(0,Math.floor(X-R)),x1=Math.min(W,X+R);
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){ const dx=x-X,dy=y-Y,u=(dx*cs+dy*sn)/R,v=(-dx*sn+dy*cs)/R/tilt,r=Math.hypot(u,v); if(r>1)continue; const th=Math.atan2(v,u),ph=arms*(th-twist*Math.log(r+.06)),n=fbm(u*7+3,v*7+3,seed,4),a=(.5+.5*Math.cos(ph+(n-.5)*2.4))**2.6,dl=(.5+.5*Math.cos(ph+1.15+(n-.5)*2.2))**7; const fade=(1-r)**1.15, body=(a*(.35+n*1.25)+.07)*fade*1.5*cl(r*5); const c=mx(M,E,cl(r*1.25)); this.add(x,y,c,body*k); this.add(x,y,C,(Math.exp(-r*r*85)*1.5+Math.exp(-r*8.5)*.75)*k); this.over(x,y,[.02,.01,.03],dl*fade*cl(r*6)*.6); const s=noise(x,y,seed+5); if(s>.985-a*.03) this.add(x,y,s>.996?[1,1,1]:M,(.35+a*.7)*fade*k*1.2); if(a>.6&&noise(x>>1,y>>1,seed+8)>.965) this.add(x,y,P,.75*fade*k); } }
 glowRim(X,Y,R,c,k,l){ const Q=R*1.32; for(let y=Math.floor(Y-Q);y<=Y+Q;y++)for(let x=Math.floor(X-Q);x<=X+Q;x++){ const d=Math.hypot(x-X,y-Y)/R; if(d<1||d>1.32)continue; const s=cl(.35-((x-X)*-l[0]+(y-Y)*-l[1])/R/d*.8); this.add(x,y,c,k*(1-(d-1)/.32)**3*s); } }
 ship(X,Y,L,dir,{style='dagger',col='#8fa6c8',eng='#58d8ff',seed=1,k=1,tilt=0}={}){ const B=rgb(col),Eg=rgb(eng),h=style==='dagger'?L*.17:style==='whale'?L*.24:L*.14, put=(u,v,c,a=1)=>this.over(X+dir*u,Y+v+u*tilt,c,a);
  for(let q=0;q<L*.9;q++) for(let v=-h*.35;v<=h*.35;v++) this.add(X-dir*(L/2+q),Y+v-(L/2+q)*tilt,Eg,(1-q/(L*.9))**2.4*(1-Math.abs(v)/(h*.36+.1))*.95);
  const top=(t)=>style==='dagger'?-h*(1-t)**.85*.75:style==='whale'?-h*(.55+.45*Math.sin(Math.min(1,(1-t)*1.5)*Math.PI/2))*(t>.86?Math.sqrt((1-t)/.14):1):-h*.5*(t>.75?(1-t)/.25:1), bot=(t)=>style==='dagger'?h*(1-t)*.5:style==='whale'?h*.75*(t>.7?Math.sqrt((1-t)/.3):1):h*.5*(t>.6?(1-t)/.4:1);
  for(let i=0;i<=L;i++){ const t=i/L,u=i-L/2,a=Math.round(top(t)),b=Math.round(bot(t)); for(let v=a;v<=b;v++){ const f=(v-a)/Math.max(1,b-a),pan=noise(Math.floor(i/5),Math.floor(v/3),seed)*.22-.11,seam=(i%9===0||v===0)?-.16:0; put(u,v,B.map(c=>c*cl(.92-f*.68+pan+seam,.05,1)*k)); if(v===a) put(u,v,B.map(c=>c*1.25*k)); if(noise(i,v,seed+3)>.9&&f>.3&&f<.8&&L>30) put(u,v,noise(i,v,seed+4)>.5?[1,.85,.5]:[.6,.9,1],.95); } if(noise(i,1,seed+7)>.72&&t<.8&&L>40) for(let q=1;q<=1+noise(i,2,seed)*L*.05;q++) put(u,a-q,B.map(c=>c*.6*k)); }
  const tw=(u0,w,hh)=>{ for(let i=0;i<w;i++)for(let v=0;v<hh;v++) if(v<hh*.55||(i>w*.2&&i<w*.75)) put(u0+i,Math.round(top((u0+L/2)/L))-v,B.map(c=>c*(.95-i/w*.4+(v===Math.floor(hh*.5)?.2:0))*k)); for(let i=2;i<w-2;i+=2) put(u0+i,Math.round(top((u0+L/2)/L))-hh*.6|0,[1,.9,.6]); };
  if(L>36) tw(style==='dagger'?-L*.36:-L*.05,L*.14,L*.1); if(style==='fighter'){ for(let i=0;i<L*.45;i++) for(const g of [-1,1]) for(let q=0;q<(L*.45-i)*.7;q++) put(-L*.4+i,g*(h*.4+q),B.map(c=>c*(g<0?.95:.55)*k)); }
  for(let v=-h*.4;v<=h*.35;v++) for(let q=0;q<3;q++) put(-L/2-q,v,mx(Eg,[1,1,1],.65),1); this.glow(X-dir*L/2,Y-L/2*tilt,L*.28,Eg,.55); }
 // Neptune: smooth deep blue, a dark storm with a bright edge, white clouds high up, and thin faint rings.
 neptune({x:X,y:Y,R,tilt=-.42}){ const ct=Math.cos(tilt),st=Math.sin(tilt),n0=Math.hypot(.62,.5,.6),l=[-.62/n0,-.5/n0,.6/n0],AIR=rgb('#5fb4ff'),P=G('#071a52','#123a9c','#2360d6','#3f8cf2','#76bdff','#c4e8ff');
  const rings=(front)=>{ const q=R*2.05; for(let y=Math.floor(Y-q);y<=Y+q;y++)for(let x=Math.floor(X-q);x<=X+q;x++){ const dx=x-X,dy=y-Y,u=dx*ct+dy*st,v=(-dx*st+dy*ct)/.2; if((v>0)!==front)continue; const r=Math.hypot(u,v)/R; let a=r>1.35&&r<1.62?.1:0; for(const [c,w,k] of [[1.42,.016,.4],[1.68,.02,.5],[1.96,.028,.8]]) a=Math.max(a,k*Math.exp(-(((r-c)/w)**2))); if(a>.03) this.over(x,y,[.62,.78,1],a*(!front&&u>0&&u<R*1.4?.35:1)*(.75+.5*vn(Math.atan2(v,u)*3+9,2,6))); } };
  this.glowRim(X,Y,R,AIR,.55,l); rings(false);
  for(let j=-R-1;j<=R+1;j++)for(let i=-R-1;i<=R+1;i++){ const nx=i/R,ny=j/R,d=nx*nx+ny*ny; if(d>1)continue; const nz=Math.sqrt(1-d),a=nx*ct+ny*st,b=-nx*st+ny*ct,lon=Math.atan2(a,nz),lat=Math.asin(cl(b,-1,1)),w=fbm(lon*1.6+3,lat*5,31,4)-.5;
   let v=.5+.13*Math.sin(lat*6+w*2)+.07*Math.sin(lat*15+w*4)+w*.28-Math.abs(lat)*.1; const e=Math.hypot((lon+.3)/1.75,lat-.2)/.17; if(e<1.5) v=e<1?lerp(.06,v,sm(e)*.75):v+(.16*(1.5-e)*2);
   let c=grad(P,v); const wisp=fbm(lon*2.3+w*2+11,lat*17+lon*1.2,44,4), high=Math.exp(-(((lat+.42)/.13)**2))+Math.exp(-(((lat-.42)/.07)**2))*.9+Math.exp(-(((lat-.04)/.05)**2))*.5; c=mx(c,[.93,.98,1],cl((wisp-.5)*5)*cl(high)*.85);
   const lt=cl(Math.max(0,nx*l[0]+ny*l[1]+nz*l[2])*1.3+.02),edge=(1-nz)**3*cl(lt*1.6); c=c.map((q,m)=>q*(lt*1.08+.04)+AIR[m]*edge*.8); this.over(X+i,Y+j,c,d>.965?cl((1-d)/.035):1); } rings(true); }
 canvas(){ const c=new Canvas(W,H),N=13; for(let y=0;y<H;y++)for(let x=0;x<W;x++){ let v=0; const k=Math.exp(-(((x-W/2)/95/K)**4)-(((y-H+258*K)/310/K)**6)); for(let m=0;m<3;m++){ let q=this.d[(y*W+x)*3+m]; q=lerp(q,[.01,.012,.03][m],k*.42); q=q<=0?0:q<.7?q:.7+.3*(1-Math.exp(-(q-.7)/.3)); v=(v<<8)|Math.round(Math.min(N,Math.floor(cl(q)**.9*N+(BAY[(y&3)*4+(x&3)]+.5)/16))/N*255); } c.data[y*W+x]=v; } return c; } }

const s=new Sky('#03030e','#0a0620');
s.nebula(['#2a2a9a','#7a2a9a'],.24,23,100*K,.44);
s.stars(WIDE?3600:1050,5,WIDE?56:24);
s.galaxy({x:X(196),y:Y(365),R:340*K,tilt:.78,rot:-.55,k:1.3,twist:2.6,seed:6,arm:'#5aa0ff',edge:'#a040e0'});
s.neptune({x:Math.round(X(63)),y:Math.round(Y(552)),R:Math.round(47*K)});
s.ship(X(326),Y(580),92*K,-1,{style:'dagger',tilt:.06});
s.ship(X(357),Y(262),22*K,-1,{style:'fighter'});
savePng(new URL(`../art/space${WIDE?'-wide':''}.png`,import.meta.url).pathname,s.canvas(),1);
