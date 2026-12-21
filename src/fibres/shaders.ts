/** Strands are computed entirely on the GPU: every fibre is a curve drawn from its own random seeds. */
const COMMON = /* glsl */ `#version 300 es
precision highp float; precision highp int;
uniform float uTime, uAsp, uDolly, uSeed;
uniform vec2 uC, uPtr;

uint pcg(uint v){ uint s=v*747796405u+2891336453u; uint w=((s>>((s>>28u)+4u))^s)*277803737u; return (w>>22u)^w; }
float rnd(int i,int k){ return float(pcg(uint(i)*31u+pcg(uint(k)+uint(uSeed)*97u)))/4294967295.0; }
// simple camera: 6 units away, moving in by uDolly
vec3 view(vec2 p,float z){ float w=max(6.-uDolly-z,.35); return vec3(p*6./w,w); }
`;

/** Fans: strands leave one point and bend towards their own direction. */
const PATH = COMMON + /* glsl */ `
uniform float uGrow, uSpread, uLen, uStem, uDroop, uAmp, uCurl, uBack, uFocus, uDepth, uWall;
float ragged(int i){ return uWall+(rnd(i,9)-.5)*.045; }

struct Strand { float th,len,s0,bend,freq,phase,amp,speed,curl,z; bool back; };
Strand strand(int i){
  Strand a; float q=rnd(i,0), lay=(floor(rnd(i,1)*9.)+.5)/9.;
  float k=mix(q,lay+(q-.5)*.05,step(rnd(i,2),.55))*2.-1.;
  a.th=sign(k)*pow(abs(k),.8)*uSpread;
  a.len=uLen*(.72+.5*rnd(i,3));
  a.s0=mix(.16,.62,rnd(i,4)); a.bend=rnd(i,5);
  a.freq=1.6+2.*rnd(i,6); a.phase=6.283*rnd(i,7);
  a.amp=(.07+.17*rnd(i,8))*uAmp; a.speed=.25+.3*rnd(i,10);
  a.curl=rnd(i,11)*uCurl; a.back=rnd(i,12)<uBack;
  a.z=(rnd(i,13)-.5)*uDepth;
  return a;
}
// direction of travel at distance x past the node
float heading(Strand a,float x){
  float e=x/a.s0;
  float h=a.th*mix(1.-exp(-e),1.-exp(-e*e),a.bend)
    +a.amp*sin(x*a.freq+a.phase-uTime*a.speed)*smoothstep(0.,.7,x)
    -a.th*.126*a.curl*x*x-uDroop*x*x*(.7+.6*a.bend);
  return uDroop>0.?max(h,-1.62):h;
}
float reach(Strand a,float t){ return t*min(uGrow*(uStem+uLen*1.22),uStem+a.len); }
`;

export const STRAND_VS = PATH + /* glsl */ `
uniform vec2 uRes; uniform float uW, uDof; uniform int uSeg;
out float vX, vT, vA, vS, vNx; flat out int vI;
void main(){
  int i=gl_InstanceID; float side=float(gl_VertexID%2)*2.-1.;
  float t=float(gl_VertexID/2)/float(uSeg);
  Strand a=strand(i); float s=reach(a,t), x=max(s-uStem,0.);
  vec2 p=uC-vec2(min(s,uStem),0.), d=vec2(-1.,0.);
  if(x>0.){
    float ds=x/18.;
    for(int j=0;j<18;j++){ float h=heading(a,(float(j)+.5)*ds); p+=vec2(a.back?cos(h):-cos(h),sin(h)+uPtr.y*.03*x)*ds; }
    float h=heading(a,x); d=vec2(a.back?cos(h):-cos(h),sin(h));
  }
  float zs=a.z*smoothstep(0.,1.2,x); vec3 q=view(p+uPtr*a.z*.05,zs); float k=6./q.z;
  vec2 n=normalize(vec2(-d.y,d.x));
  float w=uW*k*(.55+.9*rnd(i,20));
  float soft=abs(q.z-uFocus)*uDof+step(rnd(i,21),.04)*(6.+14.*rnd(i,22))*uW*smoothstep(0.,.4,x);
  float full=max(w+soft,1.1);
  vA=w/full; vX=side*1.8; vT=t; vI=i; vS=x;
  vec2 o=q.xy+n*side*full*1.8/uRes.y*2.;
  vNx=o.x/uAsp*.5+.5;
  gl_Position=vec4(o.x/uAsp,o.y,0.,1.);
}`;

