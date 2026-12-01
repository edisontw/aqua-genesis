import {SPECIES} from './simulation.en.js';
export function hatchStatus(egg,now=Date.now()){
  if(!egg||!SPECIES.some(s=>s.id===egg.species)||!Number.isFinite(egg.started))return null;
  const progress=Math.max(0,Math.min(1,(now-egg.started)/60000));
  return {species:SPECIES.find(s=>s.id===egg.species),progress,percent:Math.floor(progress*100),remaining:Math.ceil((1-progress)*60),ready:progress===1};
}
export function residentCounts(fish){return SPECIES.map(s=>({...s,count:fish.filter(f=>f.species===s.id).length})).filter(s=>s.count>0);}
export function fishIcon(s){
  const tall=s.id==='angel'?1.65:s.id==='gourami'?1.3:1;
  const marking=['neon','cardinal'].includes(s.id)?'<path d="M12 19H41" stroke="#48dbea" stroke-width="2"/><path d="M12 23H'+(s.id==='neon'?'27':'39')+'" stroke="#e94c5e" stroke-width="3"/>':s.id==='rasbora'?'<path d="M15 20 28 15V26Z" fill="#24302f"/>':s.id==='rummy'?'<path d="M36 15Q49 20 36 26Z" fill="#d55555"/>':s.id==='angel'?'<path d="M22 11V29M32 12V28" stroke="#354740" stroke-width="3"/>':'<path d="M15 21H39" stroke="'+s.stripe+'" stroke-width="1.5"/>';
  return `<svg viewBox="0 0 56 40" width="36" height="28" aria-hidden="true"><g transform="translate(0 ${20-20*tall}) scale(1 ${tall})"><path d="M15 20 3 12V28Z" fill="${s.stripe}" opacity=".7"/><path d="M11 20Q24 3 46 18Q49 20 46 22Q24 37 11 20Z" fill="${s.color}"/><path d="M21 13 26 6 33 13M20 27 26 32 31 27" fill="${s.stripe}" opacity=".5"/>${marking}<circle cx="42" cy="18.5" r="2" fill="#102821"/><circle cx="42.5" cy="18" r=".65" fill="#f3f5db"/></g></svg>`;
}
export function renderResidents(fish,root=document.getElementById('resident-list')){
  root.innerHTML=residentCounts(fish).map(s=>`<span class="resident-chip" role="listitem" aria-label="${s.name}, ${s.count} fish" title="${s.name} · ${s.count} fish">${fishIcon(s)}<span><small>${s.name}</small><b>× ${s.count}</b></span></span>`).join('');
}
export function renderHatchTracker(egg,now=Date.now(),root=document.getElementById('hatch-tracker')){
  const status=hatchStatus(egg,now);root.hidden=!status;if(!status)return;
  root.classList.toggle('ready',status.ready);root.querySelector('small').textContent=status.ready?'Ready':'Incubating';
  root.querySelector('[data-hatch-species]').textContent=status.species.name;
  root.querySelector('[data-hatch-time]').textContent=status.ready?'Hatch now':status.remaining+' s';
  const bar=root.querySelector('[role="progressbar"]');bar.setAttribute('aria-valuenow',String(status.percent));bar.setAttribute('aria-valuetext',status.ready?'Incubation complete. Your fry is ready.':status.percent+'%, '+status.remaining+' s');bar.firstElementChild.style.width=status.percent+'%';
  root.querySelector('button').setAttribute('aria-label',status.species.name+', '+(status.ready?'Ready to hatch. Open hatchery':'Incubation '+status.percent+'%. Open hatchery'));
}

export function feedCooldownSeconds(lastFeed,now){return Math.max(0,Math.ceil((10000-(now-lastFeed))/1000));}
export function renderFeedCooldown(seconds,quick=document.getElementById('quick-feed'),full=document.getElementById('feed')){
  quick.disabled=full.disabled=seconds>0;
  quick.querySelector('small').textContent=seconds>0?seconds+' s':'Feed';
  quick.setAttribute('aria-label',seconds>0?'Feed available in '+seconds+' s':'Feed fish');
}
