// Each offer has an explicit scenario whitelist and intervention points.
// Transit through a router or an endpoint does not imply vendor deployment there.
const policies={
 'lan-y-campus': ['wifi nac guest dhcp voicecall','ap branchap switch access core radius'],
 'wan-y-transporte':['wifi hybrid otflow failover','router sdwan wan'],
 'sse':['saas private denied','sse ztna'],
 'firewall-y-sase':['wifi otflow backupflow','firewall'],
 'seguridad-de-aplicaciones':['public api','waf'],
 'identidad-y-acceso':['saas directory private','idp'],
 'endpoint-y-movilidad':['endpoint','laptop'],
 'soc-y-visibilidad':['soclogs endpoint dlp','soc'],
 'seguridad-de-datos':['keys','kms'],
 'cloud-y-datacenter':['hybrid backupflow restore build api','vpc workload backup'],
 'exposicion-y-activos':['exposure','policy'],
 'dns-dhcp-e-ipam':['wifi dhcp dr','dns'],
 'comunicaciones':['inbound','sbc pbx ivr queue agent'],
 'automatizacion':['rpa','orchestrator robot']
};
const vendors={
 'sse/zscaler':['saas private denied dlp','sse ztna'],
 'lan-y-campus/extreme-networks':['wifi nac guest dhcp voicecall eastwest','ap branchap switch access core radius dc'],
 'lan-y-campus/weblib':['guest','branchap'],
 'wan-y-transporte/ericsson':['failover','cell'],
 'wan-y-transporte/ciena':['replicate','dci'],
 'wan-y-transporte/nokia':['replicate wifi otflow','dci wan router'],
 'wan-y-transporte/extreme-networks':['hybrid otflow','sdwan'],
 'firewall-y-sase/firemon':['rule','policy'],
 'seguridad-de-aplicaciones/noname-security':['api','workload'],
 'seguridad-de-aplicaciones/sonar':['sast','pipeline'],
 'identidad-y-acceso/1password':['secrets','vault'],
 'endpoint-y-movilidad/ivanti':['uem denied private','mdm'],
 'endpoint-y-movilidad/menlo-security':['rbi','browser'],
 'soc-y-visibilidad/vectra':['ndr','sensor'],
 'soc-y-visibilidad/netscout-arbor':['latency','probe'],
 'seguridad-de-datos/certes-networks':['replicate','dci'],
 'seguridad-de-datos/proofpoint':['mailfilter','mail'],
 'cloud-y-datacenter/penguin-solutions':['dr wifi','drhost server'],
 'exposicion-y-activos/claroty':['inventory','sensor asset'],
 'comunicaciones/audiocodes':['inbound','sbc'],
 'comunicaciones/avaya':['inbound voicecall','pbx ivr queue agent voice']
};
export function casesFor(offer,scenarios){
 const [ids,roles]=vendors[offer.id]??policies[offer.family.id];
 return ids.split(' ').map(id=>{
  const scenario=scenarios.find(s=>s.id===id);
  const path=new Set(scenario.phases.flatMap(p=>p.path));
  const anchors=roles.split(' ').filter(role=>path.has(role));
  if(!anchors.length)throw Error('Missing route binding: '+offer.id+' '+id);
  return {scenario,anchors};
 });
}
