/* Shared helpers, the parts every lesson uses, and the page switcher. Each lesson file adds itself to LAB. */
(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const ic=(n,c='')=>`<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]||''}</svg>`;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),inr=x=>'₹'+Math.round(x).toLocaleString('en-IN');
const quiet=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd=(a,b,s=1)=>a+s*Math.floor(Math.random()*((b-a)/s+1)),some=l=>l[Math.floor(Math.random()*l.length)];
const {pct,fmt}=M,num=x=>fmt(x,4);

/* ---- the data: 1,000 orders and everything we can ask about one of them ---- */
const NAMES={milk:'Milk',bread:'Bread',eggs:'Eggs',butter:'Butter',noodles:'Noodles',ketchup:'Ketchup',chips:'Chips',cola:'Cola',coffee:'Coffee',biscuits:'Biscuits',chocolate:'Chocolate',icecream:'Ice cream',curd:'Curd',banana:'Fruit',atta:'Atta',handwash:'Hand wash'};
const EV={};FAMS.forEach((f,k)=>EV[f]={id:f,name:NAMES[f],g:'Products',img:f,say:`has ${NAMES[f].toLowerCase()}`,test:r=>r.v>>k&1});
[['upi','UPI','Payment',0,'is paid by UPI','smartphone'],['cod','COD','Payment',1,'is paid in cash','banknote'],['card','Card','Payment',2,'is paid by card','credit-card']].forEach(([id,name,g,p,say,icon])=>EV[id]={id,name,g,icon,say,test:r=>(r.v>>16&3)===p});
EV.late={id:'late',name:'Late',g:'Delivery',icon:'clock',say:'comes late',test:r=>r.v>>18&1};EV.ontime={id:'ontime',name:'On time',g:'Delivery',icon:'circle-check',say:'comes on time',test:r=>!(r.v>>18&1)};
EV.bad={id:'bad',name:'Bad review',g:'Review',icon:'thumbs-down',say:'gets a bad review',test:r=>r.v>>19&1};EV.good={id:'good',name:'Good review',g:'Review',icon:'thumbs-up',say:'gets a good review',test:r=>!(r.v>>19&1)};
EV.rain={id:'rain',name:'Rain',g:'Weather',icon:'cloud-rain',say:'goes out in the rain',test:r=>r.v>>20&1};EV.norain={id:'norain',name:'No rain',g:'Weather',icon:'sun',say:'goes out when it is dry',test:r=>!(r.v>>20&1)};
const ROWS=Array.from({length:ORDERS.length/5},(_,i)=>({i:i+1,v:parseInt(ORDERS.slice(i*5,i*5+5),16)|(parseInt(RAIN[i>>2],16)>>(3-i%4)&1)<<20}));
const count=(t,l=ROWS)=>l.reduce((s,r)=>s+(t(r)?1:0),0);
const pairOf=(a,b,l=ROWS)=>({N:l.length,a:count(EV[a].test,l),b:count(EV[b].test,l),both:count(r=>EV[a].test(r)&&EV[b].test(r),l)});
const face=(e,c='')=>EV[e].img?`<img class="${c}" src="assets/img/products/${FACE[EV[e].img]}.webp" alt="">`:e==='upi'?`<img class="${c}" src="assets/logos/upi.svg" alt="">`:ic(EV[e].icon);
const evSelect=(id,cur)=>`<select data-ev="${id}" aria-label="Event ${id.toUpperCase()}">${['Products','Payment','Delivery','Weather','Review'].map(g=>`<optgroup label="${g}">${Object.values(EV).filter(e=>e.g===g).map(e=>`<option value="${e.id}" ${e.id===cur?'selected':''}>${e.name}</option>`).join('')}</optgroup>`).join('')}</select>`;
const picks=(a,b)=>`<div class="picks"><label><span class="pi" data-face="a">${face(a)}</span><small>Event A</small>${evSelect('a',a)}</label><label><span class="pi" data-face="b">${face(b)}</span><small>Event B</small>${evSelect('b',b)}</label></div>`;

