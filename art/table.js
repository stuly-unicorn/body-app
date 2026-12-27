// The seven pictures that hover over the table on the main screen: 52 x 48 pixels each, lit from the top left.
import { Canvas, Mask, hex, ramp, mix, noise, curve, blob, ellipse, limb, path, paint } from './pixel.js';

export const W=52, H=48;
const B=(p)=>blob(W,H,p), E=(...a)=>ellipse(W,H,...a), tube=(pts,r1,r2=r1,closed=false)=>{ const c=curve(pts,closed,8), m=new Mask(W,H); c.forEach((p,i)=>{ if(i) limb(W,H,c[i-1],p,r1+(r2-r1)*(i-1)/c.length,r1+(r2-r1)*i/c.length,m); }); return m; };
const stroke=(c,m,pts,f)=>path(curve(pts,false,8),(x,y)=>{ if(!m||m.has(x,y)) f(x,y); });
const dark=(c,x,y,col,a)=>{ if(c.get(x,y)>=0) c.blend(x,y,col,a); };
const shine=(c,m,pts,col,a)=>stroke(c,m,pts,(x,y)=>dark(c,x,y,col,a));

export function drawTableLungs(){ const c=new Canvas(W,H), R=ramp('#4a1430','#8a3352','#b04f68','#cf7180','#e6959a','#f6bcb6','#ffe2d6');
  const right=B([[17,11],[21,15],[22.5,22],[22,29],[21,36],[17,40],[10,43],[4,44],[3,37],[4,28],[7,19],[12,12]]), left=B([[35,11],[31,15],[29.5,21],[30,27],[33.5,31],[33,36],[36,40],[42,43],[48,44],[49,37],[48,28],[45,19],[40,12]]);
  for(const m of [right,left]) paint(c,m,R,{round:8,bias:.02});
  // lobes: a dark groove with a lit lip under it
  const groove=(m,p)=>{ stroke(c,m,p,(x,y)=>{ c.set(x,y,R[1]); }); stroke(c,m,p.map(([x,y])=>[x,y+1]),(x,y)=>dark(c,x,y,R[6],.45)); };
  groove(right,[[7,21],[13,24],[22,25]]); groove(right,[[12,24],[14,31],[20,38]]); groove(left,[[43,17],[40,26],[36,33],[35,39]]);
  // fine air sacs
  for(const m of [right,left]) m.shrink(2).each((x,y)=>{ const n=noise(x,y,3); if(n>.9) dark(c,x,y,R[6],.35); else if(n<.1) dark(c,x,y,R[1],.3); });
  const AIR=ramp('#28506a','#5f93ab','#a9d3df','#e4f6fa','#ffffff');
  const tree=(s)=>{ const X=(x)=>26+s*x; for(const [p,r] of [[[[0,16],[4,20],[8,23]],1.5],[[[6,21],[11,20],[13,16]],.7],[[[8,23],[13,25],[17,24]],.7],[[[8,23],[10,30],[15,35]],.8],[[[10,29],[8,34]],.6],[[[12,32],[18,33]],.6],[[[11,20],[16,19]],.55]]) { const m=tube(p.map(([x,y])=>[X(x),y]),r,r*.7); m.each((x,y)=>{ if(right.has(x,y)||left.has(x,y)||y<23) c.set(x,y,r>1?AIR[3]:mix(c.get(x,y)<0?R[1]:c.get(x,y),AIR[3],.82)); }); } };
  tree(-1); tree(1);
  const wind=tube([[26,2],[26,16]],3); paint(c,wind,AIR,{round:3,bias:.05}); for(let y=2;y<17;y+=3) for(let x=23;x<=28;x++) dark(c,x,y+(x===23||x===28?-1:0),AIR[1],.65);
  shine(c,right,[[7,28],[8,20],[13,14]],0xffffff,.55); shine(c,left,[[35,17],[34,21]],0xffffff,.45); return c; }

