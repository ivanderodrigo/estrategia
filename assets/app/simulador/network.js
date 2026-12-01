// Coordinates are local to each zone (three columns by two rows).
export const zones = [
 {id:'campus',name:'Campus central',tone:'mint',items:[
 ['laptop','Portátil','laptop'],['ap','AP de campus','ap'],['switch','Switch PoE','switch'],
 ['voice','Teléfono IP','phone'],['hq','Puesto cableado','laptop'],['core','Core de campus','switch']]},
 {id:'edge',name:'Transporte y perímetro',tone:'amber',items:[
 ['router','Router de borde','router'],['wan','WAN / MPLS','globe'],['firewall','Firewall NGFW','wall'],
 ['sdwan','Edge SD-WAN','router'],['internet','Internet','globe'],['waf','WAF / ADC','wall']]},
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
 ['soc','SOC / SIEM','app'],['ci','CI/CD','app'],['backup','Backup cloud','storage']]}
].map((z,i)=>({...z,x:12+(i%3)*384,y:10+Math.floor(i/3)*326}));
export const nodes=zones.flatMap(z=>z.items.map(([id,label,type],i)=>({
 id,label,type,tone:z.tone,zone:z.id,x:z.x+62+i%3*122,y:z.y+95+Math.floor(i/3)*125
})));
export const scenarios=[
 ['wifi','Wi-Fi corporativo → ERP','laptop ap switch core router wan firewall dc server app db'],
 ['saas','Teletrabajo → SaaS','home internet sse cloud'],
 ['private','Acceso ZTNA → ERP','mobile internet sse ztna app'],
 ['otflow','Planta OT → datacenter','plc ot access sdwan wan firewall dc server'],
 ['backupflow','Copia de seguridad en nube','storage dc firewall internet vpc backup'],
 ['failover','Sede → salida 5G','branch branchap access cell internet'],
 ['public','Internet → aplicación publicada','internet waf app db'],
 ['build','Despliegue de contenedores','ci vpc workload']
].map(([id,name,path])=>({id,name,path:path.split(' ')}));
const infrastructure=[
 'voice switch','hq switch','sdwan internet','core dns','dc dns','server storage','firewall waf',
 'mobile mdm','sse idp','idp cloud','firewall soc','vpc soc','access sdwan','internet cloud',
 'ztna dc','internet sse','internet vpc','wan sdwan','waf vpc','soc workload'
];
const links=new Map();
export function edgeKey(a,b){return [a,b].sort().join('/');}
function add(a,b){if(!links.has(edgeKey(a,b)))links.set(edgeKey(a,b),[a,b]);}
for(const s of scenarios)s.path.slice(1).forEach((b,i)=>add(s.path[i],b));
for(const pair of infrastructure)add(...pair.split(' '));
export const edges=[...links.values()];
