'use strict';
const fs=require('node:fs'),p=require('node:path'),catalog=require('./masks/catalog');
const read=s=>fs.readFileSync(p.join(__dirname,s),'utf8');
const get=f=>JSON.parse(read(f)),toData=(n,m)=>'data:'+m+';base64,'+fs.readFileSync(p.join(__dirname,'assets',n)).toString('base64');
const suggestions=require('./masks/suggestions');
const descriptors=catalog.fromWorkshops([...get('source/data/cases.json'),get('source/data/furniture.json')],get('masks/routes.json'));
const workshops=suggestions.suggest(descriptors,{...get('source/data/mapping.json'),'pilote-meubles':get('source/data/furniture-map.json')});
const output={workshops,participants:catalog.summary(workshops)};
const fonts=['400Regular','700Bold'].map(w=>'@font-face{font-family:DM;font-weight:'+w.slice(0,3)+';src:url('+toData('DMSans_'+w+'.ttf','font/ttf')+') format("truetype")}').join('');
const css='/*'+read('assets/OFL-DMSans.txt')+'*/\n'+fonts+read('pilot/style.css');
const data='const WORKSHOPS='+JSON.stringify(workshops)+', ORGO='+JSON.stringify(get('masks/orgo.json'))+', LOGO="'+toData('koali-mark.svg','image/svg+xml')+'";';
const js=[data,...['masks/visibility.js','masks/road.js','masks/catalog.js','masks/suggestions.js','pilot/drawing.js','pilot/main.js','pilot/actions.js'].map(read)].join('\n;\n');
const html=read('pilot/index.html').replace('/*STYLE*/',()=>css).replace('/*SCRIPTS*/',()=>js.replace(/<\/script/gi,'<\\/script'));
fs.writeFileSync(p.join(__dirname,'kOA-Wormhole.html'),html);
fs.writeFileSync(p.join(__dirname,'masks/destinations.json'),JSON.stringify(output,null,2)+'\n');
console.log('Built',workshops.length,'workshops,',output.participants.length,'participant records.');

