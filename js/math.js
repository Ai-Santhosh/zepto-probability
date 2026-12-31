/* Every calculation in the app. The lessons and the tests use these same functions. */
(function(root){
const near=(a,b,e=1e-9)=>Math.abs(a-b)<=e;
const div=(a,b)=>b?a/b:NaN;
/* two events counted in the same N orders */
function pair({N,a,b,both}){
 const onlyA=a-both,onlyB=b-both,none=N-a-b+both,pa=div(a,N),pb=div(b,N),pab=div(both,N);
 const bga=div(both,a),agb=div(both,b),bgna=div(onlyB,N-a),lift=div(bga,pb);
 let kind='dep';
 if(!a||!b||a===N||b===N)kind='edge';else if(both===0)kind='exc';else if(near(both*N,a*b,1e-6))kind='ind';
 return{N,a,b,both,onlyA,onlyB,none,pa,pb,pab,por:div(a+b-both,N),pxor:div(onlyA+onlyB,N),pnone:div(none,N),bga,agb,bgna,lift,kind,fits:both>=Math.max(0,a+b-N)&&both<=Math.min(a,b)}}
/* the least and the most orders that can hold both */
const room=(N,a,b)=>[Math.max(0,a+b-N),Math.min(a,b)];
const not=p=>1-p;
const atLeastOne=(p,n)=>1-Math.pow(1-p,n);
/* Bayes: like = P(clue | yes), alarm = P(clue | no) */
function bayes(prior,like,alarm){const hit=prior*like,miss=(1-prior)*alarm,ev=hit+miss;return{hit,miss,ev,post:div(hit,ev)}}
/* Naive Bayes over the words that are present. words is [[P(word|neg), P(word|pos)], ...] */
function naive(neg,words){const n=words.reduce((s,w)=>s*w[0],neg),p=words.reduce((s,w)=>s*w[1],1-neg);return{neg:n,pos:p,total:n+p,pNeg:div(n,n+p),pPos:div(p,n+p)}}
function metrics({tp,fn,fp,tn}){return{accuracy:div(tp+tn,tp+fn+fp+tn),precision:div(tp,tp+fp),recall:div(tp,tp+fn),specificity:div(tn,tn+fp),f1:div(2*tp,2*tp+fp+fn)}}
/* chance of exactly k in n */
function binom(n,p){const out=[];let c=1;for(let k=0;k<=n;k++){out.push(c*Math.pow(p,k)*Math.pow(1-p,n-k));c=c*(n-k)/(k+1)}return out}
/* the three axioms on a list of shares */
function axioms(list){const sum=list.reduce((s,x)=>s+x,0);return{nonneg:list.every(x=>x>=-1e-12),total:near(sum,1,1e-6),sum}}

/* numbers on screen: at most d decimals, no trailing zeros */
const fmt=(x,d=4)=>{if(!Number.isFinite(x))return'–';const r=Number(x.toFixed(d));return(Object.is(r,-0)?0:r).toLocaleString('en-IN',{maximumFractionDigits:d}).replace('-','−')};
const pct=(x,d=2)=>Number.isFinite(x)?fmt(x*100,d)+'%':'–';
/* say = when the shown number is exact and ≈ when it was rounded */
const eq=(x,d=4)=>Number.isFinite(x)&&!near(x,Number(x.toFixed(d)),1e-9)?'≈':'=';
/* a small repeatable random number maker, for tests and first pictures */
const seeded=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* read a chance the way people write it: 0.7, 70% or 7/10 */
const read=t=>{t=String(t).trim().replace(/,/g,'').replace('−','-');let m;if(m=t.match(/^(-?\d*\.?\d+)\s*\/\s*(\d*\.?\d+)$/))return+m[2]?m[1]/m[2]:NaN;if(m=t.match(/^(-?\d*\.?\d+)\s*%$/))return m[1]/100;return/^-?\d*\.?\d+$/.test(t)?+t:NaN};
root.M={pair,room,not,atLeastOne,bayes,naive,metrics,binom,axioms,fmt,pct,eq,seeded,read,near};
if(typeof module!=='undefined')module.exports=root.M;
})(typeof window!=='undefined'?window:globalThis);
