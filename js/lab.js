/* The pair lab: choose two events, then drag how many orders have A, B and both. Four lessons use it.
   Also here: the order feed on the phone and the tree. */
(function(){
const{$,$$,ic,esc,num,pct,EV,ROWS,face,picks,dial,dials,setDial,glide,pairOf,clamp}=K;
const TWO=['Delivery','Review','Weather'],low=e=>EV[e].name.replace(/^[A-Z](?=[a-z])/,c=>c.toLowerCase()),p2=x=>Number.isFinite(x)?(x*100).toFixed(2)+'%':'n/a';
/* whole orders cannot always hit a x b / N exactly, so half an order either way counts as independent */
const kindOf=q=>q.kind==='dep'&&Math.abs(q.both-q.a*q.b/q.N)<.5?'ind':q.kind;
const lab=(box,{a='milk',b='bread',tries=[],draw})=>{
 const S={a,b,c:null};let stop=()=>{};
 const group=()=>EV[S.a].g===EV[S.b].g&&EV[S.a].g!=='Products'?EV[S.a].g:'';
 const load=()=>{const p=pairOf(S.a,S.b);S.c={a:p.a,b:p.b,both:p.both}};
 const q=()=>M.pair({N:1000,...S.c});
 /* one order cannot be both late and on time, so those pairs keep "both" at 0 */
 const fit=x=>{const g=group();if(g){const o=x==='b'?'a':'b';S.c[o]=TWO.includes(g)?1000-S.c[x||'a']:Math.min(S.c[o],1000-S.c[x||'a']);S.c.both=0;return[0,0]}const[l,h]=M.room(1000,S.c.a,S.c.b);S.c.both=clamp(S.c.both,l,h);return[l,h]};
 const label=e=>`${face(e)}<span>${EV[e].name} orders</span>`;
 const html=()=>`${picks(S.a,S.b)}<div class="dials">${dial('a',label(S.a),{v:S.c.a,c:'a'})}${dial('b',label(S.b),{v:S.c.b,c:'b'})}${dial('both','Orders with both',{v:S.c.both})}</div><div class="tries">${group()?'<span class="say">One order can be only one of these.</span>':tries.map((t,i)=>`<button data-try="${i}">${t[0]}</button>`).join('')}<button class="rs" data-try="reset">${ic('rotate-ccw')}Class numbers</button></div>`;
 const sync=x=>{const r=fit(x);['a','b'].forEach(k=>k!==x&&setDial(box,k,S.c[k]));setDial(box,'both',S.c.both,r);$$('[data-dial=both] input',box).forEach(i=>i.disabled=!!group())};
 const show=()=>draw(q(),S);
 const all=()=>{box.innerHTML=html();sync();show()};
 const set=to=>{stop();const from={...S.c};stop=glide(from,to,(o,end)=>{S.c={a:Math.round(o.a),b:Math.round(o.b),both:Math.round(o.both)};sync();show()})};
 load();
 box.addEventListener('change',e=>{const k=e.target.dataset?.ev;if(!k)return;const o=k==='a'?'b':'a',was=S[k];S[k]=e.target.value;if(S[k]===S[o])S[o]=was;stop();load();all();$(`[data-ev="${k}"]`,box).focus({preventScroll:true})});
 dials(box,(id,x)=>{stop();S.c[id]=x;sync(id);show()});
 box.addEventListener('click',e=>{const t=e.target.closest('[data-try]');if(!t)return;if(t.dataset.try==='reset'){const p=pairOf(S.a,S.b);set({a:p.a,b:p.b,both:p.both})}else set(tries[+t.dataset.try][1]({...S.c}))});
 all();return{S,q,pick(a,b){stop();S.a=a;S.b=b;load();all()},stop:()=>stop()}};
const TRIES=[['Always together',c=>({...c,both:Math.min(c.a,c.b)})],['Never together',c=>({a:c.a,b:Math.min(c.b,1000-c.a),both:0})],['No link at all',c=>({...c,both:Math.round(c.a*c.b/1000)})]];

/* ten orders on the phone, drawn with the same shares as the dials */
const cache={};const pool=(a,b)=>cache[a+b]??=(()=>{const o={a:[],ab:[],b:[],n:[]};ROWS.forEach(r=>{const x=!!EV[a].test(r),y=!!EV[b].test(r);o[x&&y?'ab':x?'a':y?'b':'n'].push(r)});return o})();
const feed=(dev,{title='Latest orders',go='Show 10 more orders'}={})=>{const body=document.createElement('div');body.className='zapp';body.style.cssText='display:flex;flex-direction:column;flex:1;min-height:0';$('.isle',dev).after(body);dev.classList.add('z-in');
 body.innerHTML=`<div class="zh"><div class="zb"><button tabindex="-1" aria-hidden="true">${ic('receipt')}</button><div><h3>${title}</h3><small>Coimbatore store</small></div></div></div><div class="scr gray"><div class="sumry" aria-live="polite"></div><div class="fl"></div></div><button class="go">${ic('refresh-cw')}${go}</button>`;
 let u=Array.from({length:10},(_,i)=>[(i*.618+.13)%1,(i*.377+.21)%1]),last=null;
 const draw=o=>{if(o)last=o;if(!last)return;const{a,b,q,match}=last,l=pool(a,b),cut=[['a',q.onlyA],['ab',q.both],['b',q.onlyB],['n',q.none]];let hit=0;
  $('.fl',body).innerHTML=u.map(([x,y])=>{let t=x*q.N,k='n';for(const[c,n]of cut){if(t<n){k=c;break}t-=n}const rows=l[k].length?l[k]:l.n.length?l.n:ROWS,r=rows[Math.floor(y*rows.length)],on=match?match(k):null;if(on)hit++;return Zp.order(r,{a,b,c:on===null?'':on?'hit':'off'})}).join('');
  $('.sumry',body).innerHTML=last.say(hit)};
 $('.go',body).onclick=()=>{u=u.map(()=>[Math.random(),Math.random()]);$('.scr',body).scrollTop=0;draw()};
 return draw};

/* the tree: first A or not A, then B or not B */
const OPP={late:'On time',ontime:'Late',bad:'Good review',good:'Bad review'},notName=e=>OPP[e]||(e==='norain'?'Rain':'No '+low(e));
const tree=(q,an,bn,on=['ab'],[xa,xb,lf]=['No '+an,'No '+bn])=>{const x=[74,300,548],y1=[92,258],y2=[40,140,212,312],W=q.N||1000;
 const e=(xa,ya,xb,yb,p,c,k)=>{const mx=(xa+xb)/2+(k?6:0),my=(ya+yb)/2;return`<path d="M${xa} ${ya}C${(xa+xb)/2} ${ya} ${(xa+xb)/2} ${yb} ${xb} ${yb}" fill="none" stroke="${c}" stroke-width="${2+p*13}" stroke-linecap="round" opacity=".85"/><rect x="${mx-35}" y="${my-14}" width="70" height="28" rx="9" fill="#fff"/><text x="${mx}" y="${my+6}" text-anchor="middle">${pct(p)}</text>`};
 const box=(cx,cy,w,t,n,f,c='#fff')=>`<g><rect x="${cx-w/2}" y="${cy-25}" width="${w}" height="50" rx="13" fill="${f}"/><text x="${cx}" y="${cy-3}" text-anchor="middle" style="fill:${c};font-size:15px">${esc(t)}</text><text x="${cx}" y="${cy+17}" text-anchor="middle" style="fill:${c};font-size:18px;font-weight:800">${num(+n.toFixed(1))}</text></g>`;
 const na=q.pa*W,nn=W-na,leaf=[[lf?.[0]||`${an} and ${bn}`,na*q.bga,'ab','#4a0a6e'],[lf?.[1]||`Only ${an}`,na*(1-q.bga),'a','#7a10d0'],[lf?.[2]||`Only ${bn}`,nn*q.bgna,'b','#d8125b'],[lf?.[3]||'Neither',nn*(1-q.bgna),'n','#6a5a7d']];
 return`<div class="tw"><svg class="tree" viewBox="0 0 640 352" role="img" aria-label="Tree: ${esc(an)} ${pct(q.pa)}, then ${esc(bn)} ${pct(q.bga)} with ${esc(an)} and ${pct(q.bgna)} without">${e(x[0]+50,175,x[1]-62,y1[0],q.pa,'#7a10d0')}${e(x[0]+50,175,x[1]-62,y1[1],1-q.pa,'#a796b8')}${e(x[1]+62,y1[0],x[2]-84,y2[0],q.bga,'#d8125b',1)}${e(x[1]+62,y1[0],x[2]-84,y2[1],1-q.bga,'#a796b8',1)}${e(x[1]+62,y1[1],x[2]-84,y2[2],q.bgna,'#d8125b',1)}${e(x[1]+62,y1[1],x[2]-84,y2[3],1-q.bgna,'#a796b8',1)}${box(x[0],175,112,'All orders',W,'#1d0b2e')}${box(x[1],y1[0],128,an,na,'#7a10d0')}${box(x[1],y1[1],128,xa,nn,'#6a5a7d')}${leaf.map(([t,n,k,f],i)=>`<g opacity="${on.includes(k)?1:.42}">${box(x[2],y2[i],172,t,n,f)}</g>`).join('')}</svg></div>`};
window.LabKit={pool,notName,lab,TRIES,kindOf,feed,tree,low,p2};
})();
