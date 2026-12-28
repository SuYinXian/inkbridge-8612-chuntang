'use strict';
const check=require('node:assert/strict'),fs=require('node:fs');
const data=require('../input/menu.js'),service=require('../solution/kitchen.js')(data);
const recipes=Object.fromEntries(data.menu.map(m=>[m.sku,m]));
function order(sku,seat,portion='normal'){
 return {type:'add',sku,seat,portion:recipes[sku].kind==='bowl'?portion:''};
}
function apply(s,op){
 const old=JSON.stringify(s),r=service.change(s,op);
 check.equal(JSON.stringify(s),old);check.equal(r.error,undefined);return r.desk;
}
let desk=service.newDesk();
const guide=[order('P',0),order('C',1),order('E',0),order('T',1)];
for(const o of guide)desk=apply(desk,o);
const a=service.calculate(desk.draft,true);
check.deepEqual([a.subtotal,a.discount,a.total,...a.due],[6800,1000,5800,3100,2700,0]);
check.deepEqual(a.choices,[{main:1,extra:4,cents:500},{main:2,extra:3,cents:500}]);
const b=service.calculate(desk.draft,false);
check.deepEqual([b.discount,b.total,...b.due],[700,6100,3000,3100,0]);
const change=apply(desk,{...order('P',0,'more'),type:'edit',ref:1});
check.equal(service.calculate(change.draft,true).total,6000);
check.equal(service.remaining([],change.draft).rice,11);
const ticket=apply(desk,{type:'send'});
const twice=apply(apply(ticket,order('E',0)),order('E',2));
check.equal(service.remaining(twice.bills,twice.draft).egg,0);
for(const op of [order('E',0),order('R',0),order('P',4),order('P',0,'huge'),{type:'share',value:1},{type:'edit',ref:19,seat:0,sku:'E',portion:''}]){
 const denied=service.change(twice,op);check(denied.error);check.equal(denied.desk,twice);
}
const back=apply(twice,{type:'void',code:'D07-01'});
check.equal(service.remaining(back.bills,back.draft).egg,1);
check(service.change(back,{type:'void',code:'D07-01'}).error);
const tied=apply(apply(apply(service.newDesk(),order('P',1)),order('E',0)),order('E',2));
check.equal(service.calculate(tied.draft,true).choices[0].extra,2);
const capDesk='PPPCCCVVTTJJ'.split('').reduce((d,v)=>apply(d,order(v,0)),service.newDesk());
check.equal(capDesk.draft.length,12);
check(service.change(capDesk,order('E',0)).error);
const alternative=apply(capDesk,{type:'edit',ref:1,sku:'P',seat:1,portion:'light'});
check.equal(service.remaining([],alternative.draft).rice,1);
check(service.change(alternative,{type:'edit',ref:1,sku:'P',seat:1,portion:'more'}).error);

// Independent reference. Choose a side first and enumerate all matching mains. No bitmask or memoization.
function oracle(rows,share){
 const primary=rows.filter(t=>recipes[t.sku].pairs),addons=rows.filter(t=>!recipes[t.sku].pairs);
 let best=0;
 function scan(s,free,total){
  if(s===addons.length){if(total>best)best=total;return}
  const e=addons[s];scan(s+1,free,total);
  for(const m of free){
   const bonus=recipes[m.sku].pairs[e.sku];
   if(bonus&&(share||e.seat===m.seat))scan(s+1,free.filter(t=>t!==m),total+bonus);
  }
 }
 scan(0,primary,0);return best;
}
let seed=72531,tries=0,comparisons=0;
const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
for(let j=0;j<1100;j++){
 let d=service.newDesk();
 const size=rand(12)+1;
 for(let h=0;h<Math.min(size*3,36)&&d.draft.length<size;h++){
  const o=order(data.menu[rand(9)].sku,rand(3),['light','normal','more'][rand(3)]);
  const tx=service.change(d,o);
  if(!tx.error)d=tx.desk;
  tries++;
 }
 for(const share of [false,true]){
  const r=service.calculate(d.draft,share);
  check.equal(r.discount,oracle(d.draft,share));
  const refs=r.choices.flatMap(p=>[p.main,p.extra]);
  check.equal(refs.length,new Set(refs).size);
  const total=d.draft.reduce((sum,t)=>sum+recipes[t.sku].price+(t.portion==='more'?200:0),0)-r.discount;
  check.equal(total,r.total);check.equal(total,r.due.reduce((v,n)=>v+n,0));
  for(let i=0;i<3;i++){
    const personal=d.draft.filter(t=>t.seat===i).reduce((v,t)=>v+recipes[t.sku].price+(t.portion==='more'?200:0)-(r.choices.find(c=>c.extra===t.ref)?.cents||0),0);
    check.equal(personal,r.due[i]);
  }
  comparisons++;
 }
 const origin=service.remaining([],[]);
 const after=apply(apply(d,{type:'send'}),{type:'void',code:'D07-01'});
 check.deepEqual(service.remaining(after.bills,after.draft),origin);
}
const snapshot={bills:ticket.bills,unplaced:service.calculate([],true),remaining:service.remaining(ticket.bills,[])};
const journal={menu:data.code,events:[...guide,{type:'send'}],snapshot};
check.deepEqual(service.check(journal),snapshot);
check.throws(()=>service.check({...journal,events:guide}));
console.log('Checked '+comparisons+' cart/pricing cases with an independent enumerator, '+tries+' add attempts. 1100 cancellations restored all supplies.');
console.log('D07 OK. Optimized 5800 vs individual 6100 cents. Stock, editing, validity, tie rule, receipt replay passed.');
if(process.argv[2]){
 const out=service.check(JSON.parse(fs.readFileSync(process.argv[2],'utf8')));
 const active=out.bills.filter(b=>!b.voided);
 console.log('Active bills '+active.length+', payable '+active.reduce((n,b)=>n+b.total,0)+' cents. Draft '+out.unplaced.total+' cents.');
}
