import * as THREE from './vendor/three.module.js';
// Seeded rings create an asymmetric limestone ridge with fractured strata.
export function seiryuGeometry(seed=1){
  let rseed=Number(seed)>>>0;const random=()=>{rseed=(rseed*1664525+1013904223)>>>0;return rseed/4294967296;};
  const sides=13,levels=9,positions=[],indices=[],profiles=[.66,.88,1,.84,.86,.64,.56,.30,.10];
  const angles=Array.from({length:sides},(_,i)=>i*Math.PI*2/sides+(random()-.5)*.13);
  const radial=angles.map(()=>.78+random()*.2),tilt=(random()-.5)*.15;
  for(let j=0;j<levels;j++)for(let i=0;i<sides;i++){
    const t=j/(levels-1),a=angles[i],cleft=(i===3||i===9)?1-.26*Math.sin(Math.PI*t):1;
    const radius=profiles[j]*radial[i]*cleft*(.94+random()*.10);
    const x=Math.cos(a)*radius*.89+t*.15,z=Math.sin(a)*radius*.67-t*.08;
    const y=j===0?0:Math.max(.02,t*1.53+Math.cos(a)*(.035+t*.09)+tilt*t+(random()-.5)*.05);
    positions.push(x,y,z);
    if(j<levels-1){const a0=j*sides+i,b=j*sides+(i+1)%sides,c=a0+sides,d=b+sides;indices.push(a0,c,b,b,c,d);}
  }
  // Close the base and crown so shadows do not leak through the rock.
  positions.push(0,0,0,.15,1.55,-.08);const base=levels*sides,top=base+1;
  for(let i=0;i<sides;i++){indices.push(base,i,(i+1)%sides);indices.push(top,(levels-1)*sides+(i+1)%sides,(levels-1)*sides+i);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingBox();return geo;
}
export function seiryuMaterial(){
  const mat=new THREE.MeshStandardMaterial({color:0xbfc8c5,roughness:.84,metalness:.025,flatShading:true});
  mat.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 vRockPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRockPoint=position;');
    s.fragmentShader=`varying vec3 vRockPoint;
float rockHash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float rockNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(rockHash(i),rockHash(i+vec3(1,0,0)),f.x),mix(rockHash(i+vec3(0,1,0)),rockHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(rockHash(i+vec3(0,0,1)),rockHash(i+vec3(1,0,1)),f.x),mix(rockHash(i+vec3(0,1,1)),rockHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
vec3 p=vRockPoint;float grain=rockNoise(p*29.0);float weather=rockNoise(p*4.8)*.7+rockNoise(p*11.0)*.3;
float strata=p.y*29.0+p.x*8.0+p.z*5.0+weather*3.0;
float fissure=1.0-smoothstep(.025,.18,abs(sin(strata)));
float vein=1.0-smoothstep(.015,.06,abs(sin(p.y*9.0+p.x*4.0-p.z*2.0+weather*.6)));
vec3 slate=mix(vec3(.19,.23,.24),vec3(.43,.47,.47),weather);slate+=vec3(grain-.5)*.09;
slate*=1.0-fissure*.35;slate=mix(slate,vec3(.68,.71,.67),vein*.7);
float moss=(1.0-smoothstep(.05,.42,p.y))*smoothstep(.40,.75,weather);
slate=mix(slate,vec3(.20,.29,.16),moss*.55);diffuseColor.rgb*=slate*1.75;`);
  };return mat;
}