export function drawTableBrain(){ const c=new Canvas(W,H), R=ramp('#43163a','#8c3f68','#b75f7e','#d98390','#efa7a4','#fdcbbd','#ffeadd');
  const stem=tube([[29,33],[32,39],[33,46]],4,2.6); paint(c,stem,R.map((v)=>mix(v,hex('#e8b48c'),.25)),{round:4});
  const cer=E(39,35,8.2,6); paint(c,cer,ramp('#43163a','#7c345e','#a14f74','#c26f88','#dc929c','#f2b8b0'),{round:6}); for(let k=-3;k<=3;k++) stroke(c,cer,[[31,35+k*1.7],[38,36+k*2],[47,33+k*1.7]],(x,y)=>dark(c,x,y,hex('#5a2148'),.6));
  const m=B([[14,6],[22,2.6],[32,3],[41,7],[47,14],[49,22],[46,29],[39,31],[33,32],[28,37],[19,38],[13,34],[12,30],[6,28],[3,22],[4,14],[8,9]]); paint(c,m,R,{round:11,bias:.02});
  const S=[[[27,3],[25,9],[28,14],[25,20],[26,25]],[[12,30],[19,27],[27,26],[35,22],[39,23]],[[20,3],[19,9],[22,13],[19,18],[20,23]],[[33,3],[32,9],[35,13],[31,18],[32,22]],[[8,10],[13,12],[14,17],[10,20],[13,25]],[[14,7],[15,11],[19,12]],[[4,19],[8,18],[9,23],[6,27]],[[39,6],[38,12],[42,14],[40,19],[44,21]],[[35,13],[39,14]],[[47,15],[44,17],[46,24]],[[41,24],[40,28],[44,30]],[[17,33],[23,30],[31,30],[36,26]],[[20,37],[25,33],[31,33]],[[14,17],[19,18]],[[25,20],[31,18]],[[13,25],[17,24]],[[24,8],[28,8]],[[43,8],[42,11]],[[20,23],[22,26]],[[9,8],[10,14],[7,15]]];
  for(const p of S){ stroke(c,m,p.map(([x,y])=>[x+1,y+1]),(x,y)=>dark(c,x,y,R[6],.55)); stroke(c,m,p.map(([x,y])=>[x-1,y]),(x,y)=>dark(c,x,y,R[1],.35)); }
  for(const p of S) stroke(c,m,p,(x,y)=>dark(c,x,y,hex('#6a2450'),.85));
  for(const [x,y] of [[11,11],[12,10],[17,6],[18,6],[23,5],[24,5],[7,15],[30,7],[16,14]]) c.set(x,y,0xffffff); return c; }

export function drawTableGut(){ const c=new Canvas(W,H), P=ramp('#4a142a','#93374a','#bd5560','#dd7d78','#f3a596','#ffcdb8','#fff0e0'), L=ramp('#471a3c','#7d3560','#a8507a','#cc7694','#e59fb0','#f9cbd0');
  const food=tube([[31,0],[31,5],[34,9]],2); paint(c,food,P,{round:3});
  // small intestine, drawn back to front
  const loops=[[[15,24],[20,25.5],[26,23],[32,25],[37,24]],[[37,28],[32,29.5],[26,27.5],[20,30],[15,29]],[[15,33],[20,34.5],[26,32],[32,34],[37,33]],[[36,37],[32,38.5],[26,36.5],[21,38.5],[17,37]],[[20,42],[26,41],[33,42]]]; E(26,32,13,11).each((x,y)=>c.set(x,y,P[0]));
  for(const l of loops) paint(c,tube(l,2.3),P,{round:3,bias:-.08}); for(const [a,b] of [[[37,24],[37,28]],[[15,29],[15,33]],[[37,33],[36,37]]]) paint(c,tube([a,[(a[0]+b[0])/2+(a[0]>26?1.4:-1.4),(a[1]+b[1])/2],b],2.2),P,{round:3,bias:-.08,outline:false});
  loops.forEach((l,i)=>{ for(let x=17;x<36;x+=3) { const y=Math.round(l[0][1]+(l.at(-1)[1]-l[0][1])*(x-l[0][0])/(l.at(-1)[0]-l[0][0])); for(let j=0;j<=2;j++) dark(c,x+(i&1),y+j,P[1],.32); } });
  // large intestine: a frame of rounded pouches
  const frame=curve([[9,41],[7,34],[7,26],[9,20],[17,18],[26,20],[35,18.5],[43,19],[45.5,26],[45.5,34],[43,40],[36,44],[29,45]],false,10); let d=0,last=frame[0]; const beads=[frame[0]]; for(const p of frame){ d+=Math.hypot(p[0]-last[0],p[1]-last[1]); last=p; if(d>=4.4){ beads.push(p); d=0; } }
  const all=new Mask(W,H); beads.forEach((p)=>E(p[0],p[1],3.7,3.7).each((x,y)=>all.add(x,y))); all.grow(1).each((x,y)=>c.set(x,y,L[0])); for(const p of beads) { const m=E(p[0],p[1],3.4,3.4); paint(c,m,L,{round:3.4,bias:.05,outline:false}); }
  for(let i=1;i<beads.length;i++){ const [a,b]=[beads[i-1],beads[i]], mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l; for(let k=-3;k<=3;k++) dark(c,Math.round(mx+nx*k-.5),Math.round(my+ny*k-.5),L[1],Math.abs(k)>1?.75:.3); }
  paint(c,tube([[9,42],[11,45]],1.1),L,{round:2});
  const st=B([[33,7],[37,3.5],[43,4],[47,8],[47,14],[43,19],[36,21.5],[28,20],[23,18],[22,15],[25,14],[30,15],[33,13]]); paint(c,st,P,{round:7,bias:.04}); for(const p of [[[37,7],[42,10],[41,15],[36,18]],[[41,6],[45,10],[43,15]],[[35,10],[38,13],[34,17]]]) shine(c,st,p,P[1],.38); shine(c,st,[[35,8],[37,6],[40,5]],0xffffff,.75); shine(c,st,[[25,16],[29,17]],0xffffff,.35); return c; }

