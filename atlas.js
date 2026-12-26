'use strict';
const worlds = [
  {
    name:'Aurelia', type:'Ringed giant', moon:'Elara', accent:'#fed7a0',
    caption:'A world of amber storms, wrapped in a thousand ribbons of ice and dust.',
    notes:'Beyond the bright inner bands, a wide gap marks the path of Elara. From the cloud tops, the rings would cut the sky in two.',
    palette:['#795248','#be8668','#ffd8a5','#f4c991','#886a5e','#c59271','#f7ce9e','#c5a891','#ffdfa9'],
    data:['124,800 km','10 h 42 m','29.8 yr','−148 °C'], tilt:.37, pitch:.29, rings:2.18
  },{
    name:'Oryn', type:'Ice giant', moon:'Thale', accent:'#79dcff',
    caption:'A blue frontier where high winds comb the clouds into long threads of silver.',
    notes:'Thale moves against the spin of this distant world. Along the equator, dark vortices briefly open windows into deeper layers of cobalt haze.',
    palette:['#143b8a','#2674bb','#49a6e0','#226ed0','#153a81','#356cc3','#8ae3ef','#1e528e'],
    data:['51,092 km','17 h 06 m','96.2 yr','−205 °C'], tilt:-.31, pitch:.18, rings:0
  },{
    name:'Pyra', type:'Volcanic planet', moon:'Ida', accent:'#ff8565',
    caption:'A restless crust of black basalt, split by rivers of incandescent stone.',
    notes:'Tidal forces stretch the surface each night. Bright scars cool into dark islands as new eruptions keep the horizon alight.',
    palette:['#261d27','#482532','#843327','#d35d34','#843528','#4d2a25','#fe7a40','#4f3132'],
    data:['9,410 km','38 h 28 m','0.7 yr','412 °C'], tilt:.09, pitch:-.17, rings:0
  },{
    name:'Niveus', type:'Polar giant', moon:'Mira', accent:'#cdb5ff',
    caption:'A pale violet atmosphere beneath a tilted crown of frozen crystal.',
    notes:'Mira grazes the outer rim of the ring plane. In the long polar summer, sunlight filters through its dust and casts slow purple shadows across the high clouds.',
    palette:['#635485','#9d83b8','#e5d1ff','#8482af','#b4a8c7','#fff1fc','#918bbf','#daa8e3'],
    data:['84,500 km','12 h 13 m','47.4 yr','−177 °C'], tilt:-.55, pitch:.36, rings:1.78
  }
];
const $ = s => document.querySelector(s);
const tau = Math.PI*2, clamp = (n,a=0,b=1)=>Math.min(b,Math.max(a,n));
let seed=291;
function rand(){seed = (Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296}
const grid = Float32Array.from({length:65536},rand);
function noise(x,y){
  let i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;
  u*=u*(3-2*u);v*=v*(3-2*v);
  const at=(i,j)=>grid[(i&255)+((j&255)<<8)];
  return (1-v)*((1-u)*at(i,j)+u*at(i+1,j))+v*((1-u)*at(i,j+1)+u*at(i+1,j+1));
}
function cloud(x,y){
  return noise(x,y)*.5+noise(2*x,2*y)*.25+noise(x*5,y*5)*.15+noise(x*14,y*14)*.1;
}
function surface(n,w=1024,h=512){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const ctx=c.getContext('2d'),img=ctx.createImageData(w,h),d=img.data;
  const pal=worlds[n].palette.map(h=>h.match(/\w\w/g).map(v=>parseInt(v,16)));
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/w,v=y/h, a=cloud(u*14+51*n,v*14),b=cloud(u*31+3*a,62*v+2*a);
    const f=v+.004*Math.sin(u*23+v*24)+.011*(b-.5)+.014*(a-.5);
    let stripe=noise(f*23,42+n),t=clamp(.06+.44*stripe+.21*noise(f*71,12)+.14*noise(f*191,43)+.12*a+.09*b);
    let l=.88+.16*noise(582*f,43)+.11*(b-.5)+.055*(rand()-.5);
    if(n===2){t=clamp(.33*a+.67*b);l=.55+.77*a}
    const z=t*(pal.length-1.01),ix=Math.floor(z);
    const fissure=n===2?Math.pow(clamp(1-75*Math.abs(t-.53)),2):0;
    for(let k=0;k<3;k++)d[(y*w+x)*4+k]=l*(pal[ix][k]*(1-z+ix)+pal[ix+1][k]*(z-ix))+fissure*[233,119,33][k];
    d[(y*w+x)*4+3]=255;
  }
  ctx.putImageData(img,0,0);return c;
}
const textures=worlds.map((_,n)=>surface(n,128,80));
const sky=$('#sky'),ctx=sky.getContext('2d');
let W,H,portrait,R,center,baseY;
function paintSky(){
  const w=sky.width=Math.min(W,1850),h=sky.height=Math.min(H,1300);
  ctx.fillStyle='#05060b';ctx.fillRect(0,0,w,h);
  const fog=document.createElement('canvas');fog.width=560;fog.height=360;
  const f=fog.getContext('2d'),im=f.createImageData(560,360);
  for(let y=0;y<360;y++)for(let x=0;x<560;x++){
    const i=(x+y*560)*4;
    let n=cloud(x*.008,y*.014),v=cloud(x*.027+3*n,y*.032+n*5);
    let g=Math.pow(v,3)*Math.pow(n+.3,2)*Math.exp(-Math.abs(y/360+x/740-.91)*6);
    im.data.set([6+g*114,8+g*100,14+g*108,255],i);
  }
  f.putImageData(im,0,0);ctx.drawImage(fog,0,0,w,h);
  for(let i=0;i<w*h/260;i++){
    const x=rand()*w,y=rand()*h,r=.2+Math.pow(rand(),9)*1.05;
    ctx.fillStyle='rgba(241,240,255,'+(rand()*.62+.17)+')';
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
    if(r>1.15&&rand()<.22){
      const glow=ctx.createRadialGradient(x,y,0,x,y,9);glow.addColorStop(0,'#eaeaff90');glow.addColorStop(1,'#8eabff00');ctx.fillStyle=glow;ctx.fillRect(x-9,y-9,18,18);
    }
  }
}
let index=0,focusMode=false,drag=false,dragX=0,dragY=0,spin=0,lean=0,angle=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches,transition=null,renderer,group,sphere,ring,moon,stars,camera,scene,halo;
const root=$('#space'),maps=[];
const vertexShader=`
  varying vec3 n, p;
  varying vec2 tex;
  void main(){
    n=normalize(normalMatrix*normal);
    p=(modelMatrix*vec4(position,1.)).xyz;
    tex=uv;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`;
