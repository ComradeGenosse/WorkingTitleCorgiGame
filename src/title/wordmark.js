// Lays the golden title over the picture: letters, infinity and flourishes (letters.js) in lit gold, the black of Nadir and the gold of Zenith winding through them, dust, mist.
// A canvas of its own with its own small WebGL context, so that it stays sharp whatever size the world behind it is drawn at, and can be saved as a picture with nothing behind it.
import { SHEET, sheets, smooth, across, RIBBON, DARK, SMOKE, GOLD, STARS, BERRIES } from './letters.js'; import { PLATE, fit } from './plate.js';
const HEAD = `#version 300 es
precision highp float;
uniform vec4 uFit; uniform vec2 uRes; uniform float uT, uIn, uPart;
float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y); }
float fb(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*n2(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.; a*=.5; } return s/.9375; }
vec4 onto(vec2 p){ vec2 q=(p*uFit.x+uFit.yz)/uRes*2.-1.; return vec4(q.x,-q.y,0,1); }
`;
const FULL = HEAD + 'out vec2 uv; void main(){ uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(uv*2.-1.,0,1); }';
const BLUR = HEAD + 'in vec2 uv; uniform sampler2D a; uniform vec2 d; uniform float s; out vec4 o; void main(){ vec4 c=vec4(0); float w=0.; for(int i=-10;i<=10;i++){ float x=float(i)*.3; float k=exp(-.5*x*x); c+=texture(a,uv+d*x*s)*k; w+=k; } o=c/w; }';
/* mist low on the right and left, a breath of light where the infinity hangs */
const VEIL = HEAD + `in vec2 uv; out vec4 o; void main(){ vec2 p=(vec2(uv.x,1.-uv.y)*uRes-uFit.yz)/uFit.x; float t=uT;
 float a=fb(p*vec2(.0052,.0095)+vec2(-t*.011,t*.004)+fb(p*.006+vec2(t*.008,3.))*1.3); float r=smoothstep(820.,1180.,p.x)*smoothstep(560.,700.,p.y); float l=smoothstep(110.,-20.,p.x)*smoothstep(400.,470.,p.y)*smoothstep(590.,520.,p.y);
 float m=(r*.95+l*.55)*smoothstep(.34,.70,a); vec3 c=vec3(.118,.158,.190)*m; float A=m;
 float low=smoothstep(600.,756.,p.y)*.42; c*=1.-low*.4; A=A+(1.-A)*low; c+=vec3(.010,.018,.022)*low;
 vec2 q=p-vec2(672.,258.); float g=exp(-dot(q*vec2(.55,1.),q*vec2(.55,1.))/5200.); c+=(vec3(.50,.33,.115)*g*.50+vec3(.30,.19,.07)*exp(-length(q*vec2(.42,1.))/80.)*.34)*(.94+.06*sin(t*.9)); o=vec4(c,A)*uIn; }`;
