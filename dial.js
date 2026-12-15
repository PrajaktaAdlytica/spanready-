// The brass counter is seated at (1060,803) in the 1200px Handover Pack.
// Use the archive's camera until the instrument leaves the surface.
function dialCamera(t,q){
 const {sin,cos,PI}=Math;
 const curve=(a,b)=>smooth(clamp((t-a)/(b-a)));
 const m=mobile,cam=archiveCamera(Math.min(t,4.31));
 const rate=cam.width/(1+archivePerspective*.006);
 const startX=cam.cx+rate*460/1200;
 const startY=cam.cy+rate*293/1200;
 const lift=curve(4.31,4.723),land=curve(4.545,4.951),rise=curve(4.31,4.736);
 const orbit=sin(PI*curve(4.31,4.9)),approach=curve(5.094,5.258);
 const focus=curve(5.092,5.319),pass=curve(5.411,5.616);
 const home=m?Math.min(.352*W,.161*H):Math.min(.227*W,.349*H);
 const macro=Math.min(.414*W,.454*H);
 const pilot=mix(macro,home,land);
 const mid=mix(startX,.5*W,lift),high=mix(startY,.492*H,lift);
 const x=mix(mix(mid,W*(m?.5:.285),land),W*.5,approach);
 const y=mix(mix(high,H*(m?.264:.507),land),H*.5,approach);
 const radius=mix(mix(rate*.046,pilot,rise),Math.min(W,H)*.579,focus)
            +pass*(Math.hypot(W,H)*.99-Math.min(W,H)*.579);
 const yaw=(-.44*lift-.54*orbit)*(1-approach),pitch=-.145*lift*(1-approach)+.227*orbit;
 const roll=(.56*orbit*lift)*(1-approach);
 return {x,y,radius,pitch,yaw,roll,turn:-1.15*(1-land)+.78*curve(5.1,5.55),open:curve(5.26,5.515),
   sweep:curve(4.638,4.963),blind:curve(5.123,5.268),lens:mix(archivePerspective*.046,.185,lift)*(1-approach)}
}

