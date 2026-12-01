// Transient interface state intentionally resets to a clear aquarium on every visit.
const tools=document.getElementById('workbench');
const trigger=document.getElementById('toggle-workbench');
export function setToolsOpen(open,reason='toggle'){
  tools.hidden=!open;
  document.body.classList.toggle('tools-open',open);
  trigger.setAttribute('aria-expanded',String(open));
  trigger.setAttribute('aria-label',open?'Close aquascaping tools':'Open aquascaping tools');
  document.dispatchEvent(new CustomEvent('aqua:tools-change',{detail:{open,reason}}));
}
trigger.addEventListener('click',()=>setToolsOpen(tools.hidden));
document.getElementById('collapse').addEventListener('click',()=>{setToolsOpen(false);trigger.focus({preventScroll:true});});
const statsTrigger=document.getElementById('toggle-stats');
statsTrigger.addEventListener('click',()=>{
  const open=document.body.classList.toggle('stats-open');
  statsTrigger.setAttribute('aria-expanded',String(open));
});
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  const wasOpen=!tools.hidden;
  setToolsOpen(false,'escape');
  document.body.classList.remove('stats-open');
  statsTrigger.setAttribute('aria-expanded','false');
  if(wasOpen)trigger.focus({preventScroll:true});
});
setToolsOpen(false,'initial');

export function setResidentsVisible(visible,reason='toggle'){
  document.getElementById('resident-summary').hidden=!visible;
  const button=document.getElementById('toggle-residents');
  button.setAttribute('aria-pressed',String(visible));
  button.setAttribute('aria-label',visible?'Hide species and counts':'Show species and counts');
  document.dispatchEvent(new CustomEvent('aqua:residents-toggle',{detail:{visible,reason}}));
}
document.getElementById('toggle-residents').addEventListener('click',()=>setResidentsVisible(document.getElementById('resident-summary').hidden));
