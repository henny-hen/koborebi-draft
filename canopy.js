/* Koborebi, dense canopy. One WebGL fragment shader behind the whole page.
   You are walking under trees and looking up. Leaves and branches grow in thick clusters;
   light only gets through the small and medium gaps between them. Scrolling is walking:
   the canopy passes overhead (near leaves faster than far ones), so gaps slide over the sun
   and the light flickers on and off.
   Sections can set data-open="0..1" (how open the canopy is there) and data-sun="x,y".
   Still mode (window.KoborebiStill) freezes time; scrolling still moves the canopy, one frame at a time. */
(() => {
  const canvas = document.getElementById('light');
  const gl = canvas && canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) { document.documentElement.classList.add('no-webgl'); return; }

  const VS = `attribute vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;
  // Shared noise code
  const LIB = `
precision highp float;
uniform vec2 R;      // canvas px
uniform float T;     // seconds
uniform float WALK;  // distance walked (scroll, in screen heights)
uniform vec2 SUN;
uniform vec2 HOLE;   // first section's sun, uv
uniform vec4 ST[4];  // star bursts on screen now: uv.x, uv.y, size (0 = none), seed
uniform float OPEN;  // 0 thick canopy .. 1 clearing
uniform float SMALL; // narrow screen
const float M = .22; // margin around the screen kept in the field texture (uv units)
float h1(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
vec2 h2(vec2 p){ float n = h1(p); return vec2(n, h1(p+n+3.7)); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h1(i),h1(i+vec2(1,0)),f.x), mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x), f.y); }
float K(){ return SMALL > .5 ? 1.55 : 1.; }
vec2 offNear(){ return vec2(0., WALK*K()); }
vec2 offMid(){ return vec2(-T*.003, WALK*.62*K()); }
vec2 offFar(){ return vec2(T*.004, WALK*.35*K()); }
`;

  // Pass 1: the canopy "where is it thick" field, computed once per frame at low resolution
  // for the three layers (and the far mass), instead of hundreds of times per pixel.
  const FS_FIELD = LIB + `
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.02+1.7; a*=.5; } return s; }
float field(vec2 w){
  return .52*fbm(w*1.4 + vec2(3.1, 7.7)) + .40*fbm(w*3.6 + 11.) + .24*noise(w*8. + 2.) - .08;
}
// every star burst sits in a gap of the near leaves; the farther layers only part a little
float holes(vec2 p, float strength, float tight){
  float h = 0.;
  float asp = R.x / R.y;
  for(int i=0;i<4;i++){
    if (ST[i].z <= 0.) continue;
    vec2 d = p - vec2(ST[i].x*asp, ST[i].y)*K();
    h += exp(-dot(d, d)*tight)*strength*(.7 + .3*ST[i].z)*(ST[i].w < 0. ? 1.3 : 1.);
  }
  return h;
}
uniform vec2 FR;
float enc(float v){ return clamp((v + .2)/1.4, 0., 1.); }
void main(){
  float asp = R.x / R.y;
  vec2 uvS = gl_FragCoord.xy/FR*(1. + 2.*M) - M;
  vec2 p = vec2(uvS.x*asp, uvS.y)*K();
  float tight = SMALL > .5 ? 26. : 18.;
  vec2 wf = p + offFar();
  float mass = field(wf*1.6 + 4.) - holes(p, .17, tight*.6);
  gl_FragColor = vec4(enc(field(p + offNear()) - holes(p, .19, tight)), enc(field(p + offMid()) - holes(p, .09, tight*1.4)),
                      enc(field(wf) - holes(p, .06, tight*1.4)), enc(mass));
}`;

  // Pass 2: leaves, branches, sun and glints, reading the field texture.
  const FS = LIB + `
uniform sampler2D FT;
float ASP;
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
float sdSeg(vec2 p, vec2 a, vec2 b){ vec2 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h); }
// field of one layer (mask picks the channel) at world point w
float F(vec2 w, vec2 off, vec4 mask){
  vec2 uvS = (w - off)/vec2(ASP*K(), K());
  return dot(texture2D(FT, (uvS + M)/(1. + 2.*M)), mask)*1.4 - .2;
}
float thr(){ return mix(.37, .52, OPEN); }

