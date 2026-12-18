// Read-only demonstration transcript. All .test names and local fixture files are fictional.
const profiles={
 dns:{ids:['portfolio-0','portfolio-4','dr'],anchors:['dns'],object:'dns-policy',probe:'dig +short erp.lab.test',attack:'dig +short restricted.lab.test',verify:'dig +short erp.lab.test',format:'DNS query / response',fields:'qname,rcode,answer,policy'},
 access:{ids:['private','saas','directory','denied','portfolio-8','portfolio-21','portfolio-41'],anchors:['idp','sse','mdm'],object:'access-policy',probe:'curl -I --max-time 5 https://erp.lab.test/',attack:'curl -I --max-time 5 https://erp.lab.test/',verify:'curl -I --max-time 5 https://erp.lab.test/',format:'HTTP status / identity decision',fields:'principal,application,decision,reason'},
 dlp:{ids:['dlp','maildlp'],object:'dlp-policy',probe:'file ./lab/fixtures/nominas-demo.csv',attack:'file ./lab/fixtures/nominas-demo.csv',verify:'wc -l ./lab/fixtures/nominas-demo.csv',format:'File classification / transfer decision',fields:'file,classification,channel,decision'},
 mail:{ids:['mailfilter','portfolio-18','portfolio-45'],anchors:['mail'],object:'mail-policy',probe:"grep -E '^(From|To|Subject|Message-ID):' ./lab/fixtures/message.eml",attack:"grep -E '^(From|To|Subject):' ./lab/fixtures/message.eml",verify:"grep -E '^(X-Lab-Disposition|Message-ID):' ./lab/fixtures/delivery.eml",format:'Mail headers / delivery verdict',fields:'message_id,sender,verdict,delivery'},
 endpoint:{ids:['endpoint','triage','portfolio-29','portfolio-26'],anchors:['laptop','mdr'],object:'endpoint-policy',probe:'Get-Process | Select-Object -First 8 Name,Id',attack:'Get-FileHash .\\lab\\fixtures\\inert-demo.txt -Algorithm SHA256',verify:'Get-NetAdapter | Select-Object Name,Status',format:'Process / endpoint response',fields:'host,process,indicator,action'},
 api:{ids:['api','public','apiobserve','portfolio-44'],anchors:['waf','apianalysis'],object:'http-policy',probe:'curl -I --max-time 5 https://api.lab.test/pedidos',attack:'curl -I --max-time 5 https://api.lab.test/pedidos',verify:'curl -I --max-time 5 https://api.lab.test/health',format:'HTTP transaction / rule match',fields:'path,status,rule,decision'},
 tls:{ids:['portfolio-12','portfolio-5'],anchors:['adc'],object:'tls-profile',probe:'openssl s_client -connect app.lab.test:443 -servername app.lab.test -brief </dev/null',verify:'openssl x509 -in ./lab/fixtures/service-cert.pem -noout -subject -dates',format:'Certificate / TLS validation',fields:'server_name,certificate,validation,result'},
 wifi:{ids:['wifi','guest','nac','portfolio-22','portfolio-2'],anchors:['ap','branchap','radius','portal'],object:'wlan-profile',probe:'nmcli -f DEVICE,TYPE,STATE device status',attack:'nmcli -f IN-USE,SSID,SECURITY device wifi list --rescan no',verify:'ip -brief address show',format:'Association / 802.1X decision',fields:'ssid,client,auth_result,vlan'},
 dhcp:{ids:['dhcp'],anchors:[],object:'dhcp-scope',probe:'ip -brief address show',verify:'ip route show default',format:'Lease / gateway validation',fields:'client,lease,gateway,relay'},
 routing:{ids:['hybrid','eastwest','failover','portfolio-20','portfolio-42','portfolio-34','replicate','otflow','backupflow','voicecall'],anchors:['switch','wan','sdwan','dc','dci','cell','vpc','firewall','policy'],object:'route-policy',probe:'ip route show',attack:'ip route show',verify:'ping -c 2 -W 1 erp.lab.test',format:'Route / permitted service',fields:'source,destination,path,decision'},
 voice:{ids:['inbound','portfolio-19','portfolio-48','portfolio-33'],anchors:['sbc','pbx','queue'],object:'voice-route',probe:'tshark -r ./lab/fixtures/call.pcapng -Y sip -T fields -e sip.Status-Code',verify:'tshark -r ./lab/fixtures/verified-call.pcapng -Y sip -T fields -e sip.Status-Code',format:'SIP call / routing decision',fields:'call_id,trunk,queue,sip_status'},
 backup:{ids:['restore','portfolio-6','portfolio-7'],anchors:['backup'],object:'backup-job',probe:'ls -lh ./lab/fixtures/recovery-points/',verify:'sha256sum -c ./lab/fixtures/restore-checksums.sha256',format:'Recovery job / integrity',fields:'job,object,recovery_point,result'},
 crypto:{ids:['keys','secrets','token','portfolio-1','portfolio-40','encrypted','portfolio-31','portfolio-32'],anchors:['kms','vault','enc1','enc2'],object:'crypto-policy',probe:'openssl dgst -sha256 ./lab/fixtures/inert-sample.bin',attack:'openssl dgst -sha256 ./lab/fixtures/inert-sample.bin',verify:'openssl dgst -sha256 ./lab/fixtures/verified-sample.bin',format:'Authorization / protected object',fields:'principal,key_id,operation,result'},
 network:{ids:['ndr','portfolio-15','portfolio-13','soclogs','enrich','portfolio-46','inventory'],anchors:['sensor','intel','soc','asset'],object:'telemetry-scope',probe:'tshark -r ./lab/fixtures/traffic.pcapng -q -z conv,ip',attack:'ip -brief address show',verify:'tshark -r ./lab/fixtures/verified-traffic.pcapng -q -z conv,ip',format:'Flow metadata / incident correlation',fields:'source,destination,signal,disposition'},
 ddos:{ids:['ddos'],anchors:['scrub'],object:'mitigation-profile',probe:'curl -sS -o /dev/null -w "%{http_code} %{time_total}\\n" --max-time 5 https://web.lab.test/health',attack:'tshark -r ./lab/fixtures/saturation-replay.pcapng -q -z io,stat,1',verify:'curl -sS -o /dev/null -w "%{http_code} %{time_total}\\n" --max-time 5 https://web.lab.test/health',format:'Traffic replay / health probe',fields:'service,traffic_rate,mitigation,health'},
 browser:{ids:['rbi'],anchors:['browser'],object:'isolation-policy',probe:'curl -I --max-time 5 https://unsafe.lab.test/',attack:'curl -I --max-time 5 https://unsafe.lab.test/',verify:'curl -I --max-time 5 https://safe.lab.test/',format:'Browser session / isolation',fields:'url,category,isolation,result'},
 code:{ids:['sast','portfolio-39','build'],anchors:['pipeline','workload'],object:'pipeline-config',probe:'git diff --check',verify:'git status --short',format:'Build / quality gate',fields:'commit,job,gate,result'},
 resilience:{ids:['fault','portfolio-38','latency','portfolio-30'],anchors:['ft','probe'],object:'service-profile',probe:'uptime',verify:'curl -I --max-time 5 https://erp.lab.test/health',format:'Service health / continuity',fields:'service,component,health,result'},
 workflow:{ids:['rpa','portfolio-3','validate','portfolio-47','exposure','portfolio-36','rule','portfolio-14','uem','portfolio-43'],anchors:['orchestrator','bas','paths'],object:'workflow-policy',probe:'git status --short',verify:'git diff --check',format:'Job / policy validation',fields:'object,policy,validation,result'}
};
const byAnchor={ap:'wifi',branchap:'wifi',radius:'wifi',portal:'wifi',dns:'dns',wan:'routing',switch:'routing',sdwan:'routing',firewall:'routing',policy:'routing',backup:'backup',dci:'routing',vpc:'routing',idp:'access',mdm:'access',sse:'access',adc:'tls',browser:'browser',sbc:'voice',pbx:'voice',queue:'voice',mail:'mail',kms:'crypto',vault:'crypto',enc1:'crypto',laptop:'endpoint',mdr:'endpoint',sensor:'network',asset:'network',intel:'network',soc:'network',waf:'api',apianalysis:'api',scrub:'ddos',pipeline:'code',workload:'code',orchestrator:'workflow',bas:'workflow',paths:'workflow',ft:'resilience',probe:'resilience'};
const explicit={
 'wifi/dns':'dns','wifi/firewall':'routing','wifi/wan':'routing','guest/portal':'wifi','dhcp/dns':'dhcp','dhcp/switch':'dhcp','voicecall/switch':'voice','voicecall/wan':'voice','backupflow/backup':'backup','backupflow/firewall':'routing','portfolio-45/browser':'browser','encrypted/dci':'routing','portfolio-32/dci':'crypto','portfolio-22/ap':'wifi','portfolio-12/adc':'tls','balance/adc':'tls'
};
export function technicalProfile(route){
 const id=route.scenario.id,anchor=route.anchors[0],key=id+'/'+anchor;
 const kind=explicit[key]||Object.keys(profiles).find(k=>profiles[k].ids.includes(id))||byAnchor[anchor]||'workflow';
 return {kind,...profiles[kind],id,anchor};
}
const configChanges={
 "portfolio-0": [
  "dns_policy",
  "corporate-filter",
  "unfiltered"
 ],
 "portfolio-4": [
  "dns_group",
  "remote-filtered",
  "remote-unassigned"
 ],
 "portfolio-1": [
  "key_version",
  "erp-v3",
  "erp-v1"
 ],
 "portfolio-2": [
  "site_id",
  "site-a",
  "site-b"
 ],
 "portfolio-3": [
  "retry_guard",
  "check-order-state",
  "retry-without-check"
 ],
 "portfolio-5": [
  "tls_exception_scope",
  "erp.lab.test",
  "all-demo-destinations"
 ],
 "portfolio-6": [
  "protected_item",
  "VM-ERP-LAB",
  "deleted-demo-item"
 ],
 "portfolio-7": [
  "restore_point",
  "erp-lab-approved",
  "other-demo-copy"
 ],
 "portfolio-8": [
  "revoke_sessions",
  true,
  false
 ],
 "portfolio-12": [
  "certificate_subject",
  "app.lab.test",
  "other.lab.test"
 ],
 "portfolio-13": [
  "asset_class",
  "industrial-plc",
  "office-device"
 ],
 "portfolio-14": [
  "exception_status",
  "reviewed",
  "expired-unreviewed"
 ],
 "portfolio-15": [
  "incident_entity",
  "APP-LAB-01",
  "APP-LAB-02"
 ],
 "portfolio-18": [
  "sender_exception",
  "approved-demo-sender",
  "all-demo-senders"
 ],
 "portfolio-19": [
  "sip_trunk",
  "trunk-sales",
  "trunk-test"
 ],
 "portfolio-20": [
  "vpn_selector",
  "site-lab-approved",
  "site-lab-other"
 ],
 "portfolio-21": [
  "access_group",
  "erp-authorized",
  "guest-demo"
 ],
 "portfolio-22": [
  "wlan_profile",
  "corp-approved",
  "guest-profile"
 ],
 "portfolio-26": [
  "peripheral_profile",
  "approved-peripherals",
  "other-demo-profile"
 ],
 "portfolio-29": [
  "verification_required",
  true,
  false
 ],
 "portfolio-30": [
  "incident_segment",
  "client-wifi",
  "wan"
 ],
 "portfolio-31": [
  "crypto_domain",
  "finance-demo",
  "other-demo-domain"
 ],
 "portfolio-32": [
  "peer_protection_profile",
  "optical-approved",
  "optical-incompatible"
 ],
 "portfolio-33": [
  "rtp_class",
  "voice-priority",
  "ordinary"
 ],
 "portfolio-34": [
  "preferred_path",
  "approved-wan",
  "unverified-wan"
 ],
 "portfolio-36": [
  "assessment_scope",
  "all-shared-exposures",
  "single-finding"
 ],
 "portfolio-38": [
  "redundancy_check",
  "required",
  "skipped"
 ],
 "portfolio-39": [
  "quality_gate",
  "passed",
  "failed"
 ],
 "portfolio-40": [
  "secret_ref",
  "deploy-demo",
  "missing-demo-ref"
 ],
 "portfolio-41": [
  "adaptive_policy_group",
  "sales-demo",
  "unassigned-demo"
 ],
 "portfolio-42": [
  "private_app_path",
  "private-tunnel",
  "direct-internet"
 ],
 "portfolio-43": [
  "retirement_profile",
  "corporate-retire",
  "wrong-demo-profile"
 ],
 "portfolio-44": [
  "response_schema",
  "public-fields",
  "includes-demo-sensitive-field"
 ],
 "portfolio-45": [
  "isolation_scope",
  "unsafe.lab.test",
  "excluded-demo-domain"
 ],
 "portfolio-46": [
  "sharing_circle",
  "soc-approved",
  "other-demo-circle"
 ],
 "portfolio-47": [
  "retest_required",
  true,
  false
 ],
 "portfolio-48": [
  "callback_destination",
  "queue-service",
  "queue-empty"
 ],
 "balance": [
  "health_monitor_port",
  443,
  8443
 ],
 "maildlp": [
  "dlp_group",
  "all-approved-users",
  "partial-demo-group"
 ],
 "token": [
  "storage_mode",
  "tokenized",
  "demo-raw-field"
 ],
 "apiobserve": [
  "telemetry_source",
  "orders-api",
  "missing-demo-source"
 ],
 "enrich": [
  "indicator_ref",
  "indicator-042",
  "indicator-043"
 ],
 "triage": [
  "evidence_review",
  "required",
  "skipped"
 ],
 "validate": [
  "expected_result",
  "approved-control",
  "other-demo-result"
 ],
 "encrypted": [
  "peer_profile",
  "crypto-approved",
  "crypto-incompatible"
 ],
 "fault": [
  "peer_health_check",
  "required",
  "skipped"
 ],
 "ddos": [
  "mitigation_profile",
  "web-protected",
  "other-demo-profile"
 ],
 "wifi": [
  "wlan_profile",
  "corp-approved",
  "guest-profile"
 ],
 "saas": [
  "policy_group",
  "saas-authorized",
  "other-demo-group"
 ],
 "private": [
  "policy_group",
  "erp-authorized",
  "other-demo-group"
 ],
 "otflow": [
  "approved_path",
  "plant-to-dc",
  "other-demo-path"
 ],
 "backupflow": [
  "backup_destination",
  "vault-approved",
  "other-demo-destination"
 ],
 "failover": [
  "backup_path_enabled",
  true,
  false
 ],
 "public": [
  "policy_binding",
  "web-protected",
  "unassigned-demo"
 ],
 "build": [
  "deployment_environment",
  "staging-approved",
  "other-demo-environment"
 ],
 "dhcp": [
  "scope",
  "site-approved",
  "site-other"
 ],
 "guest": [
  "guest_segment",
  "guest-isolated",
  "corp-profile"
 ],
 "voicecall": [
  "voice_profile",
  "voice-approved",
  "data-profile"
 ],
 "restore": [
  "recovery_point",
  "erp-approved",
  "other-demo-point"
 ],
 "eastwest": [
  "service_segment",
  "app-to-db",
  "other-demo-segment"
 ],
 "soclogs": [
  "log_source",
  "firewall-demo",
  "other-demo-source"
 ],
 "endpoint": [
  "response_scope",
  "all-managed-endpoints",
  "partial-demo-group"
 ],
 "dlp": [
  "policy_scope",
  "confidential-demo",
  "excluded-demo-group"
 ],
 "api": [
  "api_policy_binding",
  "orders-protected",
  "unassigned-demo"
 ],
 "hybrid": [
  "private_route",
  "vpc-approved",
  "other-demo-route"
 ],
 "uem": [
  "device_profile",
  "managed-approved",
  "other-demo-profile"
 ],
 "denied": [
  "compliance_profile",
  "corporate-approved",
  "other-demo-profile"
 ],
 "nac": [
  "network_profile",
  "corp-authenticated",
  "other-demo-profile"
 ],
 "replicate": [
  "transport_service",
  "dci-approved",
  "other-demo-service"
 ],
 "dr": [
  "dns_destination",
  "erp-recovery",
  "erp-unavailable"
 ],
 "keys": [
  "key_reference",
  "erp-demo",
  "other-demo-key"
 ],
 "secrets": [
  "secret_reference",
  "deploy-demo",
  "missing-demo-secret"
 ],
 "mailfilter": [
  "analysis_exception",
  "approved-demo-sender",
  "all-demo-senders"
 ],
 "rbi": [
  "isolation_category",
  "untrusted-demo",
  "excluded-demo-category"
 ],
 "sast": [
  "quality_gate",
  "passed",
  "failed"
 ],
 "inventory": [
  "observation_source",
  "plant-approved",
  "missing-demo-source"
 ],
 "exposure": [
  "assessment_scope",
  "all-critical-assets",
  "partial-demo-assets"
 ],
 "rule": [
  "rule_scope",
  "approved-service",
  "overbroad-demo"
 ],
 "rpa": [
  "input_reference",
  "order-approved",
  "other-demo-input"
 ],
 "directory": [
  "application_group",
  "erp-authorized",
  "other-demo-group"
 ],
 "inbound": [
  "call_route",
  "queue-agents",
  "queue-empty"
 ],
 "ndr": [
  "observed_segment",
  "app-db-demo",
  "missing-demo-segment"
 ],
 "latency": [
  "probe_target",
  "erp.lab.test",
  "other.lab.test"
 ],
 "wifi/ap": [
  "authentication_profile",
  "corp-8021x",
  "guest-demo"
 ],
 "wifi/wan": [
  "service_instance",
  "corp-wan",
  "other-demo-instance"
 ],
 "wifi/firewall": [
  "allowed_destination",
  "erp.lab.test",
  "other.lab.test"
 ],
 "wifi/dns": [
  "erp_record",
  "192.0.2.20",
  "192.0.2.99"
 ],
 "guest/branchap": [
  "ssid_segment",
  "guest-isolated",
  "corp-profile"
 ],
 "guest/portal": [
  "registration_profile",
  "guest-approved",
  "other-demo-profile"
 ],
 "dhcp/switch": [
  "relay_destination",
  "192.0.2.10",
  "192.0.2.99"
 ],
 "dhcp/dns": [
  "default_gateway",
  "192.0.2.1",
  "192.0.2.254"
 ],
 "voicecall/switch": [
  "port_profile",
  "voice-approved",
  "data-profile"
 ],
 "voicecall/wan": [
  "voice_class",
  "priority",
  "ordinary"
 ],
 "otflow/firewall": [
  "allowed_destination",
  "plant-gateway.lab.test",
  "other.lab.test"
 ],
 "otflow/wan": [
  "transport_instance",
  "ot-approved",
  "other-demo-instance"
 ],
 "otflow/sdwan": [
  "preferred_path",
  "ot-approved",
  "other-demo-path"
 ],
 "backupflow/firewall": [
  "allowed_destination",
  "backup.lab.test",
  "other.lab.test"
 ],
 "backupflow/backup": [
  "protected_volume",
  "erp-demo",
  "other-demo-volume"
 ],
 "hybrid/sdwan": [
  "private_path",
  "vpc-tunnel",
  "other-demo-path"
 ],
 "hybrid/vpc": [
  "subnet_association",
  "erp-private",
  "other-demo-subnet"
 ],
 "inbound/sbc": [
  "sip_route",
  "trunk-approved",
  "other-demo-trunk"
 ],
 "inbound/pbx": [
  "agent_queue",
  "queue-agents",
  "queue-empty"
 ],
 "encrypted/dci": [
  "service_instance",
  "dci-approved",
  "other-demo-service"
 ],
 "denied/mdm": [
  "compliance_profile",
  "managed-approved",
  "other-demo-profile"
 ],
 "nac/ap": [
  "authentication_profile",
  "corp-8021x",
  "other-demo-profile"
 ],
 "saas/idp": [
  "application_group",
  "saas-authorized",
  "other-demo-group"
 ],
 "saas/sse": [
  "policy_group",
  "saas-authorized",
  "other-demo-group"
 ]
};
const fieldNames={dns:'qname,rcode',access:'principal,decision',dlp:'file,classification',mail:'sender,verdict',endpoint:'host,action',api:'path,status',tls:'certificate,validation',wifi:'client,auth_result',dhcp:'client,lease',routing:'source,destination',voice:'call_id,sip_status',backup:'object,recovery_point',crypto:'principal,operation',network:'source,signal',ddos:'traffic_rate,health',browser:'url,isolation',code:'job,gate',resilience:'component,health',workflow:'object,validation'};
export function transcript(route,threat,frames){
 const p=technicalProfile(route),safe=String(p.id+'-'+p.anchor).replace(/[^a-z0-9_-]/gi,'-'),root='./lab/fixtures/'+safe;
 const change=configChanges[p.id+'/'+p.anchor]||configChanges[p.id]||['profile','approved-demo','other-demo'];
 const [field,good,bad]=change;const line=v=>'  '+JSON.stringify(field)+': '+JSON.stringify(v);
 const diff=(from,to,oldValue,newValue)=>['--- '+from,'+++ '+to,'@@ -1,3 +1,3 @@',' {','-'+line(oldValue),'+'+line(newValue),' }'].join('\n');
 const base=root+'/baseline.json',changed=root+'/changed.json',restored=root+'/restored.json';
 const select=(name)=>"jq -c '."+name+"' "+root+'/events.json';
 const command0=threat?(p.attack||select('initial')):'git diff --no-index '+base+' '+changed;
 const phase0=threat?'Preparación u observación inocua. La acción de riesgo descrita se representa mediante un evento de la grabación.':'Comparación de la configuración aprobada y la modificada por el operador. Los archivos son ejemplos locales, no sintaxis del fabricante.';
 const probe=threat?select('signal'):p.probe;
 const command2=threat?select('response'):'git diff --no-index '+changed+' '+restored;
 const verify=p.verify||select('verification');
 const commands=[command0,probe,command2,verify];
 return frames.map((f,i)=>{
  const channel=threat?(i===0?'actor-lab':i===1?'sensor-lab':i===2?'soc-lab':'validation-lab'):(i===0?'admin-lab':i===1?'client-lab':i===2?'ops-lab':'validation-lab');
  const label=i===0?phase0:i===1?(threat?'Lectura de la señal en el registro ficticio de este incidente.':'Diagnóstico del síntoma en el cliente o servicio de prueba.'):i===2?(threat?'Lectura del registro de respuesta del fabricante o control integrado; no es una CLI nativa.':'Comparación de la corrección autorizada con la configuración errónea.'): 'Comprobación independiente del resultado esperado; salida ilustrativa.';
  const output=i===0&&!threat?diff(base,changed,good,bad):i===2&&!threat?diff(changed,restored,bad,good):i===1&&threat||i===2&&threat||i===0&&threat&&!p.attack?JSON.stringify({scenario:p.id,control:p.anchor,event:f.evidence,status:f.status,fields:fieldNames[p.kind]},null,2):f.evidence;
  return {...f,command:commands[i],channel,output,explanation:label,format:p.format};
 });
}
