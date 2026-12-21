'use strict';
const fs=require('node:fs'),path=require('node:path');
process.chdir(__dirname);
require('./build-pilot');
const read=f=>fs.readFileSync(f,'utf8'),json=f=>JSON.parse(read(f)),b64=f=>fs.readFileSync(f).toString('base64');
const names=fs.readdirSync('source/data/roles').filter(f=>/^W\d{3}\.json$/.test(f)).sort();
const raw=names.map(n=>json('source/data/roles/'+n));
const advisor=require('./masks/suggestions'),index=require('./masks/catalog');
const proposals=advisor.imported(index.fromRoleFiles(raw),raw);
fs.writeFileSync('masks/role-destinations.json',JSON.stringify(proposals,null,2)+'\n');
const data={packs:json('data/packs.json'),universes:json('data/universes.json'),graph:json('data/graph.json'),
 work:[...raw,...json('source/data/cases.json'),json('source/data/furniture.json')].map(({id,title,role,roleFr,missionFr,group,groupFr,steps,origins})=>({id,title,role,roleFr,missionFr,group,groupFr,steps:steps.map(s=>[s.id,s.actor,s.place]),worlds:[...new Set((origins||[]).map(r=>r.world))]}))};
fs.writeFileSync('data/index.json',JSON.stringify(data)+'\n');
if(data.work.length!==114||data.work.flatMap(x=>x.steps).length!==765)throw Error('Incorrect input set');
const fonts=['400Regular','700Bold'].map(w=>'@font-face{font-family:DM;font-weight:'+w.slice(0,3)+';src:url(data:font/ttf;base64,'+b64('assets/DMSans_'+w+'.ttf')+') format("truetype")}').join('');
const css='/*'+read('assets/OFL-DMSans.txt')+'*/\n'+fonts+read('ui/style.css');
const js=['const DATA='+JSON.stringify(data)+', LOGO="data:image/svg+xml;base64,'+b64('assets/koali-mark.svg')+'", STUDIO="'+b64('studio/kOA-Workflow-Studio.html')+'", PILOT="'+b64('kOA-Wormhole.html')+'";',
 read('ui/routes.js'),read('ui/main.js'),read('ui/host.js')].join('\n;\n');
fs.writeFileSync('kOA-Wormhole-v2.html',read('ui/index.html').replace('/*STYLE*/',()=>css).replace('/*SCRIPT*/',()=>js.replace(/<\/script/gi,'<\\/script')));

