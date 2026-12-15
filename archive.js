// The camera remains perpendicular to the desk. Sliding the top folder
// exposes the next cover without shifting the reading area or the tabs.
const archivePerspective=.12;
function archiveCamera(t){
 const ease=(a,b)=>smooth(clamp((t-a)/(b-a)));
 const base=Math.min(W*(mobile?.905:.512),H*(mobile?.611:.895));
 const cx=W*(mobile?.5:.687),cy=H*(mobile?.643:.51);
 if(t<=4||!window.dialReady?.()){
  const enter=ease(3.14,3.565),exit=ease(4.105,4.54);
  return {width:base,cx,cy:cy+(1-enter)*(H-cy+.51*base)-exit*(cy+base*1.2)}
 }
 // Push straight towards the seal. Its centre moves on a single path
 // to the middle of the viewport before the page drops away.
 const track=ease(4.04,4.31),fall=ease(4.31,4.655);
 const width=base*(1+1.29*track);
 const rate=1/(1+archivePerspective*.006);
 const ax=460/1200*rate,ay=293/1200*rate;
 return {width,cx:mix(cx+base*ax,W*.50,track)-width*ax,
  cy:mix(cy+base*ay,H*.492,track)-width*ay+fall*(.54*H+.74*width)}
}

function buildArchive(gl,pics){
 const {sin,cos,PI}=Math;
 const vert=`#version 300 es
 layout(location=0) in vec3 point;
 layout(location=1) in vec3 paper;
 uniform vec4 camera;
 out vec2 uv;
 out float theta;
 void main(){
  float w=1.-point.z*${archivePerspective};
  gl_Position=vec4(camera.xy*w+camera.zw*point.xy,-.38*point.z,w);
  uv=paper.xy;theta=paper.z;
 }`;
 const frag=`#version 300 es
 precision highp float;
 uniform sampler2D sheet;
 uniform vec4 light;
 in vec2 uv;
 in float theta;
 out vec4 color;
 float fiber(vec2 p){
   vec3 a=fract(p.xyx*vec3(.1031,.11369,.13787));a+=dot(a,a.yzx+19.19);
   return fract((a.x+a.y)*a.z)-.5;
 }
 void main(){
  vec4 tex=texture(sheet,uv);
  if(light.x<-.5){
   vec2 d=abs(uv-vec2(.5,.55))-vec2(.472,.426);
   float a=(1.-smoothstep(.0,.027,length(max(d,vec2(0.)))))*.35;
   color=vec4(.12,.06,.012,a);return;
  }
  if(tex.a<.48) discard;
  float side=cos(theta);
  vec3 c=tex.rgb;
  if(light.x>0. && !gl_FrontFacing){
    c=vec3(.866,.709,.472)+vec3(uv.y*.032);
    float fold=1.-smoothstep(.0,.004,abs(.974-uv.y));
    float tab=1.-smoothstep(.0,.003,abs(.943-uv.y));
    c*=1.-.28*fold-.17*tab;
    c+=.008*sin(uv.x*117.);c*=.99-.17*exp(-abs(1.-uv.y)*39.);
  }
  float n=fiber(floor(uv*vec2(1370.,998.)))+.55*fiber(floor(uv*vec2(453.,1090.)));
  float shade=.62+.38*abs(side)-.12*sin(theta)*side;
  if(light.x<.5){
   float d=max(.0,1.-uv.y);
   float raised=sin(light.y*3.14159);
   shade*=1.-(.51-.24*raised)*(1.-smoothstep(.0,.038+raised*.14,d));
   shade*=1.-.31*(1.-smoothstep(light.z-.07,light.z+.13,d));
  }
  float rim=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
  c=c*shade*light.w+vec3(.071*n+.072*(1.-smoothstep(.0001,.002,rim)));
  color=vec4(c,1.);
 }`;
 const program=gl.createProgram();
 for(const [kind,source] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
  const s=gl.createShader(kind);gl.shaderSource(s,source);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(program,s);gl.deleteShader(s)
 }
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 const u=Object.fromEntries(['camera','sheet','light'].map(key=>[key,gl.getUniformLocation(program,key)]));
 const vao=gl.createVertexArray(),buf=gl.createBuffer(),rows=56;
 const data=new Float32Array((rows+1)*12);
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
 for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,12*i)}
 const ink='#29251d',rust='#982f1a',paper='#fff6dd',green='#16594f',mono='monospace';
 const tones=[green,rust,'#355171','#744029'],titles=['REGISTER','CHANNEL','REVIEW','HANDOVER'];
 const plate=document.createElement('canvas');plate.width=1200;plate.height=930;
 const g=plate.getContext('2d');
 function rect(x,y,w,h,c,r=0){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
 function type(str,x,y,size=30,color=ink,font='body',align='left'){
  g.fillStyle=color;g.textAlign=align;g.font=size+'px '+font;g.fillText(str,x,y)
 }
 function line(x,y,X,Y,color=ink,w=2){
  g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineWidth=w;g.strokeStyle=color;g.stroke()
 }
 function ring(x,y,r,c,w=2,end=1){
  g.beginPath();g.arc(x,y,r,-PI/2,2*PI*end-PI/2);g.lineWidth=w;g.strokeStyle=c;g.stroke()
 }

 function stock(i){
  const fill=g.createLinearGradient(0,0,860,940);
  fill.addColorStop(0,'#f7db9e');fill.addColorStop(.38,'#e6c186');fill.addColorStop(1,'#bd9056');
  rect(0,90,1200,840,fill,19);
  for(let j=0;j<6;j++)line(3,906+4*j,1197,906+4*j,j%2?'#62412288':'#ffefbb',3)
 }
 function cover(i,hasFilm){
  stock(i);const c=tones[i],brown='#593d24';
  drawHouseMark(g,97,166,90,brown);drawHouseName(g,155,167,33,brown);
  type('ARCHIVE    /    HP-17',1135,186,30,brown,mono,'right');
  line(62,233,1136,233,brown);
  type('0'+(i+1),54,498,278,c,'film');
  const label=[['BEARING','REGISTER'],['CHANNEL','RECONCILIATION'],['HOLD-POINT','REVIEW'],['HANDOVER','PACK']][i];
  label.forEach((l,j)=>type(l,67,604+86*j,97,ink,'film'));
  line(62,761,1136,761,brown);
  type('DEMO · SIMULATED DATA',65,827,28,brown,mono);
  type('CASE FILE    SR / 017',1136,827,28,brown,mono,'right');
  if(i){
   g.save();g.translate(904,486);
   ring(0,0,151,c,5);ring(0,0,140,c,2);ring(0,0,116,c,2);rect(-179,-40,358,80,c,3);
   type(['','CH–04','HP–17','DRAFT'][i],0,23,63,paper,'film','center');type('S R',0,-66,34,c,mono,'center');type('0'+(i+1),0,92,35,c,mono,'center');g.restore()
  }else if(hasFilm){
   // The live frame and this section of the front board share film UVs.
   const w=420,h=w*.848;
   g.save();g.translate(.737*1200-w/2,510+.033*1200-h/2);
   g.shadowColor='#42261088';g.shadowOffsetY=6;g.shadowBlur=11;
   rect(0,0,w,h,'#140f0c',2);g.shadowColor='transparent';
   for(const s of [.072,.928])for(let k=0;k<8;k++)rect(w*(k+.5)/8-14,s*h-11,28,22,'#d5af72',3);
   rect(.028*w,.1533*h,.944*w,.6934*h,'#f5ab4c',4);
   rect(.033*w,.16*h,.934*w,.68*h,'#140f0c',3);
   const pic=pics[3],pw=pic.naturalWidth,ph=pic.naturalHeight;
   g.drawImage(pic,...(review?[0,0,pw,ph]:[.493*pw,.236*ph,.49*pw,.49*ph]),w*.039,h*.164,w*.922,h*.672);
   type('SR   04                                     35 MM',17,h*.884,12,'#edb266',mono);g.restore()
  }
 }
 function base(i){
  const x=18+i*291,c=tones[i];
  g.fillStyle=c;g.beginPath();g.moveTo(x-15,104);g.lineTo(x+11,22);g.quadraticCurveTo(x+14,4,x+36,4);g.lineTo(x+230,4);g.quadraticCurveTo(x+250,4,x+254,24);g.lineTo(x+282,104);g.fill();
  type('0'+(i+1)+'   '+titles[i],x+132,61,32,paper,'film','center');stock(i);
 }
 function board(i,p){
  const c=tones[i],muted='#655845',hair='#bcae91';
  for(let j=3;j>=0;j--){
   g.save();g.shadowColor='#371f1266';g.shadowBlur=6;g.shadowOffsetY=4;
   rect(39-j*3,124+j*6,1122+j*5,752,paper,4);g.restore()
  }
  rect(39,124,1122,15,c);
  type('SR  /  0'+(i+1)+'     DEMO · SIMULATED DATA',85,202,29,muted,mono);
  type('HP-17   OPEN',1113,202,30,rust,mono,'right');
  type(products[i][0].toUpperCase(),81,300,84,ink,'film');
  line(85,331,1114,331,ink,3);
  const rise=(a,b)=>smooth(clamp((p-a)/(b-a)));
  if(i===0){
   type('BR-17    /    REV C',86,390,31,c,mono);type('SPAN 07',1110,390,31,c,mono,'right');
   rect(84,420,1030,310,green,3);
   for(let j=0;j<42;j++)line(86+j*25,421,86+j*25,728,'#fff8d625',1.5);
   for(let j=0;j<12;j++)line(86,438+j*25,1113,438+j*25,'#fff8d625',1.5);
   g.save();g.beginPath();g.rect(84,420,1030*rise(0,.87),310);g.clip();
   line(107,493,1092,493,'#d7e2c1',3);line(107,652,1092,652,'#d7e2c1',3);
   for(let j=0;j<4;j++){
    const x=224+j*250,h=j===3?'#ffc06c':paper;
    rect(x-82,489,164,168,h);rect(x-78,493,156,160,green);
    ring(x,573,64,h,3);ring(x,573,46,h,5);
    for(let a of [-1,1])for(let b of [-1,1])ring(x+a*65,573+b*65,6,h,3);
    g.setLineDash([11,7]);line(x,442,x,703,h);line(x-109,573,x+109,573,h);g.setLineDash([])
   }
   g.restore();
   for(let j=0;j<4;j++){g.globalAlpha=rise(j*.19,.4+j*.19);type(products[0][3+j],224+j*250,805,37,j===3?rust:ink,mono,'center');g.globalAlpha=1}
  }else if(i===1){
   type('CH-04     /     DISPLACEMENT',86,401,31,c,mono);
   type('0.62 mm',1112,408,61,c,'film','right');
   const D=values[0],Y=v=>710-v*334;
   for(let j=0;j<=4;j++){let y=Y(j*.2);line(171,y,1110,y,hair);type((j*.2).toFixed(1),148,y+9,27,muted,mono,'right')}
   const X=j=>175+j*93;
   for(let j=0;j<=10;j++)line(X(j),444,X(j),710,'#baab8d66');
   g.save();g.beginPath();g.rect(163,422,967*rise(0,.90),310);g.clip();
   g.beginPath();D.forEach((v,j)=>g.lineTo(X(j),Y(v)));g.strokeStyle=c;g.lineWidth=8;g.stroke();
   g.lineTo(X(10),710);g.lineTo(X(0),710);g.closePath();
   const fill=g.createLinearGradient(0,450,0,720);fill.addColorStop(0,'#9c381c66');fill.addColorStop(1,'#9c381c03');g.fillStyle=fill;g.fill();
   for(let j=0;j<=10;j++)ring(X(j),Y(D[j]),5,c,7);
   g.restore();g.globalAlpha=rise(.61,.93);
   g.setLineDash([11,7]);line(X(7),440,X(7),728,c,3);g.setLineDash([]);ring(X(7),Y(.62),16,paper,8);ring(X(7),Y(.62),20,c,5);
   rect(X(7)-100,745,200,54,c,5);type('10:02:14',X(7),783,32,paper,mono,'center');g.globalAlpha=1;
   type('10:02:00',173,783,30,muted,mono);type('10:02:20',1110,783,30,muted,mono,'right')
  }else if(i===2){
   ring(311,591,159,'#d9c8a3',48);ring(311,591,159,c,48,.75*rise(.02,.94));
   type('3 / 4',311,612,94,c,'film','center');type('MATCHED',311,664,28,muted,mono,'center');
   for(let j=0;j<4;j++){
    const y=452+93*j;
    g.globalAlpha=rise(j*.18,.41+j*.18);type('J0'+(j+1),580,y,39,ink,mono);
    type(j<3?'Span 07':review?'Span 08 · Check':'Photo pending',1108,y,37,j<3?green:rust,'body','right');line(580,y+27,1108,y+27,hair);g.globalAlpha=1
   }
  }else{
   for(let j=0;j<4;j++){
    const y=425+92*j,v=rise(.17*j,.48+.17*j);
    g.globalAlpha=v;type(['Drawing','Sensor log','Photograph','Decision'][j],89,y+14*(1-v),39);
    type(['BR-17 C','CH-04','IMG_004','HP-17'][j],481,y,35,muted,mono);
    type(j<3?'Included':review===2?'Reviewed / open':'Open',1112,y,35,j===3?rust:green,'body','right');
    line(88,y+30,1113,y+30,hair);g.globalAlpha=1
   }
   type('DRAFT   /   ENGINEER REVIEW REQUIRED',88,814,32,rust,mono);
   if(window.dialReady?.()){
    g.save();g.translate(1060,803);g.globalAlpha=.74;
    ring(0,0,53,rust,3);ring(0,0,47,rust,1.8);g.setLineDash([2,4]);ring(0,0,42,rust,3);g.setLineDash([]);
    type('SR',0,13,40,rust,'film','center');g.restore()
   }
  }
 }
 // Entries are drawn on demand. Only a moving chart gets uploaded again.
 // The tab targets use the same projected centers as the colored stock.
 const tabs=products.map((p,i)=>{
  let b=$('fileTab'+i);
  if(!b){
   b=document.createElement('button');b.className='fileTab';b.id='fileTab'+i;
   b.setAttribute('aria-hidden','true');b.tabIndex=-1;b.title='Open '+p[0];$('offers').append(b)
  }
  b.onclick=()=>openFolder(i);return b
 });
 const cache=Array.from({length:8},()=>({texture:gl.createTexture(),key:null}));
 function bind(i,flap,progress,mounted){
  const slot=cache[2*i+Number(flap)];
  gl.bindTexture(gl.TEXTURE_2D,slot.texture);
  const key=[document.fonts.status,flap?Number(!i&&mounted):Math.round(progress*180),review].join('-');
  if(slot.key===key)return;
  g.clearRect(0,0,1200,930);
  if(flap)cover(i,mounted);else{base(i);if(progress>=0)board(i,progress)}
  if(slot.key===null){
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,plate)
  }else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,plate);
  slot.key=key
 }
 function paint(t,q,mount){
  const cam=archiveCamera(t),ease=(a,b,x)=>smooth(clamp((x-a)/(b-a)));
  gl.useProgram(program);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.activeTexture(gl.TEXTURE3);
  gl.uniform1i(u.sheet,3);gl.uniform4f(u.camera,2*cam.cx/W-1,1-2*cam.cy/H,2*cam.width/W,-2*cam.width/H);
  for(let i=3;i>=0;i--){
   const pos=q-i,open=i?ease(-.525,-.112,pos):ease(3.63,3.93,t);
   const focus=i?ease(-.373,-.068,pos):ease(3.716,3.967,t);
   const out=i===3?0:ease(.097,.525,pos);
   if(out===1){tabs[i].hidden=true;continue}
   // Keep the boards parallel. Use the same depth at every reading stop.
   gl.clear(gl.DEPTH_BUFFER_BIT);
   const below=Math.max(0,i-Math.max(0,Math.floor(q)+ease(.097,.525,q-Math.floor(q))));
   const shiftY=out*((H-cam.cy)/cam.width+.48);
   const scale=cam.width/(1+archivePerspective*.006);
   const tab=tabs[i];tab.hidden=out>.01||t>4.12||t<3.6;
   if(!tab.hidden){
    const tw=scale*.213,th=Math.max(30,scale*.067);
    Object.assign(tab.style,{left:px(cam.cx+scale*((150+i*291)/1200-.5)-tw/2),top:px(cam.cy+scale*(shiftY-.386)-th/2),width:px(tw),height:px(th)})
   }
   // Integrate each cross-section along the spine. The board keeps its
   // length while the free edge lags behind the hinge and then settles.
   for(let face=0;face<2;face++){
    if(face&&i===3&&mount){
     gl.clear(gl.DEPTH_BUFFER_BIT);mount();gl.clear(gl.DEPTH_BUFFER_BIT);
     gl.useProgram(program);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.activeTexture(gl.TEXTURE3)
    }
    const flap=face===1,bend=flap?sin(PI*open):0;
    const slices=flap?rows:1,ds=(flap?.7:.775)/slices;
    let y=flap?.348:.35,z=flap?0:-.006;
    for(let j=0;j<=slices;j++){
     const v=j/slices,theta=flap?open*3.04+bend*(.24-v*.48):0;
     if(j){y-=ds*cos(theta);z+=ds*sin(theta)}
     for(let k=0;k<2;k++){
      const x=k-.5,idx=12*j+6*k;
      data[idx]=x;data[idx+1]=y+shiftY;data[idx+2]=z;
      data[idx+3]=k;data[idx+4]=1-v*(flap?840/930:1);data[idx+5]=theta
     }
    }
    bind(i,flap,open>0?focus:-1,t>=3.605);
    if(!flap&&i<3){
     gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
     gl.depthMask(false);
     for(let n=0;n<4;n++){
      data[n*6]+=(n%2?1:-1)*.033+.005;
      data[n*6+1]+=n<2?.042:-.014
     }
     gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,24);
     gl.uniform4f(u.light,-1,0,0,1);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
     gl.depthMask(true);gl.disable(gl.BLEND);
     for(let n=0;n<4;n++){
      data[n*6]-=(n%2?1:-1)*.033+.005;
      data[n*6+1]-=n<2?.042:-.014
     }
    }
    gl.uniform4f(u.light,face,open,.89*cos(PI*open),1-.055*below);
    gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,(slices+1)*12);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,(slices+1)*2)
   }
  }
  gl.activeTexture(gl.TEXTURE0)
 }
 return {paint}
}