/* ---- small pieces of maths ---- */
const v=(x,c='')=>`<b class="n ${c}">${typeof x==='number'?num(x):x}</b>`;
const fr=(t,b)=>`<span class="fr"><span>${t}</span><span>${b}</span></span>`,fx=(...l)=>`<div class="fx">${l.map(x=>`<span>${x}</span>`).join('')}</div>`;
const P=(...t)=>`P(${t.join('')})`,A=t=>`<span class="a">${t}</span>`,Bn=t=>`<span class="b">${t}</span>`;
/* "= 0.6 = 60%", with ≈ when a number was rounded */
const end=x=>`${M.eq(x)} ${num(x)} ${M.eq(x*100,2)} ${v(pct(x),'r')}`;
const steps=l=>`<ol class="steps">${l.filter(Boolean).map(([h,b,s])=>`<li><div><h4>${h}</h4>${b||''}${s?`<small>${s}</small>`:''}</div></li>`).join('')}</ol>`;
const ans=(n,of,say,p=n/of)=>`<div class="ans"><p>${v(n)}<i>of</i>${v(of)}<i>${M.eq(p*100,2)}</i>${v(pct(p),'r')}</p><span>${say}</span></div>`;
const rule=(w,f,s)=>`<div class="rule"><p>${w}</p>${f}${s?`<small>${s}</small>`:''}</div>`;
const bars=(l,at='')=>`<div class="bars">${l.map(o=>`<${at?`button data-${at}="${o.id}" aria-pressed="${!!o.on}"`:'div'} class="br"><span>${o.face||''}${o.n}</span><span class="bt"><i class="${o.c||''}" style="width:${clamp(o.p||0,0,1)*100}%"></i></span><b>${o.end??pct(o.p)}</b></${at?'button':'div'}>`).join('')}</div>`;
const scale=(p,t)=>`<div class="scale" style="--p:${clamp(p,0,1)}"><i>${t}</i><div></div><u></u><ol><li><b>0</b>Impossible</li><li><b>0.25</b>Unlikely</li><li><b>0.5</b>Even</li><li><b>0.75</b>Likely</li><li><b>1</b>Certain</li></ol></div>`;
const stat=l=>`<div class="stat">${l.map(([n,t])=>`<div><b>${n}</b><span>${t}</span></div>`).join('')}</div>`;
const code=(t,out)=>`<div class="py"><pre tabindex="0">${esc(t).replace(/(#.*)$/gm,'<em>$1</em>')}</pre><button data-copy>Copy</button>${out!=null?`<pre class="out">${esc(out)}</pre>`:''}</div>`;
const ops=(l,cur,at,c='')=>`<div class="ops ${c}" role="group">${l.map(([id,w,s])=>`<button data-${at}="${id}" aria-pressed="${id===cur}"><span>${w}${s?`<small>${s}</small>`:''}</span></button>`).join('')}</div>`;
const press=(el,at,cur)=>$$(`[data-${at}]`,el).forEach(b=>b.setAttribute('aria-pressed',b.dataset[at]===String(cur)));

/* ---- dials: drag the slider or type in the box. kind 'p' shows a percentage ---- */
const dial=(id,label,o)=>{const p=o.k==='p',s=o.step||(p?1:1);return`<div class="dial ${o.c||''}" data-dial="${id}" data-k="${o.k||''}"><label id="dl-${id}">${label}</label><input type="range" min="${o.min??0}" max="${o.max??(p?100:1000)}" step="${s}" value="${p?+(o.v*100).toFixed(2):o.v}" aria-labelledby="dl-${id}" style="--f:0%"><input class="num" inputmode="decimal" autocomplete="off" aria-labelledby="dl-${id}" value="${p?+(o.v*100).toFixed(2)+'%':o.v}"></div>`};
const paint=d=>{const r=$('[type=range]',d);r.style.setProperty('--f',(r.max-r.min?(r.value-r.min)/(r.max-r.min)*100:0)+'%')};
/* change(id,value) gets a count, or a share from 0 to 1 for 'p' dials */
const dials=(el,change)=>{$$('[data-dial]',el).forEach(paint);el.addEventListener('input',e=>{const d=e.target.closest('[data-dial]');if(!d||!el.contains(d))return;const p=d.dataset.k==='p',r=$('[type=range]',d),t=$('.num',d);let x;
 if(e.target===r){x=+r.value;t.value=p?x+'%':x;t.removeAttribute('aria-invalid')}else{x=parseFloat(t.value.replace(/[,%\s]/g,''));if(!Number.isFinite(x)||x<+r.min||x>+r.max){t.setAttribute('aria-invalid','true');return}t.removeAttribute('aria-invalid');r.value=x}
 paint(d);change(d.dataset.dial,p?x/100:Math.round(x),d)});
 /* leaving a box with a number that does not fit puts the last good one back */
 el.addEventListener('focusout',e=>{const d=e.target.closest?.('[data-dial]');if(d&&e.target.classList.contains('num')){const p=d.dataset.k==='p',r=$('[type=range]',d);e.target.value=p?+r.value+'%':+r.value;e.target.removeAttribute('aria-invalid')}})};