const uniforms={
  surface:{value:null}, offset:{value:0},axis:{value:new THREE.Vector3()},tint:{value:new THREE.Color()},
  radius:{value:1},origin:{value:new THREE.Vector3()},outer:{value:2.18},lava:{value:0}
};
const lighting=`
  varying vec3 n,p;
  varying vec2 tex;
  uniform sampler2D surface;
  uniform vec3 axis,tint,origin;
  uniform float radius,outer,offset,lava;
  vec3 sun=normalize(vec3(-.85,.79,.29));
  float bands(float r){
    if(r<1.18 || r>outer)return 0.;
    float x=(r-1.18)/(outer-1.18);
    float grit=.32*sin(r*73.)+.16*sin(r*367.)+.25*sin(r*175.)+.22*sin(r*1150.);
    float v=smoothstep(0.,.19,x)*(.64+grit*.25);
    v*=1.-.88*smoothstep(.63,.638,x)*(1.-smoothstep(.68,.69,x));
    v*=1.-.74*smoothstep(.889,.894,x)*(1.-smoothstep(.898,.902,x));
    return v*(1.-smoothstep(.97,1.,x));
  }`;
function init3D(){
  const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
  if(!gl){root.innerHTML='<div class="fallback"></div>';return;}
  renderer=new THREE.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
  root.append(canvas);
  scene=new THREE.Scene();camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,15000);camera.position.z=7000;
  group=new THREE.Group();scene.add(group);
  sphere=new THREE.Mesh(new THREE.SphereGeometry(1,128,96),new THREE.ShaderMaterial({
    vertexShader,uniforms,fragmentShader:lighting+`
    void main(){
      vec3 N=normalize(n),rel=(p-origin)/radius;
      vec3 col=texture2D(surface,vec2(fract(tex.x+offset),tex.y)).rgb;
      float d=dot(N,sun),rim=1.-max(N.z,0.);
      float t=-dot(rel,axis)/dot(axis,sun);
      float shadow=t>0.?bands(length(rel+sun*t))*.7:0.;
      vec3 lit=col*(.056+1.3*pow(max(0.,d+.055),.61))*(1.-shadow);
      lit+=tint*pow(rim,3.)*max(.08,d+.2)+vec3(.02,.035,.07)*pow(rim,2.);
      lit+=lava*col*pow(col.r,3.)*.84;
      gl_FragColor=vec4(lit,1.);
    }`
  }));group.add(sphere);
  const geo=new THREE.RingGeometry(1.175,2.24,320);geo.rotateX(-Math.PI/2);
  ring=new THREE.Mesh(geo,new THREE.ShaderMaterial({
    vertexShader,uniforms,side:THREE.DoubleSide,transparent:true,depthWrite:false,
    fragmentShader:lighting+`
    void main(){
      vec3 rel=(p-origin)/radius;
      float r=length(rel),d=dot(rel,sun),a=bands(r);
      float light=d<0.?smoothstep(.91,1.08,length(rel-sun*d)):1.;
      vec3 color=mix(tint,vec3(.94,.9,.87),.44)*(.36+a*.83)*(.16+.92*light);
      gl_FragColor=vec4(color,min(1.,a*1.36));
    }`
  }));group.add(ring);
  moon=new THREE.Mesh(new THREE.SphereGeometry(1,48,48),new THREE.ShaderMaterial({
    vertexShader,uniforms,fragmentShader:lighting+`
    void main(){
      vec3 c=texture2D(surface,tex*vec2(1.,1.)).rgb;
      gl_FragColor=vec4((vec3(.59)+c*.39)*(.12+max(0.,dot(normalize(n),sun))),1.);
    }`
  }));scene.add(moon);
  const glow=document.createElement('canvas');glow.width=glow.height=512;
  const gc=glow.getContext('2d'),a=gc.createRadialGradient(256,256,0,256,256,256);
  a.addColorStop(0,'#ffffffff');a.addColorStop(.49,'#ffffffe0');a.addColorStop(.54,'#ffffff29');a.addColorStop(.7,'#ffffff0d');a.addColorStop(1,'#fff0');
  gc.fillStyle=a;gc.fillRect(0,0,512,512);
  halo=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(glow),transparent:true,opacity:.45,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(halo);
  const points=new THREE.BufferGeometry(),p=[];
  for(let i=0;i<1550;i++)p.push(rand()*2-1,rand()*2-1,rand());
  points.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  stars=new THREE.Points(points,new THREE.PointsMaterial({size:1.6,opacity:.55,transparent:true,color:0xe2edff,depthWrite:false}));scene.add(stars);
}
function resize(){
  W=root.clientWidth;H=root.clientHeight;
  portrait=W/H<=.8||W<=700&&H>=W;
  R=portrait?Math.min(W*.326,H*.192):Math.min(W*.217,H*.319);
  center=W*(portrait?.54:.691);baseY=H*(portrait?.303:.461);paintSky();
  if(renderer){
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.9));renderer.setSize(W,H);
    Object.assign(camera,{left:-W/2,right:W/2,top:H/2,bottom:-H/2});camera.updateProjectionMatrix();
    stars.scale.set(W,H,1);stars.position.z=-3300;
  }
}
function loadWorld(i){
  index=i;
  const w=worlds[i];
  document.documentElement.style.setProperty('--accent',w.accent);
  $('h1').textContent=w.name;$('#summary').textContent=w.caption;
  $('#code').textContent='VX–0'+(i+1)+'  /  '+w.type;
  $('#satellite').textContent=w.moon;$('.count b').textContent='0'+(i+1);
  [...$('.rail').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
  if(renderer){
    if(!maps[i]){
      maps[i]=new THREE.CanvasTexture(surface(i));maps[i].wrapS=THREE.RepeatWrapping;
    }
    uniforms.surface.value=maps[i];uniforms.tint.value.set(w.accent).convertLinearToSRGB();
    uniforms.outer.value=w.rings;uniforms.lava.value=+(i===2);ring.visible=w.rings>0;halo.material.color.set(w.accent);
  }else $('.fallback').style.backgroundImage='url('+textures[i].toDataURL()+')';
  lean=spin=0;
}
function change(i){
  i=(i+4)%4;
  if(transition||i===index||$('dialog').open)return;
  if(reduced.matches){loadWorld(i);return}
  transition={start:performance.now(),to:i,switched:false};
  $('.copy').animate([{opacity:1,translate:'0 0'},{opacity:0,translate:'0 -18px',offset:.34},{opacity:0,translate:'0 25px',offset:.5},{opacity:1,translate:'0 0'}],{duration:1150,easing:'ease-in-out'});
}
let previous=performance.now(),time=0,focused=0,tilt=0;
function frame(now){
  requestAnimationFrame(frame);
  const dt=clamp((now-previous)/1000,0,.05);previous=now;
  if(!paused)time+=dt;
  let jump=0;
  if(transition){
    const t=clamp((now-transition.start)/1220);
    jump=Math.sin(t*Math.PI)**3;
    if(t>=.5&&!transition.switched){loadWorld(transition.to);transition.switched=true}
    if(t===1)transition=null;
  }
  const k=reduced.matches?1:1-Math.exp(-dt*6);
  focused+=(+focusMode-focused)*k;tilt+=(lean-tilt)*k;angle+=(spin-angle)*k;
  const w=worlds[index],radius=R*(1+.17*focused)*(1-.998*jump);
  const cx=center+(W/2-center)*focused,cy=baseY+(H/2-baseY)*focused+Math.sin(time*.49)*R*.017;
  const satelliteAngle=-.55+Math.sin(time*.13)*.14+angle*.24;
  const mx=cx+Math.cos(satelliteAngle)*radius*1.4,my=Math.max(H*.16,cy+Math.sin(satelliteAngle)*radius*1.28);
  const label=$('.callout');label.style.left=mx+'px';label.style.top=my-radius*.108+'px';
  label.style.opacity=focusMode||mx>W-45||my<H*.12+90||jump>.08?'0':'1';
  if(renderer){
    group.position.set(cx-W/2,H/2-cy,0);group.scale.setScalar(radius);
    group.rotation.set(w.pitch+tilt+.024*Math.sin(time*.28),0,w.tilt+Math.sin(angle*.45)*.4+jump*1.45,'ZXY');
    uniforms.axis.value.set(0,1,0).applyQuaternion(group.quaternion);
    uniforms.radius.value=radius;uniforms.origin.value.copy(group.position);
    uniforms.offset.value=time*.007+angle*.15;
    moon.scale.setScalar(radius*.074);moon.position.set(mx-W/2,H/2-my,radius*1.35);
    halo.scale.setScalar(radius*4);halo.position.copy(group.position);halo.position.z=-radius*2.3;
    stars.rotation.z=time*.0017;stars.scale.set(W*(1+jump*2),H*(1+jump*2),1);
    stars.material.size=1.3+jump*2;stars.position.x=angle*8;
    renderer.render(scene,camera);
  }else Object.assign($('.fallback').style,{left:cx+'px',top:cy+'px',width:2*radius+'px',height:2*radius+'px',rotate:angle*20+'deg'});
}
function show(about){
  const w=worlds[index],facts=about?[['Tilt the rings','Drag vertically'],['Turn the planet','Drag sideways'],['Travel','Scroll or ← →'],['Focus view','F'],['Pause motion','Space']]:['Diameter','Day length','Orbital period','Mean temperature'].map((a,i)=>[a,w.data[i]]);
  $('article').innerHTML='<small>'+(about?'The atlas':'VX–0'+(index+1)+' / '+w.type)+'</small><h2>'+(about?'Vespera':w.name)+'</h2><p>'+(about?'An interactive field guide to four imagined planets. Each world, moon and set of measurements belongs to this fictional solar system.':w.notes)+'</p><dl>'+facts.map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('')+'</dl>';
  $('dialog').showModal();
}
function toggleFocus(){
  focusMode=!focusMode;$('main').classList.toggle('focus',focusMode);$('#exit').hidden=!focusMode;
  for(const el of ['header','footer','.copy'])$(el).inert=focusMode;
  (focusMode?$('#exit'):$('#focus')).focus({preventScroll:true});
}
function motion(){
  const label=paused?'Resume motion':'Pause motion';$('#pause').title=label;
  $('#pause').setAttribute('aria-label',label);
  $('#pause path').setAttribute('d',paused?'M7 5l12 7-12 7Z':'M8 5v14M16 5v14');
}
worlds.forEach((w,i)=>{
  const b=document.createElement('button');b.innerHTML='<span class="mini"></span>'+w.name;
  b.firstChild.style.backgroundImage='url('+textures[i].toDataURL()+')';
  b.onclick=()=>change(i);$('.rail').append(b);
});
$('#pause').onclick=()=>{paused=!paused;motion()};
$('#focus').onclick=$('#exit').onclick=toggleFocus;
$('#next').onclick=()=>change(index+1);$('#prev').onclick=()=>change(index-1);
$('#explore').onclick=()=>show(false);$('#about').onclick=()=>show(true);
$('#close').onclick=()=>$('dialog').close();
$('dialog').onclick=e=>{if(e.target===$('dialog'))$('dialog').close()};
$('#atlas').onclick=$('.logo').onclick=()=>{change(0);spin=lean=0};
root.onpointerdown=e=>{drag=true;dragX=e.clientX;dragY=e.clientY;root.setPointerCapture(e.pointerId)};
root.onpointermove=e=>{
  if(!drag)return;
  spin+=(e.clientX-dragX)*.011;lean=clamp(lean+(e.clientY-dragY)*.005,-.94,.98);
  dragX=e.clientX;dragY=e.clientY;
};
root.onlostpointercapture=()=>drag=false;
addEventListener('keydown',e=>{
  if($('dialog').open)return;
  if(e.key==='ArrowRight')change(index+1);
  if(e.key==='ArrowLeft')change(index-1);
  if(e.key.toLowerCase()==='f'||e.key==='Escape'&&focusMode)toggleFocus();
  if(e.key===' '&&e.target===document.body){e.preventDefault();$('#pause').click()}
});
let wheelTime=-2000;
addEventListener('wheel',e=>{
  if(e.ctrlKey||Math.abs(e.deltaY)<12||performance.now()-wheelTime<1350)return;
  wheelTime=performance.now();change(index+Math.sign(e.deltaY));
},{passive:true});
init3D();resize();motion();loadWorld(0);addEventListener('resize',resize);requestAnimationFrame(frame);
