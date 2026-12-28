'use strict';
function lunchService(config){
  const {cap,people,menu,rice,inventory}=config;
  const index=new Map(menu.map(x=>[x.sku,x]));
  const newDesk=()=>({draft:[],share:true,bills:[],next:1});
  const validate=line=>{
    if(!line||!index.has(line.sku))return '未知餐品';
    if(!Number.isInteger(line.seat)||!people[line.seat])return '请选择用餐人';
    const bowl=index.get(line.sku).kind==='bowl';
    if(bowl?!Object.hasOwn(rice,line.portion):line.portion!=='')return '请核对饭量';
    return '';
  };
  function unit(line){
    const item=index.get(line.sku),size=rice[line.portion];
    return {item,amount:item.price+(size?.[2]||0),usage:{...item.cost,...(size?{rice:size[1]}:{})}};
  }
  function remaining(bills,cart){
    const stock=Object.fromEntries(Object.entries(inventory).map(([k,v])=>[k,v[1]]));
    const deduct=order=>{for(const part of order)for(const [k,n] of Object.entries(unit(part).usage))stock[k]-=n};
    for(const tick of bills)if(!tick.voided)deduct(tick.lines);
    deduct(cart);
    return stock;
  }
  function shortage(bills,cart){
    if(cart.length>cap)return '每张单最多 '+cap+' 份';
    for(const line of cart){const err=validate(line);if(err)return err}
    const stock=remaining(bills,cart);
    for(const [k,n] of Object.entries(stock))if(n<0)return inventory[k][0]+'还缺 '+(-n)+' '+inventory[k][2];
    return '';
  }
  // An item can only be in one pair. Stable order on a tie uses the earliest main, then earliest add-on.
  function calculate(cart,share){
    if(typeof share!=='boolean'||cart.length>cap||cart.some(x=>validate(x)))throw new Error('餐品信息无效');
    const lines=cart.map(l=>({...l,price:unit(l).amount,save:0,net:unit(l).amount}));
    const mains=lines.filter(l=>index.get(l.sku).kind==='bowl');
    const sides=lines.filter(l=>index.get(l.sku).kind!=='bowl');
    const cache=new Map();
    function choose(pos,mask){
      if(pos===mains.length)return {discount:0,choices:[]};
      const tag=pos+':'+mask;
      if(cache.has(tag))return cache.get(tag);
      const m=mains[pos],rates=index.get(m.sku).pairs;
      let winner=null;
      for(let i=0;i<sides.length;i++){
        const s=sides[i],credit=rates[s.sku];
        if(!credit||(!share&&m.seat!==s.seat)||(mask&(1<<i)))continue;
        const suffix=choose(pos+1,mask|(1<<i));
        const discount=credit+suffix.discount;
        if(!winner||discount>winner.discount){
          winner={discount,choices:[{main:m.ref,extra:s.ref,cents:credit},...suffix.choices]};
        }
      }
      const none=choose(pos+1,mask);
      if(!winner||none.discount>winner.discount)winner=none;
      cache.set(tag,winner);return winner;
    }
    const {discount,choices}=choose(0,0);
    for(const p of choices){
      const extra=lines.find(l=>l.ref===p.extra);
      extra.save=p.cents;extra.net-=p.cents;
    }
    const subtotal=lines.reduce((sum,x)=>sum+x.price,0);
    const due=people.map((_,i)=>lines.reduce((sum,x)=>sum+(x.seat===i?x.net:0),0));
    return {lines,share,subtotal,discount,total:subtotal-discount,due,choices};
  }
  function change(desk,op){
    const reject=error=>({error,desk});
    if(!op||!desk)return reject('无法处理');
    const {draft,bills,share,next}=desk;
    const send=x=>({desk:{...desk,...x}});
    switch(op.type){
      case 'share':return typeof op.value==='boolean'?send({share:op.value}):reject('拼单方式无效');
      case 'add':
      case 'edit':{
        const err=validate(op);if(err)return reject(err);
        const editing=op.type==='edit';
        if(editing&&!draft.some(t=>t.ref===op.ref))return reject('餐品已移除');
        const item={ref:editing?op.ref:next,sku:op.sku,portion:op.portion,seat:op.seat};
        const current=editing?draft.map(l=>l.ref===op.ref?item:l):[...draft,item];
        const shortageMsg=shortage(bills,current);
        return shortageMsg?reject(shortageMsg):send({draft:current,next:editing?next:next+1});
      }
      case 'remove':{
        const rest=draft.filter(l=>l.ref!==op.ref);
        return rest.length===draft.length?reject('找不到这份菜'):send({draft:rest});
      }
      case 'send':{
        if(!draft.length)return reject('餐桌还没有菜');
        const reason=shortage(bills,draft);if(reason)return reject(reason);
        const bill={code:'D07-'+String(bills.length+1).padStart(2,'0'),voided:false,...calculate(draft,share)};
        return send({draft:[],bills:[...bills,bill]});
      }
      case 'void':{
        if(!bills.some(b=>b.code===op.code&&!b.voided))return reject('小票无效或已退单');
        return send({bills:bills.map(b=>b.code===op.code?{...b,voided:true}:b)});
      }
      default:return reject('操作无效');
    }
  }
  function check(log){
    if(!log||log.menu!==config.code||!Array.isArray(log.events))throw new Error('需要同版记录');
    let desk=newDesk();
    for(const op of log.events){
      const result=change(desk,op);
      if(result.error)throw new Error(result.error);
      desk=result.desk;
    }
    const expected={bills:desk.bills,unplaced:calculate(desk.draft,desk.share),remaining:remaining(desk.bills,desk.draft)};
    if(JSON.stringify(expected)!==JSON.stringify(log.snapshot))throw Error('小票或库存对不上');
    return expected;
  }
  return {newDesk,index,unit,validate,remaining,shortage,calculate,change,check};
}
if(typeof module==='object')module.exports=lunchService;