// Healthy, fatty, inflamed, scarred, failing: the same path as the large picture.
const LIVER=[ramp('#3a0716','#741627','#9c2532','#bd383a','#d64f45','#e96e58','#ffb596'), ramp('#3f2408','#7a4c16','#a87428','#cb9436','#eab84a','#f6d67c','#fff0b0'), ramp('#3a0c0a','#701812','#96201a','#c23c1a','#e2581e','#f4843a','#ffb458'),
  ramp('#241620','#42303a','#584148','#765a60','#94787a','#b49c98','#d8c4bc'), ramp('#1a1118','#231820','#2a1d25','#372831','#44333c','#564249','#6a565e')];
function liverColors(part){ const v=Math.min(1.3,part)*3.2>3?3+Math.min(1,(part-0.94)*4):Math.max(0,part)*3.2, a=Math.min(3,Math.floor(v)), t=v-a; return LIVER[a].map((c,i)=>mix(c,LIVER[a+1][i],t)); }

export function drawTableLiver(part = 0) { const c=new Canvas(W,H), R=liverColors(part), old=Math.min(1,Math.max(0,part));
  const gall=B([[17,32],[21,31],[24,35],[23,41],[19,44],[15,41],[15,36]]); 
  const m=B([[4,16],[8,9],[16,5.5],[25,6],[33,8],[42,9],[49,12],[50,15],[45,20],[38,25],[31,29],[25,33],[19,37],[11,39],[5,36],[2.5,28]]);
  const V=ramp('#123a5c','#2d7fae','#62bfe2','#c4f1ff').map((v)=>mix(v,hex('#5a4a52'),old*.7)), O=ramp('#5a1020','#c23a3a','#f58a70'); 
  paint(c,tube([[27,28],[29,36],[28,46]],1.8),V,{round:2}); paint(c,tube([[31,27],[33,35],[34,46]],1.3),O,{round:2}); paint(c,gall,ramp('#1d3a18','#3f7a30','#62a53e','#92cc58','#c9ee8c','#f4ffd0').map((v)=>mix(v,hex('#4a4428'),old*.6)),{round:5}); paint(c,tube([[22,33],[26,37],[28,40]],.8),ramp('#1d3a18','#62a53e','#92cc58'),{round:1});
  paint(c,m,R,{round:13,bias:-.03});
  m.shrink(2).each((x,y)=>{ const n=noise(x,y,8); if(n>.93) dark(c,x,y,R[6],.28); else if(n<.07) dark(c,x,y,R[1],.28); });
  stroke(c,m,[[31,8],[29,15],[30,22],[28,30]],(x,y)=>dark(c,x,y,R[0],.8)); stroke(c,m,[[32,9],[30,15],[31,22],[29,30]],(x,y)=>dark(c,x,y,R[6],.5)); stroke(c,m,[[6,33],[12,32],[18,28],[27,28]],(x,y)=>dark(c,x,y,R[1],.55));
  const vein=(p,a)=>{ stroke(c,m,p.map(([x,y])=>[x+1,y+1]),(x,y)=>dark(c,x,y,R[0],.4)); stroke(c,m,p,(x,y)=>dark(c,x,y,V[2],a)); };
  vein([[27,30],[24,24],[18,20],[11,18]],.95); vein([[26,30],[23,24],[18,21]],.7); vein([[20,21],[17,15],[14,12]],.8); vein([[24,24],[24,17],[21,12]],.75); vein([[20,21],[14,24],[8,25]],.75); vein([[13,24],[11,29]],.55); vein([[12,18],[8,15]],.6); vein([[27,28],[34,22],[41,17]],.85); vein([[35,21],[35,15],[37,12]],.65); vein([[39,18],[44,17]],.5);
  shine(c,m,[[6,19],[9,12],[16,8],[22,8]],0xffffff,.7*(1-old*.8)); shine(c,m,[[8,17],[10,13],[14,10]],0xffffff,.4*(1-old*.8)); shine(c,m,[[35,10],[41,11],[45,13]],0xffffff,.45*(1-old*.8)); return c; }

