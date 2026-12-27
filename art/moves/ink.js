// Draws a 3D shape like an ink plate: outlines where one part ends, thin lines along the fibers. One drawing surface serves both kinds:
// the moving figure gets heat colors between two scan lines, a joint close-up (cam.tone) gets its chosen side in one color.
import { V } from './geometry.js';

function make() {
  const c = document.createElement('canvas'), gl = c.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: false }); if (!gl) throw Error('This browser has no WebGL 2');
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, '#version 300 es\nprecision highp float;precision highp int;' + s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); return p; };
  const A = prog(`layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec4 k;uniform vec4 cam;uniform vec3 mid;uniform float asp;out vec3 N;out vec2 F;flat out vec2 I;out float D;
    void main(){vec3 q=p-mid;float sy=sin(cam.x),cy=cos(cam.x),sp=sin(cam.y),cp=cos(cam.y);vec3 a=vec3(q.x*cy-q.z*sy,q.y,q.x*sy+q.z*cy);vec3 v=vec3(a.x,a.y*cp-a.z*sp,a.y*sp+a.z*cp);vec3 m=vec3(n.x*cy-n.z*sy,n.y,n.x*sy+n.z*cy);N=vec3(m.x,m.y*cp-m.z*sp,m.y*sp+m.z*cp);
    D=v.z;I=k.xy;F=k.zw;gl_Position=vec4(v.x/cam.z/asp,v.y/cam.z,-v.z/250.,1.);}`,
  `in vec3 N;in vec2 F;flat in vec2 I;in float D;layout(location=0) out vec4 a;layout(location=1) out vec4 b;
    void main(){vec3 n=normalize(N);if(n.z<0.)n=-n;float w=max(fwidth(F.y),1e-4),g=abs(fract(F.y*1.5)-.5)/1.5;float hatch=F.y==0.||w>.35?0.:1.-smoothstep(.0,w*1.3,.3333-g);
    a=vec4(I.x/255.,I.y/255.,F.x<0.?0.:clamp(F.x,.02,1.),hatch);float d=clamp((D+125.)/250.,0.,1.)*255.;b=vec4(n.xy*.5+.5,floor(d)/255.,fract(d));}`);
  const Q = prog(`void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`,
  `uniform sampler2D a,b;uniform vec2 scan;uniform vec3 tone;uniform float px;out vec4 o;
    float dep(vec4 t){return (t.b*255.+t.a)/255.*250.;}
    vec3 heat(float t){vec3 c0=vec3(.10,.30,.95),c1=vec3(.10,.72,.93),c2=vec3(.25,.85,.35),c3=vec3(.98,.85,.10),c4=vec3(.96,.22,.10);t=clamp(t,0.,1.)*4.;return t<1.?mix(c0,c1,t):t<2.?mix(c1,c2,t-1.):t<3.?mix(c2,c3,t-2.):mix(c3,c4,t-3.);}
    void main(){ivec2 s=textureSize(a,0),c=ivec2(gl_FragCoord.xy);vec4 t=texelFetch(a,c,0),u=texelFetch(b,c,0);float d=dep(u);bool bg=t.r==0.;float line=0.,occ=0.,big=0.;
      for(int i=0;i<8;i++){float g=float(i)*.7854;vec2 e=vec2(cos(g),sin(g));ivec2 q=clamp(c+ivec2(round(e*px)),ivec2(0),s-1);vec4 t2=texelFetch(a,q,0);float d2=dep(texelFetch(b,q,0));
        if((t2.r==0.)!=bg)big+=1.;else if(!bg){if(abs(t2.r-t.r)>.001)line=max(line,abs(d2-d)>2.5?.95:.62);else if(abs(d2-d)>2.2&&t.r<.82)line=max(line,1.);else if(abs(t2.g-t.g)>.001)line=max(line,.5);}
        if(!bg)for(int k=1;k<4;k++){ivec2 r=clamp(c+ivec2(e*px*float(k)*3.),ivec2(0),s-1);float d3=dep(texelFetch(b,r,0));if(texelFetch(a,r,0).r>0.)occ+=smoothstep(.6,5.,d3-d)*(1.-smoothstep(14.,30.,d3-d));}}
      line=max(line,min(1.,big*.5));vec3 ink=vec3(.10,.10,.11);
      if(bg){o=vec4(ink,line);return;}
      vec3 n=vec3(u.rg*2.-1.,0.);n.z=sqrt(max(0.,1.-dot(n.xy,n.xy)));float l=clamp(dot(n,normalize(vec3(-.35,.55,.8))),0.,1.);occ/=24.;
      vec3 paper=mix(vec3(.66,.67,.60),vec3(.975,.972,.915),smoothstep(.15,.85,l))*(1.-occ*.75);float y=1.-gl_FragCoord.y/float(s.y);bool hot=t.b>0.&&y>scan.x&&y<scan.y;
      if(tone.r>=0.){if(!hot||t.b<.3){vec3 k=t.b<.05?vec3(1.):t.b<.15?vec3(.97,.80,.74):vec3(.80,.88,.93);o=vec4(mix(paper*k,ink,max(line,t.a*(.16+.24*(1.-l)))),1.);return;}{vec3 h=tone*(.86+.3*l);paper=h*(.78+.3*l)*(1.-occ*.4);o=vec4(mix(paper,ink,max(line*.75,t.a*.22)),1.);}return;} // a close-up: pale colors for each kind of tissue, one strong color for the chosen side
      if(hot){vec3 h=heat((t.b-.1)/.85+.10*(l-.5));paper=h*(.78+.3*l)*(1.-occ*.4);o=vec4(mix(paper,ink,max(line*.6,t.a*.10)),1.);}
      else o=vec4(mix(paper,ink,max(line,t.a*(.20+.30*(1.-l)))),1.);}`);
  const vb = gl.createBuffer(), ib = gl.createBuffer(), va = gl.createVertexArray(), empty = gl.createVertexArray(), fb = gl.createFramebuffer(), tex = [gl.createTexture(), gl.createTexture()], rb = gl.createRenderbuffer(); let size = [0, 0];
  gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb); [[3, 0], [3, 12], [4, 24]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bindVertexArray(null);
  const u = (p, n) => gl.getUniformLocation(p, n);
  function fit(w, h) { if (size[0] === w && size[1] === h) return; size = [w, h]; c.width = w; c.height = h; gl.bindFramebuffer(gl.FRAMEBUFFER, fb); tex.forEach((t, i) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0); }); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); }
  return {
    canvas: c, lost: () => gl.isContextLost(),
    // cam: { yaw, pitch, mid, half } in degrees and centimeters; scan: from and to, 0 = top, 1 = bottom
    draw(mesh, cam, scan, w, h) {
      fit(w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, w, h); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(A);
      gl.uniform4f(u(A, 'cam'), cam.yaw * Math.PI / 180, cam.pitch * Math.PI / 180, cam.half, 0); gl.uniform3f(u(A, 'mid'), ...cam.mid); gl.uniform1f(u(A, 'asp'), w / h);
      gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, mesh.v.subarray(0, mesh.n * 10), gl.DYNAMIC_DRAW); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.i, gl.DYNAMIC_DRAW); gl.drawElements(gl.TRIANGLES, mesh.i.length, gl.UNSIGNED_INT, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.DEPTH_TEST); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(Q); gl.bindVertexArray(empty); tex.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.uniform1i(u(Q, 'a'), 0); gl.uniform1i(u(Q, 'b'), 1); gl.uniform2f(u(Q, 'scan'), ...scan); gl.uniform3f(u(Q, 'tone'), ...(cam.tone ?? [-1, 0, 0])); gl.uniform1f(u(Q, 'px'), Math.max(1, h / 760)); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.activeTexture(gl.TEXTURE0);
    },
  };
}

// Phones may take the graphics chip away from an app in the background. Then the next picture starts a new surface.
let live = null;
const on = () => (live && !live.lost() ? live : (live = make()));
export const Ink = {
  get canvas() { return on().canvas; },
  draw: (...a) => on().draw(...a),
  // where a point lands on the picture, 0 to 1
  spot(cam, q, w, h) { const r = Math.PI / 180, d = V.sub(q, cam.mid), sy = Math.sin(cam.yaw * r), cy = Math.cos(cam.yaw * r), sp = Math.sin(cam.pitch * r), cp = Math.cos(cam.pitch * r), x = d[0] * cy - d[2] * sy, z = d[0] * sy + d[2] * cy, y = d[1] * cp - z * sp; return [0.5 + x / cam.half / (w / h) / 2, 0.5 - y / cam.half / 2, d[1] * sp + z * cp]; },
};
