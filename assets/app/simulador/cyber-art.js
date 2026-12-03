// Original vector artwork for illustrative threat/failure classes. No vendor logos are replaced.
const groups={
 malware:['endpoint','triage','portfolio-29'],
 phishing:['mailfilter','portfolio-18','portfolio-45','rbi'],
 exfil:['dlp','maildlp','token','portfolio-44'],
 identity:['private','saas','denied','directory','portfolio-8','portfolio-21','portfolio-41','nac'],
 ddos:['ddos'],
 api:['public','api','apiobserve'],
 network:['ndr','portfolio-13','portfolio-15','portfolio-20','portfolio-31','portfolio-0','portfolio-4','enrich','soclogs','exposure','portfolio-36'],
 crypto:['keys','secrets','encrypted','portfolio-32','portfolio-40','portfolio-26']
};
const labels={malware:'Actividad maliciosa',phishing:'Correo / contenido de riesgo',exfil:'Fuga de datos',identity:'Acceso no autorizado',ddos:'Saturación de servicio',api:'Petición anómala',network:'Actividad de red anómala',crypto:'Acceso a recurso protegido',failure:'Fallo / configuración',flow:'Flujo de servicio',hacker:'Actor de amenaza',operator:'Operador de sistemas'};
const paths={
 malware:'M16 8c0-5 8-5 8 0v3m-12 8c0-8 16-8 16 0v8c0 12-16 12-16 0Zm8-5v21M7 15l5 4M5 25h7m-5 10 6-5m20-15-5 4m7 6h-7m5 10-6-5M15 5l-3-3m13 3 3-3',
 phishing:'M4 10h32v24H4Z M4 10l16 13 16-13M4 34l11-12m21 12L25 22M20 3v6',
 exfil:'M9 4h15l7 7v24H9Z M24 4v8h7M14 17h12m-12 6h9m-9 6h8m7-8h8m-4-4 4 4-4 4',
 identity:'M14 15a6 6 0 1 1 12 0 6 6 0 0 1-12 0ZM8 34v-4c0-8 24-8 24 0v4M28 5h9v9m-9 0 9-9',
 ddos:'M20 15a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM20 2v10m-3-3 3 3 3-3M20 38V28m-3 3 3-3 3 3M2 20h10m-3-3 3 3-3 3m29-3H28m3-3-3 3 3 3M6 6l8 8m20-8-8 8M6 34l8-8m20 8-8-8',
 api:'M14 7 3 20l11 13m12-26 11 13-11 13M23 4l-6 32',
 network:'M20 5l-9 8v13l9 9 9-9V13ZM2 9l9 4M2 31l9-5M38 9l-9 4m9 18-9-5M20 14v9m0 4v1',
 crypto:'M10 19v-7a10 10 0 0 1 20 0v7M6 19h28v17H6Zm14 5v7',
 failure:'M20 3 3 35h34ZM20 14v10m0 5v1M6 35l-3-5m31 5 3-5',
 flow:'M3 21h8l5-12 8 24 5-12h8',
 hacker:'M4 36l4-16C8 8 13 3 20 3s12 5 12 17l4 16ZM11 21c0-10 3-13 9-13s9 3 9 13l-4 9H15ZM13 20l5 2m4 0 5-2m-11 6h8',
 operator:'M12 14a8 8 0 1 1 16 0 8 8 0 0 1-16 0ZM5 36v-3c0-11 30-11 30 0v3M5 16v-3a15 15 0 0 1 30 0v3m-30 0h5m20 0h5'
};
export function threatKind(id,mode){if(mode==='flow')return 'flow';if(mode!=='threat')return 'failure';return Object.keys(groups).find(k=>groups[k].includes(id))||'network';}
export function artLabel(kind){return labels[kind]||labels.network;}
export function emblem(kind){return paths[kind]||paths.network;}
const portraitArt={hacker:'<path d="M22 84 27 44Q30 15 50 12Q70 15 73 44L78 84 61 91H39Z" fill="#263a50" stroke="#c45c84" stroke-width="1.5"/><path d="M30 43Q32 24 50 19Q68 24 70 43L63 65 50 74 37 65Z" fill="#080f1c" stroke="#6e4969"/><path d="M33 44 45 49 47 44 38 40ZM67 44 55 49 53 44 62 40Z" fill="#ff769b" stroke="#ffb5cf" stroke-width=".8"/><path d="M43 58h14M40 63l10 5 10-5M31 72l19 9 19-9M26 79l12 6m36-6-12 6" stroke="#b45b87" fill="none"/><path d="M20 88h60l-6-10H26Z" fill="#152537" stroke="#f18bb1" stroke-opacity=".6"/>',operator:'<path d="M25 86v-9q0-17 25-17t25 17v9Z" fill="#26394a" stroke="#ffc475"/><path d="M34 38q0-18 16-18t16 18v12q-5 15-16 15T34 50Z" fill="#a17a63" stroke="#ffc475"/><path d="M30 40v-5q0-21 20-21t20 21v5M26 39h48v6H26Z" fill="#df9e4f" stroke="#ffe0a6"/><path d="M37 46h10m6 0h10m-13 9h5M30 76l20 9 20-9" stroke="#f9d5a0" fill="none"/>',malware:'<path d="M50 24 38 31 31 48 36 70 50 80 64 70 69 48 62 31Z" fill="#71334e" stroke="#ff86ab" stroke-width="2"/><path d="M50 35v40M35 42 21 32 13 32m18 19H15m20 12L19 76H12m53-34 14-10h8M69 51h16M65 63l16 13h7M42 25l-8-13m24 13 8-13" fill="none" stroke="#ff9bb9" stroke-width="2.3" stroke-linecap="round"/><path d="M42 38h3m10 0h3" stroke="#fff0f7" stroke-width="3"/>'};
export function art(kind,variant=''){
 const color=kind==='flow'?'#75f5d2':kind==='failure'||kind==='operator'?'#ffc475':'#ff729c';
 return '<svg class="cyber-art '+variant+'" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="'+color+'" fill-opacity=".06" stroke="'+color+'" stroke-opacity=".22"/><circle cx="50" cy="50" r="39" fill="none" stroke="'+color+'" stroke-opacity=".58" stroke-dasharray="14 5 2 5"/><path d="M50 8 86 29 86 71 50 92 14 71 14 29Z" fill="#102735" stroke="'+color+'" stroke-opacity=".65"/><path d="M50 13 81 31v38L50 87 19 69V31Z" fill="none" stroke="'+color+'" stroke-opacity=".18"/><g stroke="'+color+'" stroke-linecap="round" stroke-linejoin="round" fill="none">'+(portraitArt[kind]||'<path d="'+emblem(kind)+'" transform="translate(22 22) scale(1.4)" stroke-width="2"/>')+'<path d="M5 50h10m70 0h10M50 5v10m0 70v10" stroke-opacity=".8"/><circle cx="50" cy="5" r="2" fill="'+color+'"/><circle cx="95" cy="50" r="2" fill="'+color+'"/></g></svg>';
}
