// Hospital data, road network, state
const N={lakeside:[28.2090,83.9578,'Lakeside (Baidam)'],gaira:[28.2150,83.9695,'Gairapatan'],newroad:[28.2135,83.9755,'Nayabazar'],chip:[28.2142,83.9800,'Chipledhunga'],mahen:[28.2200,83.9865,'Mahendrapul'],ramghat:[28.2290,83.9985,'Ramghat'],prithvi:[28.2095,83.9860,'Prithvi Chowk'],airport:[28.2009,83.9821,'Airport'],pardi:[28.1950,83.9960,'Pardi'],phulbari:[28.1945,83.9680,'Phulbari']};
const E=[['lakeside','gaira',1.7],['gaira','newroad',1.3],['newroad','chip',1.5],['chip','mahen',1.9],['mahen','ramghat',1.2],['chip','prithvi',1.5],['mahen','prithvi',1.4],['prithvi','airport',1.1],['prithvi','pardi',1.25],['airport','pardi',1.1],['lakeside','phulbari',1.0],['phulbari','chip',1.3],['phulbari','airport',1.1]];
const H=[
{id:'manipal',name:'Manipal Teaching Hospital',short:'Manipal',area:'Phulbari',node:'phulbari',icu:3,vent:2,ct:1,cath:1,blood:1,age:'1 min',spec:'Cardiologist, neurosurgeon on call'},
{id:'gmc',name:'Gandaki Medical College Hospital',short:'Gandaki MC',area:'Prithvi Chowk',node:'prithvi',icu:0,vent:1,ct:1,cath:0,blood:1,age:'3 min',spec:'Orthopaedic surgeon on call'},
{id:'wrh',name:'Western Regional Hospital',short:'Western Regional',area:'Ramghat',node:'ramghat',icu:1,vent:0,ct:1,cath:0,blood:1,age:'6 min',spec:'General surgeon on call'},
{id:'fishtail',name:'Fishtail Hospital',short:'Fishtail',area:'Gairapatan',node:'gaira',icu:2,vent:1,ct:1,cath:0,blood:0,age:'2 min',spec:'Physician, anaesthetist on call'},
{id:'charak',name:'Charak Memorial Hospital',short:'Charak',area:'Pardi',node:'pardi',icu:4,vent:3,ct:1,cath:0,blood:1,age:'9 min',spec:'Intensivist on call'}];
const CAP=[['icu','ICU bed'],['vent','Ventilator'],['ct','CT/MRI'],['cath','Cath lab'],['blood','Blood bank']];
const PRE={trauma:['icu','vent','ct','blood'],stroke:['ct','icu'],cardiac:['cath','icu'],resp:['vent','icu']};
const S={inc:'lakeside',req:new Set(PRE.trauma),k:1,live:true,sel:null,hold:null,trips:[],mist:null,erSel:null,erh:'manipal'};
const T0=Date.now();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
