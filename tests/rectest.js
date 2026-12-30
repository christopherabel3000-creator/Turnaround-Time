for (const f of ['core','people','engine','push','story','more','health','seasons','routes','sagas','recover','self','letters','letterbox','moments','night']) require('../js/'+f+'.js');
let show=process.argv[2],seen=new Set(),n=0,end={},outc={};const bad=t=>/undefined|NaN|\{|\}|  /.test(t);
const go=(S,p,c)=>{const t=TT.prompt();if(!t)return false;const i=Math.floor(Math.random()*t.opts.length),id=S.q[0].id+(S.q[0].d.c??'')+p.rec.k+(p.rec.o||'')+i;const r=TT.answer(i);n++;const all=[t.title,...t.text,...t.opts.map(o=>o.l),r].join(' | ');if(bad(all))throw Error(all);if(show&&!seen.has(id)){seen.add(id);console.log('#',id,all,'\n');}return true};
for(let seed=1;seed<=3000;seed++){const S=TT.newGame({name:'Chris A',g:'m',co:'C',bg:'guide',seed});S.year=2032;S.hist=[1,2,3,4].map(i=>({y:2027+i,t:'ordinary',n:4,tops:2}));S.q=[];const p=TT.high()[0];p.seasons=3;p.loy=35+seed%60;
 p.rec={k:seed%2?'leg':'hand',sub:'x',why:[null,'ice','pace','tired','sick','wind'][seed%6],ch:0,y:0,v:{}};if(seed%7==0)S.helper='Dawa';
 S.q=[];S.phase='off';S.turn=0;TT.beginTurn();const drain=()=>{let g=0;while(S.q.length&&g++<30){const q=S.q[0];if(q.id==='rec'||q.id==='recb'){if(!go(S,p))continue;}else{const t=TT.prompt();if(!t)continue;TT.answer(0);}if(S.phase==='over')return}};
 S.turn=0;drain();S.turn=2;TT.beginTurn();drain();if(p.rec.ch!==2)throw Error('ch '+p.rec.ch);outc[p.rec.o]=(outc[p.rec.o]||0)+1;
 for(const c of [2,3]){S.q=[{id:'rec',d:{p:p.id,c}}];go(S,p);S.year++;}
 S.q=[];S.phase='off';S.turn=1;S.q=[{id:'rec',d:{p:p.id,c:4}}];go(S,p);if(!p.rec.end)throw Error('no end');const l=p.gone?(S.alum||[]).at(-1).t:p.life.at(-1).t;if(p.life.some(x=>bad(x.t))||bad(l)||bad(TT.fill(p.mark,p)))throw Error(l);const k=l.replace(/^(He|She) /,'').slice(0,45);end[p.rec.o+': '+k]=(end[p.rec.o+': '+k]||0)+1;}
console.log(n,outc,end);