const setDial=(el,id,x,lim)=>{const d=$(`[data-dial="${id}"]`,el);if(!d)return;const p=d.dataset.k==='p',r=$('[type=range]',d),t=$('.num',d),n=p?+(x*100).toFixed(2):x;if(lim){r.min=lim[0];r.max=lim[1]}if(p&&n%+r.step)r.step=.01;r.value=n;if(document.activeElement!==t)t.value=p?n+'%':n;paint(d)};
/* glide from one set of numbers to another, so the class can see what moves */
const glide=(from,to,put,ms=700)=>{if(quiet()||document.hidden){put(to);return()=>{}}let on=true;const t0=performance.now(),f=t=>{if(!on)return;const k=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-k,3),o={};for(const q in to)o[q]=k===1?to[q]:from[q]+(to[q]-from[q])*e;put(o,k===1);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f);return()=>{on=false}};

/* ---- 1,000 dots. set() takes how many are A only, both, B only and neither, and says which to fade ---- */
const COL={a:[122,16,208],b:[216,18,91],n:[221,211,232],k:[29,11,46]};
class Dots{constructor(cv,{n=1000,cols=50}={}){this.cv=cv;this.n=n;this.cols=cols;this.cur=null;this.ro=new ResizeObserver(()=>this.draw());this.ro.observe(cv.parentNode)}
 put(list){/* list of [left colour, right colour, alpha] */if(!this.cur||this.cur.length!==list.length||quiet()||document.hidden){this.cur=list;this.draw();return}
  const from=this.cur;cancelAnimationFrame(this.raf);const t0=performance.now(),st=t=>{const k=Math.min(1,(t-t0)/320);this.cur=list.map((d,i)=>{const f=from[i];if(f===d)return d;const mix=j=>d[j].map((c,q)=>f[j][q]+(c-f[j][q])*k);return k===1?d:[mix(0),mix(1),f[2]+(d[2]-f[2])*k]});this.draw();if(k<1)this.raf=requestAnimationFrame(st)};this.raf=requestAnimationFrame(st)}
 set({onlyA,both,onlyB,none},dim=[]){const l=[];const add=(k,L,R,key)=>{const d=dim.includes(key)?.16:1;for(let i=0;i<k;i++)l.push([COL[L],COL[R],d])};add(onlyA,'a','a','a');add(both,'a','b','ab');add(onlyB,'b','b','b');add(none,'n','n','n');
  const n=l.length;if(n!==this.n)this.n=n;this.put(l);this.cv.setAttribute('role','img');this.cv.setAttribute('aria-label',`${n} orders: ${onlyA} only A, ${both} both, ${onlyB} only B, ${none} neither`)}
 draw(){const c=this.cv,w=c.parentNode.clientWidth;if(!w||!this.cur)return;const cols=w<420?40:this.cols,s=w/cols,rows=Math.ceil(this.cur.length/cols),h=rows*s,q=Math.min(2,devicePixelRatio||1);if(c.width!==Math.round(w*q)||c.height!==Math.round(h*q)){c.width=Math.round(w*q);c.height=Math.round(h*q)}
  const g=c.getContext('2d');g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,w,h);const r=s*.4,css=a=>`rgb(${a[0]|0},${a[1]|0},${a[2]|0})`;
  this.cur.forEach(([L,R,a],i)=>{const x=(i%cols+.5)*s,y=(Math.floor(i/cols)+.5)*s;g.globalAlpha=a;g.fillStyle=css(L);if(L[0]===R[0]&&L[1]===R[1]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}else{g.beginPath();g.arc(x,y,r,Math.PI/2,Math.PI*1.5);g.fill();g.fillStyle=css(R);g.beginPath();g.arc(x,y,r,-Math.PI/2,Math.PI/2);g.fill()}});g.globalAlpha=1}
 stop(){this.ro.disconnect();cancelAnimationFrame(this.raf)}}
