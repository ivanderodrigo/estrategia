// One case by default; only explicitly combined or deliberately imported compositions survive migration.
export function normalizeWorkspace(raw={},imported=false){
 const state=raw&&typeof raw==='object'?{...raw}:{};
 const route=typeof state.route==='string'?state.route:'';
 const composition=Array.isArray(state.composition)?state.composition.filter(c=>c&&typeof c.sid==='string'):[];
 const keepMultiple=!!(imported||state.workspaceVersion>=3&&state.explicitComposition);
 const ids=new Set(keepMultiple?composition.map(c=>c.sid):[]);
 if(route)ids.add(route);
 state.routeOffers=Object.fromEntries(Object.entries(state.routeOffers||{}).filter(([sid,list])=>ids.has(sid)&&Array.isArray(list)));
 state.composition=[...ids].map(sid=>composition.find(c=>c.sid===sid)||{sid,index:sid===route?state.phaseIndex||0:0});
 if(route){state.layers=[];state.placements={};}
 else{state.composition=[];state.routeOffers={};}
 state.running=false;state.workspaceVersion=3;state.explicitComposition=state.composition.length>1;
 return state;
}
export function pruneWorkspace(assigned,scenes,isAvailable){
 for(const [sid,ids] of assigned){for(const id of ids)if(!isAvailable(id))ids.delete(id);if(!ids.size||!scenes.has(sid))assigned.delete(sid);}
}
