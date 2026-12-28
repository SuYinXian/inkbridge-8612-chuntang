'use strict';
function dishPicture(sku){
 const piece=(x,y,a,shape,s=1)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+s+')">'+shape+'</g>';
 const many=(points,shape)=>points.map(q=>piece(q[0],q[1],q[2]||0,shape,q[3]||1)).join('');
 const egg='<ellipse rx="26" ry="20" cy="2" fill="#b37639"/><ellipse rx="26" ry="20" fill="#fff5d0"/><ellipse rx="16" ry="14" fill="#ed7d23"/><ellipse rx="13" ry="10" fill="#ffb62c"/><path d="M-9 3q0-9 10-9" stroke="#ffdf66" fill="none" stroke-width="3" stroke-linecap="round"/>';
 const pork='<rect x="-24" y="-15" width="48" height="33" rx="8" fill="#70341d"/><rect x="-24" y="-17" width="48" height="29" rx="8" fill="#b64920"/><path d="M-22 1q12 7 22 2t22 0v6q-12-4-22 0t-22-1" fill="#f2a05d"/><path d="M-17-10Q-10-6 9-12" stroke="#ef8641" fill="none" stroke-width="4" stroke-linecap="round"/><path d="M-12-13l6 2" stroke="#ffd388" stroke-width="3" stroke-linecap="round"/>';
 const chicken='<rect x="-14" y="-34" width="28" height="68" rx="9" fill="#883b1c"/><rect x="-13" y="-36" width="24" height="64" rx="9" fill="#f19c39"/><path d="M-10-26q7-8 18 0v9q-10-5-18 1zm1 30q6-5 17-2v6q-12-1-17 3z" fill="#c26022"/><path d="M-8-12v10M-8 17v4" stroke="#ffcf6c" stroke-width="4" stroke-linecap="round"/>';
 const leaf='<path d="M2 22Q-18 12-16-8Q-16-27 1-24Q18-25 16-7Q18 8 2 22" fill="#387649"/><path d="M2 23Q-10-8 2-19L12-8Q16 8 2 23" fill="#83aa3f"/><path d="M2 26 1-13m0 16-10-8M2 8l8-10" stroke="#bdd56e" stroke-width="3" fill="none" stroke-linecap="round"/>';
 const mushroom='<ellipse rx="20" ry="17" fill="#623622"/><ellipse cy="-4" rx="18" ry="14" fill="#975738"/><path d="M-12-13 0-6 11-14 4-4 11 5 1-1-10 4-4-5z" fill="#ffe0aa"/>';
 const tofu='<rect x="-22" y="-19" width="44" height="41" rx="5" fill="#c8822f"/><rect x="-22" y="-22" width="44" height="36" rx="6" fill="#f6bb60"/><path d="M-17-10Q-11-22 6-15L17-17 13 7-15 9" fill="#ffe09c"/><circle cx="13" cy="-8" r="2" fill="#dd8928"/><circle cx="7" cy="-3" r="2" fill="#dd8928"/>';
 const onions=many([[98,58,25],[116,67,-25],[130,54,17],[112,89,10],[151,92,45],[90,95,-16],[134,108,-23],[122,45,12],[160,74,35],[101,78,35],[131,82,38]],'<rect x="-5" y="-2" width="10" height="6" rx="2" fill="#1d663c"/><path d="M-2 2h6" stroke="#8fbb52" stroke-width="2"/>');
 const sesame=many(Array.from({length:32},(_,i)=>[71+(i*53)%105,46+(i*43)%68,i*111]),'<ellipse rx="3" ry="1.3" fill="#fff2c2"/>');
 let inner='';
 if('TJ'.includes(sku)){
   const slice='<circle r="26" fill="#f47722"/><circle r="23" fill="#fff1b0"/><circle r="20" fill="#ffa923"/>'+Array.from({length:8},(_,i)=>'<path d="M0 0V20" stroke="#fff4b8" stroke-width="1.5" transform="rotate('+i*45+')"/>').join('');
   inner='<ellipse cx="126" cy="141" rx="55" ry="11" fill="#654827" opacity=".16"/><path d="M60 38h118l-17 91q-2 18-42 18t-43-18z" fill="#fdf5d9" stroke="#863e27" stroke-width="3"/><path d="m68 48 103 1-14 80q-3 11-39 11t-37-13z" fill="'+(sku==='J'?'#c96f1c':'#738538')+'"/><ellipse cx="119" cy="41" rx="59" ry="20" fill="#fff4d3" stroke="#6e472e" stroke-width="3"/><ellipse cx="119" cy="43" rx="52" ry="16" fill="'+(sku==='J'?'#fcaa32':'#a7b44a')+'"/>';
   inner+=many([[99,51,-13],[138,62,20],[105,95,32],[132,112,-12]],'<rect x="-14" y="-14" width="30" height="26" rx="6" fill="#fffbcb" opacity=".4" stroke="#fffde0" stroke-width="2"/>');
   inner+=sku==='J'?piece(134,88,-5,slice,1.15)+piece(159,34,20,slice):piece(112,35,-55,leaf,.8)+piece(130,34,55,leaf,.8);
   inner+='<path d="m82 65 7 49" fill="none" stroke="#fffbe4" stroke-width="5" stroke-linecap="round" opacity=".7"/>';
 }else{
   const main='PCVR'.includes(sku);
   const edge=main?'#ba4627':'#1b614f';
   inner='<ellipse cx="124" cy="93" rx="98" ry="62" fill="#845422" opacity=".19"/><ellipse cx="120" cy="84" rx="97" ry="66" fill="'+edge+'"/><ellipse cx="120" cy="75" rx="99" ry="65" fill="#fffae5" stroke="'+edge+'" stroke-width="4"/><ellipse cx="120" cy="74" rx="89" ry="56" stroke="'+edge+'" stroke-width="2" fill="#f4d59c"/>';
   inner+=main?'<ellipse cx="120" cy="73" rx="85" ry="53" fill="#fff8db"/>'+many(Array.from({length:36},(_,i)=>[120+(73-i%3*5)*Math.cos(i*.5),73+43*Math.sin(i*.5),i*27]),'<ellipse rx="5" ry="2" fill="#f3deae"/>'):'<ellipse cx="120" cy="74" rx="78" ry="49" fill="#c47532"/>';
   const greens=many([[69,77,-63],[84,56,-26],[92,65,-8],[157,100,122]],leaf);
   switch(sku){
    case 'P':inner+=greens+many([[127,47,18],[158,63,26],[95,83,-22],[142,87,12],[108,105,21]],pork);break;
    case 'C':inner+=greens+many([[99,84,29],[125,73,27],[149,70,28],[169,81,31,.81]],chicken);break;
    case 'V':inner+=many([[81,85,-9],[133,55,17],[150,97,8]],tofu)+many([[88,48,-20],[111,90,0],[164,62,-10]],mushroom);break;
    case 'R':inner+=many([[129,51,24],[153,76,-12],[123,99,-5],[83,90,31]],pork)+piece(93,60,-16,egg,1.18);break;
    case 'E':inner+=piece(87,74,-29,egg,1.32)+piece(153,76,-27,egg,1.33);break;
    case 'M':inner+=many([[82,79,-12,1.32],[146,80,16,1.33]],tofu)+many([[120,45,22],[126,81,6],[153,55,-14]],mushroom);break;
    case 'S':inner+=many([[75,73,-72,1.3],[91,63,-29],[120,53,10,1.3],[151,63,43,1.4],[162,84,101],[130,96,136],[104,92,-125],[96,65,-23],[121,80,42]],leaf);break;
   }
   inner+=sku==='E'?piece(55,93,-90,leaf,.6):onions;
   inner+=sesame;
 }
 return '<svg viewBox="0 0 240 164" aria-hidden="true">'+inner+'</svg>';
}
