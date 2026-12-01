export const SPECIES=[
{id:'neon',name:'Neon tetra',latin:'Paracheirodon innesi',color:'#18bce0',stripe:'#d51d32',length:.48,school:true,note:'Its blue stripe and red tail catch the light in shaded water.',condition:'Starting resident'},
{id:'rasbora',name:'Harlequin rasbora',latin:'Trigonostigma heteromorpha',color:'#bc7747',stripe:'#252d2c',length:.56,school:true,note:'A gentle schooling fish that favors dense planting.',condition:'Starting resident'},
{id:'rummy',name:'Rummy-nose tetra',latin:'Hemigrammus bleheri',color:'#aebdb2',stripe:'#bf3541',length:.6,school:true,note:'A red snout and a black-and-white tail make it easy to spot.',condition:'Starting resident'},
{id:'gold',name:'Gold tetra',latin:'Hemigrammus rodwayi',color:'#dbb76d',stripe:'#9b7d39',length:.45,school:true,note:'A metallic sheen flashes as it explores midwater.',condition:'Starting resident'},
{id:'cardinal',name:'Cardinal tetra',latin:'Paracheirodon axelrodi',color:'#29b8cd',stripe:'#cd2743',length:.58,school:true,note:'A deep red stripe runs from its head to its tail.',condition:'Grow 12 plant clusters'},
{id:'cory',name:'Bronze cory',latin:'Corydoras aeneus',color:'#8e8b63',stripe:'#485954',length:.7,school:false,note:'Patrols the substrate along the edges of rocks.',condition:'Place 4 rocks'},
{id:'gourami',name:'Pearl gourami',latin:'Trichopodus leerii',color:'#a2a48a',stripe:'#383d35',length:.96,school:false,note:'Pearl-like spots and long pelvic fins stand out in quiet corners.',condition:'Grow 10 plant clusters and switch to night'},
{id:'ember',name:'Ember tetra',latin:'Hyphessobrycon amandae',color:'#d77f30',stripe:'#b05220',length:.38,school:true,note:'A small amber fish that threads its way between stems.',condition:'Feed the shoal twice'},
{id:'angel',name:'Freshwater angelfish',latin:'Pterophyllum scalare',color:'#bbc4b7',stripe:'#343f38',length:.85,school:false,note:'Glides between pieces of driftwood with its tall dorsal fin.',condition:'Place 3 pieces of driftwood'},
{id:'rainbow',name:'Dwarf neon rainbowfish',latin:'Melanotaenia praecox',color:'#559dbe',stripe:'#c44c3e',length:.76,school:true,note:'Silvery blue scales contrast with red-edged fins.',condition:'Collect 7 species'}];
export const ASSETS=[{id:'grass',name:'Carpet plant',en:'CARPET',kind:'plants'},{id:'fern',name:'Java fern',en:'JAVA FERN',kind:'plants'},{id:'ribbon',name:'Vallisneria',en:'VALLISNERIA',kind:'plants'},{id:'red',name:'Red rotala',en:'ROTALA',kind:'plants'},{id:'bush',name:'Green rotala',en:'GREEN ROTALA',kind:'plants'},{id:'rock',name:'Seiryu stone',en:'SEIRYU STONE',kind:'rocks'},{id:'stone',name:'River pebble',en:'RIVER STONE',kind:'rocks'},{id:'wood',name:'Driftwood',en:'DRIFTWOOD',kind:'rocks'}];
export function initialState(){return{version:1,started:Date.now(),night:false,feedings:0,quality:'auto',showResidents:false,discovered:['neon','rasbora','rummy','gold'],egg:null,fish:[...Array.from({length:10},()=>({species:'neon',born:Date.now()-600000})),...['rasbora','rasbora','rummy','rummy','gold','gold'].map(species=>({species,born:Date.now()-600000}))],objects:[{id:1,type:'rock',x:-2.4,z:0,scale:1.6,rotation:.1},{id:2,type:'rock',x:-3.6,z:-1,scale:1.2,rotation:1.2},{id:3,type:'rock',x:3.6,z:-.9,scale:1.35,rotation:.4},{id:4,type:'stone',x:4,z:1.7,scale:.8,rotation:0},{id:5,type:'wood',x:-1.6,z:-1.4,scale:1.3,rotation:.3},...Array.from({length:18},(_,i)=>({id:10+i,type:i%5===0?'red':i%3===0?'ribbon':i%2===0?'bush':'fern',x:i<10?-6+i*.43:2.9+(i-10)*.43,z:-1.8+Math.sin(i*3)*.5,scale:.9+(i%3)*.25,rotation:i*1.3})),...Array.from({length:9},(_,i)=>({id:40+i,type:'grass',x:-5.8+i*1.4,z:1.4+Math.sin(i)*.8,scale:1,rotation:i}))]};}
export function loadState(raw){try{const s=JSON.parse(raw);if(s.version!==1||!Array.isArray(s.objects)||!Array.isArray(s.fish)||!Array.isArray(s.discovered))return initialState();const base=initialState();return{...base,...s,night:typeof s.night==='boolean'?s.night:false,showResidents:typeof s.showResidents==='boolean'?s.showResidents:false,quality:['auto','high','low'].includes(s.quality)?s.quality:'auto',egg:s.egg&&SPECIES.some(f=>f.id===s.egg.species)&&Number.isFinite(s.egg.started)?s.egg:null,feedings:Math.max(0,Number(s.feedings)||0),started:Number(s.started)||Date.now(),objects:s.objects.filter(o=>ASSETS.some(a=>a.id===o.type)&&Number.isFinite(o.x)&&Number.isFinite(o.z)).slice(0,90).map(o=>({...o,x:Math.max(-6.3,Math.min(6.3,o.x)),z:Math.max(-2.5,Math.min(2.5,o.z)),scale:Math.max(.4,Math.min(2,Number(o.scale)||1)),rotation:Number(o.rotation)||0})),fish:s.fish.filter(f=>SPECIES.some(s=>s.id===f.species)).slice(0,60).map(f=>({...f,born:Number.isFinite(f.born)?f.born:Date.now()})),discovered:s.discovered.filter(id=>SPECIES.some(s=>s.id===id))};}catch{return initialState();}}
export function eligibleSpecies(s){const plants=s.objects.filter(o=>!['wood','rock','stone'].includes(o.type)).length,rocks=s.objects.filter(o=>['rock','stone'].includes(o.type)).length,wood=s.objects.filter(o=>o.type==='wood').length;return SPECIES.filter(f=>!s.discovered.includes(f.id)&&({cardinal:plants>=12,cory:rocks>=4,gourami:s.night&&plants>=10,ember:s.feedings>=2,angel:wood>=3,rainbow:s.discovered.length>=7}[f.id]));}
export function terrainHeight(x,z){return .08+.12*(z+3)/6+.43*Math.exp(-((x+3.9)**2/7+(z+1.5)**2/5))+.35*Math.exp(-((x-4.3)**2/5+(z+1)**2/4))+.014*Math.sin(x*7+z*6);}
export function advanceOrientation(f,dt){
  const horizontal=Math.hypot(f.vx,f.vz);
  const targetYaw=horizontal>.015?Math.atan2(-f.vz,f.vx):(f.yaw||0);
  if(!Number.isFinite(f.yaw))f.yaw=targetYaw;
  const delta=Math.atan2(Math.sin(targetYaw-f.yaw),Math.cos(targetYaw-f.yaw));
  f.yaw+=Math.max(-2.4*dt,Math.min(2.4*dt,delta*(1-Math.exp(-5*dt))));
  const targetPitch=Math.max(-.48,Math.min(.55,Math.atan2(f.vy,Math.max(.08,horizontal))));
  f.pitch=(Number.isFinite(f.pitch)?f.pitch:0)+(targetPitch-(f.pitch||0))*(1-Math.exp(-4*dt));
}
export function minimumFishY(f){
  const sp=SPECIES.find(s=>s.id===f.species),scale=sp.length*.53,tall=sp.id==='angel'?2.2:sp.id==='gourami'?1.4:1;
  const yaw=Number.isFinite(f.yaw)?f.yaw:Math.atan2(-f.vz,f.vx),pitch=f.pitch||0,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sn=Math.sin(pitch);
  let required=-Infinity;
  for(const x of[-1.55,0,1])for(const z of[-.18,.18]){
    const lx=x*scale,ly=-.40*tall*scale,lz=z*scale,px=cp*lx-sn*ly,py=sn*lx+cp*ly;
    required=Math.max(required,terrainHeight(f.x+cy*px+sy*lz,f.z-sy*px+cy*lz)-py+.045);
  }
  return required;
}
function protectFloor(f,obstacles){
  for(let pass=0;pass<4;pass++){
    const bottom=minimumFishY(f);if(f.y<bottom){f.y=bottom;f.vy=Math.max(0,f.vy);}
    let collided=false;
    for(const o of obstacles){
      let dx=f.x-o.x,dz=f.z-o.z,dy=f.y-o.y,r=o.radius+.22;
      if(dx*dx+dy*dy+dz*dz>=r*r)continue;
      const horizontal=Math.hypot(dx,dz),required=Math.sqrt(Math.max(0,r*r-dy*dy))+.002;
      if(horizontal<.001){dx=Math.cos(f.phase||0);dz=Math.sin(f.phase||0);}else{dx/=horizontal;dz/=horizontal;}
      f.x=o.x+dx*required;f.z=o.z+dz*required;collided=true;
    }
    if(!collided)break;
  }
  f.y=Math.max(f.y,minimumFishY(f));
}
export function makeFish(species,i){return{species,x:(Math.random()-.5)*9,y:1.6+Math.random()*2.6,z:(Math.random()-.5)*4,vx:.4+Math.random()*.3,vy:0,vz:0,phase:i*1.7,mode:'explore',timer:2+Math.random()*8};}
export function foodApproach(f,food){
  if(!food.length)return null;
  const target=food.reduce((a,b)=>Math.hypot(f.x-a.x,f.y-a.y,f.z-a.z)<Math.hypot(f.x-b.x,f.y-b.y,f.z-b.z)?a:b);
  const dx=target.x-f.x,dy=target.y-f.y,dz=target.z-f.z,d=Math.hypot(dx,dy,dz),speed=Math.min(1.2,d*1.4),k=d>.001?speed/d:0;
  return {ax:(dx*k-f.vx)*1.8,ay:(dy*k-f.vy)*1.8,az:(dz*k-f.vz)*1.8,speedLimit:Math.max(.18,Math.min(1.35,.18+d*1.4))};
}
export function stepFish(fish,dt,time,obstacles=[],food=[],night=false){dt=Math.min(dt,.05);for(let i=0;i<fish.length;i++){let f=fish[i],sp=SPECIES.find(s=>s.id===f.species);let ax=0,ay=0,az=0;f.timer-=dt;if(f.timer<=0){f.timer=4+Math.random()*9;f.mode=night?(Math.random()<.5?'rest':'explore'):(Math.random()<.32?'explore':'school');}let close=0,cx=0,cy=0,cz=0,svx=0,svy=0,svz=0;for(let j=0;j<fish.length;j++){if(i===j)continue;const o=fish[j],dx=f.x-o.x,dy=f.y-o.y,dz=f.z-o.z,d=Math.hypot(dx,dy,dz);if(d<.6){const k=(.6-d)*3/(d+.02);ax+=dx*k;ay+=dy*k;az+=dz*k;}if(o.species===f.species&&d<3&&sp.school){close++;cx+=o.x;cy+=o.y;cz+=o.z;svx+=o.vx;svy+=o.vy;svz+=o.vz;}}if(close){ax+=(cx/close-f.x)*.17+(svx/close-f.vx)*.35;ay+=(cy/close-f.y)*.17+(svy/close-f.vy)*.35;az+=(cz/close-f.z)*.17+(svz/close-f.vz)*.35;}const bottom=minimumFishY(f),targetY=sp.id==='cory'?bottom+.10:sp.id==='gourami'?3.4:2.4;ax+=Math.sin(time*.16+f.phase*.25)*.16-f.x*.035;ay+=(targetY-f.y)*.13+Math.sin(time*.7+f.phase)*.08;az+=Math.cos(time*.2+f.phase*.1)*.12-f.z*.06;const approachFood=foodApproach(f,food);if(approachFood){ax+=approachFood.ax;ay+=approachFood.ay;az+=approachFood.az;f.mode='feed';}for(const o of obstacles){const dx=f.x-o.x,dy=f.y-o.y,dz=f.z-o.z,d=Math.hypot(dx,dy,dz),r=o.radius+.48;if(d<r+.8){const k=(r+.8-d)*2.8/(d+.001);ax+=dx*k;ay+=dy*k;az+=dz*k;}}if(Math.abs(f.x)>5.3)ax-=Math.sign(f.x)*(Math.abs(f.x)-5.3)*3;const approach=sp.id==='cory'?.08:.38;if(f.y<bottom+approach){ay+=(bottom+approach-f.y)*3.5;if(f.vy<0)f.vy*=Math.max(0,1-dt*3);}if(f.y>4.8)ay-=(f.y-4.8)*3;if(Math.abs(f.z)>2.3)az-=Math.sign(f.z)*(Math.abs(f.z)-2.3)*3;f.vx+=ax*dt;f.vy+=ay*dt;f.vz+=az*dt;let speed=Math.hypot(f.vx,f.vy,f.vz),max=(approachFood?approachFood.speedLimit:f.mode==='rest'?.23:.78)*(sp.id==='angel'?.7:1);if(speed>max){const k=max/speed;f.vx*=k;f.vy*=k;f.vz*=k;}if(speed<.22&&f.mode!=='rest'&&!approachFood){f.vx+=Math.cos(f.phase)*dt*.2;f.vz+=Math.sin(f.phase)*dt*.2;}f.x=Math.max(-6.35,Math.min(6.35,f.x+f.vx*dt));f.y=Math.max(.28,Math.min(5.3,f.y+f.vy*dt));f.z=Math.max(-2.8,Math.min(2.8,f.z+f.vz*dt));advanceOrientation(f,dt);protectFloor(f,obstacles);}return fish;}