// Seven leaf kinds, like the first project: zelkova, maple, ginkgo, oak, katsura, cherry, beech.
// q is in leaf space: the stem sits at x = -1, the tip at x = +1.
float leafShape(vec2 q, float soft, float kind, float t){
  float d;
  float x = clamp(q.x, -1., 1.);
  if (t < 1.) {                       // zelkova: narrow, pointed, toothed edge
    float w = .30*pow(max(1.-x*x,0.), .8)*(1.-.3*x)*(1. + .025*sin(q.x*30.));
    d = max(abs(q.y + .05*x*x) - w, abs(q.x) - 1.);
  } else if (t < 2.) {                // maple (momiji): five to seven pointed lobes
    vec2 p = q + vec2(.15, 0.);
    float r = length(p), a = atan(p.y, p.x);
    float lobes = kind > .5 ? 3.5 : 2.5;
    float R = .40 + .50*pow(abs(cos(a*lobes)), 1.6) + .02*sin(a*30.);
    R *= 1. - .35*smoothstep(2.3, 3.1, abs(a));                       // no lobe over the stem
    d = (r - R)*.7;
    d = min(d, max(abs(q.y), -q.x - 1.05) - .02*step(q.x, -.1));       // stem
  } else if (t < 3.) {                // ginkgo (icho): a fan with a notch
    vec2 p = q + vec2(.75, 0.);
    float r = length(p), a = atan(p.y, p.x);
    float R = 1.35 - .22*exp(-a*a*90.) + .035*sin(a*40.);
    d = max(max(r - R, .55 - r*1.1 + .0*a), (abs(a) - .85)*r);
    d = min(d, max(abs(q.y) - .025, abs(q.x + .3) - .5));
  } else if (t < 4.) {                // oak (nara): wavy rounded lobes
    float w = .42*pow(max(1.-x*x,0.), .6)*(1. - .15*x);
    w *= .80 + .20*smoothstep(-.4, .7, cos(q.x*9. + 1.));
    d = max(abs(q.y) - w, abs(q.x) - 1.);
  } else if (t < 5.) {                // katsura: round heart
    vec2 p = q*vec2(1., 1.05) - vec2(.05, 0.);
    float r = length(p), a = atan(p.y, p.x);
    float R = .82 - .25*exp(-(abs(a) - 3.14159)*(abs(a) - 3.14159)*6.);
    d = r - R;
  } else if (t < 6.) {                // cherry (sakura): broad oval with a long tip
    float w = .40*pow(max(1.-x*x,0.), .55)*(1. - .45*max(x, 0.)*max(x,0.))*(1. + .015*sin(q.x*44.));
    d = max(abs(q.y) - w, abs(q.x) - 1.);
  } else {                            // beech (buna): neat oval, wavy edge
    float w = mix(.36, .44, kind)*pow(max(1.-x*x,0.), .75)*(1. + .03*sin(q.x*16.));
    d = max(abs(q.y) - w, abs(q.x) - 1.);
  }
  return 1. - smoothstep(-soft, soft, d);
}

// One layer of leaves in world space w. Returns (alpha, lit, hue, edge).
// lit = how close this leaf is to an opening; hue = which green or yellow this leaf is.
vec4 leaves(vec2 w, vec2 off, vec4 mask, float sc, float seed, float soft, float sway, float th, float fill){
  vec2 g = w*sc; vec2 id0 = floor(g);
  float A = 0., lit = 0., hue = 0., edge = 0.;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){
    vec2 id = id0 + vec2(float(i), float(j));
    vec2 r = h2(id + seed), r2 = h2(id + seed + 17.3);
    float fc = F((id + .5)/sc, off, mask);
    float d = smoothstep(th - .05, th + .06, fc);       // 0 inside a gap, 1 inside a cluster
    if (r2.x > d*fill) continue;
    vec2 c = id + .15 + .7*r;
    float gust = .6 + .4*sin(T*.21 + c.x*.11/sc);
    c += vec2(sin(T*.7 + r.x*9.), cos(T*.55 + r.y*7.))*.05*sway*gust;
    float ang = r2.y*6.283 + sin(T*.85 + r.x*11.)*.13*sway*gust;
    float size = .48 + .42*h1(id+seed+5.1);
    vec2 q = rot(ang)*(g - c)/size;
    float kt = floor(h1(id + seed + 6.6)*7.);
    float a = leafShape(q, soft/size, h1(id+seed+2.2), kt);
    if (a > .001){
      float myLit = smoothstep(th + .09, th - .005, fc);   // near the edge of a gap
      if (a >= A*.98){ lit = mix(lit, myLit, a); hue = h1(id + seed + 8.8);
        if (kt > 1.5 && kt < 2.5) hue = .55 + .45*hue;                  // ginkgo leans yellow
        if (kt > 3.5 && kt < 4.5) hue = .35 + .6*hue; }                // katsura too
      edge = max(edge, a*(1.-a)*4.);
      A = max(A, a);
    }
  }
  return vec4(A, lit, hue, edge);
}

