// Only scenery is recorded. Fish, eggs and collection progress are never rewound.
export const copyLayout=objects=>objects.map(o=>({...o}));
export class LayoutHistory{
  constructor(limit=20){this.limit=limit;this.steps=[];}
  record(before,after){
    if(JSON.stringify(before)===JSON.stringify(after))return false;
    this.steps.push(copyLayout(before));if(this.steps.length>this.limit)this.steps.shift();return true;
  }
  undo(){const step=this.steps.pop();return step?copyLayout(step):null;}
  get canUndo(){return this.steps.length>0;}
}
export class PlacementGesture{
  constructor(){this.pointers=new Set();this.multitouch=false;}
  down(id,isTouch){if(isTouch){this.pointers.add(id);if(this.pointers.size>1)this.multitouch=true;}return this.multitouch;}
  up(id,isTouch){const ignore=this.multitouch;if(isTouch)this.pointers.delete(id);if(this.pointers.size===0)this.multitouch=false;return ignore;}
  cancel(id){this.pointers.delete(id);if(this.pointers.size===0)this.multitouch=false;}
}