const key=(q,an,bn,hide=[])=>`<div class="key">${[['a','a',`Only ${an}`,q.onlyA],['ab','ab','Both',q.both],['b','b',`Only ${bn}`,q.onlyB],['n','','Neither',q.none]].filter(x=>!hide.includes(x[0])).map(([,c,t,n])=>`<span><i class="${c}"></i>${t} <b>${num(n)}</b></span>`).join('')}</div>`;

/* ---- two circles whose areas follow the counts. on = the parts that are coloured ---- */
function venn(q,an,bn,on=['a','ab','b'],click){
 const W=600,H=258,k=Math.min(86/Math.sqrt(Math.max(q.a,q.b,1)),5.2),r1=Math.max(q.a?14:0,Math.sqrt(q.a)*k),r2=Math.max(q.b?14:0,Math.sqrt(q.b)*k);
 const lens=d=>{if(d>=r1+r2)return 0;if(d<=Math.abs(r1-r2))return Math.PI*Math.min(r1,r2)**2;const x=(d*d+r1*r1-r2*r2)/(2*d),y=(d*d+r2*r2-r1*r1)/(2*d);return r1*r1*Math.acos(clamp(x/r1,-1,1))+r2*r2*Math.acos(clamp(y/r2,-1,1))-.5*Math.sqrt(Math.max(0,(-d+r1+r2)*(d+r1-r2)*(d-r1+r2)*(d+r1+r2)))};
 let d=r1+r2+18;if(q.both>0){const want=q.both*k*k*Math.PI;let lo=Math.abs(r1-r2),hi=r1+r2;for(let i=0;i<40;i++){const m=(lo+hi)/2;lens(m)>want?lo=m:hi=m}d=(lo+hi)/2;if(q.both===Math.min(q.a,q.b))d=Math.max(0,Math.abs(r1-r2)-.01)}
 const wide=Math.max(r1+d+r2,2*r1,2*r2),x1=W/2-wide/2+Math.max(r1,r2-d),x2=x1+d,cy=134,cir=(x,r)=>`M${x-r} ${cy}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
 const cut=q.both>0&&d>Math.abs(r1-r2)+.02&&d<r1+r2;let L='',a='',b='';
 if(cut){const x=(d*d+r1*r1-r2*r2)/(2*d),y=Math.sqrt(Math.max(0,r1*r1-x*x)),px=x1+x,b1=x>0?0:1,b2=d-x>0?0:1;L=`M${px} ${cy-y}A${r1} ${r1} 0 ${b1} 1 ${px} ${cy+y}A${r2} ${r2} 0 ${b2} 1 ${px} ${cy-y}Z`;a=`M${px} ${cy-y}A${r1} ${r1} 0 ${1-b1} 0 ${px} ${cy+y}A${r2} ${r2} 0 ${b2} 1 ${px} ${cy-y}Z`;b=`M${px} ${cy-y}A${r2} ${r2} 0 ${1-b2} 1 ${px} ${cy+y}A${r1} ${r1} 0 ${b1} 0 ${px} ${cy-y}Z`}
 else if(q.both>0){const s=r1<=r2;L=cir(s?x1:x2,Math.min(r1,r2));a=s?'':cir(x1,r1)+cir(x2,r2);b=s?cir(x2,r2)+cir(x1,r1):''}else{a=cir(x1,r1);b=cir(x2,r2)}
 const f={a:'#7a10d0',b:'#d8125b',ab:'#4a0a6e'},is=k=>on.includes(k),pt=(k,p)=>p?`<path class="rg" data-rg="${k}" d="${p}" fill-rule="evenodd" fill="${is(k)?f[k]:k==='a'?'#eadcf8':k==='b'?'#fbdce7':'#ecdff0'}" stroke="#fff" stroke-width="2.5"/>`:'';
 const mid=(l,r)=>(l+r)/2,at={a:cut?mid(x1-r1,x2-r2):q.both>0?(r1>r2?mid(x1-r1,x2-r2):0):x1,b:cut?mid(x1+r1,x2+r2):q.both>0?(r2>=r1?mid(x1+r1,x2+r2):0):x2,ab:cut?mid(x2-r2,x1+r1):r1<=r2?x1:x2},wd={a:cut?x2-r2-x1+r1:q.both>0?x2-r2-x1+r1:2*r1,b:cut||q.both>0?x2+r2-x1-r1:2*r2,ab:cut?x1+r1-x2+r2:2*Math.min(r1,r2)},n={a:q.onlyA,b:q.onlyB,ab:q.both};
 const lab=k=>n[k]>0&&wd[k]>26?`<text x="${at[k]}" y="${cy+7}" text-anchor="middle" font-size="${wd[k]<44?15:21}" fill="${is(k)?'#fff':'#1d0b2e'}">${num(n[k])}</text>`:'';
 return`<svg class="ven" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(an)} ${q.a}, ${esc(bn)} ${q.b}, both ${q.both}, neither ${q.none}"><rect class="rg" data-rg="n" x="2" y="2" width="${W-4}" height="${H-4}" rx="18" fill="${is('n')?'#cbbcdb':'#f7f2fc'}"/>${pt('a',a)}${pt('b',b)}${pt('ab',L)}${lab('a')}${lab('b')}${lab('ab')}<text x="${Math.min(Math.max(x1-r1,20),W/2-150)}" y="30" font-size="18" fill="#7a10d0">${esc(an)} ${num(q.a)}</text><text x="${Math.max(Math.min(x2+r2,W-20),W/2+150)}" y="30" text-anchor="end" font-size="18" fill="#d8125b">${esc(bn)} ${num(q.b)}</text><text x="20" y="${H-16}" font-size="16" fill="#44345a">Neither ${num(q.none)}</text></svg>`}