export const STRAND_FS = PATH + /* glsl */ `
uniform vec3 uHi, uBody, uDeep, uGold; uniform float uAlpha, uPast, uStemA; uniform vec2 uCalm;
in float vX, vT, vA, vS, vNx; flat in int vI; out vec4 o;
void main(){
  float b=exp(-vX*vX*2.4), hot=exp(-vX*vX*14.), r=rnd(vI,30);
  float a=vA*(.35+1.1*r*r)*uAlpha, u=vS/uLen, e=ragged(vI);
  a*=1.-smoothstep(.9,1.,vT);
  a*=mix(uPast,1.,smoothstep(e-.004,e+.02,vNx));            // strands end at the spark wall
  a*=1.+1.1*(1.-uPast)*exp(-abs(vNx-e)*26.);
  a*=mix(uCalm.y,1.,smoothstep(uCalm.x-.03,uCalm.x+.09,vNx)); // stay quiet behind the text
  a*=uStem>0.?mix(uStemA,1.,smoothstep(0.,.3,u)):mix(uStemA,1.,smoothstep(.02,.3,u)); // hundreds of strands overlap near the node
  vec3 c=mix(uHi,mix(rnd(vI,31)<.2?uGold:uBody,uDeep,smoothstep(.35,1.,u)),smoothstep(0.,.16,u));
  o=vec4((c*b+uHi*hot*.35)*a,1.);
}`;

/** Sparks that sit exactly where the strands end. */
export const SPARK_VS = PATH + /* glsl */ `
uniform float uDpr, uScale, uGlow; out float vB; flat out int vG;
void main(){
  int i=gl_InstanceID; Strand a=strand(i); float r=rnd(i,40);
  float size=(2.+r*r*8.)*uDpr*uScale; vB=.5+1.1*rnd(i,41);
  if(rnd(i,42)<.09){ size*=6.; vB*=.12; }
  float e=ragged(i), stop=.25+.6*rnd(i,46), total=reach(a,1.)-uStem, ds=total/36.; bool wall=rnd(i,45)<.7, hit=false;
  vec2 p=uC-vec2(uStem,0.); vec3 l=view(p,0.), q=l;
  for(int j=0;j<36;j++){
    float x=(float(j)+.5)*ds, h=heading(a,x);
    p+=vec2(a.back?cos(h):-cos(h),sin(h)+uPtr.y*.03*x)*ds;
    vec3 c=view(p+uPtr*a.z*.05,a.z*smoothstep(0.,1.2,x+.5*ds));
    if(wall){
      float x0=l.x/uAsp*.5+.5, x1=c.x/uAsp*.5+.5;
      if(!hit&&x0>=e&&x1<e){ q=mix(l,c,(x0-e)/(x0-x1)); hit=true; }
    } else if(float(j)/36.<stop){ q=c; hit=true; }
    l=c;
  }
  if(!hit) vB=0.;
  if(!wall) vB*=.7*smoothstep(uWall,uWall+.05,q.x/uAsp*.5+.5);
  vG=rnd(i,47)<.65?1:0;
  vB*=(.75+.25*sin(uTime*(.6+rnd(i,43))+6.28*rnd(i,44)))*uGlow;
  gl_PointSize=min(size*sqrt(6./q.z),90.*uDpr);
  gl_Position=vec4(q.x/uAsp,q.y,0.,1.);
}`;