function buildDial(gl,redraw){
 const vertex=`#version 300 es
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 normal;
 layout(location=2) in vec2 kind;
 uniform mat3 frame;
 uniform vec4 view;
 uniform float lens,turn;
 out vec3 P,N,L;
 flat out vec2 k;
 void main(){
  float a=(kind.x==3.||kind.x==4.||kind.x==5.)?turn:0.;
  mat2 roll=mat2(cos(a),sin(a),-sin(a),cos(a));
  P=frame*vec3(roll*pos.xy,pos.z);
  N=frame*vec3(roll*normal.xy,normal.z);
  L=pos;k=kind;
  float w=1.-P.z*lens;
  gl_Position=vec4(view.xy*w+P.xy*view.zw,-.35*P.z,w);
 }`;
 const fragment=`#version 300 es
 precision highp float;
 in vec3 P,N,L;
 flat in vec2 k;
 uniform mat3 frame;
 uniform sampler2D enamel;
 uniform float lens,sweep,iris,blind;
 out vec4 outColor;
 const float tau=6.28318530718;
 float bell(float x,float s){float y=x/s;return exp(-y*y);}
 float grain(vec2 p){
  vec3 a=fract(p.xyx*vec3(.1031,.103,.1073));a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z)-.5;
 }
 vec3 card(vec3 r,vec3 aim,vec2 span,float blur,vec3 light){
  vec3 n=normalize(aim),u=normalize(cross(vec3(0.,1.,0.),n)),v=cross(n,u);
  float d=dot(r,n);
  vec2 dist=abs(vec2(dot(u,r),dot(v,r)))/max(.001,d)-span;
  return light*(1.-smoothstep(-blur,blur,max(dist.x,dist.y)))*step(0.,d);
 }
 vec3 studio(vec3 r,float rough){
  vec3 c=vec3(.045,.039,.034)+.044*max(0.,r.y);
  c+=card(r,vec3(-.8,.86,1.),vec2(.48,.86),rough,vec3(2.32,2.16,1.75));
  c+=card(r,vec3(.93,.32,.34),vec2(.23,1.25),rough,vec3(.72,.9,1.21));
  c+=card(r,vec3(-.15,1.,-.6),vec2(1.2,.2),rough,vec3(1.65,1.01,.48));
  c+=card(r,vec3(-.2,-.8,.1),vec2(.9,.35),rough,vec3(.39,.21,.095));
  return c;
 }
 vec3 tone(vec3 c){
  c=max(c,vec3(0.));
  return pow(clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.),vec3(.45455));
 }
 void main(){
  float r=length(L.xy),a=atan(L.y,L.x);
  float pixel=max(fwidth(r),.00001);
  float fibre=grain(floor(L.xy*900.));
  float groove=sin(r*1270.)*(1.-smoothstep(.001,.004,pixel));
  int mat=int(k.x+.5);
  vec3 V=normalize(vec3(-P.xy*lens,1.-P.z*lens));
  vec3 n=normalize(N);
  if(dot(n,V)<0.)n=-n;
  float facing=clamp(dot(n,V),0.,1.);
  vec3 R=reflect(-V,n);
  vec3 gold=vec3(1.,.62,.235);
  vec3 c;
  if(mat==1){
   // Ten overlapping leaves surround a real opening in the WebGL surface.
   // One coordinate system for the aperture outline, seam bevels and enamel.
   float stepA=tau/10.;
   float phase=a+.98*r-iris*.69;
   float section=fract(phase/stepA+.5);
   float across=cos((section-.5)*stepA)*r;
   if(across<iris*.68)discard;
   float edge=section*stepA*r;
   float crisp=max(.00045,pixel*.66);
   float sheen=bell(dot(R,vec3(.84,.41,.0))+.25,.23);
   float reveal=.15+.85*blind;
   vec3 leaf=vec3(.027,.022,.019)*(.78+.33*P.y+.17*fibre);
   leaf+=reveal*(vec3(.018,.015,.012)*section+vec3(.092,.079,.064)*bell(edge,.002+crisp));
   leaf*=1.-.58*reveal*bell(edge-.007,.004+crisp);
   leaf+=gold*bell(across-iris*.68,.004+pixel)*iris;
   leaf*=1.-.86*smoothstep(.514,.647,r);
   vec3 ink=texture(enamel,L.xy*vec2(.5,-.5)+.5).rgb;
   c=leaf+ink*(1.-blind)*1.19;
   c+=vec3(.052,.045,.039)*sheen*(1.-blind);
   c+=vec3(.083,.072,.061)*bell(R.x+.44*R.y+.31,.094)*smoothstep(.25,.7,r);
  }else{
   float rough=.145+.052*fibre+.034*sin(9.*a+17.*r);
   vec3 f0=mat==2?vec3(.48,.46,.42):vec3(.89,.68,.326);
   vec3 radial=normalize(vec3(P.xy,.0001));
   vec3 T=normalize(cross(frame[2],radial));
   float streak=.712*bell(dot(T,normalize(V+vec3(-.78,.85,.91))),.155)
               +.41*bell(dot(T,normalize(V+vec3(.82,.21,.54))),.105);
   float top=smoothstep(.78,.999,abs(dot(n,frame[2])));
   vec3 light=studio(R,rough);
   vec3 satin=vec3(1.,.737,.5)*(.11+.05*P.y+streak+.04*groove)+.126*light;
   c=mix(f0,vec3(1.),pow(1.-facing,5.))*mix(light,satin,top)*(.94+.15*fibre);
   if(mat==2)c*=.19;
   if(mat==3){
    c*=.068;
    if(r>.885&&r<.944){
     float tick=abs(fract((a/tau)*120.+.5)-.5);
     float major=abs(fract((a/tau)*20.+.5)-.5);
     float notch=1.-smoothstep(.047,.085+pixel*9.,tick);
     c+=notch*gold*step(major<.044?.89:.916,r)*.87;
    }
   }
   if(mat==4){
    float lit=smoothstep(k.y-.75,k.y+.1,20.8*sweep);
    c*=.16+.66*lit;
    c+=top*gold*(.012+.284*lit+.85*bell(20.8*sweep-k.y,.89));
   }
   if(mat==5){
    float d=abs(L.x*.88+L.y*.48-k.y);
    c*=1.-.85*(1.-smoothstep(.001,.003+pixel,d));
   }
   if(mat==6){
    float ridges=sin(172.*a);
    c*=.4+.26*ridges*smoothstep(.5,1.,1.-pixel*45.);
   }
   if(mat==7)c=vec3(.72,.074,.015)+.1*c;
   if(mat==8)c+=texture(enamel,L.xy*vec2(.5,-.5)+.5).rgb*.72;
   c*=.55+.45*smoothstep(-.17,.043,L.z);
  }
  outColor=vec4(tone(c),1.);
 }`;
 const pg=gl.createProgram();
 for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const sh=gl.createShader(kind);gl.shaderSource(sh,src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(pg,sh);gl.deleteShader(sh)
 }
 gl.linkProgram(pg);if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pg));
 const u=Object.fromEntries(['frame','lens','turn','view','sweep','iris','blind','enamel'].map(key=>[key,gl.getUniformLocation(pg,key)]));
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);
 const v=[],idx=[],{cos,sin,PI}=Math,tau=PI*2;
 // Turn each radial cross-section independently, so the outer drum can
 // rotate around the fixed direction index and the inner optical barrel.
 function lathe(profile,kind,quality=192,start=0,end=tau,id=0,ox=0,oy=0){
  for(let j=1;j<profile.length;j++){
   const [r,z]=profile[j-1],[r2,z2]=profile[j];
   const dr=r2-r,dz=z2-z,d=Math.hypot(dr,dz),base=v.length/8;
   for(let k=0;k<=quality;k++){
    const a=mix(start,end,k/quality),x=cos(a),y=sin(a);
    for(let h=0;h<2;h++){
     const R=h?r2:r;
     v.push(ox+R*x,oy+R*y,h?z2:z,x*dz/d,y*dz/d,-dr/d,kind,id)
    }
    if(k){const n=base+2*k;idx.push(n-2,n-1,n,n-1,n+1,n)}
   }
  }
 }
 lathe([[.676,-.23],[.938,-.23],[.963,-.224],[.977,-.205],[.98,-.18],[.98,-.161],[.974,-.15]],0);
 lathe([[.974,-.15],[.974,.056]],2);
 lathe([[.98,-.142],[.996,-.131],[.996,.011],[.989,.021]],6,516);
 lathe([[.978,.022],[.995,.036],[1,.055],[1,.095],[.993,.111],[.982,.121],[.962,.121],[.951,.11],[.948,.09]],0);
 lathe([[.95,.09],[.95,.102],[.776,.102],[.77,.08]],3);
 lathe([[.897,.103],[.894,.11],[.884,.111],[.881,.103]],0);
 lathe([[.78,.099],[.776,.119],[.764,.125],[.753,.12],[.746,.105]],0);
 lathe([[.75,.104],[.748,.11],[.66,.11],[.655,.08]],8);
 lathe([[.67,.108],[.664,.126],[.653,.13],[.646,.126],[.638,.117],[.635,.083]],0);
 lathe([[.637,.086],[.637,.01],[.632,-.009],[.631,-.25]],2);
 lathe([[.637,.045],[.628,.054],[.624,.041]],0);
 lathe([[.64,.011],[.001,.011],[0,.011]],1);
 for(let j=0;j<20;j++){
  const a=PI*.5-(j+.5)*tau/20;
  lathe([[.874,.102],[.874,.121],[.867,.13],[.8,.13],[.793,.121],[.793,.102]],4,14,a-.136,a+.136,j+1)
 }
 for(let j=0;j<4;j++){
  const a=(j+.5)*PI*.5,x=.708*cos(a),y=.708*sin(a);
  lathe([[.03,.11],[.034,.117],[.029,.127],[.026,.13],[0,.13]],5,32,0,tau,x*.88+y*.48,x,y)
 }
 lathe([[.745,.111],[.743,.122],[.682,.122],[.681,.111]],7,10,PI*.5-.034,PI*.5+.034);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
 for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?2:3,gl.FLOAT,false,32,i*12)}
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);
 const ink=gl.createTexture();let labelReady=false;
 function printFace(){
  const sheet=document.createElement('canvas');sheet.width=sheet.height=1536;
  const g=sheet.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1536,1536);
  g.translate(768,768);g.textAlign='center';g.fillStyle='#fff1d4';
  g.font='570px film';g.fillText('20',0,131);
  g.fillStyle='#f5bf73';g.font='bold 56px monospace';g.fillText('HOLD POINTS',0,243);
  g.lineWidth=7;g.strokeStyle='#e1ad68';
  for(const y of [-350,-323]){g.beginPath();g.moveTo(-52,y);g.lineTo(52,y);g.stroke()}
  g.beginPath();g.arc(0,-336.5,37,0,tau);g.stroke();
  gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,ink);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sheet);gl.generateMipmap(gl.TEXTURE_2D);
  gl.activeTexture(gl.TEXTURE0);labelReady=document.fonts.status==='loaded'
 }
 // A free turn adjusts only the outer ring. The printed sample size and
 // review decision are independent of this visual interaction.
 const handle=document.getElementById('dialTurn')||document.createElement('button');
 handle.id='dialTurn';handle.type='button';handle.hidden=true;handle.className='moonTurn';
 handle.setAttribute('aria-label','20 hold points. Rotate the outer dial by dragging or pressing the left and right arrows.');
 handle.innerHTML='<span>'+icon('rotate')+' Turn the dial</span>';
 if(!handle.parentNode)$('theatre').append(handle);
 let drag=null,offset=0,target=0,raf=0;
 function animate(){
  raf=0;if(handle.hidden)return;
  offset+=(target-offset)*(drag?1:.23);
  if(Math.abs(target-offset)<.002)offset=target;
  redraw();if(offset!==target)schedule()
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(animate)}
 function shift(sign){target+=sign*PI*.375;schedule()}
 handle.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  handle.setPointerCapture(e.pointerId);target=offset;
  drag={id:e.pointerId,x:e.clientX,initial:offset,moved:false}
 };
 handle.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const diff=e.clientX-drag.x;
  if(Math.abs(diff)>3)drag.moved=true;
  target=drag.initial-diff*5.2/handle.offsetWidth;schedule()
 };
 function finish(e){
  if(!drag||drag.id!==e.pointerId)return;
  if(e.type==='pointerup'&&!drag.moved)shift(-1);
  drag=null
 }
 handle.onpointerup=handle.onpointercancel=handle.onlostpointercapture=finish;
 handle.onclick=e=>{if(e.detail===0)shift(-1)};
 handle.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();shift(e.key==='ArrowLeft'?1:-1)}
 };
 function track(t){
  handle.hidden=t<4.941||t>5.11;
  if(handle.hidden){
   drag=null;cancelAnimationFrame(raf);raf=0;
   if(t<4.54||t>5.62)offset=target=0;
  }else{
   const {x,y,radius:r}=dialCamera(t,window.archiveQ);
   Object.assign(handle.style,{left:px(x-r*.91),top:px(y-r),width:px(r*1.82),height:px(r*2)})
  }
 }
 function draw(t,q){
  if(!labelReady)printFace();
  const p=dialCamera(t,q);
  const hand=offset*smooth(clamp((t-4.54)/.40))*(1-smooth(clamp((t-5.11)/.49)));
  p.turn+=hand;p.yaw+=.179*sin(hand);p.pitch+=.08*sin(1.6*hand);
  const c=cos(p.yaw),s=sin(p.yaw),x=cos(p.pitch),y=sin(p.pitch),a=cos(p.roll),b=sin(p.roll);
  gl.useProgram(pg);gl.bindVertexArray(vao);
  gl.uniformMatrix3fv(u.frame,false,[
   c*a+s*y*b,x*b,-s*a+c*y*b,-c*b+s*y*a,x*a,s*b+c*y*a,s*x,-y,c*x]);
  gl.uniform4f(u.view,2*p.x/W-1,1-2*p.y/H,2*p.radius/W,2*p.radius/H);
  gl.uniform1f(u.turn,p.turn);gl.uniform1f(u.lens,p.lens);gl.uniform1i(u.enamel,4);
  gl.uniform1f(u.sweep,p.sweep);gl.uniform1f(u.iris,p.open);gl.uniform1f(u.blind,p.blind);
  gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0)
 }
 return {draw,track}
}
