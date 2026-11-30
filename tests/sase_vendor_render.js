// Real-data regression: every SASE/SSE layer vendor must appear as a tab.
const fs=require('fs'),assert=require('assert'),vm=require('vm');
const js=fs.readFileSync('assets/app/intelligence.js','utf8');
const data=JSON.parse(fs.readFileSync('data/public/sections/architectures.json','utf8'));
const sase=data.rows.find(r=>r.name==='SASE / SSE');
assert(sase&&sase.fields.layers&&Array.isArray(sase.fields.layers.value));
const layers=sase.fields.layers.value;
const allVendors=[...new Set(layers.flatMap(x=>x.vendors||[]))];
assert(allVendors.length>=8,'SASE/SSE source data unexpectedly missing manufacturers');

const start=js.indexOf('function renderValue(');
const end=js.indexOf('function allRowEvidence(',start);
assert(start>0&&end>start,'renderer extraction anchors must remain available');
const body=js.slice(start,end);
const sandbox={
  norm:x=>String(x||'').toLowerCase(),
  atomicCurrentProof:ev=>Array.isArray(ev)&&ev.some(e=>e&&e.atomic===true&&e.source_binding==='claim-specific'),
  itemFor:(f,v)=>{
    const item=f.items?.find(x=>x.value===v)||{value:v,evidence:[]};
    return {...item,evidence:item.evidence||((item.evidence_ids||[]).map(id=>data.evidence[id]).filter(Boolean))};
  },
  tagHtml:(f,v)=>'<span class="tag confidence-tag high">'+v+'</span>',
  pendingTagHtml:(f,v)=>'<span class="tag confidence-tag unverified">'+v+'</span>',
  esc:x=>String(x||''),listLimit:()=>2,
};
vm.runInNewContext(body+';this.renderValue=renderValue;',sandbox);
const html=sandbox.renderValue(sase.fields.layers,null,'card','layers');
assert(html.startsWith('<div class="architecture-layer-content">'),
  'Layer roster and layers must occupy ONE grid-value wrapper');
assert(html.includes('</div><div class="layer-list">'),
  'Layer list must directly follow roster INSIDE the same wrapper');
assert(html.endsWith('</div></div>'),
  'Renderer must close layer list and single outer wrapper');
const css=fs.readFileSync('assets/app/intelligence.css','utf8');
assert(css.includes('.card-field>.architecture-layer-content{grid-column:2'),
  'Layer content must stay in card field VALUE column');
assert(css.includes('.architecture-layer-content .layer-list{width:100%'),
  'Architectural layer list must fill the available content width');
assert(js.includes("col.id==='layers'?' architecture-layers-field'"),
  'Layers must use a dedicated full-width card field');
assert(css.includes('.card-field.architecture-layers-field{'),
  'Layer field must override the generic card grid');
assert(css.includes('display:block!important;'),
  'Layer field must render as a standalone block');
assert(css.includes('grid-template-columns:repeat(auto-fit,minmax(min(100%,265px),1fr))!important'),
  'Layer cards must use a responsive full-width grid');
assert(html.includes('architecture-vendor-summary'),'Missing flat manufacturer summary');
assert(html.includes('architecture-vendor-tabs'),'Missing accessible badges');
assert(html.includes('layer-vendors'),'Missing layered manufacturer badges');
assert(html.includes('Fabricantes con encaje acreditado ('),'Verified roster must be explicit');
assert(!html.includes('Hipótesis sin acreditar'),'No unproven vendor bucket may render');
const uniqueLayers=new Set(layers.map(x=>x.layer));
assert.strictEqual((html.match(/<div class="layer">/g)||[]).length,uniqueLayers.size,
  'Duplicate historical layers must not repeat in the rendered application');
const official=JSON.parse(fs.readFileSync('config/current/sase_layer_vendor_sources.json','utf8'));
for(const vendor of new Set(official.sources.map(s=>s.vendor)))
  assert(html.includes('>'+vendor+'</span>'),'Verified manufacturer absent: '+vendor);
assert(html.includes('>Cisco</span>'));
assert(html.includes('>Zscaler</span>'));
assert(html.includes('>Palo Alto Networks</span>'));
assert(html.includes('>Check Point</span>'));
// A cached snapshot may still contain a broad market URL on the vendor item.
// The browser itself must refuse to treat that link as a green vendor proof.
const fakeFramework={url:'https://example.org/sase-overview',source:'Analyst report'};
const precise={url:'https://example.org/cisco-sdwan',atomic:true,
  source_binding:'claim-specific',field:'layers',item_value:'Cisco',layer:'WAN'};
const adversarial={value:[{layer:'WAN',vendors:['Fortanix','Cisco'],
  vendor_items:[{value:'Fortanix',confidence:.99,evidence:[fakeFramework]},
                {value:'Cisco',confidence:.86,evidence:[precise]}]}],items:[]};
const guarded=sandbox.renderValue(adversarial,null,'card','layers');
assert(guarded.includes('Fabricantes con encaje acreditado (1)'),
  'Generic SASE article must not accredit Fortanix');
assert(!guarded.includes('Fortanix'), 'Unsupported vendor must remain entirely hidden');
assert(official.sources.length>=15,'Official manufacturer source registry incomplete');
for(const source of official.sources){
  const matching=layers.filter(l=>l.layer===source.layer)
    .flatMap(l=>(l.vendor_items||[]).filter(i=>i.value===source.vendor));
  assert(matching.length,'Vendor missing in declared architecture layer: '+source.vendor);
  for(const item of matching){
    const bound=(item.evidence_ids||[]).map(id=>data.evidence[id])
      .filter(e=>e&&e.url===source.url&&e.field==='layers'&&
        e.item_value===source.vendor&&e.layer===source.layer);
    assert(bound.length,'Official source missing from exact vendor tab: '+source.vendor+
      ' / '+source.layer);
  }
}
console.log('SASE/SSE real manufacturer render PASS, distinct manufacturers:',allVendors.length);