/* counts for two events in a table */
const table=(q,an,bn,{on=[],of=[],dim=[],na='No '+an,nb='No '+bn}={})=>{const c=(k,n,t='')=>`<td class="${t} ${on.includes(k)?'on':''} ${of.includes(k)?'of':''} ${dim.includes(k)?'dim':''}">${num(n)}</td>`;return`<table class="ct"><thead><tr><th></th><th class="b">${bn}</th><th>${nb}</th><th>Total</th></tr></thead><tbody><tr><th class="a">${an}</th>${c('ab',q.both)}${c('a',q.onlyA)}${c('A',q.a,'t')}</tr><tr><th>${na}</th>${c('b',q.onlyB)}${c('n',q.none)}${c('nA',q.N-q.a,'t')}</tr><tr><th>Total</th>${c('B',q.b,'t')}${c('nB',q.N-q.b,'t')}${c('N',q.N,'t')}</tr></tbody></table>`};

/* how the share settles as the tries add up */
function line(pts,p,{max=1,say='True chance'}={}){const W=600,H=230,L=46,B0=196,T=16,X=i=>L+(pts.length<2?0:i/(pts.length-1))*(W-L-10),Y=y=>B0-clamp(y/max,0,1)*(B0-T),t=[0,.25,.5,.75,1].map(k=>k*max);
 return`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Share so far ${pts.length?pct(pts[pts.length-1][1],1):'none'}, ${say} ${pct(p)}">${t.map(y=>`<line x1="${L}" x2="${W-10}" y1="${Y(y)}" y2="${Y(y)}" stroke="#e2d9ec"/><text x="${L-8}" y="${Y(y)+5}" text-anchor="end">${pct(y,0)}</text>`).join('')}<line x1="${L}" x2="${W-10}" y1="${Y(p)}" y2="${Y(p)}" stroke="#1d0b2e" stroke-width="2.5" stroke-dasharray="7 6"/><text x="${W-12}" y="${Y(p)+(p/max>.88?20:-9)}" text-anchor="end" style="fill:#1d0b2e">${say} ${pct(p)}</text>${pts.length?`<path d="M${pts.map((q,i)=>`${X(i).toFixed(1)} ${Y(q[1]).toFixed(1)}`).join('L')}" fill="none" stroke="#d8125b" stroke-width="3.5" stroke-linejoin="round"/><circle cx="${X(pts.length-1)}" cy="${Y(pts[pts.length-1][1])}" r="6" fill="#d8125b"/>`:''}<text x="${L}" y="${H-10}">0 tries</text><text x="${W-10}" y="${H-10}" text-anchor="end">${pts.length?num(pts[pts.length-1][0]):0} tries</text></svg>`}