/**
 * Bundle: strands run side by side along one centre line. The same strands are a single ray of light, an hourglass
 * (straight lines between two twisted rings) and a tube that follows a looping path.
 */
const BUNDLE = COMMON + /* glsl */ `
uniform float uL, uRoll, uTilt, uRa, uRb, uTwist, uWrap, uSnap, uPath, uKnot, uZoom;
uniform vec2 uKnotAt;
const vec3 K[11]=vec3[11](
  vec3(-7.,-1.6,0.),vec3(-3.6,-1.2,-.3),vec3(-.9,-.95,-.6),vec3(.2,-.72,-.5),vec3(.82,-.05,0.),vec3(.45,.68,.3),
  vec3(-.3,.72,.5),vec3(-.72,.1,.6),vec3(-.28,-.62,.6),vec3(.5,-2.6,.2),vec3(1.2,-6.,0.));
vec3 knot(float t){
  float x=clamp(1.-t,0.,1.)*8.; int i=min(int(x),7); float f=x-float(i);
  vec3 a=K[i],b=K[i+1],c=K[i+2],d=K[i+3];
  return .5*(2.*b+(c-a)*f+(2.*a-5.*b+4.*c-d)*f*f+(3.*b-a-3.*c+d)*f*f*f);
}
vec3 centre(float t){
  vec3 line=vec3(uC+vec2(cos(uRoll),sin(uRoll))*(t*2.-1.)*uL,0.);
  if(uPath<=0.) return line;
  vec3 k=knot(t);
  k.xy+=.05*vec2(sin(t*9.-uTime*.5),cos(t*7.-uTime*.4));
  return mix(line,vec3(uKnotAt+k.xy*uKnot,k.z*uKnot),uPath);
}
float turn(int i){
  float even=(float(i/4)+.5+.16*(rnd(i,50)-.5))/72.;
  return 6.2832*mix(rnd(i,51),even,uSnap)+uTime*.07;
}
vec3 place(int i,float t){
  vec3 c=centre(t), d=centre(t+.006)-centre(t-.006);
  vec2 n=normalize(vec2(-d.y,d.x)+1e-6);
  float ph=turn(i);
  vec2 ruled=mix(uRa*vec2(cos(ph-uTwist*.5),sin(ph-uTwist*.5)),uRb*vec2(cos(ph+uTwist*.5),sin(ph+uTwist*.5)),t);
  float q=ph+uWrap*6.*(t-.5);
  vec2 r=mix(ruled,mix(uRa,uRb,t)*vec2(cos(q),sin(q)),min(uWrap,1.));
  vec3 p=c+vec3(n*r.x,r.y);
  vec2 o=p.xy-uC; float cs=cos(uTilt), sn=sin(uTilt);
  p=vec3(o.x,o.y*cs-p.z*sn,o.y*sn+p.z*cs)*uZoom; p.xy+=uC;
  return p;
}
`;

export const BUNDLE_VS = BUNDLE + /* glsl */ `
uniform vec2 uRes; uniform float uW, uDof, uFocus, uGrow; uniform int uSeg;
out float vX, vT, vA, vNx, vZ, vRim; flat out int vI;
void main(){
  int i=gl_InstanceID; float side=float(gl_VertexID%2)*2.-1.;
  float t=float(gl_VertexID/2)/float(uSeg)*uGrow;
  vec3 p=place(i,t), b=place(i,t+.004);
  vec3 q=view(p.xy+uPtr*p.z*.05,p.z), q2=view(b.xy+uPtr*b.z*.05,b.z); float k=6./q.z;
  vec2 d=normalize(q2.xy-q.xy+1e-6), n=vec2(-d.y,d.x);
  float w=uW*k*(.55+.9*rnd(i,20)), soft=abs(q.z-uFocus)*uDof;
  float full=max(w+soft,1.1);
  vA=w/full; vX=side*1.8; vT=t; vI=i; vZ=p.z/max(max(uRa,uRb)*uZoom,.02);
  vRim=cos(turn(i)+uWrap*6.*(t-.5));
  vec2 o=q.xy+n*side*full*1.8/uRes.y*2.;
  vNx=o.x/uAsp*.5+.5;
  gl_Position=vec4(o.x/uAsp,o.y,0.,1.);
}`;

