// Rotating, displaced spherical mesh. Coordinates follow the 0°-centred LRO maps.
(()=>{
 const mount=$('moon'), canvas=document.createElement('canvas'),turn=document.createElement('button');
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,depth:true,powerPreference:'low-power',preserveDrawingBuffer:false});
 if(!gl)return;
 const vertex=`#version 300 es
 precision highp float;
 layout(location=0) in vec2 grid;
 uniform mat3 pose;
 uniform sampler2D elevation;
 out vec2 uv;
 out vec3 unitN;
 out vec3 east;
 void main(){
   uv=grid;
   float phi=(grid.x-.5)*6.2831853;
   float lat=(.5-grid.y)*3.14159265;
   vec3 normal=vec3(sin(phi)*cos(lat),sin(lat),cos(phi)*cos(lat));
   unitN=pose*normal;
   east=pose*vec3(cos(phi),0.,-sin(phi));
   float h=textureLod(elevation,uv,2.0).r-.502;
   vec3 pt=unitN*(1.+h*.012);
   gl_Position=vec4(pt.xy*.993,-pt.z*.82,1.);
 }`;
 const fragment=`#version 300 es
 precision highp float;
 in vec2 uv;
 in vec3 unitN;
 in vec3 east;
 uniform sampler2D surface,elevation;
 uniform vec3 light;
 out vec4 result;
 float sampleH(vec2 d){return texture(elevation,uv+d).r;}
 void main(){
   vec3 n=normalize(unitN);
   vec3 e=normalize(east);
   vec3 north=cross(n,e);
   vec2 px=1./vec2(textureSize(elevation,0));
   vec2 dx=vec2(px.x,0.),dy=vec2(0.,px.y);
   float lonScale=max(.37,sin(uv.y*3.14159265));
   float de=(sampleH(dx)-sampleH(-dx))/lonScale;
   float dn=sampleH(-dy)-sampleH(dy);
   vec3 norm=normalize(n-4.1*(de*e+dn*north));
   float incidence=dot(norm,light);
   float diffuse=max(incidence,0.);
   float visible=smoothstep(-.13,.12,dot(n,light));
   float shade=pow(diffuse,.65)*visible;
   float a=texture(surface,uv).g;
   float rock=pow(max(a,.01),1.5);
   float limb=pow(1.-max(n.z,0.),3.5);
   vec3 earth=vec3(.15,.131,.124)*(.72+.28*n.y);
   vec3 amber=vec3(1.82,1.52,1.11)*shade;
   vec3 rim=vec3(.55,.355,.19)*limb*(.42+.58*visible);
   vec3 rgb=(earth+amber+rim)*rock + vec3(.042,.029,.020);
   vec3 over=max(rgb-.78,0.);
   result=vec4(min(rgb,.78)+.24*(1.-exp(-over/.24)),1.);
 }`;
 let program,meshCount,uniform={},available=false,rafID=0,lastTime=0,clockAngle=0,pan=0,goal=0,tip=0,goalTip=0,stage=0,drag=null,isLogin=false,dirty=true;
 function compile(type,src){
  const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 function bindMap(img,slot,name,gray){
  const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0+slot);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D,0,gray?gl.R8:gl.RGBA,img.width,img.height,0,gray?gl.RED:gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gray?gl.RED:gl.RGBA,gl.UNSIGNED_BYTE,img);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);gl.uniform1i(gl.getUniformLocation(program,name),slot)
 }
 const images=['@@ALBEDO@@','@@HEIGHT@@'].map(url=>{const img=new Image();img.src=url;return img});
 function init(){
  program=gl.createProgram();compile(gl.VERTEX_SHADER,vertex);compile(gl.FRAGMENT_SHADER,fragment);gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const cols=256,rows=128,vertices=new Float32Array(2*(cols+1)*(rows+1)),indices=new Uint16Array(cols*rows*6);
  let p=0,k=0;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   vertices[p++]=i/cols;vertices[p++]=j/rows;
   if(i<cols&&j<rows){const a=j*(cols+1)+i,b=a+cols+1;indices.set([a,b,a+1,b,b+1,a+1],k);k+=6}
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);meshCount=k;
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.clearColor(0,0,0,0);
  uniform.pose=gl.getUniformLocation(program,'pose');uniform.light=gl.getUniformLocation(program,'light');
  bindMap(images[0],0,'surface',false);bindMap(images[1],1,'elevation',true);
  if(gl.getError()!==gl.NO_ERROR)throw Error('Moon texture setup failed');
  available=true;sync()
 }
 function render(yaw,pitch,angle){
  const c=Math.cos(yaw),s=Math.sin(yaw),x=Math.cos(pitch),y=Math.sin(pitch);
  const roll=isLogin?0:window.lunarRoll||0,u=Math.cos(roll),v=Math.sin(roll);
  gl.uniformMatrix3fv(uniform.pose,false,[c*u-v*s*y,c*v+u*s*y,-s*x,-v*x,u*x,y,s*u+v*c*y,s*v-u*c*y,c*x]);
  gl.uniform3f(uniform.light,-Math.sin(angle)*.89,.456,Math.cos(angle)*.89);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,meshCount,gl.UNSIGNED_SHORT,0)
 }
 function show(){return available&&!document.hidden&&(isLogin||(!route&&motion&&stage<.85))}
 function frame(now){
  rafID=0;if(!show()){lastTime=0;return}
  const dt=lastTime?Math.min(.064,(now-lastTime)/1000):0;
  if(!dirty&&motion&&!drag&&now-lastTime<30){rafID=requestAnimationFrame(frame);return}
  lastTime=now;
  if(motion&&!drag)clockAngle+=dt*.060;
  const speed=motion&&!drag?1-Math.exp(-11*dt):1;
  pan+=(goal-pan)*speed;tip+=(goalTip-tip)*speed;
  const push=isLogin?0:smooth(clamp(stage/.68));
  render(.18+clockAngle+pan+push*(window.lunarRoll?.65:1.18),-.10+tip+.20*push, .94-push*.44);
  if(dirty){canvas.parentNode.classList.add('hasGlobe');dirty=false}
  if(motion&&!drag)rafID=requestAnimationFrame(frame)
 }
 function schedule(){
  dirty=true;
  if(show()&&!rafID)rafID=requestAnimationFrame(frame)
 }
 function sync(){
  if(!available)return;
  const host=route==='sign-in'?studio.querySelector('.moonStage'):mount;
  isLogin=host!==mount;
  if(host&&canvas.parentNode!==host){if(canvas.parentNode)canvas.parentNode.classList.remove('hasGlobe');host.appendChild(canvas)}
  if(show()){
   const side=Math.min(innerWidth<760?740:1152,Math.ceil(Math.max(420,Math.min(innerWidth,innerHeight)*.83)*Math.min(1.7,devicePixelRatio||1)));
   if(canvas.width!==side){canvas.width=canvas.height=side;gl.viewport(0,0,side,side)}
   schedule()
  }else{cancelAnimationFrame(rafID);rafID=0;lastTime=0}
  turn.hidden=!show()||isLogin||stage>.14;
  if(!turn.hidden)align()
 }
 function align(){
  const r=mount.getBoundingClientRect();
  Object.assign(turn.style,{left:r.x+'px',top:r.y+'px',width:r.width+'px',height:r.height+'px'})
 }
 canvas.className='globe3d';canvas.setAttribute('aria-hidden','true');
 turn.hidden=true;turn.type='button';turn.className='moonTurn';turn.setAttribute('aria-label','Rotate Moon. Drag horizontally or use arrow keys.');turn.title='Drag to turn the Moon';
 turn.innerHTML='<span>'+icon('rotate')+' Drag to turn</span>';
 $('theatre').append(turn);
 turn.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary)return;
  turn.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:pan,alt:tip,moved:false};goal=pan;goalTip=tip;schedule()
 };
 turn.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.abs(dx)+Math.abs(dy)>4)drag.moved=true;
  goal=drag.yaw+dx*3.5/turn.offsetWidth;
  goalTip=Math.max(-.9,Math.min(.9,drag.alt+dy*1.6/turn.offsetHeight));schedule()
 };
 function finish(e){
  if(!drag||drag.id!==e.pointerId)return;
  if(!drag.moved&&e.type==='pointerup')goal+=Math.PI/5;
  drag=null;schedule()
 }
 turn.onpointerup=turn.onpointercancel=turn.onlostpointercapture=finish;
 turn.onclick=e=>{if(e.detail===0){goal+=Math.PI/5;schedule()}};
 turn.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){goal+=(e.key==='ArrowLeft'?-1:1)*Math.PI/8;e.preventDefault();schedule()}};
 window.refreshGlobe=sync;
 window.moonStep=d=>{
   const was=stage;stage=d;
   if(!available)return;
   if((was<.85)!==(d<.85)||d<.85||!motion)sync();
   if(!isLogin&&show()&&d>.15&&d<.7&&rafID){cancelAnimationFrame(rafID);frame(performance.now())}
 };
 addEventListener('hashchange',sync);addEventListener('resize',sync);document.addEventListener('visibilitychange',sync);
 $('motion').addEventListener('click',sync);pref.addEventListener('change',sync);
 function fallback(){available=false;turn.hidden=true;canvas.parentNode?.classList.remove('hasGlobe');canvas.remove();cancelAnimationFrame(rafID);rafID=0}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});canvas.addEventListener('webglcontextrestored',()=>{try{init()}catch{fallback()}});
 Promise.all(images.map(img=>img.decode())).then(init).catch(fallback)
})();
