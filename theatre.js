// A metre-scaled auditorium surrounding the live lunar projection.
// All points use the same off-axis frustum. Positive Z points to the booth.
(()=>{
 const canvas=document.createElement('canvas');
 canvas.hidden=true;canvas.id='auditorium';canvas.setAttribute('aria-hidden','true');
 const gl=canvas.getContext('webgl2',{alpha:true,depth:true,antialias:true,powerPreference:'low-power'});
 if(!gl)return;
 const world=$('world');
 world.insertBefore(canvas,$('floor'));
 const {cos,sin,PI}=Math;
 const source=`#version 300 es
 precision highp float;
 uniform vec3 eye;
 uniform vec4 lens;
 uniform vec3 stage;
 vec4 project(vec3 p){
  float w=eye.z-p.z;
  vec2 plane=(p.xy-eye.xy)*eye.z+vec2(eye.x,eye.y-3.6)*w;
  return vec4(lens.xy*w+lens.zw*plane,w*1.0025-.1001,w);
 }
 `;
 const vert=source+`
 layout(location=0)in vec3 v;
 layout(location=1)in vec3 n;
 layout(location=2)in vec3 info;
 layout(location=3)in vec4 instance;
 uniform bool row;
 uniform vec4 take;
 out vec3 P,N,M;
 out float variation;
 void main(){
  vec3 p=v;N=n;M=info;
  variation=0.;
  if(info.x>10.5){
   float side=info.y;
   float h=(p.y-3.6)*.5;
   float taper=take.w*(.034*pow(min(1.5,abs(h+.16)),1.92)+.006*h);
   float wave=take.z*(.027*h+.006*sin(3.9*h+side))*(.6+.4*exp(-p.x*.89));
   float stow=clamp(take.y*.217,.42,1.);
   p.x=side*(take.x+stow*p.x+take.y*(wave-taper));
   p.z=.94+(p.z-.94)*stow+.014*side+.028*take.z*sin(3.55*h+info.z*2.);
   N.y+=.15*take.w*h*abs(N.x);
  }
  if(row){
   float s=sin(instance.w),c=cos(instance.w);
   mat2 yaw=mat2(c,-s,s,c);
   p.xz=yaw*p.xz;N.xz=yaw*n.xz;
   p+=instance.xyz;
   variation=fract(sin(instance.x*13.1345+instance.z*37.716)*4378.22);
   p.y+=variation*.011;
  }
  P=p;gl_Position=project(p);
 }`;
 const frag=`#version 300 es
 precision highp float;
 uniform vec3 eye,stage;
 in vec3 P,N,M;
 in float variation;
 out vec4 result;
 float velvet(vec2 p){
  vec3 a=fract(p.xyx*vec3(.1031,.1030,.1073));a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z)-.5;
 }
 float sq(float x){return x*x;}
 float gloss(vec3 n,vec3 v,vec3 l,float tightness){
  return pow(max(0.,dot(n,normalize(v+l))),tightness);
 }
 void main(){
  int mat=int(M.x+.5);
  vec3 n=normalize(N),v=normalize(eye-P);
  if(dot(v,n)<0.)n=-n;
  float edge=1.-max(0.,dot(n,v));
  vec3 screen=normalize(vec3(0.,4.2,-.35)-P);
  vec3 l=normalize(vec3(-.4,.86,-.24));
  float top=max(0.,dot(n,l));
  float rim=pow(clamp(edge,0.,1.),2.8);
  float red=abs(P.x)-stage.x;
  float dust=velvet(floor(P.xy*437.+P.z*294.));
  vec3 c;
  if(mat>=11){
   float s=M.z;
   vec2 uv=vec2(s,P.y);
   float crest=smoothstep(.61,.912,P.z);
   float silk=pow(max(0.,1.-abs(dot(n,v))),2.4);
   float glow=exp(-sq((P.y-4.45)*.53)-sq(P.x*.265));
   float pool=.25+.54*glow+.26*exp(-sq((P.y-2.41)*1.1));
   float grazing=max(0.,dot(n,normalize(vec3(-M.y*.76,.24,.69))));
   float rake=pow(max(0.,dot(n,normalize(vec3(-.74*M.y,.0,.7)))),4.);
   float weave=.5+.5*cos(s*857.)*sin(P.y*932.);
   float thread=mix(.5,weave,1.-smoothstep(.002,.009,max(fwidth(uv.x),fwidth(uv.y))));
   float stripe=.965+.032*sin(s*19.3)+.015*cos(s*57.);
   vec3 dye=vec3(.61,.068,.051)*stripe;
   c=dye*(.175+.8*crest)*(.29+.56*pool+.46*grazing);
   c+=vec3(.34,.10,.049)*(.56*silk+.73*rake+.09*thread)*(.3+.7*crest);
   c*=.72+.33*pool;
   c+=vec3(.027,.009,.007)*dust;
   if(mat==12){
    float braid=.84+.12*sin(P.y*319.+n.x*2.3);
    c=vec3(1.,.643,.274)*braid*(.31+.42*grazing+.34*pool+.43*pow(max(n.z,0.),8.));
   }
   c*=1.-.48*smoothstep(1.,2.34,abs(P.y-3.6));
   result=vec4(c,1.);return;
  }
  if(mat==1||mat==2){
   // Velour on a raked platform. Light grazes the nap from the screen.
   float grazing=max(0.,dot(n,screen));
   float nap=.26*rim+.35*pow(max(0.,n.y),3.4)+.13*top;
   float piping=exp(-sq((M.y-1.051)/.009));
   float band=smoothstep(.0,.17,1.11-M.y);
   float dim=mix(.58,1.,smoothstep(.39,1.03,M.y))*mix(1.,.58,smoothstep(2.,10.,P.z));
   float glow=1./(1.+sq(P.x*.095)+P.z*.10);
   float light=(.18+.22*M.y+.47*top+grazing*.88)*glow;
   vec3 wine=vec3(.54,.057,.037)*(.95+variation*.13);
   c=(wine*light+vec3(.77,.38,.19)*nap)*dim;
   c+=vec3(.21,.069,.028)*pow(1.-band,3.)*glow*dim;
   c*=1.-.43*piping;
   c+=vec3(.19,.076,.023)*pow(max(n.y,.0),8.)*dim;
   c*=.89+.11*max(0.,n.z);
   if(mat==2)c=c*.54+.26*vec3(1.,.43,.17)*dim;
   c+=.036*dust;
  }else if(mat==3){
   float lit=gloss(n,v,normalize(vec3(.2,.75,.8)),14.)+gloss(n,v,screen,11.);
   float s=.15+.43*top+.28*rim+lit*.80+.05*dust;
   c=vec3(.87,.514,.207)*s;
   if(P.z>1.8)c*=.77;
   if(P.z<.8&&abs(red-1.243)<.22&&abs(P.y-2.92)<.69)c+=vec3(.21,.098,.022);
  }else if(mat==4){
   c=vec3(.086,.045,.037)*(.67+top)+vec3(.18,.09,.048)*rim;
  }else if(mat==5||mat==6){
   // A ridged velvet curtain, with ambient occlusion in the valleys.
   float fold=M.y;
   float high=M.z;
   float lamp=exp(-sq((P.y-2.5)*.68)-sq((red-1.08)*.77));
   float beam=exp(-sq((P.y-4.95)*.52)-max(0.,red)*.45);
   float directional=max(dot(n,normalize(vec3(-sign(P.x),.15,.42))),0.);
   float light=.16+.53*beam+.49*lamp+.26*directional;
   if(mat==6)light=.35+.42*exp(-sq((P.y-6.25)*1.3))+.28*top;
   float shadow=pow(clamp(fold*.48+.50,.0,1.),1.42);
   c=(vec3(.48,.067,.048)*(.24+.97*shadow)+vec3(.28,.111,.054)*(directional*shadow+.30*rim))*light;
   c*=.86+.14*high;
   c+=vec3(.28,.095,.025)*lamp*shadow;
   c+=vec3(.038,.016,.012)*dust;
  }else if(mat==7){
   float dist=abs(P.x);
   float pool=exp(-sq((dist-.59)*6.))*pow(max(0.,cos((P.z-2.46)*6.04)),4.);
   float trim=1.-smoothstep(.001,.009,abs(dist-.51));
   float nap=.012*floor(fract((P.z+P.x)*8.)*3.);
   c=vec3(.162,.041,.031)*(.8+.19*cos(30.*P.x)+dust*.31+nap)+vec3(.51,.261,.07)*(pool+.67*trim);
   if(dist>.69)c*=.28;
  }else if(mat==8){
   c=vec3(1.,.635,.24)*(.7+.42*n.z+.14*n.y);
  }else if(mat==9){
   float bottom=1.-smoothstep(.0,.55,P.y);
   vec3 wood=vec3(.18,.072,.043)*(.85+.085*sin(79.*P.x)+.064*dust);
   c=wood*(1.-bottom*.8);
   if(P.z<.3)c*=.64;
  }else if(mat==10){
   float line=smoothstep(.0,.28,M.y);
   c=vec3(.89,.58,.20)*(.43+line*.29+.24*top+.18*sin(P.x*120.)+.05*dust);
  }else c=vec3(.035,.017,.014);
  if(P.z<.7){
   float lamp=exp(-sq((red-1.243)*2.41)-sq((P.y-2.92)*1.64));
   c+=vec3(.29,.133,.026)*lamp;
  }
  result=vec4(max(vec3(.0),c),1.);
 }`;
 const full=`#version 300 es
 out vec2 uv;
 void main(){
  uv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
  gl_Position=vec4(uv*2.-1.,0.,1.);
 }`;
 const fog=`#version 300 es
 precision highp float;
 uniform vec3 eye,stage;
 uniform vec4 lens;
 in vec2 uv;
 out vec4 result;
 // Clip the view ray against the four planes of the projector pyramid.
 void main(){
  vec2 hit=(uv*2.-1.-lens.xy)/lens.zw+vec2(0.,3.6);
  vec2 size=vec2(stage.x,2.30);
  float k=eye.z/8.82;
  vec2 lamp=mix(vec2(-1.89,3.22),vec2(-.74,4.42),stage.z);
  vec2 offset=eye.xy-mix(vec2(0.,3.6),lamp,k);
  vec2 reach=hit-vec2(0.,3.6);
  vec4 a=vec4(size*(1.-k)+offset,size*(1.-k)-offset);
  vec4 b=vec4(size+reach,size-reach);
  vec4 d=b-a;
  vec4 cut=-a/(d+vec4(.000001));
  vec4 low=mix(vec4(0.),cut,greaterThan(d,vec4(0.)));
  vec4 high=mix(cut,vec4(1.),greaterThan(d,vec4(0.)));
  float start=max(0.,max(max(low.x,low.y),max(low.z,low.w)));
  float end=min(1.,min(min(high.x,high.y),min(high.z,high.w)));
  float lengthIn=max(0.,end-start);
  float z=(start+end)*.5;
  vec2 at=mix(offset,reach,z)/(size*(1.-k*(1.-z)));
  float angular=at.y*.78-at.x*.54;
  float rays=.057*cos(17.*angular)+.027*cos(53.*angular)+.011*sin(101.*angular);
  float path=exp(-.9*dot(at,at));
  float scatter=(.17+path*.47+rays)*(.96-.24*dot(at,at));
  float bright=1.+1.45*pow(1.-z,3.);
  // The brightest rays originate in the projected Moon. Integrate the
  // narrow lobe separately so the shaft persists over the side curtains.
  vec2 B=reach-offset;
  float ray=clamp(-dot(B,offset)/max(.00001,dot(B,B)),max(0.,start),max(start,end));
  float f=1.-k*(1.-ray);
  vec2 delta=(offset+ray*B)/(max(.001,f)*2.30);
  float lane=delta.y+.279*delta.x;
  float rsq=dot(delta,delta);
  float shaft=(.43*exp(-2.55*rsq)+.16*exp(-16.*rsq))*(1.+.13*cos(43.*lane+1.4*sin(15.*lane))+.082*cos(137.*lane+.6)+.043*sin(267.*lane));
  shaft*=smoothstep(.0,.23,lengthIn)*smoothstep(.03,.34,1.-ray)*smoothstep(.61,1.22,k);
  float value=(lengthIn*bright*scatter*.64+shaft*.634)*(eye.z/10.8)*stage.y;
  result=vec4(vec3(1.,.833,.604)*value,value*.76);
 }`;
 const point=source+`
 layout(location=0)in vec3 pos;
 out float intensity;
 void main(){
  vec2 lamp=mix(vec2(-1.89,3.22),vec2(-.74,4.42),stage.z);
  gl_Position=project(vec3(mix(pos.xy*vec2(2.*stage.x,4.6)+vec2(0.,3.6),lamp,pos.z/8.82),pos.z));
  float scale=clamp(2.8/max(gl_Position.w,.2),.1,1.8);
  gl_PointSize=1.1+scale*1.7;
  intensity=(.18+.36*scale)*stage.y;
 }`;
 const motes=`#version 300 es
 precision highp float;
 in float intensity;out vec4 result;
 void main(){float a=intensity*max(.0,1.-length(gl_PointCoord-.5)*2.);result=vec4(vec3(1.,.83,.54)*a,a*.3);}`;
 function link(vs,fs){
  const pg=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(pg,sh);gl.deleteShader(sh)
  }
  gl.linkProgram(pg);if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pg));
  return {pg,...Object.fromEntries(['eye','lens','stage','row','take'].map(n=>[n,gl.getUniformLocation(pg,n)]))}
 }
 function batch(){
  const v=[],index=[];
  function grid(n,m,fn){
   const base=v.length/9;
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const p=fn(i/n,j/m,i,j);v.push(...p);
    if(j&&i){const a=base+j*(n+1)+i,b=a-n-1;index.push(b-1,b,a,a,a-1,b-1)}
   }
  }
  function block(x,y,z,w,h,d,mat){
   for(const sign of [-1,1]){
    grid(1,1,(u,v)=>[x+(u-.5)*w,y+(v-.5)*h,z+sign*d*.5,0,0,sign,mat,v,0]);
    grid(1,1,(u,v)=>[x+sign*w*.5,y+(v-.5)*h,z+(u-.5)*d,sign,0,0,mat,v,0]);
    grid(1,1,(u,v)=>[x+(u-.5)*w,y+sign*h*.5,z+(v-.5)*d,0,sign,0,mat,v,0])
   }
  }
  function post(x,y,z,r,h,mat){
   grid(12,1,(u,v)=>[x+r*cos(2*PI*u),y+h*v,z+r*sin(2*PI*u),cos(2*PI*u),0,sin(2*PI*u),mat,v,0])
  }
  function upload(instances){
   const vao=gl.createVertexArray(),buffers=[];gl.bindVertexArray(vao);
   function data(a,t=gl.ARRAY_BUFFER){const buf=gl.createBuffer();buffers.push(buf);gl.bindBuffer(t,buf);gl.bufferData(t,a,gl.STATIC_DRAW)}
   data(new Float32Array(v));data(new Uint32Array(index),gl.ELEMENT_ARRAY_BUFFER);
   for(let j=0;j<3;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,3,gl.FLOAT,false,36,j*12)}
   if(instances){
    data(new Float32Array(instances));gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,4,gl.FLOAT,false,16,0);gl.vertexAttribDivisor(3,1)
   }
   const count=index.length,repeat=instances?instances.length/4:1;
   return {vao,count,repeat,bytes:v.length*4+count*4+(instances?.length||0)*4,
    free(){buffers.forEach(b=>gl.deleteBuffer(b));gl.deleteVertexArray(vao)}}
  }
  return {grid,block,post,upload}
 }
 function seating(){
  const {grid,block,post,upload}=batch();
  // The face of each curved back runs into a rounded crown and a separate welt.
  const cross=[[.09,.12,.224],[.32,.128,.249],[.72,.151,.266],[.87,.159,.271],[.92,.151,.273],[.947,.144,.273],[.952,.149,.274],[.96,.145,.274],[.991,.109,.254],[1.005,.064,.226],[.996,.017,.261],[.964,-.026,.266],[.88,-.047,.269],[.28,-.076,.25]];
  function section(u,j){
   const [y,z,width]=cross[j],a=(u-.50)*PI,x=sin(a);
   const crown=Math.max(0,Math.min(1,(y-.72)*5))*.06*x*x;
   return [width*x,y*1.096-crown,z-.079*(1-cos(a))+.092*y]
  }
  grid(14,cross.length-1,(u,v,i,j)=>{
   const [x,y,z]=section(u,j),A=section(u,Math.max(0,j-1)),B=section(u,Math.min(j+1,cross.length-1));
   const dy=B[1]-A[1],dz=B[2]-A[2],a=(u-.5)*PI;
   return [x,y,z,sin(a)*Math.abs(dy)*.97,-dz,dy*cos(a),1,y,0]
  });
  for(const side of [-1,1]){
   grid(1,cross.length-1,(u,v,i,j)=>{
    const [x,y,z]=section(side===1?1:0,j);return [x,y,mix(.10,z,u),side,0,0,1,y,0]
   });
   const x=side*.292;
   block(x,.354,-.074,.054,.648,.103,4);
   block(x,.625,-.102,.071,.056,.469,3);
   block(x,.667,-.102,.076,.054,.493,4);
   block(x,.031,-.061,.084,.062,.34,4);
  }
  block(0,.465,-.18,.54,.148,.489,1);
  block(0,.377,-.165,.514,.048,.45,4);
  block(0,.865,.23,.103,.043,.016,3);
  for(let j=-1;j<=1;j++)block(.017*j,.865,.24,.006,.023,.002,4);
  const locations=[];
  for(let row=0;row<8;row++){
   const n=[12,11,10,9,8,7,5,4][row];
   for(let k=0;k<n;k++)for(const side of [-1,1]){
    const x=side*(.987+.676*k);
    locations.push(x,row*.086,2.43+row*1.04-.014*x*x,-x*.03)
   }
  }
  return upload(locations)
 }
 function stageSet(b){
  const {grid,block,post,upload}=batch();
  block(0,-.056,6,44,.1,12,7);
  block(0,.486,.41,24,.98,1.1,9);
  // Stepped proscenium with dark reveals behind a brass picture rail.
  for(const [offset,w,d,mat] of [[.129,.247,.032,4],[.021,.033,.075,3],[.087,.022,.074,10],[.219,.038,.069,3]]){
   for(const side of [-1,1]){
    block(side*(b+offset),3.6,.013,w,4.61+2*offset,d,mat);
    block(0,3.6+side*(2.3+offset),.013,2*b+2*offset+w,w,d,mat)
   }
  }
  for(let j=0;j<3;j++){
   block(0,.886-j*.21,.944+j*.233,19,.2,.32,9);
   block(0,.97-j*.21,1.11+j*.233,19,.022,.046,3);
   for(let k=-14;k<=14;k++)block(k*.49,.912-j*.21,1.116+j*.233,.062,.019,.018,8)
  }
  for(let j=0;j<8;j++){
   const z=2.43+j*1.04;
   block(0,j*.086-.069,z,26,.138,1.046,7);
   for(const s of [-1,1]){
    block(s*.633,j*.086+.041,z,.066,.09,1.043,4);
    block(s*.598,j*.086+.083,z,.015,.018,1.043,3);
    block(s*.625,j*.086+.093,z+.23,.069,.012,.22,8);
    block(s*.738,j*.086+.29,z+.105,.13,.48,.097,4);
    block(s*.738,j*.086+.411,z+.16,.077,.048,.018,8)
   }
  }
  for(const side of [-1,1]){
   // Curved vertical folds. The leading edge gathers at the waist.
   function drape(u,v){
    const z=v*11,drop=1-v;
    const tuck=.29*Math.exp(-((z-3.17)**2)/2.7)-.08;
    const phase=u*31*2*PI+.54*sin(12*u+v*4)+.37*sin(31*u-v*3.7)+.38*drop;
    const f=cos(phase),wave=.157*f+.027*cos(2*phase+.32);
    return [side*(b+.232+u*14+tuck*(1-u)),.92+z,.232+wave+.042*sin(7.*u)+.056*drop,phase,f]
   }
   grid(336,14,(u,v)=>{
    const [x,y,z,a,f]=drape(u,v),A=drape(u-.0001,v),B=drape(u+.0001,v);
    return [x,y,z,side*(A[2]-B[2]),0,Math.abs(B[0]-A[0]),5,f,.55+.45*cos(a*2)]
   });
   for(const j of [0,1]){
    grid(1,52,(u,v)=>{
     const [x,y,z]=drape(0,v);return [x+side*(.016*u+.032*j),y,z+.044,0,0,1,10,u,1]
    })
   }
   // Warm relief lights and brass side pillars stand proud of the cloth.
   const x=side*(b+1.243);
   for(const shift of [-.248,-.212,.212,.248])post(x+shift,1.05,.454,.013,6.2,3);
   block(x,2.92,.483,.374,1.83,.12,4);
   for(const j of [-2,-1,0,1,2]){
    const len=1.1-.13*Math.abs(j);
    post(x+j*.064,2.92-len*.5,.575,.024,len,8);
    for(const s of [-1,1])post(x+j*.064,2.92+len*.5*s-.07,.575,.031,.133,3)
   }
   for(const j of [-1,1])for(let i=0;i<3;i++)block(x,2.92+j*(.664+i*.073),.607,.456-i*.11,.022,.087,3)
  }
  // Fluted overhead pelmet, and scalloped velvet swags with a double braid.
  grid(472,5,(u,v)=>{
   const a=u*54*PI*2,y=5.99+18*v;
   return [(u-.5)*26,y,.32+.112*cos(a+.38*v),1.37*sin(a+.38*v),0,1,5,cos(a+.38*v),v]
  });
  const span=(b+.334)*2/3;
  for(let j=-3;j<6;j++){
   function fold(u,v){
    const wave=Math.pow(Math.max(.0000001,sin(PI*u)),.68);
    const x=-span*1.5+(j+u)*span;
    const y=6.622-.582*wave+v*(1.82+.35*wave);
    const a=v*7*PI+wave*(1-.35*v)*2;
    return [x,y,.58+.109*cos(a)+.208*wave*(1-.42*v),a,wave]
   }
   grid(34,32,(u,v)=>{
    const [x,y,z,a,wave]=fold(u,v);return [x,y,z,-.44*cos(PI*u),sin(a)*1.24,1,6,cos(a),wave]
   });
   for(let k=0;k<2;k++)grid(56,1,(u,v)=>{
    const [x,y,z]=fold(u,0);return [x,y+.032*v+.073*k,z+.018,0,v-.5,1,10,v,1]
   })
  }
  return upload()
 }
 // The traveller hangs in front of the proscenium. Integrate a tangent angle
 // at constant fabric intervals so the pleats and stitch coordinates stay together.
 function traveller(){
  const {grid,upload}=batch();
  for(const side of [-1,1]){
   let x,z,phi;
   grid(486,48,(u,v,i)=>{
    const s=.029*i,h=v*11.5-2;
    if(!i){x=.002;z=.931}
    const a=s*8.2+.3*sin(s*2.76+v*2.3)+.167*sin(s*6.3+(v-.43)*2.9);
    const bend=-1.172*(sin(a)+.123*sin(2*a+.87))*(1+.043*cos(s*2.9));
    if(i){x+=.029*cos((bend+phi)*.5);z+=.029*sin((bend+phi)*.5)}
    phi=bend;
    return [x,h,z,-side*sin(bend),.018,cos(bend),11,side,s]
   });
   // Turned velvet seam and a pair of narrow braided gold cords.
   for(const [center,rad,mat] of [[.006,.027,11],[.045,.011,12],[.077,.005,12]]){
    grid(8,80,(u,v)=>{
     const a=(u-.5)*PI;
     return [center+rad*sin(a),v*11.5-2,.944+rad*cos(a),side*sin(a),0,cos(a),mat,side,center]
    })
   }
  }
  return upload()
 }
 let cloth,scene,haze,dust,chairs,set,points,empty,ready=false,lastB=0;
 const stats={};window.houseStats=stats;
 function init(){
  scene=link(vert,frag);haze=link(full,fog);dust=link(point,motes);
  cloth=traveller();chairs=seating();set=null;empty=gl.createVertexArray();lastB=0;
  points=gl.createVertexArray();gl.bindVertexArray(points);
  const v=[];let seed=5153;
  const rand=()=>((seed=(seed*16807)%2147483647)/2147483647);
  for(let j=0;j<990;j++){
   const z=rand()*8.72,q=z/8.82;
   v.push(rand()-.5,rand()-.5,z)
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,12,0);
  gl.disable(gl.CULL_FACE);gl.clearColor(0,0,0,0);ready=true;
 }
 function roomCamera(u){
  const m=mobile;
  const baseW=Math.min(W*(m?.865:.514),H*(m?.688:1.066));
  const baseH=m?Math.min(.301*H,.72*W):Math.min(.515*H,.94*W);
  const b=baseW/baseH*2.30;
  const startX=m?W*.50:Math.min(.685*W,.957*W-baseW/2);
  const startY=(m?(H<710?.674:.663):.434)*H;
  const g=(a,b)=>smooth(clamp((u-a)/(b-a)));
  const focus=g(.02,1),enter=g(.02,.696),rise=g(.377,.995);
  const D=10.8-6.15*g(0,.718)-2.55*rise;
  const x=(m?.084:.362)*(1-enter)-.21*sin(u*PI);
  const y=2.26-.70*g(.012,.544)+1.94*rise;
  const scale=mix(baseH*(1+.31*g(.0,.565)),Math.max(1.10*H,1.09*W*2.30/b),g(.494,1))/4.60;
  const cx=mix(startX,.50*W,enter);
  const cy=mix(mix(startY,H*(m?.485:.382),g(.025,.58)),H*(m?.464:.507),g(.493,.95));
  const left=Math.max(0,cx-b*scale-1),top=Math.max(0,cy-2.30*scale-1);
  const w=Math.min(W,cx+b*scale+1)-left,h=Math.min(H,cy+2.30*scale+1)-top;
  const midX=cx+baseW*(m?.012:.02)*(1-enter),midY=cy-baseH*.025*(1-enter);
  return {baseW,baseH,b,midX,midY,focus,left,top,w,h,x,y,D,scale,cx,cy,enter}
 }
 function closingCamera(c,p){
  if(p<=0)return c;
  const ramp=(a,b)=>smooth(clamp((p-a)/(b-a)));
  const center=ramp(.014,.34),glide=ramp(.047,.659),finish=ramp(.56,1);
  c.x=mix(c.x,0,center)-.16*sin(PI*center);
  c.y=mix(c.y,3.60,ramp(.016,.45));
  c.D=mix(c.D,5.06,glide)+.52*finish;
  c.cx=mix(c.cx,W*.5,center);c.cy=mix(c.cy,H*.5,center);
  const projection=mix(c.scale,H*.246,glide);
  c.scale=projection*(1-.074*finish);
  const halfWidth=c.b*c.scale,halfHeight=c.scale*2.3;
  c.left=Math.max(0,c.cx-halfWidth-1);c.top=Math.max(0,c.cy-halfHeight-1);
  c.w=Math.min(W,c.cx+halfWidth+1)-c.left;c.h=Math.min(H,c.cy+halfHeight+1)-c.top;
  c.midX=c.cx+c.baseW*(mobile?.012:.02)*(1-center);
  c.midY=c.cy-c.baseH*.025*(1-center);
  c.baseW=halfWidth*2;c.baseH=halfHeight*2;
  return c
 }
 function drawCurtain(c,p){
  if(p<.176)return;
  const ramp=(a,b)=>smooth(clamp((p-a)/(b-a)));
  const shut=ramp(.176,.495),reveal=ramp(.561,.985);
  const width=W*(1-.961/c.D)/c.scale;
  const travel=mix(.78*width,-.032,shut);
  const open=width*(W<=800||W/H<.81?.452:W<=1100?.414:.389);
  const offset=mix(travel,open,reveal);
  const drag=sin(PI*shut)-.75*sin(PI*reveal);
  gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);
  gl.useProgram(scene.pg);gl.uniform1i(scene.row,0);
  gl.uniform4f(scene.take,offset,width,drag,reveal);
  gl.bindVertexArray(cloth.vao);gl.drawElements(gl.TRIANGLES,cloth.count,gl.UNSIGNED_INT,0)
 }
 function draw(c,u){
  const dpi=Math.min(devicePixelRatio||1,1.65,Math.sqrt(1900000/(W*H)),2070/Math.max(W,H));
  const ww=Math.round(W*dpi),hh=Math.round(H*dpi);
  if(canvas.width!==ww||canvas.height!==hh){canvas.width=ww;canvas.height=hh;gl.viewport(0,0,ww,hh)}
  if(Math.abs(lastB-c.b)>.0001){set?.free();set=stageSet(c.b);lastB=c.b}
  function use(shader){
   gl.useProgram(shader.pg);
   gl.uniform3f(shader.eye,c.x,c.y,c.D);
   gl.uniform4f(shader.lens,2*c.cx/W-1,1-2*c.cy/H,2*c.scale/W,2*c.scale/H);
   gl.uniform3f(shader.stage,c.b,(1-smooth(clamp((u-.46)/.43)))*(1-smooth(clamp((curtainCue-.17)/.26))),mobile?1:0)
  }
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);use(scene);
  if(curtainCue>=.527){drawCurtain(c,curtainCue);return}
  gl.bindVertexArray(set.vao);gl.uniform1i(scene.row,0);
  gl.drawElements(gl.TRIANGLES,set.count,gl.UNSIGNED_INT,0);
  gl.bindVertexArray(chairs.vao);gl.uniform1i(scene.row,1);
  const activeRows=Math.max(0,Math.min(8,Math.ceil((c.D-1.24)/1.04)));
  const visible=[0,24,46,66,84,100,114,124,132][activeRows];
  gl.drawElementsInstanced(gl.TRIANGLES,chairs.count,gl.UNSIGNED_INT,0,visible);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  use(dust);gl.bindVertexArray(points);gl.drawArrays(gl.POINTS,0,990);
  gl.disable(gl.DEPTH_TEST);use(haze);gl.bindVertexArray(empty);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.disable(gl.BLEND);gl.depthMask(true);
  drawCurtain(c,curtainCue);
  Object.assign(stats,{triangles:(set.count+chairs.count*visible)/3+1,draws:4,bytes:set.bytes+chairs.bytes+990*12,chairs:chairs.repeat,pixels:ww*hh})
 }
 window.houseReady=()=>ready;
 function park(){world.classList.remove('inHouse');canvas.hidden=true}
 window.houseStep=(t,run)=>{
  if(!ready||!run||route||document.hidden||(t>=.455&&t<=5.513)){park();return null}
  const u=clamp(t<1?(t-.006)/.449:(5.98-t)/.467),c=closingCamera(roomCamera(u),curtainCue);
  canvas.hidden=false;world.classList.add('inHouse');
  world.style.setProperty('--reading',(1-smooth(clamp((u-.089)/.389)))*(1-smooth(clamp(curtainCue/.26))));
  draw(c,u);return c
 };
 function boot(){try{init();paint()}catch(e){ready=false;park();console.warn(e);paint()}}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;park();paint()});
 canvas.addEventListener('webglcontextrestored',boot);
 addEventListener('hashchange',()=>{if(route)park()});
 boot()
})();
