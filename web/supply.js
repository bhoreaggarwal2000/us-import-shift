(function(){
const $=s=>document.querySelector(s),T=window.TRADE.products;
const COL={China:'#8E2F2A',Vietnam:'#1F4F5C',India:'#A8843A',Mexico:'#5B6B2F',Indonesia:'#7A4B78',Thailand:'#3F6FA3',Taiwan:'#B0643A','South Korea':'#4C4A8A',Japan:'#6E675B',Italy:'#4F7F63',Cambodia:'#94702A',Malaysia:'#7D6A2B'},GREY='#6E675B';
const PER=['2017','2018','2019','2020','2021','2022','2023','2024','2025','2026ytd'];
const bn=v=>'$'+(v/1e9).toFixed(v>=1e10?0:v>=1e8?1:2)+'bn',pc=v=>v<1&&v>0?'under 1%':Math.round(v)+'%';
const LOW={phones:'smartphones',laptops:'laptops',shoes:'shoes',consoles:'game consoles',headphones:'headphones',toys:'toys',tvs:'TVs',batteries:'lithium batteries',xmas:'Christmas decorations'};
const PARTS={phones:'phone parts',laptops:'computer parts',shoes:'shoe parts'};
let cur='laptops';
$('#t-prod').innerHTML=Object.entries(T).map(([k,p])=>`<button class="chip" data-p="${k}">${p.label}</button>`).join('');
const top=(p,y,n)=>Object.entries(p.years[y].share).sort((a,b)=>b[1]-a[1]).slice(0,n);
function chart(p){
  const small=innerWidth<720,W=small?560:1000,H=small?460:420,L=48,R=150,U=16,B=36,last=PER.length-1;
  const x=i=>L+i*(W-L-R)/last,y=v=>U+(100-v)*(H-U-B)/100,g=(c,q)=>p.years[q].share[c]||0,col=c=>COL[c]||GREY;
  const cs=[...new Set(['China',...top(p,'2017',3).map(a=>a[0]),...top(p,'2025',3).map(a=>a[0]),...top(p,'2026ytd',3).map(a=>a[0])])].filter(c=>PER.some(q=>g(c,q)>=5));
  let h='';
  [0,25,50,75,100].forEach(v=>h+=`<line class="grid" x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L-8}" y="${y(v)+4}" text-anchor="end">${v}%</text>`);
  PER.forEach((q,i)=>{if(!small||i%3===0)h+=`<text x="${x(i)}" y="${H-10}" text-anchor="middle">${q==='2026ytd'?'2026*':q}</text>`});
  const gap=small?21:18,lab=cs.map(c=>({c,v:g(c,'2026ytd')})).sort((a,b)=>b.v-a.v);
  lab.forEach((l,i)=>{l.y=y(l.v);if(i&&l.y<lab[i-1].y+gap)l.y=lab[i-1].y+gap});
  let m=H-B+2;for(let i=lab.length-1;i>=0;i--){lab[i].y=Math.min(lab[i].y,m);m=lab[i].y-gap}
  cs.forEach(c=>h+=`<polyline fill="none" stroke="${col(c)}" stroke-width="${c==='China'?4:2.5}" points="${PER.map((q,i)=>x(i)+','+y(g(c,q))).join(' ')}"/><circle cx="${x(last)}" cy="${y(g(c,'2026ytd'))}" r="4" fill="${col(c)}"/>`);
  lab.forEach(l=>h+=`<text class="lab" x="${x(last)+12}" y="${l.y+5}" style="fill:${col(l.c)};font-weight:600">${l.c} ${pc(l.v)}</text>`);
  const e=$('#t-chart');e.setAttribute('viewBox',`0 0 ${W} ${H}`);
  e.setAttribute('aria-label',`${p.label}: `+lab.map(l=>`${l.c} went from ${pc(g(l.c,'2017'))} in 2017 to ${pc(l.v)} in 2026`).join('; '));
  e.innerHTML=h;
}
function spread(a,b){
  if(b.hhi<a.hhi*.9)return b.hhi>2500?'Supply is less concentrated than in 2017, but it still leans heavily on one country.':'Supply is now spread across several countries.';
  return b.hhi>a.hhi*1.1?'Supply is more concentrated than it was in 2017.':'Supply is about as concentrated as in 2017.';
}
function row(c,v){
  const dc=v.cn25-v.cn24,m=Math.max(v.gain,Math.abs(dc)),ce=100*v.ceiling;
  let t=dc<=0?`China sent ${c} fewer finished ${LOW[cur]}, so this test shows no sign of simple pass-through.`:ce>=99.5?`China’s extra shipments were as large as ${c}’s gain, so pass-through cannot be ruled out here.`:`Pass-through could explain at most ${pc(ce)} of the gain.`;
  if(PARTS[cur]&&v.parts24>0)t+=` China’s shipments of ${PARTS[cur]} to ${c} went from ${bn(v.parts24)} to ${bn(v.parts25)}.`;
  return `<div class="rr"><h5>${c}</h5><div class="bar on b2"><span>Extra sales to the US</span><span class="t"><i style="width:${100*v.gain/m}%"></i></span><span class="n">+${bn(v.gain)}</span></div><div class="bar on"><span>Extra finished goods from China</span><span class="t"><i style="width:${dc>0?Math.max(.4,100*dc/m):0}%"></i></span><span class="n">${dc>=0?'+':'−'}${bn(Math.abs(dc))}</span></div><p>${t}</p></div>`;
}
function draw(){
  const p=T[cur],a=p.years['2017'],b=p.years['2026ytd'],t=top(p,'2026ytd',1)[0],o=top(p,'2017',1)[0];
  document.querySelectorAll('[data-p]').forEach(x=>{const on=x.dataset.p===cur;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});
  $('#t-title').textContent=p.label+': who supplies the US';
  $('#t-then').textContent=pc(a.share.China||0);$('#t-now').textContent=pc(b.share.China||0);$('#t-top').textContent=t[0]+' '+pc(t[1]);
  chart(p);
  $('#t-verdict').textContent=(t[0]===o[0]?`${t[0]} is still the top supplier, going from ${pc(o[1])} to ${pc(t[1])}.`:`${t[0]} replaced ${o[0]} as the top supplier.`)+' '+spread(a,b);
  $('#r-title').textContent=p.label+': the countries that gained most';
  const rr=Object.entries(p.reroute).filter(([,v])=>v.gain>=5e7).slice(0,3);
  $('#r-rows').innerHTML=rr.length?rr.map(r=>row(...r)).join(''):'<p>No country gained more than $50 million in 2025.</p>';
}
$('#t-prod').onclick=e=>{const b=e.target.closest('button');if(b){cur=b.dataset.p;draw()}};
let w=innerWidth<720;addEventListener('resize',()=>{if((innerWidth<720)!==w){w=!w;chart(T[cur])}});
draw();
})();