export function drawTableSports(){ const c=new Canvas(W,H), G=ramp('#3f2206','#7d4a0c','#ad7212','#d99b1e','#f4c23c','#ffe27a','#fffbe0');
  const gold=(x0,x1,y,k=0)=>{ const m=(x0+x1)/2,r=(x1-x0)/2+.01; for(let x=Math.round(x0);x<=Math.round(x1);x++){ const u=(x-m)/r; let l=.62-u*.36-(Math.abs(u)**4)*.18+k; if(Math.abs(u+.52)<.1) l=1.02; if(Math.abs(u-.74)<.07) l+=.2; const f=Math.max(0,Math.min(.999,l))*6, q=Math.floor(f+([[.0,.5],[.75,.25]][y&1][x&1]-.38)*.9); c.set(x,y,G[1+Math.max(0,Math.min(5,q))]); } };
  for(const s of [-1,1]){ const X=(x)=>25.5+s*x, h=tube([[14,9],[21,8],[23,13],[20,20],[11,24]].map(([x,y])=>[X(x),y]),1.7,1.3); paint(c,h,G,{round:2.4,bias:s<0?.05:-.08}); }
  const wAt=(y)=>y<8?15.5:15.5*Math.sqrt(Math.max(.03,1-((y-8)/22.5)**2.3)); const rows=[]; for(let y=5;y<=29;y++) rows.push([y,Math.max(2.6,wAt(y))]); for(const [y,w] of [[30,2.3],[31,3.6],[32,2.4],[33,2.2],[34,2.6],[35,3.6],[36,5.5],[37,7.5]]) rows.push([y,w]);
  for(const [y,w] of rows) for(let j=-1;j<=1;j++) for(let x=Math.round(25.5-w)-1;x<=Math.round(25.5+w)+1;x++) if(c.get(x,y+j)<0||j===0) c.set(x,y+j,G[0]); for(const [y,w] of rows) gold(25.5-w,25.5+w,y,y>24&&y<30?-.12:0);
  const rim=E(26,5.5,16.5,3), hole=E(26,5.4,14.2,1.8); rim.grow(1).minus(rim).each((x,y)=>{ if(y<6) c.set(x,y,G[0]); }); rim.each((x,y)=>c.set(x,y,x<18?G[6]:x<34?G[5]:G[4])); hole.each((x,y)=>c.set(x,y,y<5?G[1]:G[2])); for(let x=10;x<42;x++) dark(c,x,9,G[1],.45);
  const star=[]; for(let i=0;i<10;i++){ const r=i&1?2.9:6.6,a=-Math.PI/2+i*Math.PI/5; star.push([26+r*Math.cos(a),17+r*Math.sin(a)]); } const sm=new Mask(W,H); for(let y=0;y<H;y++)for(let x=0;x<W;x++){ let ins=false; for(let i=0,j=9;i<10;j=i++){ const [a,b]=star[i],[d,e]=star[j]; if((b>y+.5)!==(e>y+.5)&&x+.5<(d-a)*(y+.5-b)/(e-b)+a) ins=!ins; } if(ins) sm.add(x,y); } sm.grow(1).minus(sm).each((x,y)=>c.set(x,y,G[1])); sm.each((x,y)=>c.set(x,y,x+y<43?0xffffff:x<27?hex('#fff3c4'):hex('#ffe08a')));
  const D=ramp('#160d16','#33202e','#4d3344','#6b4a5c','#8e6a7c'); for(const [y0,y1,w] of [[38,40,10],[41,46,13]]) for(let y=y0;y<=y1;y++) for(let x=26-w;x<26+w;x++) c.set(x,y,x===26-w||x===25+w||y===46?D[0]:y===y0?D[4]:x<22?D[3]:x<32?D[2]:D[1]);
  for(let y=42;y<=44;y++) for(let x=18;x<34;x++) c.set(x,y,y===42?G[5]:y===44?G[2]:G[4]); for(const x of [20,21,23,24,26,28,29,31]) c.set(x,43,G[1]);
  for(const [x,y,r] of [[12,12,2]]) for(let k=-r;k<=r;k++){ c.set(x+k,y,0xffffff); c.set(x,y+k,0xffffff); } return c; }