/* run something many times: one() gives true or false, chance() gives the exact answer */
function runner(el,{one,chance,yes,show,max}){let n=0,k=0,pts=[];const say=typeof yes==='function'?yes:()=>yes;
 const draw=()=>{const p=chance();$('.r-out',el).innerHTML=line(pts,p,{max:max?max():1})+stat([[num(n),'tries'],[num(k),say()],[n?pct(k/n,1):'–','share so far'],[pct(p),'from the formula']])};
 el.innerHTML=`<div class="run"><div class="ops">${[1,10,100,1000].map(x=>`<button data-run="${x}">+${num(x)}</button>`).join('')}<button data-run="0">${ic('rotate-ccw')}Clear</button></div><div class="r-out" aria-live="off"></div></div>`;
 el.addEventListener('click',e=>{const b=e.target.closest('[data-run]');if(!b)return;const x=+b.dataset.run;if(!x){n=k=0;pts=[]}else{let last;for(let i=0;i<x;i++){last=one();n++;if(last)k++;if(x<=100||i%Math.ceil(x/60)===0||i===x-1)pts.push([n,k/n])}if(pts.length>400)pts=pts.filter((_,i)=>i%2===0||i===pts.length-1);show?.(last,x)}draw()});
 draw();return{clear(){n=k=0;pts=[];draw()},draw}}

/* a question with fresh numbers each time. make() returns {ask, ans, how} */
function quiz(box,make){let q;const ask=f=>{q=make();box.innerHTML=`<p class="qq">${q.ask}</p><form novalidate><label><small>Type it as 0.7, 70% or 7/10</small><input class="num" autocomplete="off"></label><button class="b1">Check</button><button type="button" class="b2" data-qz="how">Show me how</button></form><div class="qa" role="status"></div>`;
  $('form',box).onsubmit=e=>{e.preventDefault();const t=$('input',box).value,n=M.read(t);if(!Number.isFinite(n))return tell('Type a chance first, such as 0.7 or 70%.');if(n>1&&Math.abs(n/100-q.ans)<.006)return tell(`Right number. Write it as ${pct(q.ans)} or ${fmt(q.ans,2)}, because a chance is never above 1.`);if(n>1||n<0)return tell('A chance is always from 0 to 1. Try again, or add a % sign.',false);const ok=Math.abs(n-q.ans)<=.0051;tell(ok?'Correct!':'Not yet. Try again, or look at the working.',ok)};if(f)$('input',box).focus({preventScroll:true})};
 const nx='<button type="button" class="b2" data-qz="next">Another question</button>',tell=(t,ok)=>{$('input',box).className='num'+(ok===true?' good':ok===false?' bad':'');$('.qa',box).innerHTML=`<p class="${ok===true?'yes':ok===false?'no':''}">${t}</p>${ok===true?q.how+nx:''}`};
 box.addEventListener('click',e=>{const b=e.target.closest('[data-qz]');if(!b)return;if(b.dataset.qz==='next')ask(1);else $('.qa',box).innerHTML=q.how+nx});ask()}