const TITLE_VS = HEAD + `uniform vec4 uSheet; out vec2 uv; out vec2 p; void main(){ uv=vec2(gl_VertexID&1,gl_VertexID>>1); p=uSheet.xy+uv*uSheet.zw; gl_Position=onto(p); }`;
const TITLE = HEAD + `in vec2 uv; in vec2 p; uniform sampler2D one,two,b1,b2,b3; out vec4 o;
void main(){ vec4 m=texture(one,uv),c2=texture(two,uv),s=texture(b1,uv),w=texture(b2,uv),v=texture(b3,uv); float t=uT; vec2 px=1./vec2(textureSize(b2,0));
 vec2 gr=vec2(texture(b1,uv+vec2(px.x*.5,0)).r-texture(b1,uv-vec2(px.x*.5,0)).r,texture(b1,uv+vec2(0,px.y*.5)).r-texture(b1,uv-vec2(0,px.y*.5)).r); float bev=dot(gr,normalize(vec2(.5,1.)));
 vec2 q=p-vec2(672.,262.); float near=exp(-dot(q,q)/14000.); float shine=exp(-pow((p.x+p.y*.45-mod(t*95.,2600.)+200.)/46.,2.)); float br=.97+.03*sin(t*.8+p.x*.01);
 float mot=fb(p*.13+3.)*.55+fb(p*.55)*.45; float fine=n2(p*1.9)*.6+n2(p*3.7)*.4;
 /* letters: a bright thin rim, old mottled gold inside, lightest through the middle */
 float e=clamp((s.r-.5)*2.,0.,1.); float rim=1.-smoothstep(.30,.92,e); float y=p.y; float mid=smoothstep(128.,168.,y)*smoothstep(214.,178.,y); mid=max(mid,.55*smoothstep(226.,240.,y)*smoothstep(290.,262.,y)); float k=clamp(mid*.98+(mot-.5)*.85+(fine-.5)*.20+.17,0.,1.);
 vec3 g=mix(vec3(.665,.455,.235),vec3(.850,.665,.385),smoothstep(0.,.5,k)); g=mix(g,vec3(1.,.925,.660),smoothstep(.45,1.,k)); g*=.93+.14*fine; g+=bev*vec3(.55,.42,.22)*1.2; g=mix(g,vec3(1.,.950,.760),rim*.96); g+=shine*vec3(.30,.24,.13);
 g=mix(g,vec3(.105,.060,.030),c2.r*.93); float L=m.r; vec3 C=g*br*L; float A=L;
 /* the infinity: two bright edges and glowing glass between, brightest where it crosses itself */
 float ei=clamp((s.b-.5)*2.,0.,1.); float ri=1.-smoothstep(.12,.72,ei); float str=.5+.5*sin((p.y-p.x*.15)*1.5+mot*9.); float hot=exp(-pow((q.y+q.x*.50)/16.,2.))*exp(-pow(q.x/80.,2.)); vec3 I=mix(vec3(.560,.405,.200)*(.50+.45*str),vec3(1.,.890,.600),ri*.85)*(.80+.35*near); I=mix(I,vec3(1.,.950,.680),hot*.92); float ia=m.b*mix(.10,.55,hot); ia*=1.-A; C+=I*ia; A+=ia;
 /* flourishes and leaves: older gold, darker towards the ends */
 float ev=clamp((s.g-.45)*1.9,0.,1.); float rv=1.-smoothstep(.10,.85,ev); float age=clamp(.66+.5*exp(-dot(q*vec2(.5,1.),q*vec2(.5,1.))/16000.)+.25*(mot-.5),0.,1.2); vec3 V=mix(vec3(.420,.335,.205)*(.62+.7*mot),vec3(.960,.830,.590),max(rv*.85,c2.g*.60))*age; V+=shine*.16; float va=m.g*.96*(1.-A); C+=V*va; A+=va;
 float be=c2.b; C=mix(C,vec3(1.,.95,.76),be); A=max(A,be);
 /* and what they give off */
 float out_=1.-m.r*.85; vec3 G=vec3(1.,.610,.180)*(w.r*.74+w.b*.30+w.g*.12)*out_*br+vec3(.760,.470,.170)*(v.r*.42+v.b*.44+v.g*.10)*out_*br; G*=.80; float dim=clamp(v.r*.9+v.b*.5,0.,1.)*.30*(1.-A); o=vec4(C+G,A+dim)*uIn; }`;