// Lit leaf colours, from deep green to yellow. Each leaf picks one.
vec3 leafLit(float h){
  vec3 c = mix(vec3(.40,.64,.20), vec3(.62,.80,.26), smoothstep(0., .3, h));   // green .. lime
  c = mix(c, vec3(.80,.86,.32), smoothstep(.3, .55, h));                       // yellow-green
  c = mix(c, vec3(.95,.84,.36), smoothstep(.55, .8, h));                       // kihada yellow
  c = mix(c, vec3(.88,.94,.58), smoothstep(.85, 1., h));                       // pale new leaf
  return c;
}

// Branches: short dark limbs and twigs, only inside the thick clusters.
float branches(vec2 w, vec2 off, vec4 mask, float sc, float seed, float th){
  vec2 g = w*sc; vec2 id0 = floor(g);
  float d = 1e3;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){
    vec2 id = id0 + vec2(float(i), float(j));
    vec2 r = h2(id + seed);
    if (F((id+.5)/sc, off, mask) < th + .02) continue;
    vec2 c = id + .5 + (r - .5)*.6;
    float a = r.x*3.1416 + .3;
    vec2 dir = vec2(cos(a), sin(a));
    float L = .35 + .35*r.y;
    vec2 p0 = c - dir*L, p1 = c + dir*L;
    float t = mix(.022, .008, clamp(dot(g - p0, dir)/(2.*L), 0., 1.));
    d = min(d, sdSeg(g, p0, p1) - t);
    vec2 mid = c + dir*L*(r.y - .3);
    vec2 tw = mid + vec2(cos(a + 1.), sin(a + 1.))*.55*(.6 + r.x);
    d = min(d, sdSeg(g, mid, tw) - .006);
  }
  return d/sc;
}