// Two kidneys with their pipes: scarred and gray at -1, healthy at 0, gold, crystal and blue at 1.
export function drawTableKidneys(part = 0) { const c=new Canvas(W,H), bad=Math.min(1,Math.max(0,-part)), good=Math.min(1,Math.max(0,part)), to=(a,b,k)=>a.map((v,i)=>mix(v,b[Math.min(i,b.length-1)],k));
  const SHELL=to(to(ramp('#3a0a14','#74202c','#a83c3c','#d2604e','#ec8c6a','#fabc96','#ffe8d4'),ramp('#30060a','#7c1a18','#b83a28','#dc5a34','#f4864e','#ffb880','#ffe8c0'),Math.min(1,bad*2)),ramp('#1c141c','#33272f','#4e4048','#6c5c62','#8c7a7c','#aa9a98','#ccc0ba'),Math.max(0,bad*2-1));
  const CONE=to(to(ramp('#4a0a18','#8c2030','#c04048','#ea8078'),ramp('#0a3a5c','#1a86b0','#4ad0ee','#d8fcff'),Math.min(1,Math.max(0,good*3-1))),ramp('#1c141c','#40343c','#5c4e54','#82727a'),bad), WATER=to(to(ramp('#8a5c10','#e2b43c','#fff0a8'),ramp('#127ea6','#3cd4f4','#e0fcff'),Math.min(1,good*3.4)),ramp('#2c1c0a','#5e4218','#8e6c34'),bad), GOLD=ramp('#6a4410','#d89a2c','#ffd860','#fff6c8');
  const RED=ramp('#5a1020','#c23a3a','#f58a70').map((v)=>mix(v,hex('#5a4a52'),bad*.6)), BLUE=ramp('#123a5c','#2d6fae','#72b2f2').map((v)=>mix(v,hex('#5a4a52'),bad*.6));
  paint(c,tube([[24,0],[24,47]],1.9),BLUE,{round:2}); paint(c,tube([[28,0],[28,47]],1.9),RED,{round:2});
  for(const s of [-1,1]) { const X=(x)=>26+s*(26-x), low=s>0?0:2, P2=(p)=>p.map(([x,y])=>[X(x),y+low]);
    paint(c,tube(P2([[18,17],[24,16]]),1.4),RED,{round:1}); paint(c,tube(P2([[18,21],[24,20]]),1.4),BLUE,{round:1});
    const m=B(P2([[9,4],[15,4.5],[19,9],[19,14],[16,18],[15,20],[16.5,22.5],[20,27],[19.5,33],[15,37],[9,37],[4,32],[1.5,24],[1.5,15],[4.5,7.5]])); paint(c,m,SHELL,{round:7,bias:.02});
    const inner=m.shrink(3); inner.each((x,y)=>dark(c,x,y,SHELL[1],.35));
    const hub=[X(14.5),20.5+low]; for(const [x,y] of [[10.5,8.5],[6,14],[4.6,20.5],[6,27],[10.5,32.5],[15.5,31.5],[15,9]]) { const e=[X(x),y+low], dx=e[0]-hub[0], dy=e[1]-hub[1], l=Math.hypot(dx,dy), cone=B([[hub[0]+dx*.3,hub[1]+dy*.3],[e[0]-dy/l*2.6,e[1]+dx/l*2.6],[e[0]+dx/l,e[1]+dy/l],[e[0]+dy/l*2.6,e[1]-dx/l*2.6]]).and(m.shrink(2)); paint(c,cone,CONE,{round:3,bias:.05}); }
    paint(c,tube(P2([[14,14],[14.5,20.5],[14,27]]),1.3,1.3),WATER,{round:2,bias:.1}); paint(c,tube(P2([[14.5,20.5],[19,23],[21.5,29],[21,38],[23,46]]),2.1,1.3),WATER,{round:2,bias:.06});
    if(good>.02) m.shrink(1).minus(m.shrink(2)).each((x,y)=>{ if((x*3+y*2)%5===0) c.set(x,y,GOLD[2+(y<18)]); });
    if(good>.68) { const ring=m.minus(m.shrink(2)); ring.each((x,y)=>{ if(s*(x-26)>13||y>33+low||y<7+low) c.set(x,y,ramp('#4a5668','#8c9cb0','#ccd8e6','#ffffff')[y<14?3:y<22?2:y<31?1:0]); }); }
    if(bad>.15) [[8,11],[12,26],[6,22],[9,31],[11,16],[5,17],[15,33],[13,9]].forEach(([x,y],i)=>{ if(bad*8>i) { const q=X(x); c.set(q,y+low,0xffffff); c.set(q+1,y+low,hex('#cfdcf0')); c.set(q,y+low+1,hex('#cfdcf0')); c.set(q+1,y+low+1,hex('#8494b4')); } });
    shine(c,m,P2([[4,22],[4,15],[7,9]]),0xffffff,bad>.5?.15:.5); }
  return c; }