const WAY_VS = HEAD + `layout(location=0) in vec4 a; layout(location=1) in vec4 b; layout(location=2) in vec4 c; out vec4 v; out vec4 d; out vec2 p;
/* a: place, way along, side; b: across x y, half width, half width with its halo; c: kind, number, how long, how deep */
void main(){ float hz=c.x<.5?1.7:c.x<1.5?.35:c.x<2.5?7.:c.x<3.5?3.2:0.; float end=smoothstep(0.,.22,a.z/c.z)*smoothstep(1.,.78,a.z/c.z); float s=a.z; float sway=(sin(s*.021-uT*.55+c.y*2.1)+.5*sin(s*.047-uT*.83+c.y))*hz*end; p=a.xy+b.xy*(a.w*b.w+sway); v=vec4(s,a.w*b.w/max(b.z,.01),b.z,a.w); d=c; gl_Position=onto(p); }`;
const WAY = HEAD + `in vec4 v; in vec4 d; in vec2 p; out vec4 o; void main(){ float s=v.x,x=v.y,hw=v.z,t=uT; float k=d.x; float u=s/d.z; float ends=smoothstep(0.,.10,u)*smoothstep(1.,.90,u);
 if(k<1.5){ /* black: strands that run along it and slip past one another */
  float wrap=sin(s*.030-t*.35+d.y)*.35; float st=n2(vec2((x+wrap)*hw*.55+d.y*9.,s*.018-t*.10)); float fi=n2(vec2((x-wrap)*hw*1.3+40.,s*.03-t*.16)); float body=smoothstep(1.04,k<.5?.30:.2,abs(x)+(st-.5)*.60*step(k,.5)); float a=body*mix(.72,1.,smoothstep(.25,.6,st))*ends; if(k>.5) a=max(a,body*.95*ends);
  float line=0.; for(int i=0;i<4;i++){ float j=float(i); float q=x-.86*sin(s*(.011+.004*j)+d.y*1.7+j*1.9+t*(.10+.04*j)); line+=exp(-pow(q*hw/.55,2.))*(.34+.30*fi); } vec3 c=vec3(.016,.014,.018)+line*vec3(.43,.355,.250)*step(k,.5); o=vec4(c*a,a*.97)*uIn; return; }
 if(k>3.5){ /* the infinity: glass between two bright edges, with strands in it, burning where it crosses itself */
  vec2 q=p-vec2(672.,262.); float hot=exp(-pow((q.y+q.x*.50)/15.,2.))*exp(-pow(q.x/85.,2.)); float aa=.9/hw; float edge=exp(-pow((abs(x)-1.+1.1*aa)/aa,2.)); float l=0.; for(int i=0;i<3;i++){ float j=float(i); float y=x-.62*sin(s*(.0085+.004*j)+j*2.2+t*.08); l+=exp(-pow(y*hw/.8,2.))*(.35+.5*n2(vec2(s*.03-t*.3,j*7.))); } float in_=smoothstep(1.,1.-aa*1.5,abs(x)); float gr=fb(vec2(x*hw*.5,s*.05)); float a=in_*(.20+.16*gr)+edge*.80+l*.42*in_; a=max(a,hot*in_*(.86+.14*gr)); a=min(a,1.)*(.80+.20*sin(s*.012-t*.5)); vec3 c=mix(vec3(.800,.600,.310),vec3(1.,.900,.610),clamp(edge*.8+l*.5+hot,0.,1.)); c=mix(c,vec3(1.,.960,.740),hot*.85); o=vec4(c*a,a)*uIn; return; }
 if(k<2.5){ /* smoke */
  float w=fb(vec2(x*1.5+d.y*5.,s*.008-t*.022)); float st=fb(vec2((x+.35*sin(s*.012+d.y))*4.2+d.y*3.,s*.0055-t*.03)); float a=pow(max(0.,1.-x*x),1.3)*(smoothstep(.34,.66,st)*.80+.35*w)*sin(3.14159*u)*1.05; vec3 c=mix(vec3(.170,.185,.220),vec3(.380,.305,.215),smoothstep(.45,.75,st)*.8); float dark=smoothstep(.55,.30,st)*.35*pow(max(0.,1.-x*x),2.)*sin(3.14159*u); o=vec4(c*a,min(1.,a*.75+dark))*uIn; return; }
 /* gold, like a thread with light around it, and light running along it */
 float core=smoothstep(1.,.35,abs(x)); float halo=exp(-x*x*.11)*smoothstep(1.,.6,abs(v.w)); float run=.55+.45*n2(vec2(s*.035-t*.55,d.y*7.)); float a=(core*.50+halo*.19)*run*sin(3.14159*min(1.,max(0.,u)))*d.w; o=vec4(vec3(.960,.720,.370)*a,a*.20)*uIn; }`;
const DOT_VS = HEAD + `layout(location=0) in vec4 a; layout(location=1) in vec4 b; out vec2 q; out vec4 w; /* a: place, reach x y; b: kind, number, brightness, how far it drifts */
void main(){ vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; float s=b.y*6.2832; vec2 m=vec2(sin(uT*.13+s*3.)+.6*sin(uT*.31+s*7.),cos(uT*.11+s*5.)+.5*sin(uT*.27+s*2.))*b.w; float tw=b.x>.5?1.+.05*sin(uT*1.3+s):1.; q=c; w=vec4(b.x,b.z*(b.x>.5?.94+.06*sin(uT*1.7+s):.55+.45*sin(uT*(.6+1.3*fract(b.y*7.))+s)),a.zw); gl_Position=onto(a.xy+m+c*a.zw*tw*(b.x>.5?1.7:3.4)); }`;
const DOT = HEAD + `in vec2 q; in vec4 w; out vec4 o; void main(){ if(w.x<.5){ float r=length(q)*3.4; float a=(smoothstep(1.,.15,r)+.42*exp(-r*r*.36))*w.y*smoothstep(1.,.6,length(q)); o=vec4(mix(vec3(1.,.66,.26),vec3(1.,.92,.70),smoothstep(1.2,.2,r))*a,a*.4)*uIn; return; }
 vec2 x=abs(q)*1.7; float body=smoothstep(1.08,.92,pow(x.x/.66,.62)+pow(x.y/.66,.62)); float ray=exp(-x.y*x.y*w.w*w.w*1.1)*smoothstep(1.,.15,x.x)+exp(-x.x*x.x*w.z*w.z*1.1)*smoothstep(1.,.15,x.y); float g=exp(-dot(x,x)*3.4)*smoothstep(1.7,1.1,length(x)); float a=max(body,min(1.,ray*.85))*w.y; o=vec4((mix(vec3(1.,.90,.60),vec3(1.,.97,.84),body)*a+vec3(1.,.62,.20)*g*.50*w.y),a*.9)*uIn; }`;

