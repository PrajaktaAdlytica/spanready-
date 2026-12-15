// Original 35 mm reel. All lengths are normalized to the outer flange radius.
// Both discs share the same director and clock for the match and orbit.
(()=>{
 const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{alpha:true,antialias:true,depth:true,powerPreference:'low-power'});
 if(!gl)return;
 const root=$('world'),turn=document.createElement('button');
 canvas.id='reel3d';canvas.setAttribute('aria-hidden','true');root.insertBefore(canvas,$('dial'));
 turn.className='moonTurn reelTurn';turn.hidden=true;turn.type='button';turn.setAttribute('aria-label','Turn film reel. Drag or use the arrow keys.');
 turn.innerHTML='<span>'+icon('rotate')+' Drag to turn</span>';$('theatre').append(turn);
 const pi=Math.PI,TAU=2*pi;
 // A profile is revolved about the spindle, or about each opening's local axis.
 function geometry(){
  const v=[],idx=[];
  function lathe(profile,mat,segments=164,ox=0,oy=0,face=1){
   const base=v.length/10;
   profile.forEach(([r,z],j)=>{
    const prev=profile[Math.max(0,j-1)],next=profile[Math.min(profile.length-1,j+1)];
    const dr=next[0]-prev[0],dz=next[1]-prev[1],l=Math.hypot(dr,dz)||1;
    for(let i=0;i<=segments;i++){
     const a=i/segments*TAU,c=Math.cos(a),s=Math.sin(a);
     v.push(ox+c*r,oy+s*r,z*face,-c*dz/l,-s*dz/l,face*dr/l,mat,c*r,s*r,face);
     if(j&&i){const d=base+j*(segments+1)+i,b=d-segments-1;idx.push(b-1,b,d,d,d-1,b-1)}
    }
   })
  }
  for(const face of [1,-1]){
   // Rolled edge and shallow stamped grooves on the front and rear plates.
   lathe([[.097,.157],[.18,.157],[.34,.157],[.36,.156],[.365,.152],[.37,.152],[.375,.156],[.383,.157],[.865,.157],[.882,.157],[.889,.154],[.894,.153],[.9,.157],[.91,.158],[.948,.158],[.956,.162],[.962,.172],[.973,.178],[.985,.177],[.995,.169],[.999,.16],[1,.151],[.996,.143],[.985,.136],[.976,.136],[.96,.14],[.94,.142],[.86,.142],[.36,.142],[.3,.142],[.097,.142]],0,224,0,0,face);
   // The hub and threaded retaining rings.
   lathe([[.057,.18],[.057,.218],[.061,.225],[.075,.227],[.083,.223],[.09,.217],[.12,.217],[.124,.22],[.13,.22],[.136,.214],[.139,.195],[.15,.188],[.154,.184],[.154,.17],[.17,.166],[.19,.166],[.193,.173],[.201,.178],[.278,.178],[.287,.174],[.292,.165],[.305,.163],[.31,.169],[.316,.17],[.32,.166],[.322,.155]],2,152,0,0,face);
   lathe([[.056,0],[.056,.185],[.056,.211]],3,88,0,0,face);
   for(let j=0;j<6;j++){
    const a=TAU*j/6,c=Math.cos(a),s=Math.sin(a);
    lathe([[.264,.14],[.25,.136],[.242,.132],[.235,.133],[.23,.137],[.228,.145],[.229,.155],[.235,.162],[.242,.166],[.249,.163],[.255,.158],[.262,.157],[.267,.156]],1,96,.622*c,.622*s,face);
    lathe([[0,.199],[.008,.199],[.014,.197],[.018,.193],[.019,.189],[.019,.181],[.023,.179],[.024,.176]],4,32,.239*c,.239*s,face);
   }
   lathe([[.14,.114],[.22,.115],[.81,.115],[.823,.114],[.825,.109],[.825,.10]],5,190,0,0,face);
  }
  // Film stock between the flanges and dark inner spindle.
  lathe([[.825,.105],[.825,0],[.825,-.105]],6,224);
  lathe([[.059,.025],[0,.025]],3,88);
  return [new Float32Array(v),new Uint32Array(idx)]
 }
 const vs=`#version 300 es
 precision highp float;
 layout(location=0)in vec3 pos;
 layout(location=1)in vec3 normal;
 layout(location=2)in vec4 info;
 uniform mat3 pose;
 uniform float lens;
 uniform vec4 viewport;
 out vec3 P,N,L;
 out vec4 M;
 void main(){
   L=pos;M=info;P=pose*pos;N=pose*normal;
   float w=1.-P.z*lens;
   gl_Position=vec4(viewport.xy*w+P.xy*viewport.zw,-P.z*.195,w);
 }`;
 const fs=`#version 300 es
 precision highp float;
 in vec3 P,N,L;
 in vec4 M;
 uniform float lens,phase,beam;
 uniform mat3 pose;
 uniform sampler2D stamp;
 out vec4 outColor;
 const float PI=3.14159265;
 float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float smoothNoise(vec2 p){
  vec2 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(q),hash(q+vec2(1,0)),f.x),mix(hash(q+vec2(0,1)),hash(q+1.),f.x),f.y);
 }
 float gloss(float x,float w){return exp(-x*x/(w*w));}
 float panel(vec3 refl,vec3 A,vec3 B,float w,float h,float rough){
   vec3 D=normalize(A),U=normalize(cross(D,B)),V=cross(U,D);
   float depth=dot(refl,D);
   vec2 uv=abs(vec2(dot(refl,U),dot(refl,V)))/max(.01,depth);
   return (1.-smoothstep(w-rough,w+rough,uv.x))*(1.-smoothstep(h-rough,h+rough,uv.y));
 }
 vec3 studio(vec3 r,float rough){
   vec3 left=vec3(4.2,3.55,2.65)*panel(r,vec3(-.95,.64,.83),vec3(.22,1,0),.32,.82,rough);
   vec3 top=vec3(1.9,1.81,1.58)*panel(r,vec3(.24,1,.25),vec3(0,0,-1),.80,.13,rough);
   vec3 right=vec3(1.02,1.18,1.35)*panel(r,vec3(1.,.12,.5),vec3(0,1,0),.13,.78,rough);
   vec3 bottom=vec3(1.35,.63,.26)*panel(r,vec3(-.3,-1.,.32),vec3(0,0,-1),.95,.26,rough);
   vec3 behind=vec3(2.65,1.45,.62)*panel(r,vec3(.32,.28,-1.),vec3(0,1,0),.18,1.,rough);
   return vec3(.068,.046,.037)+left+top+bottom+right+behind;
 }
 vec3 tone(vec3 c){
  return pow(clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.),vec3(.4545));
 }
 void main(){
  float r=length(L.xy),a=atan(L.y,L.x);
  int mat=int(M.x+.5);
  float cell=mod(a+PI/6.,PI/3.)-PI/6.;
  float hole=length(vec2(cos(cell)*r-.622,sin(cell)*r));
  float period=max(.0001,fwidth(r));
  vec2 screen=P.xy;
  float radial=length(screen);
  // The outer flange catches first. The curved edge of a moving reflection
  // travels from top left to bottom right to uncover the metal underneath.
  float reveal=phase*2.75-.38;
  float cut=dot(screen,vec2(.87,-.49))+1.-.20*(1.-radial*radial);
  float rim=smoothstep(.935,.99,r)*smoothstep(.0,.16,phase);
  float distanceToLight=reveal-cut;
  float mask=max(rim,smoothstep(-.13,.13,distanceToLight));
  if(mask<.001)discard;
  if(mat==0&&hole<.254)discard;
  vec3 V=normalize(vec3(-P.xy*lens,1.-P.z*lens));
  vec3 normal=normalize(N);
  if(dot(normal,V)<0.)normal=-normal;
  vec3 R=reflect(-V,normal);
  float facing=max(0.,dot(normal,V));
  vec3 color;
  if(mat==5){
   // Layered acetate edges visible through the six ports.
   vec2 hxy=vec2(cos(cell)*r-.622,sin(cell)*r);
   float ao=1.-smoothstep(.14,.25,length(hxy+vec2(.015,-.018)));
   float thread=sin(1190.*r+1.8*sin(69.*r))*.5*(1.-smoothstep(.0015,.004,period))+.5;
   float coil=(.5+.5*sin(425.*r))*mix(.35,1.,thread);
   float sheen=pow(abs(dot(normalize(P.xy),vec2(.81,-.58))),12.);
   color=vec3(.010,.005,.003)+vec3(.082,.038,.014)*(.17+coil+sheen)*(.12+.88*ao);
  }else if(mat==6){
   float strip=abs(fract(a*24./PI)-.5);
   float sprocket=(1.-smoothstep(.16,.20,strip))*(1.-smoothstep(.008,.013,abs(abs(L.z)-.084)));
   float frame=smoothstep(.47,.5,abs(fract(a*6./PI)-.5));
   float glare=pow(max(dot(normal,normalize(vec3(-1.,.2,1.))),0.),18.);
   color=vec3(.025,.012,.008)+vec3(.09,.043,.012)*(.2+glare*3.+.32*frame);
   color=mix(color,vec3(.004,.002,.001),sprocket);
  }else if(mat==3){
   color=vec3(.006,.003,.002)+.012*studio(R,.14);
  }else{
   vec2 point=mat==1||mat==4?M.yz:L.xy;
   float rr=length(point);
   float grain=hash(floor(L.xy*840.))-.5;
   float tarnish=smoothNoise(L.xy*8.)*.6+smoothNoise(L.xy*29.)*.4;
   float groove=sin(rr*1180.)*(1.-smoothstep(.0009,.0035,period));
   float rough=.22+.12*tarnish+grain*.04;
   vec3 F=vec3(.89,.67,.365);
   if(mat==2&&rr<.19)F=vec3(.63,.57,.5);
   if(mat==4)F=vec3(.64,.56,.45);
   float Fres=pow(1.-facing,5.);
   vec3 env=studio(R,rough);
   // The brushed face reflects broad studio lights along the turning marks.
   vec3 radialT=pose*vec3(normalize(point+1.e-6),0.);
   vec3 T=normalize(cross(pose[2],radialT));
   vec3 light=normalize(vec3(-.73,.68,1.05)+V);
   vec3 light2=normalize(vec3(.86,-.52,.82)+V);
   float br=gloss(dot(T,light),.18)*.95+gloss(dot(T,light2),.135)*.46;
   float flatness=smoothstep(.80,.995,abs(dot(normal,pose[2])));
   float wash=.10+.075*(1.+P.y)+.06*P.x;
   float roll=gloss(R.x+.45*R.y+.25,.45);
   vec3 broad=vec3(1.,.79,.63)*(wash+br+.17*roll);
   vec3 reflected=mix(env,.125*env+broad,flatness);
   color=mix(F,vec3(1.),Fres)*reflected*(.84+.28*tarnish+.11*grain+.05*groove);
   if(mat==0){
    color*=.7+.3*smoothstep(.254,.295,hole);
    color*=.57+.43*smoothstep(.317,.36,r);
    if(r>.896&&r<.96&&L.z>.15){
     vec2 tc=vec2(fract(.25-a/(2.*PI)),clamp(.5+(.927-r)*16.,0.,1.));
     color*=1.-.74*texture(stamp,tc).r;
    }
   }
   if(mat==2){
    if(r<.28&&r>.20)color*=vec3(.175,.145,.12);
    if(r>.149&&r<.185)color*=.19;
   }
   if(mat==4&&abs(point.x*.71+point.y*.71)<.0028&&rr<.013)color*=.03;
   if(L.z<-.10)color*=.4;
   color*=.81+.19*facing;
  }
  float reflection=gloss(distanceToLight,.083)+.31*gloss(distanceToLight,.22);
  color+=vec3(1.0,.63,.27)*(reflection*(.04+color.r*2.4)+beam*gloss(dot(screen,vec2(.88,-.475))+.3,.26)*color.r);
  vec3 rgb=tone(color*.84);
  outColor=vec4(rgb*mask,mask);
 }`;
 let program,vao,count,uniform,ready=false,film=null,files=null,dial=null,arcade=null;
 function init(){
  program=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
   gl.attachShader(program,shader);gl.deleteShader(shader)
  }
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);vao=gl.createVertexArray();gl.bindVertexArray(vao);
  const [v,ind]=geometry();count=ind.length;
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);
  for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?4:3,gl.FLOAT,false,40,i*12)}
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ind,gl.STATIC_DRAW);
  uniform=Object.fromEntries(['pose','phase','lens','beam','viewport'].map(k=>[k,gl.getUniformLocation(program,k)]));
  const plate=document.createElement('canvas');plate.width=4096;plate.height=48;
  const ctx=plate.getContext('2d');ctx.fillStyle='white';ctx.font='bold 32px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
  for(let i=0;i<4;i++){
   ctx.fillText(['S P A N R E A D Y','35 MM   •   04','S P A N R E A D Y','REEL   N°  17'][i],i*1024+512,24);
   for(let j=0;j<24;j++){let x=i*1024+(j-12)*22;ctx.fillRect(x,8,3,j%4===0?30:15)}
  }
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,plate);gl.generateMipmap(gl.TEXTURE_2D);
  gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.clearColor(0,0,0,0);ready=true;
  try{film=buildStock(gl,draw)}catch(e){console.warn(e);film=null}
  try{files=film&&buildArchive(gl,film.pics)}catch(e){console.warn(e);files=null}
  try{dial=files&&buildDial(gl,draw)}catch(e){console.warn(e);dial=null}
  try{arcade=dial&&buildArcade(gl,film.pics,draw)}catch(e){console.warn(e);arcade=null}
  window.galleryRequest=arcade?.request;
  window.arcadeReady=()=>!!(ready&&arcade&&film?.ready);
  window.dialReady=()=>!!(ready&&dial&&film?.ready);
  window.archiveReady=()=>!!(ready&&files&&film?.ready)
 }
 function render(spin,yaw,pitch,phase,orbit,flash){
  if(shot.cinema&&files&&shot.t>3.075){
   const t=shot.t;
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   const q=window.archiveQ;
   canvas.style.opacity=dial?1:1-smooth(clamp((t-4.25)/.28));
   const mounted=dial&&q>=2.475&&t<=4.035;
   if(!dial||t<4.72)files.paint(t,q,mounted?()=>dial.draw(t,q):null);
   if(dial&&t>4.035){
    gl.clear(gl.DEPTH_BUFFER_BIT);
    if(arcade&&t>5.259&&galleryOn()){
     gl.depthRange(0,.45);dial.draw(t,q);gl.depthRange(0,1);
     arcade.draw(t,q,galleryWalk)
    }else dial.draw(t,q)
   }
   if(t<3.605){
    gl.clear(gl.DEPTH_BUFFER_BIT);
    film.paint(film.direct(shot,yaw,pitch,.825))
   }
   return
  }
  const f=shot.cinema?film.direct(shot,yaw,pitch,.825):null;
  if(f){spin-=f.roll;canvas.style.opacity=f.fade}
  gl.useProgram(program);gl.bindVertexArray(vao);
  const c=Math.cos(yaw),s=Math.sin(yaw),x=Math.cos(pitch),y=Math.sin(pitch),u=Math.cos(spin),v=Math.sin(spin);
  gl.uniformMatrix3fv(uniform.pose,false,[
   c*u+s*y*v,x*v,-s*u+c*y*v,
   -c*v+s*y*u,x*u,s*v+c*y*u,
   s*x,-y,c*x
  ]);
  const lens=f?f.lens:.16*orbit,scale=.875*(1.-.171*lens);
  gl.uniform4fv(uniform.viewport,f?f.view:[0,0,scale,scale]);
  gl.uniform1f(uniform.lens,lens);gl.uniform1f(uniform.phase,phase);gl.uniform1f(uniform.beam,flash);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  if(!f||f.drawReel)gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0);
  if(f)film.paint(f)
 }
 let angle=0,aim=0,tilt=0,tiltAim=0,prior=0,loop=0,move=null,clock=0,shot=null;
 function spin(now,loopAmbient=true){
  loop=0;
  if(!ready||!shot||document.hidden||route||!motion){prior=0;return}
  if(loopAmbient&&!move&&prior&&now-prior<31){loop=requestAnimationFrame(spin);return}
  const dt=prior?Math.min((now-prior)/1000,.05):0;prior=now;
  const {t,phase,orbit,out,rotation}=shot;
  if(!move)clock+=dt*.095*smooth(clamp((t-.81)/.16))*(1-smooth(clamp((t-1.03)/.135)));
  const response=move?1:1-Math.exp(-10*dt);
  angle+=(aim-angle)*response;tilt+=(tiltAim-tilt)*response;
  const bank=smooth(clamp((t-.66)/.22))-smooth(clamp((t-.88)/.18));
  const bankOut=shot.cinema?smooth(clamp((t-1.025)/.36)):out;
  render(rotation+.35+angle-clock-(shot.cinema?0:out*2.6),orbit*(-.57-.32*bank+tilt-.36*bankOut),orbit*(-.18+.15*bank+.335*bankOut),phase,orbit,Math.sin(pi*phase));
  if(!move&&t>.81&&(t<1.16||Math.abs(tiltAim-tilt)>.001||Math.abs(aim-angle)>.002)&&t<1.56)loop=requestAnimationFrame(spin)
 }
 function draw(){
  if(loop)cancelAnimationFrame(loop);
  spin(performance.now(),false)
 }
 function stop(){
  dial?.track(0);film?.setActive(false);shot=null;move=null;tiltAim=0;turn.hidden=true;canvas.style.visibility='hidden';prior=0;
  cancelAnimationFrame(loop);loop=0
 }
 function step(t,cx,cy,size,rotation,out){
  const cinema=!!film?.ready&&t>1.025;
  if(!ready||!motion||route||t<.335||t>=(cinema?(dial?5.625:files?4.54:3.94):1.84)){if(shot)stop();return}
  const phase=clamp((t-.335)/.335),orbit=smooth(clamp((t-.66)/.26));
  shot={t,phase,orbit,out,rotation,cx,cy,size,cinema};
  film?.setActive(cinema);dial?.track(cinema?t:0);
  const dim=Math.min(innerWidth<760?760:1280,Math.ceil(Math.min(innerWidth,innerHeight)*1.09*Math.min(devicePixelRatio||1,1.55)));
  const dpi=Math.min(devicePixelRatio||1,mobile?1.84:1.5,1920/Math.max(W,H));
  const fw=cinema?Math.round(W*dpi):dim,fh=cinema?Math.round(H*dpi):dim;
  if(canvas.width!==fw||canvas.height!==fh){canvas.width=fw;canvas.height=fh;gl.viewport(0,0,fw,fh)}
  const width=size*(.993/.875);
  if(cinema)Object.assign(canvas.style,{visibility:'visible',width:px(W),height:px(H),left:px(W*.5),top:px(H*.5)});
  else Object.assign(canvas.style,{visibility:'visible',width:px(width),height:px(width),left:px(cx),top:px(cy),opacity:1-smooth(clamp((t-1.45)/.39))});
  turn.hidden=t<.9||t>1.075;
  if(turn.hidden&&move){move=null;tiltAim=0}
  if(!turn.hidden)Object.assign(turn.style,{width:px(size*.92),height:px(size),left:px(cx-size*.46),top:px(cy-size*.5)});
  draw()
 }
 function schedule(){if(!loop)loop=requestAnimationFrame(spin)}
 turn.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  turn.setPointerCapture(e.pointerId);move={x:e.clientX,y:e.clientY,id:e.pointerId,start:angle,tilt,moved:false};aim=angle;tiltAim=tilt
 };
 turn.onpointermove=e=>{
  if(!move||move.id!==e.pointerId)return;
  const dx=(e.clientX-move.x)/turn.offsetWidth,dy=(e.clientY-move.y)/turn.offsetHeight;
  if(Math.hypot(dx,dy)>.012)move.moved=true;
  aim=move.start-dx*4.8;tiltAim=Math.max(-.88,Math.min(1.8,move.tilt+dx*1.55+dy*.9));schedule()
 };
 function release(e){
  if(move&&move.id===e.pointerId){
   if(!move.moved&&e.type==='pointerup')aim-=pi/3;
   move=null;tiltAim=0;schedule()
  }
 }
 turn.onpointerup=turn.onpointercancel=turn.onlostpointercapture=release;
 turn.onclick=e=>{if(e.detail===0){aim-=pi/3;schedule()}};
 turn.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){aim+=e.key==='ArrowLeft'?pi/6:-pi/6;e.preventDefault();schedule()}};
 function offline(){ready=false;window.stockReady=null;window.reelStep=null;root.classList.remove('projecting');stop();paint()}
 function boot(){try{init();window.stockReady=()=>!!film?.ready;window.reelStep=step;root.classList.add('projecting');paint()}catch(error){console.warn(error);offline()}}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();offline()});canvas.addEventListener('webglcontextrestored',boot);
 addEventListener('hashchange',()=>{if(route)stop();else paint()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else paint()});
 $('motion').addEventListener('click',()=>{if(!motion)stop()});pref.addEventListener('change',()=>{if(!motion)stop()});
 boot()
})();
