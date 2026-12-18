// Present the catalog role as documented, and distinguish route membership from a proven action.
export function describeIntervention(route,phase,label=id=>id){
 const anchors=Array.isArray(route?.anchors)?route.anchors:[],path=Array.isArray(phase?.path)?phase.path:[],hits=anchors.filter(id=>path.includes(id)),direct=hits.length>0;
 return {direct,location:(direct?hits:anchors).map(label).join(' · '),label:direct?'Su punto de intervención está en esta fase':'Interviene en otra fase del recorrido',role:route?.role||''};
}
// Four chapters, not two competing simultaneous screens.
export function chapterPresentation(scene,index){
 const step=scene.frames[index];
 return {index,step,kind:['actor','signal','response','result'][index],label:['01 · ACCIÓN INICIAL','02 · DETECCIÓN / IMPACTO','03 · INTERVENCIÓN DEL FABRICANTE','04 · RESULTADO Y VERIFICACIÓN'][index],heading:step.console,description:step.action};
}