void main(){
  vec2 uv = gl_FragCoord.xy / R;
  ASP = R.x / R.y;
  float asp = ASP, k = K();
  vec2 p = vec2(uv.x*asp, uv.y)*k;
  float th = thr();
  float px = 1./R.y*k;
  const vec4 CN = vec4(1,0,0,0), CM = vec4(0,1,0,0), CF = vec4(0,0,1,0);
  vec2 oN = offNear(), oM = offMid(), oF = offFar();
  vec2 wFar = p + oF, wMid = p + oM, wNear = p + oN;
  vec4 here = texture2D(FT, (uv + M)/(1. + 2.*M))*1.4 - .2;   // fields right at this pixel

  float th0 = thr();
  // star bursts: how open the canopy is at each one (they flare when a gap lines up, and fade when leaves pass over)
  float vis[4]; float nearSun = 0., sr = 9.; vec2 sd = vec2(9.); vec2 best = vec2(.5, 1.4); float bestV = 0.;
  for(int i=0;i<4;i++){
    vis[i] = 0.;
    if (ST[i].z <= 0.) continue;
    vec4 at = texture2D(FT, (ST[i].xy + M)/(1. + 2.*M))*1.4 - .2;
    float v = smoothstep(th0 + .02, th0 - .07, at.r)*smoothstep(th0 + .04, th0 - .06, at.g);
    if (ST[i].w < 0.) v = max(v, .8);                                    // the first section's sun always shows
    v *= .8 + .2*sin(T*.5 + ST[i].w*20.);
    v *= smoothstep(-.12, .02, ST[i].y)*smoothstep(1.14, 1.0, ST[i].y);   // fade in and out at the screen edges
    vis[i] = v;
    vec2 d = (uv - ST[i].xy)*vec2(asp, 1.); float r = length(d);
    nearSun = max(nearSun, exp(-r*2.6/ST[i].z)*(.35 + .65*v));
    if (r < sr) { sr = r; sd = d; }
    if (v*ST[i].z > bestV) { bestV = v*ST[i].z; best = ST[i].xy; }
  }
  float warm = .35 + .65*nearSun;     // how much sunlight reaches this part of the canopy

  // sky, only seen through the gaps
  vec3 col = mix(vec3(.90,.95,.89), vec3(1.,1.,.94), nearSun);
  col = mix(col, vec3(1.,.99,.92), exp(-sr*5.));

  // far canopy: a soft green mass with small holes, sunlit at its edges
  float ff = here.a;
  float farMass = smoothstep(th - .012, th + .004, ff);
  vec3 farCol = mix(vec3(.07,.13,.07), vec3(.52,.66,.26), smoothstep(th + .05, th - .02, ff)*(.25 + .75*nearSun));
  col = mix(col, farCol, farMass);

  // far leaves
  vec4 f = leaves(wFar, oF, CF, 15., 3.1, max(.035, px*15.*1.2), .5, th - .03, .95);
  vec3 fc = mix(vec3(.06,.12,.065), leafLit(f.z)*.85, f.y*(.2 + .7*nearSun));
  col = mix(col, fc, f.x*.95);

  // branches, mid distance
  float bd = min(branches(wMid, oM, CM, 2.6, 5.5, th), branches(wMid, oM, CM, 4.1, 2.9, th));
  col = mix(col, vec3(.07,.08,.055), 1. - smoothstep(0., px*1.5, bd));

  // mid leaves: shaded leaves still read as green; lit ones glow green to yellow
  vec4 m = leaves(wMid, oM, CM, 8., 5.3, max(.006, px*8.*.9), .8, th, 1.);
  vec3 lm = leafLit(m.z);
  vec3 mc = mix(vec3(.05,.11,.06), lm*vec3(.26,.36,.18), .6)*(.8 + .4*noise(wMid*2.1 + 9.));
  float litM = sqrt(clamp(m.y*(.35 + 1.25*nearSun), 0., 1.));
  mc = mix(mc, lm, litM*.92);
  mc = mix(mc, vec3(1.,.98,.72), pow(litM, 3.)*.45);
  col = mix(col, mc, m.x);

  // big branches, close
  float bn = branches(wNear, oN, CN, 1.8, 9.2, th + .03);
  col = mix(col, vec3(.05,.06,.04), 1. - smoothstep(0., px*1.5, bn));

  // near leaves: darkest, against the light, but still green; lit at the openings
  vec4 n = leaves(wNear, oN, CN, 6.4, 7.7, max(.004, px*6.4*.9), 1., th + .02, 1.);
  vec3 ln = leafLit(n.z);
  vec3 nc = mix(vec3(.03,.07,.035), ln*vec3(.16,.24,.11), .55)*(.75 + .5*noise(wNear*2.3 + 5.));
  float litN = sqrt(clamp(n.y*(.3 + 1.25*nearSun), 0., 1.));
  nc = mix(nc, ln*.95, litN*.88);
  nc = mix(nc, vec3(1.,.97,.70), pow(litN, 3.)*.4);
  nc += n.w*litN*vec3(1.,.93,.55)*.18;
  col = mix(col, nc, n.x);

  // how open the canopy is right at the sun, for each layer. When a gap slides over it, it flares.
  float sunVis = bestV;

  // light spilling around the edges of the openings (halation)
  float gapN = smoothstep(th + .12, th - .06, here.r);
  float gapM = smoothstep(th + .12, th - .06, here.g);
  float cover = max(max(n.x, m.x), max(f.x, farMass));
  col += vec3(1.,.95,.70)*gapN*gapM*.10*(.4 + nearSun)*cover;

  // rainbow colours for refraction (t 0..1 = red..violet)
  #define SPEC(t) clamp(vec3(1.5 - abs(4.*(t) - 1.), 1.5 - abs(4.*(t) - 2.), 1.5 - abs(4.*(t) - 3.)) , 0., 1.)

  // the big star bursts: white core, long thin points and a rainbow ring, each only as bright as its gap
  for(int i=0;i<4;i++){
    if (vis[i] < .01) continue;
    float z = ST[i].z, v = vis[i];
    vec2 d = (uv - ST[i].xy)*vec2(asp, 1.);
    float r = length(d);
    float rays = 0.;
    for(int q=0;q<8;q++){
      float a = T*.02 + ST[i].w*3. + float(q)*.3927;
      float perp = abs(dot(d, vec2(-sin(a), cos(a))));
      float len = ((q==0||q==4) ? .9 : (mod(float(q),2.)==0. ? 1.8 : 3.4))/z;
      rays += exp(-perp/(.0012 + r*.007))*exp(-r*len);
    }
    float core = exp(-r*r*2400./z)*1.6 + exp(-r*18./z)*.7 + exp(-r*4.5/z)*.28;
    col += vec3(1.,.985,.88)*(core + rays*(SMALL > .5 ? .9 : 1.3))*v;
    col += vec3(1.,.97,.85)*exp(-abs(d.y)*90.)*exp(-abs(d.x)*1.4/z)*.4*v;
    float ringR = (SMALL > .5 ? .30 : .24)*z;
    col += SPEC((r - ringR)/(.07*z) + .5)*exp(-pow((r - ringR)/(.045*z), 2.))*.24*v;
    col += SPEC(fract(r*3.))*rays*.10*v;
  }
  float sunAmt = sunVis;

  // star bursts where the canopy opens, all over the screen: as you walk, gaps flare one after another
  vec2 sg = wNear*vec2(2.2, 2.2);
  vec2 sid0 = floor(sg);
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){
    vec2 sid = sid0 + vec2(float(i), float(j));
    vec2 rr = h2(sid + 31.7);
    vec2 cW = (sid + .2 + .6*rr)/2.2;                      // star centre in near-layer world space
    vec2 cUV = (cW - oN)/vec2(asp*k, k);
    vec4 fs = texture2D(FT, (cUV + M)/(1. + 2.*M))*1.4 - .2;
    float open = smoothstep(th + .04, th - .05, fs.r)*(.4 + .6*smoothstep(th + .06, th - .03, fs.g));
    if (open < .02) continue;
    vec2 d = (p - (cW - oN)*1.)/k*vec2(1., 1.);            // to the star, in screen-height units
    d = (uv - cUV)*vec2(asp, 1.);
    float r = length(d);
    float tw = .55 + .45*sin(T*(.6 + rr.x) + rr.y*20.);
    float sz = .6 + .8*rr.y;
    float st = 0.;
    for(int q=0;q<4;q++){
      float a = rr.x*3.14 + float(q)*.7854 + T*.01;
      float perp = abs(dot(d, vec2(-sin(a), cos(a))));
      st += exp(-perp/(.0009 + r*.005))*exp(-r*(q==0||q==2 ? 7. : 13.)/sz);
    }
    float glow = exp(-r*r*9000./sz) + exp(-r*40./sz)*.35;
    float amt = open*tw*(.45 + .55*warm);
    col += vec3(1.,.97,.86)*(st*1.1 + glow*1.2)*amt;
    col += SPEC(r/(.05*sz))*exp(-pow((r - .045*sz)/.012, 2.))*.16*amt;  // tiny rainbow halo
  }

  // glints: small four- and eight-point stars where light breaks through
  float leak = (1. - cover)*.5 + max(n.w, m.w)*max(max(n.y, m.y), .25) + gapN*(1. - gapN)*1.2;
  for(int L=0; L<3; L++){
    float fl = float(L);
    float sc = L==0 ? 26. : (L==1 ? 44. : 70.);
    vec2 gg = (L==2 ? wMid : wNear)*sc + fl*7.; vec2 gid = floor(gg); vec2 gr = h2(gid + 4.2 + fl);
    vec2 gq = fract(gg) - (.25 + .5*gr);
    float tw = pow(max(sin(T*(1.1 + gr.x*2.) + gr.y*30.), 0.), 6.);
    vec2 gd = rot(.7854)*gq;
    float star = exp(-length(gq)*24.)
      + (exp(-abs(gq.x)*80.)*exp(-abs(gq.y)*7.) + exp(-abs(gq.y)*80.)*exp(-abs(gq.x)*7.))*.9
      + (exp(-abs(gd.x)*110.)*exp(-abs(gd.y)*14.) + exp(-abs(gd.y)*110.)*exp(-abs(gd.x)*14.))*.45;
    col += vec3(1.,.97,.82)*star*tw*leak*step(.42, gr.x)*(2.2 - fl*.4)*warm;
  }

  // lens ghosts: hexagons and rainbow arcs along the line through the sun
  for(int q=0;q<5;q++){
    float fq = float(q);
    vec2 gp = best + (vec2(.5) - best)*(.6 + fq*.42)*2.;
    vec2 gd = (uv - gp)*vec2(asp,1.);
    float rad = .016 + .03*fract(fq*.618 + .2);
    vec2 hp = abs(gd); float hex = max(hp.x*.866 + hp.y*.5, hp.y) - rad;
    vec3 tint = q==0 ? vec3(.7,.95,.55) : q==1 ? vec3(1.,.9,.5) : q==2 ? vec3(.55,.9,.85) : q==3 ? vec3(.9,1.,.7) : vec3(1.,.8,.6);
    col += tint*(1. - smoothstep(-.003, .003, hex))*.12*sunAmt;
    if (q == 2) { float gr2 = length(gd); col += SPEC((gr2 - .09)/.05 + .5)*exp(-pow((gr2 - .09)/.02, 2.))*.14*sunAmt; }
  }

  // dust and pollen drifting through the light
  vec2 dp = p*16. + vec2(T*.03, -T*.05 + WALK*2.);
  vec2 did = floor(dp); vec2 dr = h2(did + 1.3);
  vec2 dq = fract(dp) - (.2 + .6*dr) - vec2(sin(T*.4 + dr.x*20.)*.15, 0.);
  col += vec3(1.,.96,.78)*exp(-length(dq)*60.)*step(.55, dr.y)*(.15 + gapN*.6 + sunVis*nearSun)*.8;

  col += (h1(gl_FragCoord.xy + fract(T)) - .5)/255.*2.;
  gl_FragColor = vec4(col, 1.);
}`;

  function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  function program(fs) {
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, 'a');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }
  let prog, fprog;
  try { prog = program(FS); fprog = program(FS_FIELD); }
  catch (e) { console.warn(e); document.documentElement.classList.add('no-webgl'); return; }
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const NAMES = ['R', 'T', 'WALK', 'SUN', 'OPEN', 'SMALL', 'HOLE', 'FR', 'FT', 'ST'];
  const uni = p => { const o = {}; NAMES.forEach(n => o[n] = gl.getUniformLocation(p, n)); return o; };
  const U = uni(prog), UF = uni(fprog);

  // low-res field texture + framebuffer
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const fbo = gl.createFramebuffer();
  let FW = 0, FH = 0;

  const RENDER = window.KoborebiRender;
  let W = 0, H = 0, small = false, dirty = true;
  // Resolution: start sharp (up to 2x on retina) and adapt. If frames get slow, render a bit smaller;
  // when there is room again, go back up. Keeps it crisp on good machines and smooth on slow ones.
  let quality = 1, slowFrames = 0, fastFrames = 0;
  function resize() {
    small = innerWidth < 760;
    const dpr = RENDER ? (devicePixelRatio || 1) : Math.min(devicePixelRatio || 1, 2);
    const cap = RENDER ? 1e9 : (small ? 1.3e6 : 2.6e6);
    let s = dpr * quality;
    if (innerWidth * innerHeight * s * s > cap) s = Math.sqrt(cap / (innerWidth * innerHeight));
    W = Math.round(innerWidth * s); H = Math.round(innerHeight * s);
    canvas.width = W; canvas.height = H;
    // the field is smooth, so a small texture is enough (about 1/3 of the canvas, plus margin)
    FH = Math.round(Math.min(380, Math.max(180, H / 3)) * 1.44); FW = Math.round(FH * W / H);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, FW, FH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    dirty = true;
  }
  function adapt(frameMs) {
    if (RENDER) return;
    if (frameMs > 24) { fastFrames = 0; if (++slowFrames > 20 && quality > .45) { quality *= .85; slowFrames = 0; resize(); } }
    else if (frameMs < 17.5) { slowFrames = 0; if (++fastFrames > 120 && quality < 1) { quality = Math.min(1, quality * 1.1); fastFrames = 0; resize(); } }
  }

  // Star bursts live in the near canopy, one every so often along the walk. As you scroll they slide
  // across, flare when a gap lines up, fade when leaves pass over, and new ones come in.
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const STAR_GAP = .45;                    // distance between stars along the walk (screen heights)
  const starData = new Float32Array(16);
  function stars(walk) {
    const k = small ? 1.55 : 1, base = walk * k;
    const rowH = Math.floor(hole[1] * k / STAR_GAP);
    const r0 = Math.floor((base - .15 * k) / STAR_GAP), r1 = Math.floor((base + 1.15 * k) / STAR_GAP);
    starData.fill(0);
    let n = 0;
    for (let r = r0; r <= r1 && n < 4; r++) {
      let x = small ? .2 + .6 * hash(r) : .1 + .8 * hash(r);
      let wy = (r + .2 + .6 * hash(r + .37)) * STAR_GAP;
      let z = .3 + .7 * Math.pow(hash(r + .71), 1.3);
      const first = r === rowH;
      if (first) { x = hole[0]; wy = hole[1] * k; z = .65; }       // the first section's sun
      starData.set([x, (wy - base) / k, z, first ? -1 : hash(r + .13)], n * 4); n++;
    }
  }
  function setCommon(u, t, walk, open) {
    gl.uniform2f(u.R, W, H); gl.uniform1f(u.T, t); gl.uniform1f(u.WALK, walk);
    gl.uniform2f(u.SUN, state.sun[0], state.sun[1]); gl.uniform1f(u.OPEN, open);
    gl.uniform1f(u.SMALL, small ? 1 : 0); gl.uniform2f(u.HOLE, hole[0], hole[1]); gl.uniform4fv(u.ST, starData);
  }
  function draw(t, walk, open) {
    stars(walk);
    gl.useProgram(fprog); setCommon(UF, t, walk, open); gl.uniform2f(UF.FR, FW, FH);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, FW, FH);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
    gl.useProgram(prog); setCommon(U, t, walk, open);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(U.FT, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // Per-section targets: how open the canopy is, and where the sun sits
  const sections = [...document.querySelectorAll('[data-open],[data-sun]')];
  const num = (s, d) => s == null ? d : +s;
  const pair = (s, d) => s ? s.split(',').map(Number) : d;
  const state = { open: .1, sun: [.72, .82] };
  function targets() {
    let o = 0, sx = 0, sy = 0, w = 0;
    for (const s of sections) {
      const r = s.getBoundingClientRect();
      const cover = Math.max(0, Math.min(r.bottom, innerHeight * .8) - Math.max(r.top, innerHeight * .2));
      if (!cover) continue;
      const sun = pair(small ? (s.dataset.sunM || s.dataset.sun) : s.dataset.sun, [.72, .82]);
      o += num(s.dataset.open, .1) * cover; sx += sun[0] * cover; sy += sun[1] * cover; w += cover;
    }
    return w ? { open: o / w, sun: [sx / w, sy / w] } : null;
  }

  const still = () => !!window.KoborebiStill;
  let t0 = performance.now(), last = t0, lastDraw = 0, frozenT = (RENDER && RENDER.t) || 14.0, lastY = -1;
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    const tg = targets();
    if (!still()) adapt(now - last);
    const dt = Math.min(.25, (now - last) / 1000); last = now;
    const k = still() ? 1 : 1 - Math.exp(-dt * 3);
    if (tg) { state.open += (tg.open - state.open) * k; state.sun[0] += (tg.sun[0] - state.sun[0]) * k; state.sun[1] += (tg.sun[1] - state.sun[1]) * k; }
    const y = RENDER && RENDER.walk != null ? RENDER.walk * innerHeight : scrollY;
    const moved = y !== lastY;
    if (moved) { dirty = true; lastY = y; }
    // the canopy only sways slowly: 30 frames a second is plenty, unless you are scrolling
    if (!still() && !moved && !dirty && now - lastDraw < 32) return;
    if (still() && !dirty) return;
    lastDraw = now;
    draw(still() ? frozenT : (now - t0) / 1000 + frozenT, y / innerHeight * .55, RENDER && RENDER.open != null ? RENDER.open : state.open);
    dirty = false;
  }
  addEventListener('resize', resize);
  window.KoborebiLightRedraw = () => { dirty = true; };
  const h0 = sections[0]; const hole = h0 ? pair(small ? (h0.dataset.sunM || h0.dataset.sun) : h0.dataset.sun, [.72,.82]) : [.72,.82];
  if (RENDER && RENDER.hole) hole.splice(0, 2, ...RENDER.hole);
  const first = targets(); if (first) { state.open = first.open; state.sun = first.sun; }
  if (RENDER && RENDER.sun) state.sun = RENDER.sun;
  resize();
  requestAnimationFrame(frame);
})();
