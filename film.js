// A single two-sided film mesh. The feed coordinate measures distance along
// the stock, in the same units as the reel (outer radius = 1).
function buildStock(gl,requestDraw){
 const pics=['@@FRAME0@@','@@FRAME1@@','@@FRAME2@@','@@FRAME3@@'].map(src=>{const a=new Image();a.src=src;return a});
 const vertex=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 pos;
 layout(location=1) in vec2 coord;
 layout(location=2) in vec3 unitNormal;
 uniform vec4 view;
 uniform float perspective;
 out vec3 P,N;
 out vec2 uv;
 void main(){
   P=pos;N=unitNormal;uv=coord;
   float w=1.-perspective*pos.z;
   gl_Position=vec4(view.xy*w+view.zw*pos.xy,-.195*pos.z,w);
 }`;
 const fragment=`#version 300 es
 precision highp float;
 precision highp sampler2DArray;
 in vec3 P,N;
 in vec2 uv;
 uniform sampler2DArray photos;
 uniform sampler2D marks;
 uniform vec4 state;
 uniform float lead;
 uniform float exposure;
 uniform float over,trimBack;
 out vec4 result;
 float box(vec2 p,vec2 b,float r){
   vec2 q=abs(p)-b+r;
   return min(max(q.x,q.y),0.)+length(max(q,0.))-r;
 }
 float hair(float v,float d){return 1.-smoothstep(.0,max(.00001,d),abs(v));}
 float grain(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 void main(){
  float s=uv.x,y=uv.y;
  if(s<.75){s+=trimBack;if(trimBack>.749||s>=.75)discard;}
  float pitch=1./32.;
  float edge=min(y,1.-y);
  float cut=box(vec2((fract(s/pitch)-.5)*pitch,(edge-.072)*.212),vec2(.0086,.0068),.00165);
  float aa=max(.00015,fwidth(s));
  if(cut<0.)discard;
  vec3 gold=vec3(.96,.67,.29);
  vec3 c=vec3(.079,.059,.049);
  float a=floor(4.*s),u=fract(4.*s);
  vec2 q=vec2((u-.5)/.922+.5,(y-.5)/.672+.5);
  float tag=floor(4.*s);
  bool inPhoto=s>=0.&&s<1.;
  float windowEdge=box((q-.5)*vec2(.2305,.14246),vec2(.11525,.07123),.0025);
  float frameEdge=box(vec2((u-.5)*.25,(y-.5)*.212),vec2(.118,.0735),.003);
  vec2 read=q;
  if(a==3.)read=mix(vec2(.493,.236)+q*vec2(.49,.49),q,state.x);
  vec3 shot=texture(photos,vec3(clamp(read,.0008,.9992),clamp(a,0.,3.))).rgb;
  float rim=hair(edge-.021,.006)+.36*hair(edge-.115,.004);
  c+=vec3(.16,.107,.065)*rim;
  c+=vec3(.48,.37,.25)*(1.-smoothstep(0.,max(aa,.0011),cut));
  if(inPhoto){
    float number=texture(marks,vec2(clamp(s,.0001,.9999),clamp((y-.846)/.045,0.,1.))).r;
    c+=gold*number*step(.846,y)*step(y,.891);
    c=mix(c,shot,1.-smoothstep(-aa,aa,windowEdge));
    float sel=1.-step(.25,abs(tag-state.y));
    float hot=1.-step(.25,abs(tag-over));
    float thickness=.0012+max(0.,.85*aa-.0005);
    float accent=smoothstep(-thickness-aa,-thickness,frameEdge)*(1.-smoothstep(thickness,thickness+aa,frameEdge));
    c=mix(c,mix(gold,vec3(1.,.94,.76),hot),accent*max(sel,hot)*state.z);
  }else{
    float stripe=abs(fract(s*23.)-.5);
    float mark=step(.41,stripe)*(1.-step(.028,abs(y-.5)));
    c+=vec3(.12,.068,.024)*mark;
    c+=vec3(.07,.041,.021)*hair(edge-.146,.005);
  }
  vec3 n=normalize(N);
  vec3 eye=normalize(vec3(-P.xy*.09,1.));
  if(dot(n,eye)<0.) n=-n;
  float visible=max(.0,dot(n,eye));
  vec3 R=reflect(-eye,n);
  float gleam=exp(-pow(abs((R.x+.31*R.y+.43)*6.),2.));
  float warm=pow(max(0.,dot(R,normalize(vec3(.43,-.36,.84)))),18.);
  float shadow=smoothstep(.39,.83,lead+s*.994);
  float speed=state.w;
  float reflectivity=(.06+.94*speed);
  vec3 sheen=vec3(1.,.87,.62)*(.29*gleam+.24*warm+.24*pow(1.-visible,2.))*reflectivity;
  float wear=grain(floor(uv*vec2(3190.,642.)))-.5;
  c=c*mix(.53,1.,shadow)*(.72+.28*visible)+sheen+wear*.029;
  c+=vec3(.39,.255,.116)*(1.-smoothstep(0.,max(aa,.00095),edge*.212));
  c*=.94+.06*exposure;
  result=vec4(c,1.);
 }`;
 const pg=gl.createProgram();
 for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const shader=gl.createShader(kind);gl.shaderSource(shader,src);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(pg,shader);gl.deleteShader(shader)
 }
 gl.linkProgram(pg);if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pg));
 const uni=Object.fromEntries(['view','perspective','state','lead','marks','photos','exposure','over','trimBack'].map(k=>[k,gl.getUniformLocation(pg,k)]));
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 const segments=384,rows=5,stride=8,vertices=new Float32Array((segments+1)*rows*stride),index=new Uint16Array(segments*(rows-1)*6);
 let k=0;
 for(let i=0;i<segments;i++)for(let j=0;j<rows-1;j++){
  let a=i*rows+j,b=a+rows;index.set([a,b,b+1,b+1,a+1,a],k);k+=6
 }
 gl.bufferData(gl.ARRAY_BUFFER,vertices.byteLength,gl.DYNAMIC_DRAW);
 for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,[3,2,3][i],gl.FLOAT,false,32,[0,12,20][i])}
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,index,gl.STATIC_DRAW);
 const plates=gl.createTexture(),type=gl.createTexture();
 let ready=false,opening=review?1:0,startValue=opening,target=opening,startAt=0,hover=-1,refresh=0,visible=false;
 Promise.all(pics.map(img=>img.decode())).then(()=>{
  if(gl.isContextLost())return;
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D_ARRAY,plates);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY,10,gl.RGBA8,1000,630,4);
  pics.forEach((img,i)=>gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,1000,630,1,gl.RGBA,gl.UNSIGNED_BYTE,img));
  gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  const c=document.createElement('canvas');c.width=4096;c.height=44;const g=c.getContext('2d');
  g.fillStyle='#fff';g.font='bold 33px monospace';g.textBaseline='middle';
  for(let i=0;i<4;i++){
   g.fillText('SR   0'+(i+1),1024*i+49,22);
   g.font='26px monospace';g.fillText('10:02:'+[2,6,10,14][i].toString().padStart(2,'0'),1024*i+782,22);g.font='bold 33px monospace';
   g.beginPath();g.moveTo(1024*i+218,10);g.lineTo(1024*i+238,22);g.lineTo(1024*i+218,34);g.fill()
  }
  gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,type);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);
  gl.activeTexture(gl.TEXTURE0);
  if(gl.getError()!==gl.NO_ERROR)return;
  ready=true;paint()
 }).catch(()=>{ready=false});
 const {sin,cos,hypot}=Math;
 
 
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 function redraw(){
  if(visible&&!refresh)refresh=requestAnimationFrame(()=>{refresh=0;if(visible&&!document.hidden&&motion&&!route)requestDraw()})
 }
 const onPick=()=>{
  if(target!==Number(!!review)){
   startValue=opening;target=Number(!!review);startAt=performance.now();
   if(!visible||!motion)opening=target;
  }
  redraw()
 };
 photos.forEach((el,i)=>{
  el.onpointerenter=el.onfocus=()=>{hover=i;redraw()};
  el.onpointerleave=el.onblur=()=>{hover=-1;redraw()}
 });
 window.updateStock=onPick;
 function setActive(value){
  if(visible&&!value)photos.forEach(b=>b.removeAttribute('style'));
  visible=value;$('tapeStage').classList.toggle('liveStock',value);
  if(!value){hover=-1;opening=target=Number(!!review)}
 }
 // Integrate a unit tangent rather than stretching a line between endpoints.
 // The reel axis supplies the initial cross-section. The guide rolls it into
 // the light-table plane only after it is clear of both flanges.
 function direct(shot,yaw,pitch,rollRadius){
  const {t,cx,cy,size}=shot,m=mobile;
  const r=(a,b)=>smooth(clamp((t-a)/(b-a)));
  const feed=2.51*r(1.035,1.795),lead=feed-1.004;
  const x=cos(pitch),y=sin(pitch),c=cos(yaw),s=sin(yaw);
  const pose=(u,v,w)=>[c*u+s*y*v+s*x*w,x*v-y*w,-s*u+c*y*v+c*x*w];
  const phi=m?.54:.71,base=pose(rollRadius*cos(phi),rollRadius*sin(phi),0);
  const tangent=pose(sin(phi),-cos(phi),0),edge=pose(0,0,-1);
  const initialAzimuth=Math.atan2(tangent[1],tangent[0]),initialDepth=Math.asin(tangent[2]);
  const initialRoll=Math.atan2(edge[2]/cos(initialDepth),-sin(initialAzimuth)*edge[0]+cos(initialAzimuth)*edge[1]);
  const flat=r(1.54,1.955),zoom=r(2.055,2.925),leave=window.archiveReady?.()?0:r(3.24,3.99);
  const drive=sin(Math.PI*zoom),wave=1-flat;
  const twist=(m?-.86:-.18)*wave+.052*(1-zoom)-.102*drive+.35*leave;
  const lens=mix(.16,.275,r(1.24,1.54))*(1-flat)+.27*drive;
  const step=feed/segments;
  let xyz=base,q=0;
  for(let i=0;i<=segments;i++){
   const dist=i*step,u=dist-lead;
   const bend=smooth(clamp((dist-.535)/.72));
   // Interpolate the launch frame in angles. Blending two width vectors
   // directly would collapse the inner edge during the half twist.
   const course=mix(initialAzimuth,twist+wave*(.315*sin(dist*4.55-4.2+.85*feed)+.02)+drive*.09*sin(u*5.)+.2*leave*sin(u*4.),bend);
   const depth=mix(initialDepth,wave*(.56*cos(5.0*dist-5.7+.64*feed)+.235)+drive*(.35*sin(u*4.8-2.2)-.21)+leave*.55,bend);
   const along=[cos(course)*cos(depth),sin(course)*cos(depth),sin(depth)];
   const bank=mix(initialRoll,wave*(.53*sin(4.7*dist-4.8+.62*feed)-.055)+drive*(.235+.20*cos(4*u))-.86*leave,bend);
   const v=[-sin(course)*cos(bank)-cos(course)*sin(depth)*sin(bank),cos(course)*cos(bank)-sin(course)*sin(depth)*sin(bank),cos(depth)*sin(bank)];
   const n=cross(along,v);
   if(i)xyz=xyz.map((a,j)=>a+along[j]*step);
   for(let row=0;row<rows;row++){
    const f=row/(rows-1),off=(.5-f)*.212,bow=.004*wave*bend*(1-4*(f-.5)**2);
    for(let j=0;j<3;j++)vertices[q++]=xyz[j]+v[j]*off+n[j]*bow;
    vertices[q++]=u;vertices[q++]=f;
    vertices[q++]=n[0];vertices[q++]=n[1];vertices[q++]=n[2]
   }
  }
  const coord=(d,row=2)=>{
   const v=clamp(d/Math.max(feed,.0001))*segments,i=Math.min(Math.floor(v),segments-1),a=(i*rows+row)*stride;
   const f=j=>mix(vertices[a+j],vertices[a+rows*stride+j],v-i);
   const w=1-lens*f(2);return [f(0)/w,-f(1)/w]
  };
  const follow=r(1.235,1.56);
  const baseScale=.4965*size*(1-.171*lens);
  const resting=Math.min(W*(m?.96:.89),H*(m?1.08:1.50));
  const close=Math.min(W*(m?2.99:1.75),H*(m?1.27:2.61));
  const run=mix(baseScale,Math.min((m?.83:.56)*W,.91*H),r(1.115,1.43));
  const flight=mix(run,Math.min((m?1.75:1.145)*W,1.88*H),r(1.39,1.65));
  const settle=mix(resting,close,zoom)+drive*Math.min(.32*W,.5*H);
  let amount=mix(flight,settle,flat)*(1-.14*leave);
  const look=mix(mix(.28,.54,r(1.36,1.56)),.50,flat)+.375*zoom;
  let lock=coord(mix(feed*(m?.62:.605),lead+look,r(1.38,1.79)));
  let landingX=W*mix(.5,m?.50:.248,zoom)-W*.52*leave;
  let landingY=H*mix(m?.53:.523,m?.258:.505,zoom)-H*.84*leave;
  if(t>3.075&&window.archiveReady?.()){
   const dock=archiveCamera(t,window.archiveQ),u=r(3.09,3.575);
   amount=mix(amount,dock.width*1.4,u);
   landingX=mix(landingX,dock.cx+dock.width*.237,u);
   landingY=mix(landingY,dock.cy+dock.width*.033,u)-Math.sin(u*Math.PI)*.065*H;
  }
  const startX=cx-W*(m?.19:.155)*r(1.09,1.37);
  const startY=cy+H*(m?.06:-.14)*r(1.09,1.43);
  const ox=mix(startX,landingX-lock[0]*amount,follow);
  const oy=mix(startY,landingY-lock[1]*amount,follow);
  const view=[2*ox/W-1,1-2*oy/H,2*amount/W,2*amount/H];
  if(t>1.45&&t<2.54){
   photos.forEach((b,j)=>{
    const corners=[[j*.25,0],[j*.25+.25,0],[j*.25+.25,4],[j*.25,4]].map(([u,row])=>coord(lead+u,row)).map(([x,y])=>[ox+x*amount,oy+y*amount]);
    const xs=corners.map(v=>v[0]),ys=corners.map(v=>v[1]),l=Math.min(...xs),top=Math.min(...ys);
    Object.assign(b.style,{left:px(l),top:px(top),width:px(Math.max(...xs)-l),height:px(Math.max(...ys)-top),clipPath:'polygon('+corners.map(([x,y])=>px(x-l)+' '+px(y-top)).join(',')+')'})
   })
  }
  return {trim:window.archiveReady?.()?1.05*r(3.085,3.38):0,view,lens,feed,lead,roll:feed/rollRadius,drawReel:ox+amount*1.4>0&&t<1.895,wave:Math.max(wave,drive,leave),accent:r(1.72,1.95),fade:1-r(3.5,3.935)}
 }
 function paintStock(f){
  if(f.feed<.00005)return;
  if(opening!==target){
   const p=clamp((performance.now()-startAt)/540);opening=mix(startValue,target,smooth(p));
   if(p<1)redraw();else opening=target
  }
  gl.useProgram(pg);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferSubData(gl.ARRAY_BUFFER,0,vertices);
  gl.uniform4fv(uni.view,f.view);gl.uniform1f(uni.perspective,f.lens);
  gl.uniform1f(uni.trimBack,f.trim);gl.uniform1i(uni.photos,1);gl.uniform1i(uni.marks,2);
  gl.uniform4f(uni.state,opening,selected,f.accent,f.wave);
  gl.uniform1f(uni.lead,f.lead);gl.uniform1f(uni.over,hover);gl.uniform1f(uni.exposure,f.accent);
  gl.drawElements(gl.TRIANGLES,index.length,gl.UNSIGNED_SHORT,0)
 }
 return {pics,get ready(){return ready},setActive,direct,paint:paintStock}
}