// The heart from the front. Plaque turns its arteries yellow, and at the end the tip goes dark.
export function drawTableHeart(part = 0) { const c=new Canvas(W,H), bad=Math.min(1,Math.max(0,part)), R=ramp('#3a0812','#7a1a28','#a82a34','#cc4242','#e8685c','#fb9c84','#ffdccc').map((v)=>mix(v,hex('#6a5260'),bad*.35)), A=ramp('#3a1024','#742c40','#a04a56','#c87070','#eaa496'), O=ramp('#5a1020','#a82430','#dc4a40','#ff8a70','#ffd0bc'), V=ramp('#123064','#2d5cae','#5c8cde','#9cc4f8','#e0f0ff');
  paint(c,tube([[12,0],[13,8],[14,20]],3),V,{round:3}); paint(c,tube([[14,30],[15,47]],2.6),V,{round:3}); paint(c,tube([[33,16],[43,13]],1.6),V,{round:2}); for(const y of [19,23]) paint(c,tube([[36,y],[45,y-1]],1.2),O,{round:2});
  for(const [a,b,x] of [[20,18,.0],[25,25,.0],[30,32,.0]]) paint(c,tube([[a,7],[b,x]],1.4),O,{round:2}); paint(c,tube([[22,22],[19,12],[23,6],[30,6],[35,12],[36,20]],3.6,2.8),O,{round:4});
  paint(c,B([[11,17],[17,16],[21,21],[19,29],[15,36],[10,33],[7,26],[8,20]]),A,{round:6});
  const m=B([[18,24],[25,19],[34,18],[41,22],[44,30],[43,39],[38,45],[32,46],[22,42],[14,36],[13,30]]); paint(c,m,R,{round:12,bias:-.02}); m.shrink(1).each((x,y)=>{ const n=noise(x+y,y,9); if(n>.86) dark(c,x,y,R[6],.2); else if(n<.12) dark(c,x,y,R[1],.3); });
  paint(c,tube([[28,24],[28,17],[33,12]],3.2,2.6),V,{round:4}); paint(c,B([[35,16],[40,16],[41,20],[37,22],[34,20]]),A,{round:3});
  if(bad>.6) m.each((x,y)=>{ const k=Math.min(1,(bad-.6)*2.5)*Math.max(0,Math.min(1,(x+y-68)/10)); if(k) dark(c,x,y,hex('#2a1c2c'),k*.75); });
  const line=(p,k,s=1)=>{ stroke(c,m,p.map(([x,y])=>[x+1,y]),(x,y)=>dark(c,x,y,R[0],.45)); let i=0; stroke(c,m,p,(x,y)=>{ const fat=noise(i++>>1,s,12)<bad*1.15; dark(c,x,y,fat?hex(i%3?'#f0c850':'#fff0b0'):O[3],k); if(fat&&bad>.3) dark(c,x-1,y,hex('#d8a838'),k*.8); }); };
  line([[31,20],[33,27],[36,35],[38,43]],1,1); line([[23,22],[18,26],[15,32],[17,37]],1,2); line([[33,26],[38,29],[41,34]],.85,3); line([[35,32],[39,37]],.75,4); line([[33,28],[28,31],[25,35]],.7,5); line([[17,36],[24,40],[31,43]],.8,6);
  shine(c,m,[[20,28],[23,24],[28,24]],0xffffff,.45*(1-bad*.8)); return c; }
