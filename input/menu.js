'use strict';
const lunchMenu = {
 code:'CT-D07-v1',table:'07',people:['小橙','山竹','阿梨'],cap:12,
 inventory:{rice:['米饭',16,'勺'],egg:['溏心蛋',3,'枚'],pork:['红烧肉',3,'份'],chicken:['鸡腿',3,'只'],mushroom:['菌菇',5,'份'],greens:['青菜',7,'份'],tofu:['豆腐',4,'份'],tea:['冷茶',5,'杯'],citrus:['橙片',3,'份'],ice:['冰块',4,'份']},
 rice:{light:['少饭',1,0],normal:['标准',2,0],more:['加饭',3,200]},
 sections:{all:'全部',bowl:'招牌饭',side:'佐餐小碟',cup:'清凉饮品'},
 menu:[
  {sku:'P',kind:'bowl',name:'酱烧五花饭',price:2800,cost:{pork:1,greens:1},tone:'#f5dab7',note:'慢焖酱汁 · 焦边五花',pairs:{E:600,T:500,M:200}},
  {sku:'C',kind:'bowl',name:'葱油鸡腿饭',price:2600,cost:{chicken:1,greens:1},tone:'#e7ebc9',note:'鲜葱碎 · 去骨鸡腿',pairs:{E:500,T:100,S:350}},
  {sku:'V',kind:'bowl',name:'双菇豆腐饭',price:2300,cost:{tofu:1,mushroom:2},tone:'#ebdfcc',note:'香菇 · 口蘑 · 嫩豆腐',pairs:{E:300,J:450,S:400}},
  {sku:'R',kind:'bowl',name:'滑蛋豚肉饭',price:2900,cost:{pork:1,egg:1},tone:'#f6e8b6',note:'半熟蛋 · 酱汁豚肉',pairs:{J:300,M:450,T:350}},
  {sku:'E',kind:'side',name:'味付溏心蛋',price:800,cost:{egg:1},tone:'#f5e5d3',note:'一枚对切 · 蜂蜜色蛋心'},
  {sku:'S',kind:'side',name:'小松菜冷碟',price:950,cost:{greens:2},tone:'#d5e6d4',note:'清拌小松菜 · 白芝麻'},
  {sku:'M',kind:'side',name:'香菇烧豆腐',price:1250,cost:{mushroom:1,tofu:2},tone:'#f1ddcc',note:'两块豆腐 · 菌菇酱'},
  {sku:'T',kind:'cup',name:'冷泡青茶',price:600,cost:{tea:1,ice:1},tone:'#d6e8e4',note:'清茶 · 少冰'},
  {sku:'J',kind:'cup',name:'橙子冰茶',price:1150,cost:{tea:1,ice:1,citrus:1},tone:'#fce0c4',note:'鲜橙片 · 茶底'}
 ]
};
if(typeof module==='object')module.exports=lunchMenu;
