const paths={
 home:'M3 10L12 3l9 7v11h-6v-7H9v7H3Z', work:'M3 7h18v13H3zM8 7V4h8v3M3 12c6 2 12 2 18 0M12 12v3',
 team:'M4 20v-2a5 5 0 015-5h2a5 5 0 015 5v2M13 7a3 3 0 11-6 0a3 3 0 016 0M16 4q5 3 0 6M18 14q4 1 3 6',
 file:'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6M9 17h5', arrow:'M4 12h16M14 6l6 6-6 6',back:'M20 12H4M10 6l-6 6 6 6',
 down:'M6 9l6 6 6-6',right:'M9 6l6 6-6 6',search:'M17 10a7 7 0 11-14 0a7 7 0 0114 0M15 15l6 6',
 check:'M5 12l5 5L20 6',x:'M5 5l14 14M19 5L5 19',menu:'M4 6h16M4 12h16M4 18h16',
 pin:'M12 22S4 13 4 9a8 8 0 1116 0c0 4-8 13-8 13M15 9a3 3 0 11-6 0a3 3 0 116 0',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 mask:'M3 7h6M15 7h6M3 17h10M19 17h2M9 5h5v4H9zM14 15h5v4h-5z',
 clock:'M21 12a9 9 0 11-18 0a9 9 0 1118 0M12 7v5l4 2', reset:'M4 4v6h6M4 10a8 8 0 118 10q-5 0-7-4',
 focus:'M3 8V4h5M16 4h5v4M21 16v4h-5M8 20H3v-4M16 12a4 4 0 11-8 0a4 4 0 118 0',
 folder:'M3 5h7l2 3h9v12H3z',save:'M3 16v5h18v-5M12 3v13M7 11l5 5 5-5',link:'M10 5h9v9M19 5L6 18',
 calendar:'M4 5h16v16H4zM8 3v5M16 3v5M4 10h16M8 15h3',flag:'M5 21V3q5 3 14 0v10q-7 3-14 0',
 layer:'M12 3L2 8l10 5 10-5ZM2 12l10 5 10-5M2 16l10 5 10-5',
 help:'M21 12a9 9 0 11-18 0a9 9 0 1118 0M9 9a3 3 0 116 1l-3 3v1M12 17v.1'
};
const icon=k=>'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(paths[k]||paths.folder)+'"/></svg>';
function drawing(open){
 let blocks='',trees='';
 for(const [i,x] of [-95,112,514,730].entries()){
   for(const y of [-66,184]){
     const w=i===1?352:159;
     blocks+=`<rect x="${x}" y="${y}" width="${w}" height="164" rx="15" fill="#e8e9dc" stroke="white" stroke-width="5"/>`;
     for(let n=0;n<(i===1?5:2);n++){
       let u=x+13+n*67,v=y+14+(n*7+i*5)%12;
       for(let k=0;k<2;k++){
         let z=v+k*71;
         blocks+=`<rect x="${u+3}" y="${z+3}" width="${n%2?43:52}" height="45" rx="3" fill="#cfdbd3"/><rect x="${u}" y="${z}" width="${n%2?43:52}" height="45" rx="3" fill="${n===1&&i===1&&y<0?'#f3d398':'#f9f8ed'}" stroke="#c5d1c7"/>`
        }
       for(const dx of [0,23]){
         const tx=u+dx,ty=y<0?86+6*Math.sin(u+dx):199+4*Math.cos(u+dx);
         trees+=`<circle cx="${tx+2}" cy="${ty+3}" r="7" fill="#9ec2ab"/><circle cx="${tx}" cy="${ty}" r="7" fill="${n%2?'#b3cfb1':'#bfdabd'}"/>`
       }
     }
   }
 }
 return `<svg viewBox="0 0 580 282" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Maple Street. The highlighted stretch is Sector A. The dotted line is the footpath.">
 <rect width="580" height="282" fill="#f8faf5"/><g transform="rotate(-9 290 141)">
 <path d="M-110 141H770M89 -80V400M489 -80V400" stroke="#d8dfdc" stroke-width="33"/>
 <path d="M-110 141H770" stroke="#c8d7d2" stroke-width="49"/>${blocks}${trees}
 <path d="M-10 141H650" stroke="white" stroke-width="2" stroke-dasharray="14 10"/>
 <rect x="90" y="113" width="399" height="56" rx="7" fill="#146b66" opacity=".14"/>
 <path d="M92 141H488" stroke="#147970" stroke-width="16" stroke-linecap="round"/>
 <path d="M95 141H486" stroke="#fff" stroke-width="1.8" stroke-dasharray="9 8"/>
 <path d="M100 106H471" stroke="#be812b" stroke-width="4" stroke-linecap="round" stroke-dasharray="3 7"/>
 ${[90,489].map(x=>`<circle cx="${x}" cy="141" r="10" fill="#fff" stroke="#126c64" stroke-width="5"/>`).join('')}
 <rect x="310" y="125" width="108" height="30" rx="8" fill="#f9fdf9" stroke="#b8d7c7"/><text x="364" y="145" font-size="14" font-weight="700" fill="#214d4a" text-anchor="middle">Maple St</text>
 </g>
 <path d="M232 119l9 13 9-13" fill="#103d3c"/><rect x="184" y="84" rx="9" width="115" height="37" fill="#103d3c"/>
 <circle cx="200" cy="102" r="4" fill="${open?'#d3f797':'#ffc16e'}"/><text x="215" y="108" fill="white" font-size="16" font-weight="700">Sector A</text>
 <circle cx="241" cy="148" r="14" fill="white" stroke="#104a46" stroke-width="2"/><circle cx="241" cy="148" r="7" fill="#136d65"/>
 <g transform="translate(-38 25)"><path d="M535 57l8-21 8 21-8-6Z" fill="#294643"/><text x="543" y="30" text-anchor="middle" font-size="11" font-weight="700" fill="#294643">N</text></g>
 </svg>`
}
