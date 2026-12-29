let D=[],ES=null;
const MAP_URL='https://cdn.jsdelivr.net/npm/es-atlas@0.6.0/es/provinces.json';
const DATA_URL='dataset_final_10_municipos_por_provincia_2021.csv';
const number=v=>v==null||String(v).trim()===''?null:Number(String(v).trim().replace(',','.'));
async function loadData(){
 const response=await fetch(DATA_URL);
 if(!response.ok) throw new Error(`No se pudo cargar el CSV (${response.status})`);
 const text=await response.text();
 D=d3.dsvFormat(';').parse(text,row=>{
  const codeKey=Object.keys(row).find(key=>key.replace(/^\ufeff/,'').replace(/^"/,'').replace(/"$/,'')==='codigo_municipio');
  const code=row[codeKey];
  return{
   id:String(code).padStart(5,'0'),
   name:row.municipio,
   prov:row.provincia,
   t:number(row.viviendas_turisticas_2021_08_pct),
   n:number(row.viviendas_no_principales_pct),
   vc:number(row.ALQM2_LV_M_VC_21),
   vu:number(row.ALQM2_LV_M_VU_21),
   r:number(row.renta_menos_10000_mujeres_pct),
   tot:number(row.total_viviendas_censo2021)
  };
 });
 const xy=new Map((await d3.dsv(';','coordenadas.csv')).map(r=>{
  const codeKey=Object.keys(r).find(key=>key.replace(/^\ufeff/,'').replace(/^"/,'').replace(/"$/,'')==='codigo_municipio');
  return[String(r[codeKey]).padStart(5,'0'),[number(r.longitud),number(r.latitud)]];
 }));
 D.forEach(d=>d.xy=xy.get(d.id));
 ES=await d3.json(MAP_URL).catch(()=>null);
 if(D.length!==502) throw new Error(`Se esperaban 502 municipios y se cargaron ${D.length}`);
 if(!D.some(d=>d.id==='29067')) throw new Error('No se encontró Málaga (código 29067)');
}
async function init(){
const $=i=>document.getElementById(i),fmt=v=>v==null?'sin dato':v.toLocaleString('es-ES',{maximumFractionDigits:2});
const cuts=[1/3,2/3].map(p=>d3.quantile(D.filter(d=>d.r!=null),p,d=>d.r));
D.forEach(d=>d.g=d.r==null?null:d.r<=cuts[0]?0:d.r<=cuts[1]?1:2);
const label=d=>`${d.name} (${d.prov})`;
$('l').innerHTML=D.map(d=>`<option value="${label(d)}">`).join('');
let step=0,sel=D.find(d=>d.id=='29067');
const svg=d3.select('svg'),ax=svg.append('g'),ay=svg.append('g'),xl=svg.append('text').attr('x',680).attr('y',495).attr('text-anchor','end'),yl=svg.append('text').attr('x',0).attr('y',12);
// Península y Baleares en el encuadre principal, Canarias en un recuadro aparte.
const canary=c=>c[0]<-12;
const pts=f=>({type:'MultiPoint',coordinates:D.filter(d=>d.xy&&canary(d.xy)==f).map(d=>d.xy)});
const main=d3.geoMercator().fitExtent([[175,20],[685,440]],pts(false)),inset=d3.geoMercator().fitExtent([[20,375],[150,435]],pts(true));
const proj=c=>(canary(c)?inset:main)(c);
const base=svg.append('g').attr('fill','none').attr('stroke','var(--dot)').attr('stroke-width',.6),leg=svg.append('g');
if(ES)topojson.feature(ES,ES.objects.provinces).features.forEach(f=>base.append('path').attr('d',d3.geoPath(canary(d3.geoCentroid(f))?inset:main)(f)));
base.append('rect').attr('x',8).attr('y',362).attr('width',156).attr('height',86);
base.append('text').attr('x',14).attr('y',356).attr('stroke','none').text('Canarias');
const RAMP=['#fde0a6','#f6a35c','#d9634c','#993b64','#3f2058'];
const dots=svg.append('g').selectAll('circle').data(D).join('circle').attr('cx',350).attr('cy',250).on('pointerenter click',(e,d)=>info(d));
dots.append('title').text(label);
const bars=svg.append('g'),ring=svg.append('circle').attr('r',10).attr('fill','none').style('stroke','var(--m)').attr('stroke-width',3),tag=svg.append('text').style('font-weight',700);
const info=d=>$('info').textContent=`${label(d)}: alquiler ${fmt(d[$('tipo').value])} €/m², turismo ${fmt(d.t)} %, no principales ${fmt(d.n)} %, mujeres con menos de 10.000 € ${fmt(d.r)} %.`;
const rank=a=>{const s=[...a].sort(d3.ascending);return a.map(v=>(s.indexOf(v)+s.lastIndexOf(v))/2)};
const rho=(a,k,v)=>{const s=a.filter(d=>d[k]!=null&&d[v]!=null),x=rank(s.map(d=>d[k])),y=rank(s.map(d=>d[v])),mx=d3.mean(x),my=d3.mean(y);return d3.sum(x,(q,i)=>(q-mx)*(y[i]-my))/Math.sqrt(d3.sum(x,q=>(q-mx)**2)*d3.sum(y,q=>(q-my)**2))};
function draw(){
 const k=$('tipo').value,min=+$('grp').value,g=+$('inc').value;
 const map=step==5,mv=$('mapa').value=='t'?'t':k;
 const S=D.filter(d=>(map?d.xy:d[k]!=null)&&(d.tot>min)&&(g<0||d.g==g)&&(map||step<2||d.g!=null)),set=new Set(S);
 const xk=step==0?k:step==2?'n':step==4?$('eje').value:'t';
 const x=(xk=='t'?d3.scaleSqrt():d3.scaleLinear()).domain([0,d3.max(D,d=>d[xk])]).range([45,680]).nice();
 const y=d3.scaleLinear().domain([0,d3.max(D,d=>d[k])]).range([460,25]).nice();
 let pos=d=>[x(d[xk]),y(d[k])];
 if(step==0){const nodes=S.map(d=>({d,x:x(d[k]),y:250}));d3.forceSimulation(nodes).force('x',d3.forceX(n=>x(n.d[k])).strength(1)).force('y',d3.forceY(250).strength(.08)).force('c',d3.forceCollide(5)).stop().tick(150);const m=new Map(nodes.map(n=>[n.d,[n.x,n.y]]));pos=d=>m.get(d)}
 if(map)pos=d=>proj(d.xy);
 const col=d3.scaleQuantile(D.map(d=>d[mv]).filter(v=>v!=null),RAMP);
 const bar=step==3,time=matchMedia('(prefers-reduced-motion:reduce)').matches?0:700;
 dots.attr('r',d=>d==sel?7:4.5)
  .style('fill',d=>map?(d[mv]==null?'transparent':col(d[mv])):d==sel?'var(--m)':step==0||d.g==null?'var(--dot)':`var(--${'abc'[d.g]})`).style('stroke',d=>map?'var(--dot)':'none').attr('stroke-width',.8).style('pointer-events',d=>set.has(d)&&!bar?'auto':'none')
  .transition().duration(time).attr('cx',d=>set.has(d)?pos(d)[0]:350).attr('cy',d=>set.has(d)?pos(d)[1]:250).attr('opacity',d=>!bar&&set.has(d)?.8:0);
 ax.attr('transform','translate(0,465)').call(d3.axisBottom(x).ticks(8)).attr('display',bar||map?'none':null);
 ay.attr('transform','translate(40,0)').call(d3.axisLeft(y)).attr('display',bar||map||step==0?'none':null);
 xl.text(bar||map?'':{vc:'Alquiler, €/m² al mes',vu:'Alquiler, €/m² al mes',t:'Viviendas turísticas, %',n:'Viviendas no principales, %'}[xk]);
 yl.text(bar||map||step==0?'':'Alquiler, €/m² al mes');
 const show=set.has(sel);
 ring.attr('display',show&&!bar?null:'none');tag.attr('display',show&&!bar?null:'none').text(sel.name);
 if(show&&!bar){const[px,py]=pos(sel);ring.attr('cx',px).attr('cy',py);tag.attr('x',px+(px>550?-14:14)).attr('y',py-10).attr('text-anchor',px>550?'end':'start')}
 base.attr('display',map?null:'none');
 $('leg').style.visibility=map?'hidden':'visible';
 leg.selectAll('*').remove();
 if(map){const u=mv=='t'?'%':'€/m²',q=[d3.min(col.domain()),...col.quantiles(),d3.max(col.domain())];
  leg.append('text').attr('x',20).attr('y',470).text(mv=='t'?'Viviendas turísticas, %':'Alquiler, €/m² al mes');
  RAMP.forEach((c,i)=>{leg.append('rect').attr('x',20+i*130).attr('y',478).attr('width',14).attr('height',14).attr('fill',c);leg.append('text').attr('x',40+i*130).attr('y',490).text(`${fmt(q[i])}–${fmt(q[i+1])} ${u}`)})}
 bars.selectAll('*').remove();
 if(bar)[[k,'Alquiler'],['t','Turismo'],['n','No principales'],['r','Renta baja (mujeres)']].forEach(([v,name],i)=>{
  const a=S.filter(d=>d[v]!=null&&d!=sel),p=sel[v]==null||!a.length?null:100*a.filter(d=>d[v]<sel[v]).length/a.length,Y=60+i*100;
  bars.append('text').attr('x',40).attr('y',Y).text(`${name}: ${p==null?'sin dato':fmt(sel[v])+(v==k?' €/m²':' %')+', por encima del '+Math.round(p)+' % ('+a.length+' municipios)'}`);
  bars.append('rect').attr('x',40).attr('y',Y+12).attr('width',640).attr('height',22).style('fill','var(--dot)').attr('opacity',.2);
  bars.append('rect').attr('x',40).attr('y',Y+12).attr('width',6.4*(p||0)).attr('height',22).style('fill','var(--m)')});
 info(sel);
 $('ns').textContent=`Municipios en esta vista: ${S.length}`+(step==3?' (cada barra indica su propio N)':'');
 $('lista').textContent=S.map(label).sort((a,b)=>a.localeCompare(b,'es')).join('; ');
 if(map)return;
 const m=D.find(d=>d.id=='29067');
 $('t1').textContent=`${fmt(m[k])} €/m², frente a una mediana de ${fmt(d3.median(S,d=>d[k]))} € en el grupo elegido (${S.length} municipios).`;
 $('t2').textContent=`Correlación de Spearman entre turismo y alquiler: ${fmt(rho(S,'t',k))}. Los colores muestran la renta, se puede filtrar para ver si la relación cambia.`;
 $('t3').textContent=`Aquí la correlación es ${fmt(rho(S,'n',k))}. Málaga tiene un ${fmt(m.n)} % de viviendas no principales y la mediana del grupo es ${fmt(d3.median(S,d=>d.n))} %.`;
}
['grp','tipo','inc','eje','mapa'].forEach(i=>$(i).onchange=draw);
$('q').onchange=e=>{const d=D.find(d=>label(d)==e.target.value);if(d){sel=d;draw()}};
const steps=[...document.querySelectorAll('.step')];steps[0].classList.add('on');
// El paso activo es el último cuyo comienzo ha cruzado la línea de lectura.
function pick(){
 const line=innerHeight*(innerWidth<=760?.85:.6);
 let i=0;
 steps.forEach((s,j)=>{if(s.getBoundingClientRect().top<line)i=j});
 if(scrollY>0&&innerHeight+scrollY>=document.documentElement.scrollHeight-2)i=steps.length-1;
 if(i!==step){step=i;steps.forEach((s,j)=>s.classList.toggle('on',j===i));draw()}
}
addEventListener('scroll',pick,{passive:true});addEventListener('resize',pick);
draw();
}
loadData().then(init).catch(error=>{
 console.error(error);
 const info=document.getElementById("info");
 if(info) info.textContent="No se pudieron cargar los datos del CSV. Abre la visualización desde un servidor web local.";
});
