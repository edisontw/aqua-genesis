import test from 'node:test';import assert from 'node:assert/strict';import {SPECIES,initialState,loadState,eligibleSpecies,makeFish,stepFish} from '../dist/simulation.js';
test('initial 16 fish include 10 neons; ten species available',()=>{const s=initialState();assert.equal(SPECIES.length,10);assert.equal(s.fish.length,16);assert.equal(s.fish.filter(f=>f.species==='neon').length,10);});
test('storage round trip and corrupt/unsafe data recover',()=>{let s=initialState();s.night=true;s.feedings=4;assert.deepEqual(loadState(JSON.stringify(s)),s);assert.equal(loadState('{bad').fish.length,16);s.objects.push({type:'rock',x:1e9,z:-1e9,scale:-1,rotation:0});s.objects.push({type:'script',x:0,z:0});let loaded=loadState(JSON.stringify(s));assert.equal(loaded.objects.at(-1).x,6.3);assert.equal(loaded.objects.at(-1).scale,.4);assert.ok(loaded.objects.every(o=>o.type!=='script'));});
test('environment unlocks are conditional and exclude discoveries',()=>{let s=initialState();assert.ok(eligibleSpecies(s).some(s=>s.id==='cardinal'));assert.ok(eligibleSpecies(s).some(s=>s.id==='cory'));assert.ok(!eligibleSpecies(s).some(s=>s.id==='gourami'));s.night=true;assert.ok(eligibleSpecies(s).some(s=>s.id==='gourami'));s.discovered.push('cardinal');assert.ok(!eligibleSpecies(s).some(s=>s.id==='cardinal'));});
test('long simulation stays finite, bounded and avoids obstacles',()=>{let fs=Array.from({length:16},(_,i)=>makeFish(i<10?'neon':'rasbora',i));const obs=[{x:-2,y:1.2,z:0,radius:1.2},{x:3,y:1,z:-1,radius:1}];let movement=0;for(let t=0;t<7200;t++){stepFish(fs,1/30,t/30,obs,[],t>3600);for(const f of fs){assert.ok(Number.isFinite(f.x+f.y+f.z));assert.ok(Math.abs(f.x)<6.5&&f.y>0&&f.y<5.5&&Math.abs(f.z)<3);for(const o of obs)assert.ok(Math.hypot(f.x-o.x,f.y-o.y,f.z-o.z)>=o.radius+.21);movement+=Math.hypot(f.vx,f.vy,f.vz);}}assert.ok(movement>1000);});
test('food attracts fish and triggers feeding behavior',()=>{let f=makeFish('neon',0);Object.assign(f,{x:-4,y:2,z:0,vx:.2,vy:0,vz:0});const food=[{x:1,y:4,z:0}];let before=Math.hypot(f.x-1,f.y-4);for(let t=0;t<240;t++)stepFish([f],1/30,t/30,[],food);assert.equal(f.mode,'feed');assert.ok(Math.hypot(f.x-1,f.y-4)<before/2);});

import {terrainHeight,minimumFishY,advanceOrientation} from '../dist/simulation.js';
import {hatchStatus,residentCounts} from '../dist/hud.js';
import {seiryuGeometry} from '../dist/rocks.js';
import {Euler,Vector3} from '../dist/vendor/three.module.js';
test('incubation HUD handles absent, future, in-progress, ready and restored eggs',()=>{
  const now=100000;assert.equal(hatchStatus(null,now),null);assert.equal(hatchStatus({species:'invalid',started:now},now),null);
  const egg={species:'cardinal',started:now};assert.equal(hatchStatus(egg,now-1000).percent,0);
  const half=hatchStatus(egg,now+30000);assert.equal(half.percent,50);assert.equal(half.remaining,30);assert.equal(half.ready,false);
  assert.equal(hatchStatus(egg,now+60000).ready,true);assert.equal(hatchStatus(egg,now+90000).percent,100);
  const s=initialState();s.egg=egg;assert.equal(hatchStatus(loadState(JSON.stringify(s)).egg,now+45000).percent,75);
});
test('resident counter follows live population and visibility preference survives old saves',()=>{
  let s=initialState();let counts=residentCounts(s.fish);assert.equal(counts.length,4);assert.equal(counts.find(f=>f.id==='neon').count,10);
  s.fish.push({species:'cardinal',born:Date.now()});assert.equal(residentCounts(s.fish).find(f=>f.id==='cardinal').count,1);
  s.showResidents=true;assert.equal(loadState(JSON.stringify(s)).showResidents,true);delete s.showResidents;assert.equal(loadState(JSON.stringify(s)).showResidents,false);
});
test('all species stay above sloped substrate, including nose and fins after downward approaches',()=>{
  for(const sp of SPECIES)for(const [x,z] of[[-4,-1.5],[4.1,-1],[0,2],[-6.1,-2.4]])for(const heading of[0,Math.PI/2,Math.PI,-Math.PI/2]){
    let f={...makeFish(sp.id,1),x,z,y:terrainHeight(x,z)-.05,vx:Math.cos(heading)*.55,vy:-.8,vz:Math.sin(heading)*.55,yaw:-heading,pitch:-.48};
    for(let i=0;i<240;i++){stepFish([f],1/30,i/30,[],[{x:f.x+1,y:terrainHeight(f.x,f.z),z:f.z}]);assert.ok(f.y>=minimumFishY(f)-1e-9,sp.id+' floor envelope');assert.ok(f.y>terrainHeight(f.x,f.z));}
  }
});
test('reversals and steep swimming keep dorsal direction upright without sudden yaw jumps',()=>{
  let f={...makeFish('neon',0),yaw:0,pitch:0};let before=f.yaw;
  for(let i=0;i<3000;i++){
    const angle=i*.037;f.vx=Math.cos(angle);f.vz=Math.sin(angle);f.vy=Math.sin(i*.05)*3;
    advanceOrientation(f,1/30);const up=new Vector3(0,1,0).applyEuler(new Euler(0,f.yaw,f.pitch,'YZX'));
    assert.ok(up.y>.84);assert.ok(f.pitch>=-.48001&&f.pitch<=.55001);assert.ok(Math.abs(f.yaw-before)<=2.4/30+1e-9);before=f.yaw;
  }
  Object.assign(f,{vx:0,vy:0,vz:0});advanceOrientation(f,1/30);assert.ok(Number.isFinite(f.yaw+f.pitch));
});
test('seiryu geometry is reproducible, closed, finite and differs from a regular rounded boulder',()=>{
  const a=seiryuGeometry(3),b=seiryuGeometry(3),c=seiryuGeometry(19);const p=a.attributes.position;
  assert.deepEqual(p.array,b.attributes.position.array);assert.notDeepEqual(p.array,c.attributes.position.array);
  assert.ok(a.boundingBox.min.y>=0);assert.ok(a.boundingBox.max.y>1.4&&a.boundingBox.max.y<1.8);
  assert.ok(a.boundingBox.max.x-a.boundingBox.min.x>1.1);
  for(const v of [...p.array,...a.attributes.normal.array])assert.ok(Number.isFinite(v));
  let edges=new Map();for(let i=0;i<a.index.count;i+=3)for(let j=0;j<3;j++){let x=a.index.array[i+j],y=a.index.array[i+(j+1)%3],key=[Math.min(x,y),Math.max(x,y)].join(':');edges.set(key,(edges.get(key)||0)+1);}assert.ok([...edges.values()].every(n=>n===2));
  a.dispose();b.dispose();c.dispose();
});