export const BUNDLE_FS = BUNDLE + /* glsl */ `
uniform vec3 uHi, uBody, uDeep, uGold; uniform float uAlpha, uGrow, uRay; uniform vec2 uQuiet;
in float vX, vT, vA, vNx, vZ, vRim; flat in int vI; out vec4 o;
void main(){
  float b=exp(-vX*vX*2.4), hot=exp(-vX*vX*14.), r=rnd(vI,30), tube=min(uWrap,1.);
  float a=vA*(.4+.9*r*r)*uAlpha;
  a*=smoothstep(0.,.012,vT)*(1.-smoothstep(uGrow-mix(.02,.2,uRay),uGrow,vT));
  a*=mix(mix(.4,1.,smoothstep(-1.,.8,vZ)),1.,max(tube,uRay));
  a*=mix(1.,mix(1.5,.12,vRim*vRim),tube);                          // reads as one round, glossy tube
  a*=1.+tube*.9*pow(.5+.5*sin(vT*26.-uTime*1.4),6.);                // light travelling along it
  a*=mix(uQuiet.y,1.,1.-smoothstep(uQuiet.x-.1,uQuiet.x+.02,vNx));  // stay quiet behind the text
  vec3 ends=mix(uGold,uBody,smoothstep(.3,.7,vT+.1*(r-.5)));       // gold at one end, violet at the other
  vec3 thread=rnd(vI,31)<mix(.34,.16,tube)?uGold:mix(uBody,uDeep,.45*tube*vRim*vRim);
  vec3 c=mix(ends,thread,tube);
  c=mix(c,uHi,mix(mix(.75*exp(-pow((vT-.5)*9.,2.)),.9*smoothstep(.1,.45,vT)*(1.-smoothstep(.7,.95,vT)),uRay),.1*(1.-vRim*vRim),tube));
  float tips=(1.-tube)*(1.-uRay)*(exp(-vT*38.)+exp(-(1.-vT)*38.));
  o=vec4((c*b*(1.+1.4*tips)+uHi*hot*(.3+.5*tips)*(1.-.8*tube))*a,1.);
}`;

/** Iris: short fibres around an open centre, facing the camera. */
export const IRIS_VS = COMMON + /* glsl */ `
uniform vec2 uRes; uniform float uW, uR0, uR1, uStretch, uTilt, uSwirl, uCount; uniform int uSeg;
out float vX, vT, vA; flat out int vI;
vec3 at(int i,float t){
  float j=.86+.24*rnd(i,70), r=mix(uR0*(.94+.12*rnd(i,71)),uR1*j,t);
  float g=6.2832*(float(i)+.9*rnd(i,72))/uCount+uTime*.025+uSwirl*(t*(rnd(i,74)*2.-1.)+.12*sin(t*4.+6.28*rnd(i,73)-uTime*.7));
  vec3 p=vec3(cos(g)*r*uStretch,sin(g)*r,-.22*(r-uR0));
  return vec3(p.x,p.y*cos(uTilt)-p.z*sin(uTilt),p.y*sin(uTilt)+p.z*cos(uTilt));
}
void main(){
  int i=gl_InstanceID; float side=float(gl_VertexID%2)*2.-1., t=float(gl_VertexID/2)/float(uSeg);
  vec3 p=at(i,t), b=at(i,t+.02);
  vec3 q=view(uC+p.xy+uPtr*.02,p.z), q2=view(uC+b.xy+uPtr*.02,b.z);
  vec2 d=normalize(q2.xy-q.xy+1e-6), n=vec2(-d.y,d.x);
  float w=uW*6./q.z*(.5+.9*rnd(i,20)), full=max(w,1.1);
  vA=w/full; vX=side*1.8; vT=t; vI=i;
  vec2 o=q.xy+n*side*full*1.8/uRes.y*2.;
  gl_Position=vec4(o.x/uAsp,o.y,0.,1.);
}`;

