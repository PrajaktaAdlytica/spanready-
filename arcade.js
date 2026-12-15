// The cutting table. A continuous negative connects the gate, can, notebook and punched ticket.
function buildArcade(gl,pictures,redraw){
 const vs=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 pos;
 layout(location=1) in vec2 coords;
 layout(location=2) in vec2 code;
 uniform vec3 focus,angle;
 uniform vec4 optics,action,move;
 uniform vec2 shift;
 uniform bool depthOnly;
 out vec3 P,V;
 out vec2 uv;
 out vec4 sun;
 flat out int mat;
 mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 void main(){
  vec3 p=pos;
  mat=int(code.x+.5);uv=coords;
  int g=int(code.y+.5);
  if(g==1||g==2){
   float dir=g==1?-1.:1.;
   float wave=sin(uv.x*31.416+.42*uv.y)+.2*sin(uv.x*62.83);
   p.x+=dir*move.y*(1.-uv.x)*(1.56+.055*sin(uv.y*3.14));
   p.z+=.033*wave;
  }
  if(g==3){
   p.xy=turn(move.z)*(p.xy-vec2(4.4,-8.))+vec2(4.4,-8.);
  }
  if(g>=10&&g<=12){
   if(g==10){
    float t=action.y;
    float h=-14.76-p.y;
    float phi=(3.15-.85*uv.y)*t;
    p.y+=h*(1.-cos(phi))+5.*t*t*t;
    p.z+=h*sin(phi)*.62;
    mat=30+int(action.x);
   }
   if(mat==29)mat=30+int(action.z);
   p.xy=turn(.042)*(p.xy+vec2(0.,16.))-vec2(0.,16.);
  }
  if(g==20){p.y+=move.w;}
  P=p;
  sun=vec4((p.xy-focus.xy+vec2(.58,-.78)*p.z)/7.8,-p.z*.235,1.);
  if(depthOnly){gl_Position=sun;return;}
  vec3 v=p-focus;
  v.xy=turn(angle.z)*v.xy;
  v.yz=turn(angle.x)*v.yz;
  v.xz=turn(angle.y)*v.xz;
  V=v;
  float w=optics.z-v.z;
  gl_Position=vec4(v.xy*optics.xy+shift*w,w*1.0002-.032,w);
 }`;
 const fs=`#version 300 es
 precision highp float;
 precision highp sampler2DArray;
 precision highp sampler2DShadow;
 in vec3 P,V;
 in vec2 uv;
 in vec4 sun;
 flat in int mat;
 uniform sampler2DArray plates;
 uniform sampler2DShadow shadows;
 uniform vec4 viewport,portal,optics,action,move;
 out vec4 frag;
 float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 float bell(float x){return exp(-x*x);}
 float sdf(vec2 p,vec2 size,float radius){
  vec2 d=abs(p)-size+radius;
  return min(max(d.x,d.y),0.)+length(max(d,0.))-radius;
 }
 float shade(){
  vec3 q=sun.xyz*.5+.5;
  if(max(abs(q.x-.5),abs(q.y-.5))>.496)return 1.;
  float s=0.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
   s+=texture(shadows,q+vec3(vec2(i,j)*.00104,-.0014));
  }
  return s/9.;
 }
 void main(){
  vec2 px=gl_FragCoord.xy;
  vec2 ndc=px/viewport.xy-.5;
  if(length(px-viewport.xy*.5)>viewport.z)discard;
  if(portal.z>0.&&length(px-portal.xy)<portal.z)discard;
  vec3 v=normalize(vec3(-V.xy,optics.z-V.z));
  vec3 n=normalize(cross(dFdx(V),dFdy(V)));
  if(dot(n,v)<0.)n=-n;
  vec3 r=reflect(-v,n);
  float key=max(0.,dot(n,normalize(vec3(-.58,.78,1.))));
  float fleck=hash(px)-.5;
  float ink=hash(floor(P.xy*670.))-.5;
  float edge=pow(1.-abs(dot(n,v)),3.);
  float flash=.12+.61*pow(max(0.,r.y),4.)+.82*bell((r.x+.52)*6.)+.5*bell((r.x-.77)*13.)+1.24*bell((r.y-.41)*17.)+.46*bell((r.y+.6)*9.)+.18*bell((r.y+.16*r.x)*12.);
  vec3 c;
  vec3 gold=vec3(1.,.725,.39);
  vec3 teal=vec3(.071,.245,.225);
  float sh=shade();
  if(mat==0){
   // Warm paper gives way to the dark felt of the cutting bench.
   float d=-P.y-.19*P.x;
   float grain=.017*sin(P.x*329.)+.022*sin(432.*P.y)+ink*.1;
   float glow=bell((P.x-2.2)*.22);
   vec3 paper=vec3(.94,.895,.799)+vec3(.066,.079,.062)*glow+grain*.48;
   vec3 felt=mix(vec3(.025,.089,.091),vec3(.104,.266,.237),glow)*(.83+grain);
   felt=mix(felt,vec3(.078,.054,.036)+vec3(.173,.114,.052)*glow*glow+grain*.32,smoothstep(16.,23.,d));
   c=mix(paper,felt,smoothstep(9.8,12.,d));
   c*=1.-.35*exp(-3.2*max(0.,length(P.xy-vec2(4.4,-8.))-2.16));
   c*=1.-.43*exp(-4.7*max(0.,sdf(P.xy,vec2(1.93,1.53),.15)));
   c*=1.-.6*exp(-4.9*max(0.,sdf(P.xy+vec2(0,16.),vec2(2.12,1.65),.09)));
   c*=1.-.5*exp(-4.9*max(0.,sdf(P.xy-vec2(4.4,-24.),vec2(2.19,1.27),.09)));
  }else if(mat==1){
   // Perforated stock. The pitch is shared with the moving frames in the viewer.
   float f=uv.y*14.-2.+move.x;
   vec2 film=vec2(uv.x,fract(f+.5));
   vec2 perf=vec2(min(uv.x,1.-uv.x)-.055,fract(f*10.)-.5);
   if(sdf(perf*vec2(3.45,.267),vec2(.088,.071),.027)<0.)discard;
   c=vec3(.085,.057,.043)+vec3(.24,.19,.15)*flash*.31;
   float side=min(film.x,1.-film.x);
   if(side>.107&&abs(film.y-.5)<.437){
    vec2 p=(film-vec2(.107,.063))/vec2(.786,.874);
    float index=floor(f+.5);
    float id=mod(index,3.);
    if(index>2.5)id=index==3.?4.:index==4.?5.:index==5.?1.:index==6.?0.:index==7.?2.:index==8.?4.:index==9.?1.:index==10.?5.:0.;
    vec3 photo=texture(plates,vec3(p,id)).rgb;
    c=photo*(.88+.12*bell((film.y-.43)*3.));
    c*=1.-.13*smoothstep(.55,1.2,abs(P.y));
    c=mix(c,mix(vec3(.1,.061,.038),c*.79,.79),smoothstep(1.18,1.57,abs(P.y)));
    c+=vec3(.19,.165,.132)*bell((r.x+r.y+.35)*10.);
   }else if(side>.088&&side<.096&&fract(f*20.)<.62)c=gold*.88;
   if(abs(P.y)<1.18)sh=mix(.7,1.,sh);
  }else if(mat==2||mat==3||mat==4||mat==5||mat==6){
   float hair=.045*sin(P.z*672.+P.y*9.)+.073*ink;
   c=gold*(.205+.29*key+.6*flash+edge*.37+hair);
   c+=vec3(1.,.9,.73)*max(0.,flash-.81)*.51;
   if(mat==2)c=vec3(.06,.039,.024)+c*.119+ink*.016;
   if(mat==4)c*=vec3(.51,.39,.31);
   if(mat==5)c=teal*(.49+.63*key)+vec3(.158,.169,.154)*flash+hair*.29;
   if(mat==6)c=mix(c,c.ggg,.73);
  }else if(mat==7){
   float fold=sin(uv.x*31.416+.42*uv.y);
   c=vec3(.55,.085,.053)*(.32+.63*key+.33*fold+.16*ink);
   if(uv.x<.018||abs(uv.y-.90)<.01)c=gold*(.27+.55*key);
  }else if(mat==8){
   c=vec3(.42,.076,.039)*(.76+.32*key+.11*ink);
  }else if(mat==9||mat==34){
   c=vec3(.82,.66,.453)+ink*.07;
   if(mat==34&&length((.5-abs(uv-.5))*vec2(4.27,2.43))<.124)discard;
  }else{
   int layer=mat>=30?mat-24:mat-20;
   c=texture(plates,vec3(uv,float(layer))).rgb;
   if(mat==33){
    if(length((.5-abs(uv-.5))*vec2(4.27,2.43))<.125)discard;
    if(abs(uv.x-.785)<.003 && fract(uv.y*30.)<.59)discard;
    c*=.93+.08*bell((uv.x+.22*uv.y-.24)*6.);
   }else if(mat==23)c=c*(.89+.17*key)+.09*flash;
   else if(mat>=30)c*=.94+.11*key;
   c+=.038*ink;
  }
  float rim=smoothstep(.26,.78,length(ndc));
  c*=mix(.73+.065*key,1.,sh)*(1.-rim*(.12+.24*smoothstep(10.,13.,-P.y)));
  frag=vec4(c+.024*fleck,1.);
 }`;
 function program(fragment){
  const pg=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fragment]]){
   const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(pg,sh);gl.deleteShader(sh)
  }
  gl.linkProgram(pg);if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pg));
  const u={};for(let k of ['focus','angle','optics','shift','action','move','plates','shadows','depthOnly','portal','viewport'])u[k]=gl.getUniformLocation(pg,k);
  return {pg,u}
 }
 const main=program(fs),depth=program('#version 300 es\nprecision highp float;void main(){}');
 gl.enable(gl.DEPTH_TEST);
 const shadow=gl.createTexture(),fbo=gl.createFramebuffer();
 gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,shadow);
 gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,1536,1536);
 for(const [key,val] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,key,val);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadow,0);
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Depth map unavailable');
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 const {sin,cos,PI,hypot}=Math, tau=PI*2;
 const buf=[],idx=[],ranges=[];
 function grid(w,h,mat,group,fn){
  const b=buf.length/7;
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
   const u=i/w,v=j/h;
   buf.push(...fn(u,v),u,v,mat,group);
   if(i<w&&j<h){const k=b+j*(w+1)+i;idx.push(k,k+w+1,k+1,k+1,k+w+1,k+w+2)}
  }
 }
 function rect(x,y,z,w,h,m,g=0){
  grid(1,1,m,g,(u,v)=>[x+w*(u-.5),y+h*(.5-v),z])
 }
 function box(x,y,z,w,h,d,m,g=0){
  rect(x,y,z+d/2,w,h,m,g);
  for(const s of [-1,1]){
   grid(1,1,m,g,(u,v)=>[x+w*(u-.5),y+s*h*.5,z+d*(v-.5)]);
   grid(1,1,m,g,(u,v)=>[x+s*w*.5,y+h*(.5-v),z+d*(u-.5)])
  }
 }
 function bead(x,y,z,r,m,g=0,sy=1){
  grid(12,8,m,g,(u,v)=>[x+r*sin(PI*v)*cos(tau*u),y+sy*r*cos(PI*v),z+r*sin(PI*v)*sin(tau*u)])
 }
 function ring(x,y,z,r,t,m,g=0,ratio=1,start=0,span=tau){
  grid(80,10,m,g,(u,v)=>[x+(r+t*cos(v*tau))*cos(start+span*u),y+(r*ratio+t*cos(v*tau))*sin(start+span*u),z+t*sin(v*tau)])
 }
 function roller(x,y,z,len,r,m,g=0){
  grid(1,48,m,g,(u,v)=>[x+len*(u-.5),y+r*sin(tau*v),z+r*cos(tau*v)])
 }
 function disk(x,y,z,r,m,g=0){
  grid(120,1,m,g,(u,v)=>[x+r*v*cos(u*tau),y+r*v*sin(u*tau),z])
 }
 function screw(x,y,z,g=0){
  disk(x,y,z,.064,4,g);ring(x,y,z,.059,.012,3,g);
  box(x,y,z+.006,.075,.014,.01,2,g)
 }
 let start=0;
 function done(n){ranges.push([start,idx.length-start,n]);start=idx.length}
 rect(2,-11,-.25,130,160,0);
 // The centreline bends between stations. Twist and lift the stock at each turn.
 grid(16,615,1,0,(u,v)=>{
  const d=v*112/3-16/3;
  const k=clamp(d/8),j=clamp(d/8-1),l=clamp(d/8-2);
  const f=x=>smooth(clamp((x-.2)/.6));
  const a=(f(k)-f(j)+f(l)),s=sin(PI*f(k))-sin(PI*f(j))+sin(PI*f(l));
  const skew=s*.58,dx=(u-.5)*3.46;
  const x=4.4*a+dx*cos(skew)*cos(s*.32),y=-d+dx*sin(skew);
  return [x,y,.015+(.34*(1-smooth(clamp((Math.abs(d)-1.35)/1.05))))+s*s*.78+dx*sin(s*.32)]
 });
 done(-1);
 // An optical gate, two knurled rollers and a pair of concertina shutters.
 box(0,0,.044,3.89,3.24,.42,2);
 rect(0,0,.263,3.51,3.19,9);
 for(const s of [-1,1]){
  box(s*1.84,0,.351,.26,3.14,.32,4);
  box(s*1.836,0,.503,.22,3.12,.087,2);
  box(s*1.763,0,.551,.021,3.13,.018,3);
  grid(76,14,7,s<0?1:2,(u,v)=>[s*(u*1.74-.01),1.235-2.47*v,.47]);
  for(const b of [-1,1])screw(s*1.859,b*1.062,.554);
  let y=s*1.365;
  roller(0,y,.536,4.25,.155,3);
  for(const b of [-1,1]){
   roller(b*1.495,y,.541,.32,.19,2);
   roller(b*1.864,y,.54,.38,.244,3);
   for(let i=-7;i<=7;i++)roller(b*1.864+i*.022,y,.54,.009,.251,4);
   roller(b*2.085,y,.538,.101,.199,2);
   roller(b*2.168,y,.54,.105,.127,3)
  }
  for(let i=-25;i<=25;i++)box(i*.05,y,.693,.008,i%5?.046:.116,.006,4);
 }
 done(0);
 // The enamel can. Rolled lid, reeded edge, copper pinstripe and printed paper label.
 const x=4.4;
 for(const [r,z,h,m] of [[2.07,.104,.104,4],[2.08,.20,.5,5],[2.119,.59,.14,5],[2.079,.706,.09,3]]){
  grid(150,1,m,3,(u,v)=>[x+r*cos(tau*u),-8+r*sin(tau*u),z+h*v])
 }
 disk(x,-8,.79,2.075,5,3);
 for(const [r,z,t,m] of [[2.04,.14,.063,3],[2.09,.566,.027,3],[2.072,.765,.056,3],[1.984,.804,.019,4],[1.942,.795,.034,5],[1.83,.801,.022,3],[1.69,.804,.017,4],[1.55,.814,.021,3]]){
  ring(x,-8,z,r,t,m,3);
 }
 for(let j=0;j<100;j++){
  const a=tau*j/100;
  grid(1,1,3,3,(u,v)=>[x+(1.74+.065*u)*cos(a+.004*v),-8+(1.74+.065*u)*sin(a+.004*v),.801]);
 }
 grid(64,64,23,3,(u,v)=>{
  const a=u*2-1,b=1-v*2;
  return [x+1.536*a*Math.sqrt(1-b*b*.5),-8+1.536*b*Math.sqrt(1-a*a*.5),.818]
 });
 done(1);
 // Spiral-bound notes. Each wire passes through a punched hole in the paper.
 box(0,-16,.224,4.32,3.34,.28,8,11);
 for(let i=8;i>=1;i--){
  grid(4,3,i===1?29:9,11,(u,v)=>[(u-.5)*4.11+i*.006,-16+(.5-v)*3.1-.013*i,.562-.024*i]);
 }
 grid(56,54,30,10,(u,v)=>[4.11*(u-.5),-16+(.5-v)*3.1,.568]);
 for(let j=-8;j<=8;j++){
  const cx=j*.222;
  disk(cx,-14.593,.572,.055,2,11);
  ring(cx,-14.593,.576,.053,.009,4,11);
  grid(28,8,3,11,(u,v)=>[cx+.021*sin(v*tau)+.069*u,-14.355+(.241+.023*cos(v*tau))*cos(u*tau),.479+(.34+.023*cos(v*tau))*sin(u*tau)])
 }
 done(2);
 // The film leader feeds through a brass roller into the final ticket.
 for(const s of [-1,1]){
  box(x+s*1.885,-22.325,.208,.268,.51,.415,2);
  roller(x+s*1.87,-22.32,.437,.42,.205,3);
  for(let i=-6;i<=6;i++)roller(x+s*1.87+.026*i,-22.32,.441,.012,.211,4)
 }
 roller(x,-22.32,.437,3.42,.125,3);
 for(let i=0;i<8;i++){
  grid(86,6,i===0?33:34,20,(u,v)=>[x+4.27*(u-.5),-24+2.43*(.5-v),.61+.085*sin(tau*u)-i*.014])
 }
 for(const [radius,tube,z,m] of [[.29,.017,.54,4],[.232,.053,.568,3],[.18,.013,.602,4],[.195,.009,.61,3]])ring(x+1.68,-24,z,radius,tube,m,20);
 done(3);
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(buf),gl.STATIC_DRAW);
 for(let j=0;j<3;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,j===0?3:2,gl.FLOAT,false,28,j===0?0:j===1?12:20)}
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(idx),gl.STATIC_DRAW);
 const tex=gl.createTexture(),tile=gl.TEXTURE_2D_ARRAY;
 gl.activeTexture(gl.TEXTURE0+6);gl.bindTexture(tile,tex);
 gl.texStorage3D(tile,11,gl.RGBA8,1024,768,10);
 gl.texParameteri(tile,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(tile,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texParameteri(tile,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 const cn=document.createElement('canvas');cn.width=1024;cn.height=768;
 const g=cn.getContext('2d',{alpha:false});
 function print(){
  const ink='#3c2011',red='#842e19';
  function fill(c,x=0,y=0,w=1024,h=768){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function label(text,x,y,font,color,align='left'){
   g.textAlign=align;g.font=font;g.fillStyle=color;g.fillText(text,x,y)
  }
  function upload(i){
   gl.texSubImage3D(tile,0,0,0,i,1024,768,1,gl.RGBA,gl.UNSIGNED_BYTE,cn)
  }
  function stroke(c,w,x0,y0,...xy){
   g.beginPath();g.strokeStyle=c;g.lineWidth=w;g.moveTo(x0,y0);
   for(let i=0;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);g.stroke()
  }
  function paper(c1,c2){
   const grad=g.createLinearGradient(0,0,923,760);grad.addColorStop(0,c1);grad.addColorStop(.57,c2);grad.addColorStop(1,c1);fill(grad);
   for(let n=0;n<768;n++)fill('rgba(90,30,8,'+(.018+.014*sin(n*2.12))+')',0,n,1024,1)
  }
  fill('#103831');
  for(let i=0;i<27;i++){fill('#81bea746',i*42,0,2,768);fill('#81bea746',0,i*42,1024,2)}
  for(let i=1;i<values[0].length;i++)stroke('#ffe4a7',10,91+(i-1)*84,586-values[0][i-1]*540,91+i*84,586-values[0][i]*540);
  stroke('#eadcb4',3,91,176,91,586,942,586);
  g.setLineDash([8,10]);stroke('#ffdfb3',4,679,136,679,585);g.setLineDash([]);
  g.beginPath();g.arc(679,251.2,21,0,tau);g.fillStyle='#ae3819';g.fill();g.strokeStyle='#fbd68d';g.stroke();
  label('CH-04',88,121,'66px film','#ffe6b8');label('10:02:14',936,120,'40px monospace','#ffe6b8','right');
  label('J04',89,676,'47px monospace','#fceabf');label('0.62 mm',928,676,'46px monospace','#fceabf','right');upload(0);
  g.drawImage(pictures[3],0,0,1024,768);upload(1);
  paper('#c3965f','#f5cf94');fill('#fff0ca',100,54,824,714);
  label('HANDOVER PACK',160,189,'102px film',ink);
  for(let i=0;i<4;i++){
   fill('#864b29',160,238+113*i,704,2);
   label(['BR-17  ·  Rev C','CH-04  ·  Test log','IMG_004  ·  Photo','HP-17  ·  Review'][i],160,310+i*113,'39px monospace',ink)
  }
  g.save();g.translate(742,497);g.rotate(-.26);g.strokeStyle=red;g.lineWidth=11;g.beginPath();g.arc(0,0,132,0,tau);g.fillStyle='#f7e7b7';g.fill();g.stroke();label('OPEN',0,40,'105px film',red,'center');g.restore();upload(2);
  paper('#d6b06e','#f9eac7');
  g.save();g.scale(1,.75);g.translate(512,512);
  const enamel='#143d36';
  for(const [radius,weight] of [[472,4],[456,1.5],[331,3],[318,1.5]]){
   g.beginPath();g.arc(0,0,radius,0,tau);g.lineWidth=weight;g.strokeStyle=enamel;g.stroke()
  }
  function arcText(str,top){
   const sign=top?1:-1;
   for(let n=0;n<str.length;n++){
    g.save();g.rotate(sign*(n-(str.length-1)/2)*.108);label(str[n],0,-sign*390+20,'bold 55px monospace',enamel,'center');g.restore()
   }
  }
  arcText('S P A N R E A D Y',true);arcText('TWO PROJECTS',false);
  for(const side of [-1,1]){
   g.beginPath();g.arc(side*388,0,15,0,tau);g.fillStyle=red;g.fill();
   for(let i=0;i<8;i++){g.save();g.rotate(side*(i*.055+.18));stroke(enamel,2,side*356,0,side*418,0);g.restore()}
  }
  // A screen-printed version of the SpanReady mark on the lid.
  drawHouseMark(g,0,-149,162,enamel);
  for(let i=0;i<6;i++){
   for(let side of [-1,1])stroke(enamel,2,side*98,-182+i*14,side*(193+i*9),-182+i*14)
  }
  label('FIELD TRIAL',0,69,'136px film',red,'center');
  stroke(red,4,-246,102,246,102);
  label('20 HOLD POINTS',0,171,'bold 39px monospace',enamel,'center');
  label('Nº  017',0,235,'bold 31px monospace',red,'center');
  g.restore();upload(3);
  g.drawImage(pictures[0],0,0,1024,768);upload(4);
  g.drawImage(pictures[1],0,0,1024,768);upload(5);
  for(let i=0;i<3;i++){
   paper('#e5c595','#fff0cd');
   label('FICTIONAL FEEDBACK',93,109,'bold 26px monospace',red);
   label('No. 0'+(i+1),922,109,'bold 26px monospace',red,'right');
   fill('#a25637',91,143,842,2);fill('#a25637',91,628,842,2);
   let line='',rows=[],size=56;
   do{
    rows=[];line='';g.font=size+'px Georgia,serif';
    for(const word of notes[i][0].split(' ')){
     const candidate=line?line+' '+word:word;
     if(g.measureText(candidate).width>844){rows.push(line);line=word}else line=candidate
    }
    rows.push(line);if(rows.length<=5)break;size-=2
   }while(size>38);
   rows.forEach((s,j)=>label(s,90,223+j*size*1.12,size+'px Georgia,serif',ink));
   label(notes[i][1],91,591,'39px city',ink);
   label('CASE  /  HP-17',91,698,'27px monospace',red);drawHouseName(g,719,687,24,red);
   upload(6+i)
  }
  g.save();g.scale(1,768/583);
  paper('#d98d42','#ffe19e');
  g.strokeStyle='#7c3619';g.lineWidth=3;g.strokeRect(24,24,976,535);g.strokeRect(32,32,960,519);
  for(let j=0;j<41;j++){
    g.beginPath();g.ellipse(415,284,165+j*3.46,118-j*1.68,j*.072,0,tau);
    g.strokeStyle='rgba(159,70,22,.14)';g.lineWidth=1.5;g.stroke()
  }
  label('ANNUAL SOFTWARE' ,69,105,'bold 27px monospace',ink);label('PROPOSED',761,105,'bold 26px monospace',red,'right');
  fill(red,68,137,689,2);fill(red,68,428,689,2);
  label('US$',71,249,'72px film',ink);label('60,000',186,357,'183px film',ink);
  label('/ year',755,355,'26px monospace',ink,'right');
  drawHouseMark(g,99,488,89,ink);drawHouseName(g,153,489,33,ink);label('SR   0020',760,503,'27px monospace',red,'right');
  for(let j=0;j<25;j++){fill(ink,849,62+5.1*j,107,j%4?1.7:4);fill(ink,849,391+5.1*j,107,j%4?1.7:4)}
  g.restore();upload(9);
  gl.generateMipmap(tile)
 }
 gl.activeTexture(gl.TEXTURE0);
 let printed=false,raf=0,walk=0,prior=0,frame=1,slot=1,shutter=1,tilt=0;
 function request(){
  if(!raf&&motion&&!route&&walk>0&&walk<4.71)raf=requestAnimationFrame(()=>{raf=0;redraw()})
 }
 const recruits=all('.lineup a');
 for(const a of recruits)for(const name of ['pointerenter','pointerleave','focus','blur'])a.addEventListener(name,request);
 document.fonts.ready.then(()=>{printed=false;request()});
 function draw(t,q,u){
  walk=u;
  if(t<=5.259||u>=4.71||!galleryOn())return;
  gl.activeTexture(gl.TEXTURE6);gl.bindTexture(tile,tex);
  if(!printed){print();printed=true}
  const now=performance.now(),dt=Math.min(.09,(now-prior)*.001);prior=now;
  const ramp=(a,b)=>smooth(clamp((u-a)/(b-a)));
  const open=ramp(.563,.909);
  const leg=Math.min(2,Math.max(0,Math.floor(u-1)));
  const slide=ramp(leg+1.155,leg+1.865),arc=sin(PI*slide);
  const dir=leg===1?-1:1;
  const at=leg+slide;
  const feed=smooth(clamp((slide-.16)/.68));
  const narrow=narrowGallery();
  const sx=4.4*(leg===1?1-feed:feed);
  const sy=-8*at;
  const f=Math.max(1.28*H,.84*W);
  const base=narrow?Math.min(W*.192,H*.092):Math.min(W*.101,H*.159);
  const size=base*(1+.115*arc+(narrow?-.046:.055)*ramp(2.2,2.91)-(narrow?.03:.082)*ramp(3.14,3.84));
  const end=ramp(4.082,4.66),aim=ramp(4.032,4.38);
  const exitX=6.08;
  const vz=[.38,.814,.55,.568];
  const z=mix(vz[leg],vz[leg+1],slide);
  const focus=[mix(sx-.29*dir*arc,exitX,aim),sy+.11*arc,z];
  const shiftX=(narrow?0:mix(-.46*dir,.46*dir,slide))*ramp(.605,.87)*(1-aim);
  const shiftY=(narrow?.41:0)*open*(1-aim)*(1-.68*arc);
  const angle=[.23*(1-open)+arc*.354+.054*(1-aim),dir*.247*arc-.07*(1-open),-.076*(1-open)+.297*dir*arc];
  angle[0]*=1-aim;
  const distance=Math.exp(mix(Math.log(f/size*(.445+.555*open)),Math.log(.138*f/hypot(W,H)),end));
  const ww=gl.drawingBufferWidth,hh=gl.drawingBufferHeight,dpi=ww/W;
  const aperture=[(.5*W*(1+shiftX)+f*(exitX-focus[0])/distance)*dpi,(.5*H*(1+shiftY)+f*(-24-focus[1])/distance)*dpi,.171*f*dpi/distance*ramp(3.85,4.05),0];
  const desired=window.tableHover??galleryRole;
  const match=recruits.findIndex(a=>a.matches(':hover,:focus-visible'));
  const lean=match<0?0:[.16,-.08,-.17][match];
  const fold=clamp((now-galleryFlip)/650);
  if(desired!==slot){slot=desired;shutter=Math.min(.22,shutter)}
  const target=galleryClosed&&window.tableHover==null?0:1;
  shutter+=Math.sign(target-shutter)*Math.min(dt*2.23,Math.abs(target-shutter));
  frame=mix(frame,slot,1-Math.exp(-10*dt));tilt=mix(tilt,lean,1-Math.exp(-8*dt));
  if(Math.abs(frame-slot)>.001||Math.abs(shutter-target)>.001||Math.abs(lean-tilt)>.001||fold<1)request();
  const motionParts=[frame+(1-slot)*ramp(1.19,1.84),smooth(shutter)*ramp(.46,.735),1.05*(ramp(1.33,1.94)-1)+.72*ramp(2.08,2.7)+tilt,.68*(1-ramp(3.53,3.94))];
  function render(pipe,only){
   const a=pipe.u;
   gl.useProgram(pipe.pg);gl.bindVertexArray(vao);
   gl.uniform1i(a.depthOnly,only);gl.uniform3fv(a.focus,focus);
   gl.uniform4fv(a.move,motionParts);gl.uniform4f(a.action,fold<1?galleryPrevious:note,fold<1?smooth(fold):0,note,0);
   if(!only){
    gl.uniform1i(a.shadows,7);gl.uniform1i(a.plates,6);
    gl.uniform3fv(a.angle,angle);gl.uniform2f(a.shift,shiftX,shiftY);
    gl.uniform4f(a.optics,2*f/W,2*f/H,distance,0);
    gl.uniform4f(a.viewport,ww,hh,dialCamera(t,q).radius*.752*dpi,0);
    gl.uniform4fv(a.portal,aperture)
   }
   for(const [offset,n,id] of ranges){
    if(id<0||Math.abs(at-id)<1.9)gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,offset*4)
   }
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,1536,1536);
  gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,1);
  render(depth,true);gl.disable(gl.POLYGON_OFFSET_FILL);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,ww,hh);
  gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,shadow);
  gl.depthRange(.47,1);render(main,false);gl.depthRange(0,1);
  gl.activeTexture(gl.TEXTURE0)
 }
 return {draw,request}
}