import {LayoutHistory,copyLayout,PlacementGesture} from '../dist/layout-history.js';
import {foodApproach} from '../dist/simulation.js';
import {feedCooldownSeconds} from '../dist/hud.js';
test('layout undo restores add/move/rotation/delete without aliasing or recording no-ops',()=>{
  const history=new LayoutHistory(),original=[{id:1,type:'rock',x:0,z:1,rotation:0}],a=copyLayout(original);
  assert.equal(history.record(a,a),false);assert.equal(history.canUndo,false);
  a.push({id:2,type:'fern',x:2,z:1,rotation:0});history.record(original,a);
  const b=copyLayout(a);b[0].x=4;history.record(a,b);a[0].x=99;
  const restored=history.undo();assert.equal(restored.length,2);assert.equal(restored[0].x,0);restored[0].x=999;
  assert.deepEqual(history.undo(),original);assert.equal(history.undo(),null);
  const c=copyLayout(original);c[0].rotation=Math.PI/6;history.record(original,c);assert.deepEqual(history.undo(),original);
  history.record(original,[]);assert.deepEqual(history.undo(),original);
});
test('undo history is bounded and cancelled drags can use isolated snapshots',()=>{
  const h=new LayoutHistory(2);for(let i=0;i<4;i++)h.record([{id:1,x:i}],[{id:1,x:i+1}]);
  assert.deepEqual(h.undo(),[{id:1,x:3}]);assert.deepEqual(h.undo(),[{id:1,x:2}]);assert.equal(h.canUndo,false);
  const original=[{id:1,x:1}],snapshot=copyLayout(original);original[0].x=2;assert.equal(snapshot[0].x,1);
});
test('pinch releases and cancelled secondary touches cannot create scenery',()=>{
  const g=new PlacementGesture();assert.equal(g.down(1,true),false);assert.equal(g.down(2,true),true);
  assert.equal(g.up(1,true),true);assert.equal(g.up(2,true),true);assert.equal(g.multitouch,false);
  g.down(3,true);g.down(4,true);g.cancel(4);assert.equal(g.up(3,true),true);
  assert.equal(g.down(5,true),false);assert.equal(g.up(5,true),false);assert.equal(g.up(6,false),false);
});
test('feeding is available immediately and cooldown expires at the correct time',()=>{
  assert.equal(feedCooldownSeconds(-Infinity,0),0);assert.equal(feedCooldownSeconds(200,200),10);
  assert.equal(feedCooldownSeconds(200,10199),1);assert.equal(feedCooldownSeconds(200,10200),0);assert.equal(feedCooldownSeconds(200,20000),0);
});
test('food arrival brakes close fish instead of pushing them through the pellet',()=>{
  let f={x:0,y:2,z:0,vx:1,vy:0,vz:0};const near=foodApproach(f,[{x:.02,y:2,z:0}]);assert.ok(near.ax<0);assert.ok(near.speedLimit<.25);
  assert.equal(foodApproach(f,[]),null);const same=foodApproach(f,[{x:0,y:2,z:0}]);assert.ok(Number.isFinite(same.ax+same.ay+same.az));
  f.vx=.1;const far=foodApproach(f,[{x:4,y:2,z:0}]);assert.ok(far.ax>0);assert.ok(far.speedLimit<=1.35);
});
