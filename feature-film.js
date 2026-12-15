// A shared optical bench. All four products use one persistent drawing buffer,
// one shadow map and a common set of materials. Coordinates are in desk units.
function createFeatureBench(){
 const canvas=document.createElement('canvas');
 canvas.className='optics';canvas.setAttribute('aria-hidden','true');
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'});
 if(!gl)return null;
 const vs=`#version 300 es
 precision highp float;
 layout(location=0)in vec3 pos;
 layout(location=1)in vec2 tex;
 layout(location=2)in vec2 attr;
 uniform vec3 focus,angle;
 uniform vec4 optics,move,parts;
 uniform vec2 shift;
 uniform bool depthOnly;
 out vec3 P,N0;
 out vec2 uv;
 out vec4 sun;
 flat out int mat;
 mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 void main(){
  vec3 p=pos;
  mat=int(attr.x+.5);
  int id=int(attr.y+.5);
  uv=tex;
  if(id==1){p.x+=parts.x;p.z+=move.w*.24;}
  if(id==2){p.xy+=parts.xy;}
  if(id==3){p.x+=parts.x;}
  if(id==4){p.xy=rot(parts.x)*p.xy;}
  if(id>=5&&id<=7){
    float f=float(id-5);
    float sel=max(0.,1.-abs(parts.x-f));
    p.z+=f*.053+sel*.245;
    p.y+=sel*(.32+.44*move.w)-move.y*(.48+.12*f);
    p.x+=(f-1.)*.16*(1.+move.w);
    p.z+=sin(3.14159*uv.x)*.038;
    p.z+=max(0.,p.y)*(.028+move.w*.12);
  }
  if(id==8){
    p.yz=rot(-.74*move.w)*(p.yz-vec2(-1.39,.66))+vec2(-1.39,.66);
  }
  
  
  
  
  
  
  
  
  
  if(id>=20&&id<=23){
   float v=max(0.,1.-abs(float(id-20)-parts.y));
   p.z+=.12*v;
  }
  P=p;
  sun=vec4((p.x+.54*p.z)/5.2,(p.y-.68*p.z+3.05)/6.25,-p.z*.34,1.);
  if(depthOnly){gl_Position=sun;return;}
  vec3 a=p-focus;
  a.xy=rot(angle.z)*a.xy;
  a.yz=rot(angle.x)*a.yz;
  a.xz=rot(angle.y)*a.xz;
  N0=a;
  float w=optics.z-a.z;
  gl_Position=vec4(a.xy*optics.xy+shift*w,w*1.002-.06,w);
 }`;
 const fs=`#version 300 es
 precision highp float;
 precision highp sampler2DArray;
 precision highp sampler2DShadow;
 uniform sampler2DArray pages;
 uniform sampler2DShadow shadows;
 uniform vec4 move,parts,optics;
 uniform vec3 theme;
 uniform vec2 resolution;
 uniform int offer;
 in vec3 P,N0;
 in vec2 uv;
 in vec4 sun;
 flat in int mat;
 out vec4 color;
 float rand(vec2 q){return fract(52.982*fract(dot(q,vec2(.06711056,.00583715))));}
 float b(float t){return exp(-t*t);}
 float grit(vec2 q){
  vec2 f=fract(q);f=f*f*(3.-2.*f);vec2 i=floor(q);
  return mix(mix(rand(i),rand(i+vec2(1,0)),f.x),mix(rand(i+vec2(0,1)),rand(i+vec2(1)),f.x),f.y);
 }
 float shade(){
  vec3 q=sun.xyz*.5+.5;
  if(max(abs(q.x-.5),abs(q.y-.5))>.496)return 1.;
  float s=0.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
   s+=texture(shadows,q+vec3(vec2(i,j)*.00123,-.0011));
  }
  return s/9.;
 }
 void main(){
  vec2 screen=gl_FragCoord.xy/resolution;
  vec3 n=normalize(cross(dFdx(P),dFdy(P)));
  vec3 v=normalize(vec3(-N0.xy,optics.z-N0.z));
  vec3 nc=normalize(cross(dFdx(N0),dFdy(N0)));
  vec3 R=reflect(-v,nc);
  vec3 light=normalize(vec3(-.54,.68,1.));
  float key=max(dot(n,light),0.);
  float grain=rand(floor(P.xy*617.))-.5;
  vec3 gold=vec3(1.,.70,.355);
  float under=shade();
  float fleck=rand(gl_FragCoord.xy)-.5;
  float front=.38+.62*key;
  float spec=.26+.45*max(0.,R.y)+.68*b((R.x+.56)*4.)+.4*b((R.x-.72)*7.)+.63*b((R.y-.38)*17.)+.46*b((R.y+.78)*11.);
  vec3 col;
  if(mat==0){
   float a=grit(P.xy*9.),d=grit(P.xy*45.);
   float lines=sin(P.y*179.+a*2.);
   float shine=b((P.x+1.28-P.y*.4+move.z)*.45);
   vec2 mid=vec2(P.x,P.y+move.z*6.22);
   float pool=b(length(mid*vec2(.29,.34)));
   float crease=sin(P.x*13.+a*.2);
   col=theme*(.2+.78*pool+.24*shine+.065*crease+.14*d+.059*lines+.3*grain);
   col+=vec3(.20,.145,.064)*shine*.5+vec3(.024,.012,.004);
   col*=.46+.54*under;
  }else if(mat<=4){
   float brushed=sin(490.*P.y+50.*P.x);
   vec3 metal=mat==1?gold:mat==2?vec3(.48,.255,.109):mat==3?vec3(.16,.128,.098):vec3(.83,.81,.75);
   col=metal*(.24+.86*spec+.066*grain+.013*brushed)*(.61+.39*front);
   col+=vec3(1.,.89,.69)*max(0.,spec-1.21)*.62;
   col*=.53+.47*under;
  }else if(mat<20){
   float wood=sin(P.y*64.+4.*sin(P.x*2.+P.y*4.)+4.*grit(6.*P.xy));
   if(mat==5)col=vec3(.235,.098,.043)*(.9+.13*wood)+gold*spec*.06;
   else if(mat==6)col=vec3(.94,.821,.626);
   else if(mat==7)col=vec3(.088,.056,.035)+gold*spec*.043;
   else if(mat==8)col=vec3(.63,.112,.064)+vec3(.28,.14,.07)*spec*.43;
   else if(mat==9)col=vec3(.051,.277,.238);
   else if(mat==10)col=vec3(.37,.147,.065)*(.84+.19*grit(P.xy*210.));
   else if(mat==11)col=vec3(.96,.582,.135)*1.18;
   else if(mat==12)col=vec3(.047,.173,.198);
   else if(mat==13)col=vec3(.104,.064,.046)+gold*.047*spec;
   else if(mat==14)col=vec3(.98,.86,.62);
   else if(mat==15)col=vec3(.42,.051,.021)+gold*.037*spec;
   else if(mat==16)col=vec3(.12,.068,.045);
   else col=vec3(.215,.085,.035);
   col*=(.92+.14*grain)*(.62+.52*front)*(.5+.5*under);
  }else{
   vec2 tc=uv;
   if(mat==21&&offer==1)tc=mix(tc,vec2(.52+tc.x*.48,.25+tc.y*.5),move.y);
   if(mat==20&&offer==0){
    vec2 loc=vec2(P.x-parts.x,P.y+.012);
    float radius=length(loc);
    if(radius<.584)tc-=loc*vec2(.047,-.079);
   }
   col=texture(pages,vec3(tc,float(mat-20))).rgb;
   if(mat==20&&offer==0&&length(vec2(P.x-parts.x,P.y+.012))<.581){
     col*=1.16;
     col+=vec3(.14,.167,.165)*b((P.x-parts.x+.44*P.y+.29)*6.);
   }
   if(mat==20&&offer==1)col+=vec3(.13,.09,.04)*b((P.x-.3*P.y+2.-4.*parts.w)*9.);
   col*=.96+.066*grain+.053*front;
   if(mat!=27)col*=.63+.37*under;
   if(mat==27)col*=1.025;
  }
  // Keep the outgoing hardware in shadow as the camera reaches the reference print.
  float previous=smoothstep(-4.,-2.1,P.y)*smoothstep(.55,.98,move.z);
  col=mix(col,theme*.26,previous*.982);
  if(mat==0)col+=gold*.024*b((P.y+2.+sin(P.x*.7))*.55);
  float edge=smoothstep(.28,.76,length((screen-.5)*vec2(1.,1.13)));
  vec3 rgb=col*(1.-edge*.39)+fleck*.022;
  color=vec4(rgb,1.);
 }`;
 function program(fragment){
  const pg=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fragment]]){
   const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(pg,sh);gl.deleteShader(sh)
  }
  gl.linkProgram(pg);if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pg));
  const u={};for(let k of ['focus','angle','optics','shift','parts','move','pages','shadows','depthOnly','theme','resolution','offer'])u[k]=gl.getUniformLocation(pg,k);
  return {pg,u}
 }
 const main=program(fs),depth=program('#version 300 es\nprecision highp float;void main(){}');
 gl.enable(gl.DEPTH_TEST);
 const shadow=gl.createTexture(),fbo=gl.createFramebuffer();
 gl.bindTexture(gl.TEXTURE_2D,shadow);
 gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,1536,1536);
 for(const [key,val] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,key,val);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadow,0);
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Depth map unavailable');
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 const pages=gl.createTexture(),target=gl.TEXTURE_2D_ARRAY;
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(target,pages);
 gl.texStorage3D(target,11,gl.RGBA8,1024,768,8);
 gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const vao=gl.createVertexArray(),vertices=gl.createBuffer(),indices=gl.createBuffer();
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vertices);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
 for(let k=0;k<3;k++){gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,k===0?3:2,gl.FLOAT,false,28,[0,12,20][k])}
 const {sin,cos,PI}=Math,tau=2*PI;
 let count=0,id=0,lastShadow='',sheet,tag,prepared=false;
 const proof=[[4.12,3.56],[4.62,2.46],[3.7,3.73],[2.78,4.01]];
 const stops=[[-1.8,-6.08],[1.64,-5.9],[1.94,-6.25],[-1.44,-6.04]];
 function model(){
  const a=[],ix=[];
  function mesh(w,h,m,g,fn){
   const start=a.length/7;
   for(let y=0;y<=h;y++)for(let x=0;x<=w;x++){
    const u=x/w,v=y/h,k=start+y*(w+1)+x;
    a.push(...fn(u,v),u,v,m,g);
    if(y<h&&x<w)ix.push(k,k+w+1,k+1,k+1,k+w+1,k+w+2)
   }
  }
  function rect(x,y,z,w,h,m,g=0,n=1){mesh(n,1,m,g,(u,v)=>[x+w*(u-.5),y+h*(.5-v),z])}
  function box(x,y,z,w,h,d,m,g=0){
   rect(x,y,z+d/2,w,h,m,g);
   for(let s of [-1,1]){
    mesh(1,1,m,g,(u,v)=>[x+w*(u-.5),y+s*h/2,z+d*(v-.5)]);
    mesh(1,1,m,g,(u,v)=>[x+s*w/2,y+h*(.5-v),z+d*(u-.5)])
   }
  }
  function tube(x,y,z,r,h,m,g=0,axis='z'){
   const cuts=r>.26?96:24;
   function xyz(a,b,c){return axis==='z'?[x+a,y+b,z+c]:axis==='x'?[x+c,y+a,z+b]:[x+a,y+c,z+b]}
   mesh(cuts,1,m,g,(u,v)=>xyz(r*cos(tau*u),r*sin(tau*u),h*(v-.5)));
   for(let s of [-1,1])mesh(cuts,1,m,g,(u,v)=>xyz(v*r*cos(tau*u),v*r*sin(tau*u),h*.5*s))
  }
  function ring(x,y,z,r,t,m,g=0,start=0,span=tau){
   mesh(r>.23?116:26,12,m,g,(u,v)=>[x+(r+t*cos(v*tau))*cos(start+span*u),y+(r+t*cos(v*tau))*sin(start+span*u),z+t*sin(v*tau)])
  }
  function disk(x,y,z,r,m,g=0){
   const start=a.length/7;
   a.push(x,y,z,.5,.5,m,g);
   for(let n=0;n<=144;n++){
    let c=cos(n*tau/144),s=sin(n*tau/144);
    a.push(x+r*c,y+r*s,z,.5+.5*c,.5-.5*s,m,g);
    if(n)ix.push(start,start+n,start+n+1)
   }
  }
  function pin(x,y,z,r=.045,g=0){
   tube(x,y,z,r,.04,1,g);ring(x,y,z+.02,r*.82,r*.15,2,g);box(x,y,z+.022,r*1.12,r*.19,.005,3,g)
  }
  function edge(x,y,z,w,h,t,m,g=0){
   for(let s of [-1,1]){
    box(x,y+s*h/2,z,w+t,t,t,m,g);
    box(x+s*w/2,y,z,t,h,t,m,g)
   }
  }
  function sheetPile(x,y,w,h,z,n=8){
   for(let k=0;k<n;k++)box(x+.012*sin(13*k),y+.04*cos(7*k),z-k*.024,w,h,.023,k%3===1?10:6)
  }
  const [dx,dy]=stops[id],[pw,ph]=proof[id];
  rect(0,-2,-.88,64,52,0);
  for(const s of [-1,1]){
   const x=s*3.46;
   box(x,-2.9,-.77,.32,20,.13,5);
   for(let n of [-.126,.12])tube(x+n,-2.9,-.695,.017,20,1,0,'y');
   for(let j=-14;j<10;j++)pin(x,j*.8,-.69,.044);
   for(let j=0;j<115;j++)box(x-s*.23,3.7-j*.105,-.84,j%10?.045:.11,.008,.02,2);
  }
  // Brass rails connect the exhibit to the illuminated proof below.
  for(let s of [-1,1]){
   const start=s*1.04,end=dx+s*(pw*.5-.24);
   mesh(24,56,2,0,(u,v)=>[mix(start,end,smooth(v))+.035*cos(u*tau),-.95+v*(dy+ph*.45+.95),-.52+.035*sin(u*tau)]);
   for(let j=0;j<5;j++)tube(dx+s*(pw*.5+.078),dy+ph*.34*(1-j*.54),-.16,.062,.16,1);
  }
  box(dx,dy,-.54,pw+.55,ph+.65,.46,5);
  box(dx,dy,-.3,pw+.45,ph+.57,.11,3);
  edge(dx,dy,-.23,pw+.36,ph+.46,.041,1);
  edge(dx,dy,-.17,pw+.135,ph+.122,.068,2);
  rect(dx,dy,-.14,pw,ph,27);
  for(let s of [-1,1])for(let t of [-1,1])pin(dx+s*(pw/2+.131),dy+t*(ph/2+.168),-.105,.049);
  for(let s of [-1,1])for(let j=0;j<20;j++)box(dx+s*(pw*.5+.224),dy+(.46-j*.049)*ph,-.211,.028,.048,.016,1);
  if(id===0){
   box(0,0,-.43,4.61,3.34,.34,5);edge(0,0,-.219,4.51,3.23,.057,1);
   sheetPile(0,0,4.31,2.98,-.087);
   rect(0,0,-.029,4.26,2.94,6);rect(0,0,-.014,4.13,2.78,20);
   for(let s of [-1,1]){
    const x=s*2.08;
    tube(x,0,.15,.229,2.98,6,0,'y');
    for(let t of [-1,1]){
     tube(x,1.493*t,.15,.244,.07,2,0,'y');tube(x,1.555*t,.15,.181,.078,1,0,'y');tube(x,t*1.618,.15,.094,.055,3,0,'y');
    }
   }
   box(0,1.15,.059,3.92,.11,.102,2);box(0,1.18,.124,3.92,.017,.032,1);
   for(let i=-37;i<=37;i++)box(i*.05,1.133,.121,.009,i%5?.036:.082,.017,1);
   // Sliding brass reticle with an optically enlarged field.
   box(0,.805,.15,.13,.63,.097,2,1);
   box(0,1.14,.209,.38,.207,.17,1,1);pin(0,1.14,.302,.061,1);
   for(let j=0;j<6;j++)ring(0,-.012,.078+j*.039,.625,.044,j===0||j===4?2:1,1);
   ring(0,-.012,.311,.59,.025,3,1);
   ring(0,-.012,.324,.608,.009,1,1);
   for(let k=0;k<76;k++){
    let a=tau*k/76;
    tube(.676*cos(a),.676*sin(a)-.012,.187,.01,.145,2,1)
   }
   for(let t of [-1,1]){box(t*.531,-.012,.311,.125,.011,.01,1,1);box(0,t*.53-.012,.306,.011,.12,.01,1,1)}
   box(0,-1.565,-.137,3.68,.186,.094,3);
   for(let i=-10;i<=10;i++)box(i*.164,-1.562,-.079,.092,.054,.013,1)
  }
  if(id===1){
   box(0,0,-.42,4.42,3.5,.53,7);edge(0,0,-.155,4.39,3.47,.07,2);
   box(0,.62,-.035,4.1,1.825,.14,5);
   rect(0,.644,.056,4.09,1.67,7);
   for(let i=-11;i<=11;i++)for(let t of [-1,1])box(i*.17,.64+t*.724,.079,.094,.075,.024,6);
   rect(0,.644,.095,2.22,1.246,21);
   for(let s of [-1,1]){
    const x=s*1.66;
    tube(x,.64,.108,.341,.16,3);ring(x,.64,.2,.318,.034,1);
    for(let j=0;j<9;j++)ring(x,.64,.215,.145+j*.016,.008,2);
    tube(x,.64,.227,.132,.088,1);pin(x,.64,.284,.077);
    for(let t of [-1,1])pin(2.118*s,1.607*t,-.077,.052)
   }
   sheetPile(0,-.92,3.944,1.523,-.093,5);
   rect(0,-.92,-.064,3.94,1.52,20);
   for(let s of [-1,1]){
    tube(s*1.99,-.904,.017,.095,1.55,2,0,'y');
    tube(0,-.193,.047,.055,4.133,1,0,'x');
    tube(0,-1.634,.034,.079,4.15,2,0,'x')
   }
   box(0,-.187,.151,.286,.17,.121,1,3);pin(0,-.187,.226,.053,3);
   box(0,-.921,.102,.026,1.386,.041,2,3);
   ring(0,0,.166,.078,.019,8,2);tube(0,0,.139,.037,.02,1,2);
  }
  if(id===2){
   for(let i=0;i<5;i++)tube(0,0,-.535+i*.157,1.886-i*.037,.159,[3,2,3,1,3][i]);
   ring(0,0,.163,1.71,.072,1);
   disk(0,0,.189,1.667,20);
   for(let k=0;k<128;k++){
    let t=k/128*tau;
    tube(1.818*cos(t),1.818*sin(t),-.128,.016,.47,k%4?2:1)
   }
   for(let i=0;i<4;i++){
    let a=PI*.5-i*PI*.5;
    const x=1.285*cos(a),y=1.285*sin(a);
    ring(0,0,.224,1.517,.035,i===1?8:1,0,a-.717,1.434);
    tube(x,y,.245,.178,.096,3,20+i);ring(x,y,.295,.173,.021,1,20+i);
    tube(x,y,.309,.14,.048,i===1?8:9,20+i);
    disk(x,y,.337,.124,21+i,20+i);
    pin(1.476*cos(a+.785),1.476*sin(a+.785),.264,.056);
   }
   tube(0,0,.294,.842,.254,2);ring(0,0,.43,.799,.038,1);
   disk(0,0,.45,.772,25);ring(0,0,.457,.731,.014,2);
   ring(0,0,.492,.898,.029,1,4,-.26,.52);
   box(.964,0,.49,.153,.035,.036,1,4);
   ring(1.285,0,.499,.222,.028,1,4);
  }
  if(id===3){
   box(0,0,-.46,4.25,3.47,.36,10);edge(0,0,-.255,4.143,3.358,.044,2);
   box(0,.017,-.201,4.008,3.165,.073,13);
   for(let j=0;j<3;j++){
    const k=5+j;
    box(0,-.162,.044,3.688,2.82,.058,6,k);
    rect(0,-.162,.109,3.66,2.79,20+j,k,42);
    box((j-1)*1.112,1.33,.071,1.037,.222,.061,9+j,k);
    rect((j-1)*1.112,1.33,.139,1.007,.189,23+j,k);
   }
   box(0,-.926,.64,4.238,1.52,.111,10,8);
   rect(0,-.926,.702,4.205,1.49,26,8);
   for(let s of [-1,1]){
    box(s*2.054,-.929,.727,.11,1.526,.091,2,8);
    for(let j=0;j<3;j++)pin(s*2.05,-.32-j*.6,.778,.031,8);
    box(0,-.929+s*.684,.729,4.08,.017,.012,1,8)
   }
   tube(1.36,-.91,.754,.417,.069,15,8);
   ring(1.36,-.91,.797,.362,.025,8,8);
   ring(1.36,-.91,.798,.31,.011,8,8);
   ring(1.36,-.91,.805,.205,.038,1,8);
   box(1.36,-.91,.817,.543,.059,.037,1,8);
   for(let j=0;j<60;j++)tube(1.36+.395*cos(tau*j/60),-.91+.395*sin(tau*j/60),.771,.032,.059,15,8);
  }
  count=ix.length;
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(ix),gl.STATIC_DRAW)
 }
 const paper=document.createElement('canvas');paper.width=1024;paper.height=768;
 const ctx=paper.getContext('2d',{alpha:false});
 function print(){
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(target,pages);
  const c=ctx,cream='#ffedc8',red='#993824',dark='#292118',gold='#ffcc78';
  function fill(color,x=0,y=0,w=1024,h=768){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function type(s,x,y,size,color=dark,font='film',align='left'){
   c.font=size+'px '+font;c.fillStyle=color;c.textAlign=align;c.fillText(s,x,y)
  }
  function stroke(color,width,x,y,...rest){
   c.beginPath();c.moveTo(x,y);c.strokeStyle=color;c.lineWidth=width;
   for(let j=0;j<rest.length;j+=2)c.lineTo(rest[j],rest[j+1]);c.stroke()
  }
  function circle(x,y,r,color,l=3){
   c.beginPath();c.arc(x,y,r,0,tau);c.strokeStyle=color;c.lineWidth=l;c.stroke()
  }
  function grain(){
   let n=169;const rnd=()=>((n=Math.imul(n,16807)>>>0)/4294967296);
   c.save();c.globalAlpha=.085;
   for(let i=0;i<27000;i++)fill(i%2?'#fff8dd':'#432511',rnd()*1024,rnd()*768,rnd()*2+1,1);
   c.restore()
  }
  function upload(n){
   gl.texSubImage3D(target,0,0,0,n,1024,768,1,gl.RGBA,gl.UNSIGNED_BYTE,paper)
  }
  if(id===0){
   fill('#0b4946');
   for(let i=0;i<42;i++){
    fill('#b4e6d620',25*i,0,1.65,768);fill('#b4e6d620',0,25*i,1024,1.65)
   }
   type('BEARING REGISTER',91,166,67,cream);
   c.strokeStyle='#ffe4aa';c.lineWidth=3;c.strokeRect(99,259,826,251);
   for(let j=0;j<4;j++){
    let x=512+(j-1.5)*204.55,clr='#ebf3d5';
    type('B0'+(j+1),x,232,38,gold,'film','center');
    type('J0'+(j+1),x,566,38,cream,'film','center');
    c.strokeStyle=clr;c.lineWidth=2;c.strokeRect(x-82,306,164,156);
    circle(x,384,60,clr);circle(x,384,43,clr,2);
    for(let s of [-1,1])for(let t of [-1,1])circle(x+s*68,384+t*63,5.8,clr,2);
    c.setLineDash([12,6,3,6]);stroke(clr,2,x,251,x,519);stroke(clr,2,x-110,384,x+110,384);c.setLineDash([]);
    fill('#0a4946',x-36,365,72,39);type('B0'+(j+1),x,398,37,gold,'film','center')
   }
   stroke(cream,2,83,621,941,621);
   type('NORTH REACH    /    SPAN 07',91,685,28,cream,'monospace');type('BR-17 / REV C',924,685,27,cream,'monospace','right');
   grain();upload(0)
  }
  if(id===1){
   fill('#fae5bf');
   c.save();c.scale(1,1.94);
   for(let j=0;j<52;j++){
    fill('#87493035',j*21,0,1.5,400);fill('#87493035',0,j*21,1024,1.5)
   }
   type('CH-04    /    DISPLACEMENT',46,70,36);type('HP-17',975,67,30,red,'monospace','right');
   const coords=values[0].map((v,j)=>[74+87.6*j,304-v*265]);
   stroke('#815637',2,74,88,74,304,952,304);
   stroke('#ab331d',6,...coords.flat());
   for(const [x,y] of coords)circle(x,y,4,red);
   type('10:02:00',74,346,22,dark,'monospace');type('10:02:20',951,346,22,dark,'monospace','right');
   c.restore();grain();upload(0);
   c.drawImage(tag,0,0,1024,768);upload(1)
  }
  if(id===2){
   const colors=['#113b40','#183d42','#091a22'];
   const rad=c.createRadialGradient(366,185,10,500,385,526);
   for(let i=0;i<3;i++)rad.addColorStop(i/2,colors[i]);fill(rad);
   c.save();c.scale(1,.75);c.translate(512,512);
   circle(0,0,498,gold);circle(0,0,315,'#dfae70',2);
   for(let j=0;j<144;j++){
    c.rotate(tau/144);fill('#f4d19e',-1,474,j%6?2:4,j%6?8:19)
   }
   for(let j=0;j<4;j++){
    c.save();c.rotate(PI*j*.5);
    for(let s of [-1,1])stroke('#dfb87b98',2,223*s,-223,314*s,-314);
    c.restore()
   }
   c.restore();grain();upload(0);
   for(let j=0;j<4;j++){
    fill(j===1?'#ab3519':'#11645c');c.save();c.scale(1,.75);
    type('J0'+(j+1),512,686,492,cream,'film','center');c.restore();upload(j+1)
   }
   fill('#171716');c.save();c.scale(1,.75);
   circle(512,512,441,'#896b45',3);
   type('H P – 2 2',512,284,62,gold,'monospace','center');
   type('3 / 4',512,661,422,cream,'film','center');
   type('LABELS MATCHED',512,781,55,gold,'monospace','center');
   c.restore();grain();upload(5)
  }
  if(id===3){
   for(let j=0;j<3;j++){
    fill(['#ffefcf','#eddfbf','#f9e7c3'][j]);
    type('HP-17    /    DRAFT RECORD',68,77,28,red,'monospace');
    type('0'+(j+1),955,77,30,dark,'monospace','right');
    type(['Source index','Review history','Exceptions'][j].toUpperCase(),64,188,102);
    const lines=[[['Drawing','BR-17   ·   Rev C'],['Photo','IMG_004'],['Sensor log','CH-04']],[['Reviewer',cases[0].owner],['Finding',cases[0].status],['Sheet','Span 07']],[['Hold point','Open'],['Issue','Span mismatch'],['Next','Confirm mapping']]][j];
    for(let k=0;k<3;k++){
     let y=227+k*90;
     fill('#72482e9e',65,y,890,2);type(lines[k][0],68,y+58,37,dark,'body');type(lines[k][1],952,y+58,37,k===0&&j===2?red:dark,'body','right')
    }
    grain();upload(j);
    fill(['#15574b','#91311b','#1c384a'][j]);
    c.save();c.scale(1,4);type(['SOURCES','HISTORY','OPEN ITEMS'][j],512,131,101,cream,'body','center');c.restore();upload(3+j)
   }
   fill('#733216');c.save();c.scale(1,2.108);
   c.setLineDash([7,6]);c.strokeStyle='#e5a85a';c.lineWidth=1.6;c.strokeRect(61,36,902,294);
   type('NORTH REACH    /    SPAN 07',107,117,21,gold,'monospace');
   type('HANDOVER',101,237,128,'#ffdb98');type('REVIEW COPY    ·    04',107,292,20,gold,'monospace');
   c.restore();grain();upload(6)
  }
  c.drawImage(sheet,0,0,1024,768);upload(7);gl.generateMipmap(target)
 }
 const palette=[[.04,.205,.184],[.303,.108,.051],[.05,.135,.175],[.326,.193,.094]];
 let width,height,small;
 function resize(w,h){
  width=w;height=h;small=w/h<1.04;
  const ratio=Math.min(devicePixelRatio||1,small?2:1.6,2160/Math.max(w,h));
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);lastShadow=''
 }
 function draw(time,progress,selection){
  if(!prepared||gl.isContextLost())return;
  const w=width,h=height;
  const k=(a,b)=>smooth(clamp((progress-a)/(b-a)));
  const macro=k(.095,.927),travel=k(1.129,1.947),open=macro*(1-travel);
  const start=smooth(clamp(time/1290)),entry=(1-start)*(1-macro);
  const drift=(sin(time*.00115)-.12)*.009*(1-macro);
  const turn=sin(PI*travel),lift=sin(PI*macro);
  const side=id===0||id===3?-1:1;
  const lens=Math.max(h*1.24,w*.87);
  const [tx,ty]=stops[id],[pw,ph]=proof[id];
  const field=[5.26,5.17,4.61,5.18][id];
  const hUnits=[3.89,3.99,4.29,4.06][id];
  const px=Math.min((small?.964:.495)*w/field,(small?.332:.522)*h/hUnits);
  const closePx=Math.min((small?.89:.458)*w/[2.61,2.86,2.8,4.04][id],(small?.368:.554)*h/[2.4,1.84,2.5,2.78][id]);
  const proofPx=Math.min((small?.89:.448)*w/(pw+.65),(small?(h<690?.345:.386):.638)*h/(ph+.83));
  const scale=mix(mix(px,closePx,macro),proofPx,travel)*(1-.24*turn-.067*entry);
  const d=lens/scale;
  let sx=mix(side*.235,-side*.231,travel);
  let sy=mix(.458,.46,macro)+.041*travel;
  if(small){sx=0;sy=mix(.615,.586,macro);sy=mix(sy,h<690?.688:.677,travel)}
  const cfg=[
   [[.195,-.13,-.045],[-.08,.12,.021],[.005,-.026,-.009]],
   [[.14,.17,.053],[-.059,-.14,-.042],[-.063,.045,.023]],
   [[-.255,.177,-.055],[.106,-.172,.034],[.016,.021,.008]],
   [[.136,-.131,0],[-.061,.06,0],[-.026,-.015,0]]
  ][id];
  const angle=cfg[0].map((v,n)=>mix(mix(v,cfg[1][n],macro),cfg[2][n],travel));
  angle[0]+=.36*entry+.17*turn+drift;
  angle[1]+=side*(.43*entry+.2*lift-.18*turn)+drift;
  angle[2]+=id===3?0:side*(.139*entry+.106*turn+.077*lift)+drift*.3;
  const sample=mix(0,selection,start);
  const selector=id===0?mix(-1.235,(selection-1.5)*.825,start):id===1?(sample-5)*.3371:id===2?(1-selection)*PI*.5-entry*2.37:selection;
  const pointY=values[0][Math.floor(sample)]||0,pointB=values[0][Math.ceil(sample)]||0;
  const cy=-.92+(.5-(304-mix(pointY,pointB,sample%1)*265)*1.94/768)*1.52;
  const face=[[selector*.83,0,.14],[-.065,.614,.086],[.77*cos(selector),.88*sin(selector),.31],[0,.671,.43]][id];
  let focus=[mix(face[0]*macro,tx,travel)+side*turn*.625,mix(face[1]*macro,ty,travel),mix(mix(.061,face[2],macro),-.138,travel)];
  if(id===2)focus[2]+=.068*(1-macro);
  const parts=[selector,id===2?selection:cy,0,start];
  const move=[progress,entry,travel,open];
  const shadowKey=[selector,parts[1],open,entry].map(x=>x.toFixed(4)).join('/');
  gl.bindVertexArray(vao);
  function project(pipe,only){
   const u=pipe.u;
   gl.useProgram(pipe.pg);gl.uniform1i(u.depthOnly,only);
   gl.uniform4fv(u.parts,parts);gl.uniform4fv(u.move,move);
   if(!only){
    gl.uniform3fv(u.focus,focus);gl.uniform3fv(u.angle,angle);
    gl.uniform4f(u.optics,2*lens/w,2*lens/h,d,0);gl.uniform2f(u.shift,2*sx,1-2*sy);
    gl.uniform1i(u.pages,1);gl.uniform1i(u.shadows,0);gl.uniform2f(u.resolution,canvas.width,canvas.height);gl.uniform1i(u.offer,id);gl.uniform3fv(u.theme,palette[id])
   }
   gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0)
  }
  if(lastShadow!==shadowKey){
   gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,1536,1536);gl.clear(gl.DEPTH_BUFFER_BIT);
   gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,1);project(depth,true);gl.disable(gl.POLYGON_OFFSET_FILL);
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);lastShadow=shadowKey
  }
  gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  project(main,false)
 }
 let token=0;
 async function load(n){
  const version=++token;prepared=false;id=n;
  sheet=new Image();sheet.src=stills[n];
  if(n===1&&!tag){tag=new Image();tag.src='@@FRAME3@@'}
  await Promise.all([sheet.decode(),document.fonts.ready,...(n===1?[tag.decode()]:[])]);
  if(version!==token)return false;
  model();print();lastShadow='';prepared=true;return true
 }
 return {canvas,draw,load,resize}
}