export class Wordmark {
  constructor(canvas = document.createElement('canvas')) {
    this.canvas = canvas; const g = (this.g = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' })); if (!g) throw new Error('no WebGL2 for the title');
    const make = (vs, fs) => { const p = g.createProgram(); for (const [k, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) { const h = g.createShader(k); g.shaderSource(h, s); g.compileShader(h); g.attachShader(p, h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw new Error('title: ' + g.getShaderInfoLog(h)); } g.linkProgram(p); const at = {}; return { p, u: (n) => (n in at ? at[n] : (at[n] = g.getUniformLocation(p, n))) }; };
    this.P = { blur: make(FULL, BLUR), veil: make(FULL, VEIL), title: make(TITLE_VS, TITLE), way: make(WAY_VS, WAY), dot: make(DOT_VS, DOT) }; this.none = g.createVertexArray(); this.tex = {}; this.k = 0; this.ways(); this.dots(); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  }
  /* ribbons: one long list of strips, the ones behind the letters first */
  ways() {
    const g = this.g, V = [], I = [], parts = {}; let num = 0;
    const lay = (name, P, kind, deep = 1) => { const L = smooth(P, kind === 4 ? 1.5 : 3, kind === 4), N = across(L), from = I.length, long = L[L.length - 1][3]; num++; L.forEach((p, k) => { const hw = p[2] / 2, all = kind === 3 ? hw + 8 : hw; for (const s of [-1, 1]) V.push(p[0], p[1], p[3], s, N[k][0], N[k][1], hw, all, kind, num * 0.73, long, deep); if (k) { const b = V.length / 12 - 4; I.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); } }); const q = parts[name] || (parts[name] = [from, 0]); q[1] = I.length - q[0]; };
    for (const p of SMOKE) lay('back', p, 2); for (const p of DARK.back) lay('back', p, 0); GOLD.forEach((p, k) => { if (k !== 3) lay('back', p, 3, k < 1 ? 0.75 : k >= 4 && k <= 6 ? 0.85 : 0.75); }); lay('front', RIBBON, 4); for (const p of DARK.thin) lay('front', p, 1); for (const p of DARK.front) lay('front', p, 0); lay('front', GOLD[3], 3, 0.9);
    this.parts = parts; this.wayVao = g.createVertexArray(); g.bindVertexArray(this.wayVao); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(V), g.STATIC_DRAW); for (let i = 0; i < 3; i++) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 4, g.FLOAT, false, 48, i * 16); } g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), g.STATIC_DRAW); g.bindVertexArray(null);
  }
  /* golden dust: thicker along the threads and in the light, and the stars */
  dots() {
    const g = this.g, D = []; let s = 11; const R = () => { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; return s / 0x7fffffff; }, put = (x, y, r, b, far) => D.push(x, y, r, r, 0, R(), b, far);
    for (let i = 0; i < 120; i++) put(230 + 900 * R(), 84 + 260 * R(), 0.45 + 1.0 * R() ** 3, 0.35 + 0.5 * R(), 5); for (let i = 0; i < 70; i++) { const u = R(); put(672 - 130 * u + (R() - 0.5) * (40 + 330 * u), 285 + 270 * u, 0.5 + 1.2 * R() ** 3, 0.45 + 0.5 * R(), 8); } for (let i = 0; i < 46; i++) put(1344 * R(), 60 + 400 * R(), 0.4 + 0.8 * R() ** 3, 0.25 + 0.4 * R(), 7);
    const along = (P, n, wide, b = 0.6) => { const L = smooth(P, 3); for (let i = 0; i < n; i++) { const p = L[Math.floor(R() * L.length)], a = R() * 7, d = wide * (R() + R() - 1); put(p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d, 0.35 + 0.75 * R() ** 3, b * (0.4 + 0.6 * R()), 3); } };
    along(GOLD[3].slice(5), 90, 14); along(SMOKE[3], 60, 26, 0.4); along(SMOKE[4], 110, 26, 0.5); along(SMOKE[1].slice(0, 2).concat(SMOKE[0].slice(3)), 90, 34, 0.35); along([[250, 265, 1], [300, 262, 1], [360, 250, 1]], 40, 16, 0.4); for (const k of [4, 5, 6]) along(GOLD[k], 22, 12, 0.7);
    for (const [x, y, r] of BERRIES) D.push(x, y, r * 1.05, r * 1.05, 0, R(), 1, 0); for (const [x, y, a, b, k] of STARS) D.push(x, y, a, b, 1, R(), k, 0);
    this.count = D.length / 8; this.dotVao = g.createVertexArray(); g.bindVertexArray(this.dotVao); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(D), g.STATIC_DRAW); for (let i = 0; i < 2; i++) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 4, g.FLOAT, false, 32, i * 16); g.vertexAttribDivisor(i, 1); } g.bindVertexArray(null);
  }
  /* w h: pixels of the picture. The sheets are drawn anew when the title gets another size */
  size(w, h) {
    const c = this.canvas; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const f = fit(w, h), k = Math.min(4, Math.max(1, Math.ceil(f.k * 4) / 4)); this.fit = f; if (k === this.k) return; this.k = k; const g = this.g, T = this.tex;
    const tex = (w, h, from) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, from ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b); if (from) { g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, from); g.generateMipmap(g.TEXTURE_2D); } else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null); return t; };
    for (const n in T) g.deleteTexture(T[n]); const S = sheets(k); T.one = tex(0, 0, S[0]); T.two = tex(0, 0, S[1]); g.disable(g.BLEND); const fb = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.useProgram(this.P.blur.p); g.bindVertexArray(this.none); g.activeTexture(g.TEXTURE0); g.uniform1i(this.P.blur.u('a'), 0);
    const blur = (from, name, res, sigma) => { const w = Math.round(SHEET.w * res), h = Math.round(SHEET.h * res), mid = tex(w, h), end = tex(w, h); g.viewport(0, 0, w, h); for (const [a, b, d] of [[from, mid, [1 / SHEET.w, 0]], [mid, end, [0, 1 / SHEET.h]]]) { g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, b, 0); g.bindTexture(g.TEXTURE_2D, a); g.uniform2f(this.P.blur.u('d'), ...d); g.uniform1f(this.P.blur.u('s'), sigma); g.drawArrays(g.TRIANGLES, 0, 3); } g.deleteTexture(mid); return (T[name] = end); };
    blur(T.one, 'b1', k, 1.15); blur(T.b1, 'b2', Math.min(k, 1), 3.4); blur(T.b2, 'b3', 0.5, 14); g.bindFramebuffer(g.FRAMEBUFFER, null); g.deleteFramebuffer(fb); g.enable(g.BLEND);
  }
  /* seen: 0 … 1, how far it has come up; only: nothing but the title itself, for the picture with nothing behind it */
  draw(t, seen = 1, only = false) {
    const g = this.g, c = this.canvas, f = this.fit, T = this.tex; if (g.isContextLost()) return; g.viewport(0, 0, c.width, c.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); const use = (q) => { g.useProgram(q.p); g.uniform4f(q.u('uFit'), f.k, f.x, f.y, 0); g.uniform2f(q.u('uRes'), c.width, c.height); g.uniform1f(q.u('uT'), t); g.uniform1f(q.u('uIn'), seen); return q; }, P = this.P;
    g.bindVertexArray(this.none); if (!only) { use(P.veil); g.drawArrays(g.TRIANGLES, 0, 3); } use(P.way); g.bindVertexArray(this.wayVao); const part = (n) => g.drawElements(g.TRIANGLES, this.parts[n][1], g.UNSIGNED_SHORT, this.parts[n][0] * 2); part('back');
    const q = use(P.title); g.bindVertexArray(this.none); ['one', 'two', 'b1', 'b2', 'b3'].forEach((n, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, T[n]); g.uniform1i(q.u(n), i); }); g.uniform4f(q.u('uSheet'), SHEET.x, SHEET.y, SHEET.w, SHEET.h); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    use(P.way); g.bindVertexArray(this.wayVao); part('front'); use(P.dot); g.bindVertexArray(this.dotVao); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, this.count); g.bindVertexArray(null);
  }
  stop() { this.g.getExtension('WEBGL_lose_context')?.loseContext(); this.canvas.remove(); }
}
export { PLATE };
