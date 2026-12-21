'use strict';
const $=id=>document.getElementById(id);
const ctx=$('stage').getContext('2d');
ctx.scale(2,2);
const paint=(...a)=>Cloud.draw(ctx,...a);
const ids=['hero','general','monk','frost','shade','hunter','sage','bard'];
const path=i=>i?'cast/'+ids[i]:'hero';
const directions=[[0,1],[1,0],[0,-1],[-1,0]];
const keys=new Set();
const spells=['slash','fireball','ice','bolt','circle'];
let x,y,face,hp,level,life,active,action,mark,goal,effect,hurt,won;
let started=false;let hero=0,cycle=0,t=0,ready=false;
function reset(){
  left=walking=false;stride=0;started=false;x=174;y=224;face=1;hp=6;level=0;life=10;active=false;
  action=mark=goal=effect=null;hurt=0;won=false;cycle=0;
  $('fight').textContent='挑战 · Fight'; statusLine();
}
function statusLine(){
  $('facePic').src=CloudData.images['portrait/'+hero];
  $('who').textContent=Cloud.sprites[path(hero)].name+' · '+(hero+1)+'/8';
  $('status').textContent=won?'五关全胜 · Victory!':hp<=0?'试炼失败 · Press R to retry':
    '♥ '+hp+' / 6　 ·　 '+(level+1)+' / 5　 '+Cloud.sprites['wild/lords'+level].name+'　 '+life+' HP';
}
function selectHero(d){if(!hp||won)return; hero=(hero+8+d)%8;action=null;statusLine()}
function fight(){
  if(!hp||won)reset();
  started=true;active=!active;$('fight').textContent=active?'暂停 · Pause':'继续 · Resume';
}
function use(n){
  if(!ready||action||!hp||won||$('arena').hidden)return;
  if(!active)fight();
  action={n,start:t,released:false,dir:face};
}
function release(a){
  const [dx,dy]=directions[a.dir];
  const dist=a.n?78:[42,55,22,66,28,146,83,60][hero];
  const effectId=a.n?spells[a.n]:['slash','slash',null,'ice','slash','arrow','bolt','chord'][hero];
  const bx=337-x,by=206-y,along=bx*dx+by*dy,side=Math.abs(bx*dy-by*dx);
  const hit=a.n?Math.hypot(bx-dx*dist,by-dy*dist)<59:along>=0&&along<=dist+29&&side<34;
  effect={id:effectId,x,y,dx,dy,dist,start:t};
  if(hit){
    life=Math.max(0,life-(a.n?2:1));hurt=t+.14;
    if(!life){
      if(level==4){won=true;active=false}
      else {level++;life=10+level*2;hp=Math.min(6,hp+1);mark=null;hurt=0}
    }
    statusLine();
  }
}
function update(dt){
  if(!active)return; walking=false;
  t+=dt;
  if(action){
    const age=t-action.start;
    if(!action.released&&age>=(action.n?.26:delay[hero])){action.released=true;release(action)}
    if(age>(action.n?.56:period[hero]))action=null;
  }else{
    const down=(a,b)=>Number(keys.has(a)||keys.has(b));
    let dx=down('d','arrowright')-down('a','arrowleft'),dy=down('s','arrowdown')-down('w','arrowup');
    if(dx||dy)goal=null;
    if(goal){dx=goal.x-x;dy=goal.y-y;if(Math.hypot(dx,dy)<3){goal=null;dx=dy=0}}
    const len=Math.hypot(dx,dy);
    if(len){walking=true;if(dx)left=dx<0;stride+=dt*9;
      face=Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?0:2;
      x=Math.max(32,Math.min(448,x+dx/len*dt*108));
      y=Math.max(165,Math.min(244,y+dy/len*dt*108));
    }
    if(keys.has('j'))use(0);
  }
  if(won)return;
  if(!mark)mark={x,y,end:t+1.8-level*.15};
  if(t>=mark.end){
    if(Math.hypot(x-mark.x,y-mark.y)<26){hp--;statusLine();if(!hp)active=false}
    mark=null;
  }
}
let left=false, stride=0,walking=false;
const delay=[.18,.19,.16,.24,.10,.25,.27,.22],period=[.4,.46,.38,.58,.26,.54,.63,.53];
function shadow(a,b,r){
  ctx.fillStyle='#23292445';ctx.beginPath();ctx.ellipse(a,b,r,3,0,0,7);ctx.fill()
}
function actor(){
  let f=0,u=0,v=0;
  if(!hp)f=6;
  else if(action){
    const age=t-action.start,limit=action.n?.26:delay[hero],end=action.n?.56:period[hero];
    const wind=Math.min(1,age/limit),recover=Math.max(0,(age-limit)/(end-limit));
    f=wind<1?3:recover<.63?4:recover<.88?3:0;
    u=wind<1?-3*Math.sin(Math.PI*.85*wind):6*Math.sin(Math.PI*Math.min(1,recover*3+.4)*.5)*(1-recover)**2;
    if(action.n){u*=.45;if(action.released&&recover<.75)f=5}
  }else if(walking){
    f=[1,2,0,2][Math.floor(stride)%4];v=-(Math.sin(stride*Math.PI)**2);
  }
  shadow(x,y,19);paint('motion/'+hero,x+(left?-u:u),y+v,f,left,.38);
}
function render(){
  paint(started?'terrace':'courtyard',240,135,0,false,0.5);
  if(!started){
    shadow(292,224,19);shadow(357,223,9);
    paint('poses/crane',357,223,0,true,0.29);
    paint('motion/'+(hero===1?0:1),292,224,0,true,.38);
    actor();return;
  }

  if(mark&&mark.end-t<.85){
    ctx.beginPath();ctx.arc(mark.x,mark.y,26,0,Math.PI*2);ctx.fillStyle='#ee493882';ctx.fill();ctx.strokeStyle='#ffbb68';ctx.stroke();
  }
  const boss=()=>paint('wild/lords'+level,337,206,won?4:hurt>t?3:mark&&mark.end-t<.22?2:mark&&mark.end-t<.85?1:0);
  if(y<206){actor();boss()}else{boss();actor()}
  if(effect&&t-effect.start<.32){
    const {id,dx,dy,dist}=effect,p=(t-effect.start)/.32;
    ctx.save();ctx.translate(effect.x,effect.y-(hero===1&&id==="slash"?58:43));ctx.rotate(Math.atan2(dy,dx));
    if(id==='arrow'){ctx.strokeStyle='#c0f7e9';for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(dist*p-12-i*5,0,20,-.52,.52);ctx.stroke()}}
    else if(id==='chord'){ctx.fillStyle='#ffacbe';for(let i=-4;i<=4;i++)ctx.fillRect(dist*p-i*i*.6,i*6*p,3,3)}
    else if(id){if(id!=='slash'&&id!=='fireball'){ctx.translate(dist,0);ctx.rotate(-Math.atan2(dy,dx));paint(id,0,0,Math.floor(p*5))}
    else paint(id,hero===1&&id==="slash"?68:dist,0,Math.floor(p*5))}
    ctx.restore();
  }
}
$('stage').onpointerdown=e=>{
  if(!ready||!hp||won)return;
  if(!active)fight();
  const r=$('stage').getBoundingClientRect();
  goal={x:Math.max(32,Math.min(448,(e.clientX-r.left)*480/r.width)),y:Math.max(165,Math.min(244,(e.clientY-r.top)*270/r.height))};
};
const actions={q:()=>selectHero(-1),e:()=>selectHero(1),j:()=>use(0),k:()=>use(1+cycle++%4),r:reset,' ':fight};
for(let n=1;n<=4;n++)actions[n]=()=>use(n);
for(const [btn,key] of Object.entries({prev:'q',next:'e',attack:'j',magic:'k',reset:'r',fight:' '}))$(btn).onclick=()=>{if(ready)actions[key]()};
window.onkeydown=e=>{
  if($('arena').hidden||!ready||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key.toLowerCase();
  if(k.startsWith('arrow')||k===' ')e.preventDefault();
  if(e.repeat)return;
  keys.add(k);
  if(!active&&(['w','a','s','d'].includes(k)||k.startsWith('arrow'))&&hp&&!won)fight();
  actions[k]?.();
};
window.onkeyup=e=>keys.delete(e.key.toLowerCase());
window.onblur=()=>{keys.clear();if(active)fight()};
function gallery(){
  const term=$('query').value.toLowerCase(),cat=$('category').value;
  $('items').replaceChildren();
  for(const id of Cloud.ids){
    const m=Cloud.sprites[id];
    if((cat&&m.category!==cat)||![id,m.name,m.category,m.group].join(' ').toLowerCase().includes(term))continue;
    const a=document.createElement('a'),c=document.createElement('canvas'),sub=document.createElement('small');
    a.href=CloudData.images[id];a.download=id.replaceAll('/','-')+'.png';
    c.width=c.height=112;
    const s=Math.min(3,108/Math.max(m.frameWidth,m.frameHeight));
    Cloud.draw(c.getContext('2d'),id,56+(m.x-m.frameWidth/2)*s,56+(m.y-m.frameHeight/2)*s,m.category==='Effects'?2:0,false,s);
    sub.textContent=id+' · '+m.frameWidth+'×'+m.frameHeight;
    a.append(c,m.name,sub);$('items').append(a);
  }
  $('count').textContent=$('items').childElementCount+' / 438';
}
$('query').oninput=$('category').onchange=gallery;
for(const id of ['browse','play'])$(id).onclick=()=>{
  if(!ready)return;
  const show=id==='browse';$('gallery').hidden=!show;$('arena').hidden=show;
  $('play').setAttribute('aria-pressed',!show);$('browse').setAttribute('aria-pressed',show);
  if(show){if(active)fight();keys.clear();gallery()}
};
Cloud.preload().then(()=>{
  for(const [category,zh] of new Map(Cloud.ids.map(k=>[Cloud.sprites[k].category,Cloud.sprites[k].group])))
    $('category').add(new Option(zh+' / '+category,category));
  ready=true;reset();let prev=performance.now();
  function loop(now){
    if(!$('arena').hidden){update(Math.min(.05,(now-prev)/1000));render()}
    prev=now;requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}).catch(err=>{$('status').textContent=err.message});