const learn=(t='The numbers change every time.')=>`<section class="sec v"><div class="wrap split"><div><h2>Check yourself</h2><p class="say">${t}</p><div class="paper quiz"></div></div><div><h2>In Python</h2><p class="say">It uses the numbers you set above. Copy it and run it.</p><div class="pyx"></div></div></div></section>`;
const uses=(h,l,c='')=>`<section class="sec ${c}"><div class="wrap"><div class="hd"><h2>${h}</h2></div><div class="uses">${l.map(([t,x])=>`<div><h3>${t}</h3><p>${x}</p></div>`).join('')}</div></div></section>`;
/* the first screen of a lesson: the device on the left, the maths on the right */
const lesson=({h,say,dev,work,wide})=>`<section class="bench ${wide?'w':''}"><div class="stg"><div class="flt">${dev}</div></div><div class="side"><div class="sh"><h1>${h}</h1><p>${say}</p></div><div class="work">${work}</div></div></section>`;

/* ---- pages ---- */
const LAB={},COURSE=[['orders','Orders','bag'],['chance','Chance','milk'],['basics','Basics','eggs'],['events','Events','bread'],['axioms','Axioms','upi'],['not','NOT','late'],['or','OR','chips'],['and','AND','cola'],['given','GIVEN','noodles'],['bayes','Bayes','bad'],['reviews','Reviews','good'],['spam','Spam','call'],['practice','Practice','cap']];
const NEXT={orders:['What is probability?','Turn a count into a chance'],chance:['The words we use','Sample, outcome, event and randomness'],basics:['Types of events','What does milk tell you about bread?'],events:['Three rules nobody can break','The axioms'],axioms:['The NOT rule','And the "at least one" trick'],not:['The OR rule','Milk or bread, without counting twice'],or:['The AND rule','Milk and bread in one bag'],and:['The GIVEN rule','How Zepto picks what to suggest'],given:['Bayes\' theorem','Turn the question around'],bayes:['Reviews: good or bad?','Bayes, one word at a time'],reviews:['Spam calls','The same rule on an Airtel call'],spam:['Practice','20 questions, the cheat sheet and the formula finder']};
let stop=null,first=true;
function go(){const raw=location.hash.slice(1);if(raw==='view')return;const id=LAB[raw]?raw:'home';stop?.();stop=null;
 const host=$('#view'),el=document.createElement('div');host.className='p-'+id;host.replaceChildren(el);document.title=(id==='home'?'':LAB[id].name+' | ')+'Probability for Data Science, with Zepto';
 $$('#nav a').forEach(a=>{const on=a.hash==='#'+id;on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');if(on){const n=$('#nav');n.scrollLeft=a.offsetLeft-n.offsetLeft-n.clientWidth/2+a.offsetWidth/2}});
 el.innerHTML=LAB[id].html();if(NEXT[id]){const to=COURSE[COURSE.findIndex(c=>c[0]===id)+1][0];el.insertAdjacentHTML('beforeend',`<div class="next"><div class="wrap"><a href="#${to}"><span><small>Next lesson</small>${NEXT[id][0]}<small>${NEXT[id][1]}</small></span>${ic('arrow-right')}</a></div></div>`)}
 window.Zp?.fit();scrollTo(0,0);if(!first)host.focus({preventScroll:true});first=false;stop=LAB[id].run(el)||null}
function start(){$('#nav').innerHTML=COURSE.map(([id,t,f])=>`<a href="#${id}"><span>${EV[f]?face(f):f==='bag'?ic('shopping-bag'):f==='call'?ic('phone-incoming'):ic('graduation-cap')}</span><span>${t}</span></a>`).join('');addEventListener('hashchange',go);
 document.addEventListener('click',e=>{const b=e.target.closest('[data-copy]');if(!b)return;const t=b.previousElementSibling.textContent;(navigator.clipboard?.writeText(t)||Promise.reject()).then(()=>b.textContent='Copied',()=>{const r=document.createRange();r.selectNodeContents(b.previousElementSibling);getSelection().removeAllRanges();getSelection().addRange(r);b.textContent='Selected'});setTimeout(()=>b.textContent='Copy',1600)});go()}
window.LAB=LAB;window.K={$,$$,ic,esc,clamp,inr,quiet,rnd,some,num,pct,fmt,EV,ROWS,NAMES,count,pairOf,face,evSelect,picks,v,fr,fx,P,A,Bn,end,steps,ans,rule,bars,scale,stat,code,ops,press,dial,dials,setDial,glide,Dots,key,venn,table,line,runner,quiz,learn,uses,lesson,COURSE,start};
})();
