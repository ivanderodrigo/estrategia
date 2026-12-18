import {scenarios} from './scenarios.js';
export {scenarios};
// Coordinates are local to each zone (three columns by two rows).
export const zones = [
 {id:'campus',name:'Campus central',tone:'mint',items:[
 ['laptop','Portátil','laptop'],['ap','AP de campus','ap'],['switch','Switch PoE','switch'],
 ['voice','Teléfono IP','phone'],['hq','Puesto cableado','laptop'],['core','Core de campus','switch']]},
 {id:'edge',name:'Transporte y perímetro',tone:'amber',items:[
 ['router','Router de borde','router'],['wan','WAN / MPLS','globe'],['firewall','Firewall NGFW','wall'],
 ['sdwan','Edge SD-WAN','router'],['internet','Internet','globe'],['waf','WAF','wall']]},
 {id:'dc-zone',name:'Datacenter privado',tone:'violet',items:[
 ['dc','Fabric del DC','switch'],['server','Hipervisor / VM','rack'],['storage','Cabina SAN','storage'],
 ['dns','DNS / DHCP','rack'],['app','Aplicación ERP','app'],['db','Base de datos','db']]},
 {id:'branch-zone',name:'Delegación y planta OT',tone:'mint',items:[
 ['branch','Puesto de sede','laptop'],['branchap','AP de sede','ap'],['access','Switch de sede','switch'],
 ['plc','PLC / sensores','chip'],['ot','Gateway OT','router'],['cell','Router 5G','radio']]},
 {id:'remote',name:'Movilidad y acceso seguro',tone:'cyan',items:[
 ['mobile','Móvil / BYOD','phone'],['home','Teletrabajador','laptop'],['sse','Servicio SSE','cloud'],
 ['mdm','Gestión UEM','app'],['idp','Identidad / MFA','key'],['ztna','Conector ZTNA','router']]},
 {id:'cloud-zone',name:'Nube y operaciones',tone:'violet',items:[
 ['cloud','SaaS','cloud'],['vpc','VPC / VNet','cloud'],['workload','Contenedores','chip'],
 ['soc','SOC / SIEM','app'],['ci','CI/CD','app'],['backup','Backup cloud','storage']]},
 {id:'trust',name:'Identidad y servicios de confianza',tone:'cyan',items:[
 ['radius','RADIUS / NAC','key'],['directory','Directorio','rack'],['kms','KMS / HSM','key'],
 ['vault','Bóveda de secretos','key'],['policy','Gestor de políticas','app'],['mail','Gateway de correo','wall']]},
 {id:'continuity',name:'Continuidad y segundo CPD',tone:'violet',items:[
 ['dci','Transporte DCI','router'],['drfabric','Fabric de respaldo','switch'],['replica','Réplica de datos','storage'],
 ['drhost','Cómputo de DR','rack'],['drapp','ERP de respaldo','app'],['probe','Sonda de servicio','app']]},
 {id:'ops',name:'Operaciones y automatización',tone:'amber',items:[
 ['sensor','Sensor NDR / OT','radio'],['asset','Inventario','db'],['pipeline','Analizador de código','app'],
 ['orchestrator','Orquestador RPA','app'],['robot','Robot de proceso','chip'],['browser','Navegador aislado','app']]},
 {id:'security-services',name:'Servicios de seguridad',tone:'cyan',items:[
 ['portal','Portal de invitados','app'],['apianalysis','Análisis de API','app'],['intel','Inteligencia CTI','db'],
 ['mdr','Analista MDR','app'],['bas','Validación BAS','app'],['paths','Rutas de exposición','app']]},
 {id:'resilience',name:'Cifrado y resiliencia',tone:'violet',items:[
 ['enc1','Cifrador CPD A','key'],['enc2','Cifrador CPD B','key'],['ft','Servidor tolerante a fallos','rack'],
 ['standby','Módulo redundante','chip'],['scrub','Mitigación DDoS','wall'],['monitor','Monitor de borde','radio']]},
 {id:'delivery',name:'Entrega de aplicaciones',tone:'violet',items:[
 ['adc','Balanceador LTM','router'],['web1','Servidor web A','rack'],['web2','Servidor web B','rack']]},
 {id:'voice-zone',name:'Voz y atención al cliente',tone:'cyan',items:[
 ['pstn','Red telefónica','globe'],['sbc','SBC de borde','router'],['pbx','Centralita IP','rack'],
 ['ivr','IVR','app'],['queue','Cola de atención','app'],['agent','Puesto de agente','phone']]}
].map(z=>{const layout={'campus':[0,0],'edge':[1,0],'dc-zone':[2,0],'cloud-zone':[3,0],'branch-zone':[0,1],'remote':[1,1],'trust':[2,1],'continuity':[3,1],'voice-zone':[0,2],'security-services':[1,2],'ops':[2,2],'resilience':[3,2],'delivery':[2,3]};const [col,row]=layout[z.id];return {...z,x:12+col*384,y:10+row*326};});
export const nodes=zones.flatMap(z=>z.items.map(([id,label,type],i)=>({
 id,label,type,tone:z.tone,zone:z.id,x:z.x+62+i%3*122,y:z.y+95+Math.floor(i/3)*125
})));
const infrastructure=[
 'voice switch','hq switch','sdwan internet','core dns','dc dns','server storage','firewall waf',
 'mobile mdm','sse idp','idp cloud','firewall soc','vpc soc','access sdwan','internet cloud',
 'ztna dc','internet sse','internet vpc','wan sdwan','waf vpc','soc workload'
];
const links=new Map();
export function edgeKey(a,b){return [a,b].sort().join('/');}
function add(a,b){if(!links.has(edgeKey(a,b)))links.set(edgeKey(a,b),[a,b]);}
for(const s of scenarios)for(const {path} of s.phases)path.slice(1).forEach((b,i)=>add(path[i],b));
for(const pair of infrastructure)add(...pair.split(' '));
export const edges=[...links.values()];

export const mapView='0 0 1550 1310';
