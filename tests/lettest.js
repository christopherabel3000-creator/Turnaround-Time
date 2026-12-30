for (const f of ['core','people','engine','push','story','more','health','seasons','routes','sagas','recover','self','letters','letterbox','moments','night']) require('../js/'+f+'.js');
const show=process.argv[2],shown=new Set();let n=0,opt=0;const cov={};
const real=TT.fill;let unk=new Set();const ok=new Set('n full he He him his His hers himself kinm kinn kinr kidn par par2 when pn pr Pr pshe pher phis load'.split(' '));
TT.fill=(t,p)=>{(String(t).match(/\{(\w+)\}/g)||[]).forEach(x=>{if(!ok.has(x.slice(1,-1)))unk.add(x+' in '+String(t).slice(0,60))});return real(t,p)};
const bad=t=>/undefined|NaN|null|\[object|\{|\}|  | ,| \.|^[a-z ]|''/.test(t);
const chk=(id,t)=>{if(bad(t))throw Error(id+': '+t)};
for(let seed=1;seed<=60;seed++)for(const k of [...Object.keys(TT.LET),...Object.keys(TT.LETX)]){
 if((TT.LET[k]||{}).s==='M'||/^m_/.test(k))continue;const S=TT.newGame({name:'Chris A',g:'m',co:'High Line',bg:'guide',seed:seed*31+k.length});S.year=2034;S.hist=[1,2,3,4].map(i=>({y:2029+i,n:4,tops:2}));S.phase='off';S.turn=1;S.slots=3;S.cash=500000;S.q=[];S.past=[];TT.box().l=[];
 TT.openBookings('full',60000);
 const mkc=(top)=>{const p=TT.newClient(5);p.age=seed%2?52:30;if(seed%3)p.kin.kids=2;return{p:{id:p.id,name:p.name,first:p.first,g:p.g,age:p.age,occ:p.occ,from:p.from,mot:p.mot,kin:p.kin},y:2031,top,tn:!!(seed%2)}};
 S.past=[mkc(true),mkc(true),mkc(false),mkc(false),mkc(false)];S.alum=[{n:'Dawa Tenji Sherpa',y:2032,t:['He opened a guesthouse.','He left.','He is leaving to work for someone else.','He became sirdar for another company.'][seed%4],inj:seed%2},{n:'Pasang Nuru Sherpa',y:2031,t:'He started a rival company, after you threatened him with a contract.'}];
 for(const kk of ['client','client','client','staff','staff']){const p=kk==='client'?TT.newClient(3):TT.newStaff('sherpa');p.age=seed%2?55:33;if(seed%4)p.kin.kids=2;S.mem.push({id:p.id,name:p.name,first:p.first,g:p.g,k:kk,role:kk==='client'?'Client':'Climbing Sherpa',age:p.age,from:p.from,y:2031+S.mem.length%2,fault:seed%2?20:0,kin:p.kin,story:[],why:['He was very tired.'],lead:[]});}
 TT.staff().forEach(p=>p.seasons=2);S.riv.forEach((r,i)=>r.rel=[80,60,40,20,55][i]);
 const d=TT.LET[k]||TT.LETX[k];let L;
 const base={T:()=>S.past.filter(x=>x.top).map(x=>({p:x.p,y:x.y,yrs:3})),N:()=>S.past.filter(x=>!x.top).map(x=>({p:x.p,y:x.y,tn:x.tn,yrs:3})),D:()=>S.mem.filter(m=>m.role==='Client').map(m=>({p:{id:m.id,name:m.name,first:m.first,g:m.g,age:m.age,from:m.from,kin:m.kin},y:m.y,yrs:3,fault:m.fault,why:'tired',dead:1})),SD:()=>S.mem.filter(m=>m.k==='staff').map(m=>({p:{id:m.id,name:m.name,first:m.first,g:m.g,age:m.age,from:m.from,kin:m.kin},y:m.y,yrs:3,fault:m.fault,why:'tired',dead:1})),A:()=>S.alum.map(a=>({a,y:a.y,bad:/threat|someone else/.test(a.t),inj:!!a.inj})),F:()=>TT.staff().filter(p=>p.local).map(p=>({p:{id:p.id,name:p.name,first:p.first,g:p.g,age:p.age,kin:p.kin},sid:p.id})),R:()=>S.riv.map((r,i)=>({r:r.n,ri:i,rel:r.rel})),X:()=>[{}]};
 if(TT.LET[k]){let w=base[d.s]();if(d.c)w=w.filter(d.c);if(!w.length)continue;L=w[0];}
 else{const px=k.startsWith('wrA')||k==='a7b'?'A':/^(wrD|d)/.test(k)?'D':/^s/.test(k)?'SD':/^(t2b)/.test(k)?'T':/^(n|wrP)/.test(k)?'N':/^x/.test(k)?'X':/^ref/.test(k)?'F':'H';
  if(px==='H'){L=base[seed%2?'D':'N']()[0];TT.mkHeir(L);if(!['heirb','heirc'].includes(k)){const h=L.c;L={p:h,pa:h.par,c:null,pdead:h.par.dead,y:2033};}}else L=base[px]()[0];
  if(px==='X'){Object.assign(L,{sch:'Harrow Lane School',kid:'Ivy',how:['visit','box','call','letter'][seed%4]});if(k==='x2b')TT.mkStaff(L,{age:22});} if(px==='F')L.a={n:'Dawa Tenji Sherpa'};}
 if(TT.putLetter(k,L)===false)continue;const l=TT.box().l.at(-1);n++;cov[k]=1;chk(k,l.w.replace(/^[a-z]/,'X'));l.t.forEach(t=>chk(k,t));
 let g=0,out='';while(!l.done&&g++<4){const o=TT.letOpts(l);if(!o.can.length)break;o.can.concat(o.not.map(x=>[x])).forEach(x=>chk(k,x[0]));const [lab,i]=o.can[(seed+g)%o.can.length];const r=TT.letAnswer(l,i);chk(k+i,r||'Failed');opt++;out+='\n   > '+lab+'\n   = '+r;}
 JSON.stringify(S);if(show&&!shown.has(k)&&new RegExp(show).test(k)){shown.add(k);console.log(`## ${k} [${l.w}]\n${l.t.join('\n')}${out}\n`);}
}
console.log('letters',n,'answers',opt,'kinds',Object.keys(cov).length,'missing',[...Object.keys(TT.LET),...Object.keys(TT.LETX)].filter(k=>!cov[k]),[...unk]);
let words=[];for(const l of TT.box().l)words.push(l.t.join(' ').split(' ').length);