export const IRIS_FS = COMMON + /* glsl */ `
uniform vec3 uHi, uBody, uDeep, uGold; uniform float uAlpha;
in float vX, vT, vA; flat in int vI; out vec4 o;
void main(){
  float b=exp(-vX*vX*2.4), hot=exp(-vX*vX*14.), r=rnd(vI,30);
  float a=vA*(.3+1.1*r*r)*uAlpha*mix(1.1,.6,vT)*smoothstep(0.,.03,vT)*(1.-smoothstep(.55,1.,vT));
  a*=.8+.3*sin(uTime*(.5+rnd(vI,75))+6.28*rnd(vI,76));
  vec3 c=mix(uHi,rnd(vI,31)<.3?uGold:uBody,smoothstep(0.,.22,vT));
  c=mix(c,uDeep,smoothstep(.4,1.,vT));
  o=vec4((c*b+uHi*hot*.35*(1.-vT))*a,1.);
}`;

/** uKind 0: drifting out-of-focus discs. uKind 1: the glowing node. */
export const DISC_VS = COMMON + /* glsl */ `
uniform float uDpr, uScale, uGlow; uniform int uKind; uniform vec2 uAt; out float vB; flat out int vG;
void main(){
  int i=gl_InstanceID; vec2 p; float size;
  if(uKind==1){ p=uAt; size=(i==0?150.:34.)*uScale; vB=(i==0?.28:1.4)*uGlow; vG=1; }
  else {
    float r=rnd(i,60); size=(10.+r*r*110.)*uScale;
    p=vec2(fract(rnd(i,61)-uTime*.004*(1.+r))*2.2-1.1, rnd(i,62)*2.2-1.1+.03*sin(uTime*.3+6.28*rnd(i,63))+uDolly*.12*(.4+r));
    p.x*=uAsp; vB=(.05+.1*rnd(i,64))*uGlow; vG=rnd(i,65)<.45?1:0;
  }
  gl_PointSize=min(size*uDpr,240.); gl_Position=vec4(p.x/uAsp,p.y,0.,1.);
}`;

export const DOT_FS = /* glsl */ `#version 300 es
precision highp float; uniform vec3 uHi, uGold, uBody; uniform float uFlat; in float vB; flat in int vG; out vec4 o;
void main(){
  float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard;
  float g=mix(exp(-d*d*4.5),smoothstep(1.,.72,d)*.55,uFlat);
  o=vec4(mix(vG==1?uGold:uBody,uHi,g*.5*(1.-uFlat))*g*vB*1.5,1.);
}`;

export const QUAD_VS = /* glsl */ `#version 300 es
out vec2 v; void main(){ v=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(v*2.-1.,0.,1.); }`;

export const BLUR_FS = /* glsl */ `#version 300 es
precision highp float; uniform sampler2D uT; uniform vec2 uD; in vec2 v; out vec4 o;
void main(){
  vec4 c=texture(uT,v)*.2270270; float w[4]=float[4](.1945946,.1216216,.0540540,.0162162);
  for(int i=1;i<5;i++) c+=(texture(uT,v+uD*float(i))+texture(uT,v-uD*float(i)))*w[i-1];
  o=c;
}`;

export const COMPOSITE_FS = /* glsl */ `#version 300 es
precision highp float; uniform sampler2D uS, uQ, uE; in vec2 v; out vec4 o;
void main(){
  vec3 c=texture(uS,v).rgb+texture(uQ,v).rgb*.3+texture(uE,v).rgb*.42;
  c=sqrt(1.-exp(-c*.8));
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.; // hides colour banding
  c=max(c,0.); o=vec4(c,max(c.r,max(c.g,c.b)));
}`;
