'use strict';
(()=>{
 const data=lunchMenu,k=lunchService(data);
 const {menu,people,inventory,rice,sections,cap}=data;
 const $=id=>document.getElementById(id),dialog=document.querySelector('dialog');
 const cash=n=>'¥'+(n/100).toFixed(2).replace(/\.00$/,'');
 const by=sku=>k.index.get(sku);
 const art=item=>'<div class="art" style="background:'+item.tone+'">'+dishPicture(item.sku)+'</div>';
 const linesText=line=>by(line.sku).name+(line.portion?' · '+rice[line.portion][0]:'');
 let desk=k.newDesk(),category='all',guest=0,buffer=null,timer;
 const events=[];
 const action=(type,title,extra='',style='')=>'<button data-do="'+type+'" '+extra+' class="'+style+'">'+title+'</button>';
 const option=(type,title,value,active)=>action(type,title,'data-val="'+value+'" aria-pressed="'+(value===active)+'"');
 const key=line=>'data-ref="'+line.ref+'"';
 function note(text){
   clearTimeout(timer);$('status').textContent=text;$('status').hidden=false;timer=setTimeout(()=>$('status').hidden=true,2300);
 }
 function show(title,body){
   $('status').hidden=true;
   $('head').textContent=title;$('pop').innerHTML=body;
   if(!dialog.open){dialog.showModal();dialog.scrollTop=0}
 }
 function apply(op){
   const result=k.change(desk,op);
   if(result.error){if(dialog.open&&$('warning'))$('warning').textContent=result.error;else note(result.error);return false}
   desk=result.desk;events.push({...op});if(dialog.open)dialog.close();
   paint();return true;
 }
 function renderMenu(){
   $('tabs').innerHTML=Object.entries(sections).map(([id,t])=>option('filter',t,id,category)).join('');
   $('shelf').innerHTML=menu.filter(item=>category==='all'||item.kind===category).map(item=>{
     const portion=item.kind==='bowl'?'light':'',sku=item.sku;
     const error=k.change(desk,{type:'add',sku,seat:guest,portion}).error;
     const n=desk.draft.filter(l=>l.sku===sku).length;
     const title=error?(desk.draft.length>=cap?'本单已满':'余量不足'):(n?'已点 '+n:'');
     return '<button class="dish" data-sku="'+sku+'" data-do="order" '+(error?'disabled':'')+' aria-label="点 '+item.name+' '+cash(item.price)+(title?' '+title:'')+'">'+art(item).replace('</div>',(title?'<span class="tag">'+title+'</span>':'')+'</div>')+'<span class="label"><strong>'+item.name+'</strong><small>'+item.note+'</small><span class="price">'+cash(item.price)+'<i aria-hidden="true">'+(error?'−':'+')+'</i></span></span></button>';
   }).join('');
 }
 const refName=(check,ref)=>'#'+ref+' '+by(check.lines.find(l=>l.ref===ref).sku).name;
 function savings(check){
   return check.choices.map(pair=>'<div class="pair"><span>'+refName(check,pair.main)+' ＋ '+refName(check,pair.extra)+'</span><b>−'+cash(pair.cents)+'</b></div>').join('');
 }
 function total(check){
   const split=check.due.map((amt,i)=>amt?'<div class="seat"><span>'+people[i]+' 应付</span><b>'+cash(amt)+'</b></div>':'').join('');
   return split+'<div class="bill"><div><b>合计</b><small>原价 '+cash(check.subtotal)+'　省 '+cash(check.discount)+'</small></div><strong>'+cash(check.total)+'</strong></div>';
 }
 function details(check){
   return '<p>'+(check.share?'同桌拼单':'各点各的')+'　·　'+check.lines.length+' 份</p><table><thead><tr><th>餐品</th><th>用餐人</th><th>折后</th></tr></thead><tbody>'+check.lines.map(l=>'<tr><td>#'+l.ref+' '+linesText(l)+'</td><td>'+people[l.seat]+'</td><td>'+cash(l.net)+'</td></tr>').join('')+'</tbody></table>'+savings(check)+total(check);
 }
 function paint(){
   const {draft,share,bills}=desk,check=k.calculate(draft,share);
   const scroll=$('lines').scrollTop;
   renderMenu();
   $('items').textContent=draft.length+' / '+cap+' 份';
   $('mode').innerHTML=option('mode','同桌拼单','table',share?'table':'person')+option('mode','各点各的','person',share?'table':'person');
   $('lines').innerHTML=check.lines.map(line=>{
     const ref=key(line),l={type:'add',sku:line.sku,seat:line.seat,portion:line.portion},error=k.change(desk,l).error;
     return '<div class="line"><div><b>#'+line.ref+' '+by(line.sku).name+'</b><small>'+people[line.seat]+(line.portion?'　'+rice[line.portion][0]:'')+(line.save?'　已减 '+cash(line.save):'')+'</small><div class="tools">'+action('edit','修改',ref)+action('copy','再来一份',ref+(error?' disabled title="'+error+'"':''))+action('del','移除',ref)+'</div></div><b>'+cash(line.net)+'</b></div>';
   }).join('')||'<div class="empty"><b>还没有点菜</b>挑一碗饭，再配碟小菜吧。</div>';
   $('lines').scrollTop=scroll;
   $('savings').innerHTML=savings(check);
   $('sum').innerHTML=total(check);$('check').disabled=!draft.length;
   $('billCount').textContent=bills.filter(b=>!b.voided).length;
   $('orders').innerHTML=bills.slice().reverse().map(b=>{
     const t='data-code="'+b.code+'"';
     return '<article class="'+(b.voided?'void':'')+'"><div class="ribbon"><b>'+b.code+'　'+(b.voided?'已退单':'已下单')+'</b><div class="tools">'+action('receipt','详情',t)+(b.voided?'':action('void','退整单',t))+'</div></div><p>'+b.lines.map(l=>by(l.sku).name).join('、')+'</p><strong>'+(b.voided?'已撤销 ':'合计 ')+cash(b.total)+'</strong></article>';
   }).join('')||'<p class="muted">还没有小票。模拟下单后可在这里查看分摊和退单。</p>';
   $('export').disabled=!events.length;
   $('mobile').innerHTML='<span>'+draft.length+' 份　'+cash(check.total)+'</span><span>查看餐桌</span>';
   ticketLink();
 }
 function offer(edit){
   const item=by(edit.sku),err=k.change(desk,edit).error;
   const key=edit.type==='edit'?'保存修改':'加入餐桌';
   const pairs=item.pairs?Object.entries(item.pairs).map(([sku,n])=>by(sku).name+'减 '+cash(n)):menu.filter(v=>v.pairs?.[edit.sku]).map(v=>v.name+'减 '+cash(v.pairs[edit.sku]));
   const choose=people.map((person,j)=>option('seat',person,j,edit.seat)).join('');
   const sizes=item.kind!=='bowl'?'':'<h3>饭量</h3><div class="options">'+Object.entries(rice).map(([code,[name,_,up]])=>option('size',name+(up?' +'+cash(up):''),code,edit.portion)).join('')+'</div>';
   const pos=dialog.open?dialog.scrollTop:0;
   show(item.name,art(item)+'<p>'+item.note+'</p><h3>谁的餐？</h3><div class="options">'+choose+'</div>'+sizes+'<p class="muted">可搭配一份　'+pairs.join('，')+'。</p><div class="warn" aria-live="polite" id="warning">'+(err||'')+'</div>'+action('commit',key+'　'+cash(k.unit(edit).amount),err?'disabled':'','hot'));
   if(dialog.open&&pos>0)dialog.scrollTop=pos;
 }
 function rulebook(){
   const table=menu.filter(item=>item.pairs).map(item=>'<tr><th>'+item.name+'</th><td>'+Object.entries(item.pairs).map(([t,n])=>by(t).name+' −'+cash(n)).join('<br>')+'</td></tr>').join('');
   show('搭配规则','<p>每碗饭至多搭一份小碟或饮品，每份只用一次。整桌择总优惠最大的一种搭配，减免记在小碟或饮品的主人名下。</p><p>同桌拼单可跨人搭配。各点各的只算同一人。加饭另收，不改变减免。</p><table>'+table+'</table><p>同价时先照顾较早加入的主食，再取较早的配餐。每单至多 '+cap+' 份。</p>');
 }
 function goods(){
   const avail=k.remaining(desk.bills,desk.draft),free=k.remaining(desk.bills,[]);
   show('后厨余量','<p>餐桌里还没下单的菜也会占用食材。提交后移入小票，退整单才释放。</p><table><tr><th>食材</th><th>已下单</th><th>本桌预占</th><th>可用</th></tr>'+Object.entries(inventory).map(([id,[label,start,unit]])=>'<tr id="s-'+id+'"><td>'+label+'</td><td>'+(start-free[id])+'</td><td>'+(free[id]-avail[id])+'</td><td>'+avail[id]+' '+unit+'</td></tr>').join('')+'</table><p>少饭 1 勺，标准 2 勺，加饭 3 勺。酱烧饭和滑蛋饭共享豚肉，溏心蛋和滑蛋饭共享蛋量。</p>');
 }
 function download(){
  const snapshot={bills:desk.bills,unplaced:k.calculate(desk.draft,desk.share),remaining:k.remaining(desk.bills,desk.draft)};
  const a=document.createElement('a');
  a.download='chuntang-D07.json';a.href=URL.createObjectURL(new Blob([JSON.stringify({menu:data.code,events,snapshot},null,2)],{type:'application/json'}));
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
 }
 const focus=(selector)=>document.querySelector(selector)?.focus({preventScroll:true});
 document.addEventListener('click',e=>{
   const b=e.target.closest('button');
   if(!b||b.disabled)return;
   const {do:act,ref,val,sku,code}=b.dataset;
   const line=desk.draft.find(x=>x.ref===Number(ref)),bill=desk.bills.find(x=>x.code===code);
   const btn='[data-do="'+act+'"][data-val="'+val+'"]';
   switch(act){
    case 'rules':rulebook();break;
    case 'goods':goods();break;
    case 'filter':category=val;renderMenu();focus(btn);break;
    case 'order':buffer={type:'add',sku,seat:guest,portion:by(sku).kind==='bowl'?'normal':''};offer(buffer);break;
    case 'edit':if(line){buffer={...line,type:'edit'};offer(buffer)}break;
    case 'size':buffer.portion=val;offer(buffer);focus(btn);break;
    case 'seat':buffer.seat=Number(val);offer(buffer);focus(btn);break;
    case 'commit':{
      const current={...buffer};
      if(apply(current)){
        guest=current.seat;
        if(current.type==='add'){$('lines').scrollTop=$('lines').scrollHeight;focus('[data-sku="'+current.sku+'"]:enabled')}
        else focus('[data-do="edit"][data-ref="'+current.ref+'"]');
        note(people[current.seat]+' · '+linesText(current)+(current.type==='edit'?' 已更新':' 已加入'));
      }break;
    }
    case 'mode':apply({type:'share',value:val==='table'});focus(btn);break;
    case 'del':if(line){apply({type:'remove',ref:line.ref});focus('#mode [aria-pressed=true]')}break;
    case 'copy':if(line&&apply({...line,type:'add'})){$('lines').scrollTop=$('lines').scrollHeight;note('已加一份 '+by(line.sku).name)}break;
    case 'check':show('确认这一桌',details(k.calculate(desk.draft,desk.share))+action('send','确认模拟下单','','hot'));break;
    case 'send':if(dialog.open&&apply({type:'send'})){$('history').focus();note('已生成 '+desk.bills.at(-1).code)}break;
    case 'receipt':if(bill)show(bill.code+(bill.voided?' · 已退单':''),details(bill));break;
    case 'void':if(bill)show('退掉 '+code+'？','<p>整张小票上的 '+bill.lines.length+' 份菜将撤销，已用食材返还。原价款 '+cash(bill.total)+'，仅供模拟。</p>'+action('cancel','确认退整单','data-code="'+code+'"','hot'));break;
    case 'cancel':if(dialog.open&&bill&&apply({type:'void',code})){$('history').focus();note('已释放小票占用的食材')}break;
    case 'close':dialog.close();break;
    case 'download':download();break;
   }
 });
 function ticketLink(){
   const r=$('basket').getBoundingClientRect();
   $('mobile').hidden=!desk.draft.length||(r.top<innerHeight&&r.bottom>0);
 }
 const watcher=new IntersectionObserver(ticketLink);
 watcher.observe($('basket'));paint();
})();
