for (const f of ['core','people','engine','push','story','more','health','seasons','routes','sagas','recover','self','letters','letterbox','moments','night']) require('../js/'+f+'.js');
const N=+process.argv[2]||60, Y=+process.argv[3]||6;
function run(mode,seed){
  const mid=mode==='mid',care=mode==='care'; const S0=TT.newGame({name:'Test',g:'f',co:'Co',bg:['guide','sherpa','doctor','business','officer'][seed%5],seed:seed*7919+13});
  const out={years:[],end:null,causes:[],push:[],prompts:{}};
  const S=()=>TT.S;
  const answer=()=>{let g=0;while(true){const pr=TT.prompt();if(!pr)return;if(++g>400)throw Error('loop '+pr.title);const id=S().q[0].id;out.prompts[id]=(out.prompts[id]||0)+1;
    if(id==='event'){const e=S().q[0].d.e;(out.ev=out.ev||[]).push([S().year,e]);if(e==='avalanche'&&!TT.inCamp().some(p=>p.k==='client'))throw Error('avalanche no clients');}const o=pr.opts;let i=-1,form; if(/\{|undefined|NaN/.test(pr.title+JSON.stringify(pr.text)+JSON.stringify(pr.lists||'')+JSON.stringify(pr.death?pr.death.story.concat(pr.death.lead,pr.death.why):'')+o.map(x=>x.l).join()))throw Error('bad text '+id+JSON.stringify([pr.title,pr.text,pr.lists,pr.death,o.map(x=>x.l)]));
    if(id==='launch'&&o.some(x=>x.tag==='launch')){const f=TT.forecast(S().day+1,S().day);const t=S().trips.find(t=>t.id===S().q[0].d.t);const sick=o.findIndex(x=>x.l.startsWith('Send '));
      if(false);else if(care&&sick>=0)i=sick;else if(!care&&!mid||f.w<(mid?31:27)&&f.snow!=='heavy snow'){i=o.findIndex(x=>x.tag==='launch');form={wl:care?'30':mid?'35':'40',hour:care?'20':mid?'21':'24',turn:care?'35':mid?'36':'38',flow:care||mid?'3':'2'};}else i=(t.waited||0)<1?o.findIndex(x=>x.tag==='wait'):o.findIndex(x=>x.tag==='down');}
    else if(id==='pushday'){const t=S().trips.find(t=>t.id===S().q[0].d.t);const rem=TT.PLANS.push.days.slice(t.i).indexOf('SUM')+1;const f=TT.forecast(S().day+rem,S().day);const sick=o.findIndex(x=>x.l.startsWith('Send '));
      if(care&&sick>=0)i=sick;else i=o.findIndex(x=>x.tag===(!care&&!mid||f.w<(mid?33:30)?'go':(t.waited||0)<4&&S().day+rem<54?'wait':'down'));}
    else if(id==='lhotse'){i=o.findIndex(x=>x.tag==='go');if(i<0)i=o.findIndex(x=>x.tag==='rest');if(i<0)i=o.findIndex(x=>x.tag===(care?'s':'r'));if(i<0)i=o.length-1;const k=o[i].tag;out.lh=out.lh||{};out.lh[k]=(out.lh[k]||0)+1;}
    else if(id==='alone'){i=process.env.SOLO?1:0;if(i)S()._solo=[S().me.summits,S().mem.length];}
    else{i=o.findIndex(x=>x.tag===(care||mid&&Math.random()<.7?'s':'r'));}
    if(i<0)i=S().push||id==='tent'?0:Math.floor(Math.random()*o.length);const r=TT.answer(i,form);if(r&&/\{|undefined|NaN/.test(r))throw Error('bad result '+id+' '+r);
    if(S().phase==='over')return;}};
  for(let y=0;y<Y;y++){ if(S().phase==='over')break;
    const lv=care?'full':'essential',price=care?64000:mid?54000:47000;
    while(true){ if(!S().offer)TT.openBookings(lv,Math.round((price+S().rep.fame*150)/1000)*1000,process.env.NEW?{c2:true,fast:true,lh:true}:{});if(process.env.TREK)S().trek=process.env.TREK;
      for(const id of S().apps.slice()){const p=S().P[id];if(S().cl.length>=TT.maxClients())break;if(care){['fit','exp','turn','health'].forEach(k=>TT.interview(p,k));if(TT.est(p,'fit')<44||TT.est(p,'exp')<26||p.sus||TT.est(p,'fever')>76)continue;}if(S().year>=S().rule&&!p.seven&&p.kind!=='camp2')continue;if(p.kind==='fast'){TT.interview(p,'prep');TT.records(p);if(p.sus2&&care)continue;}TT.sign(p,!!p.wantL);}
      const need=Math.max(4,TT.clients().filter(p=>p.kind!=='camp2').length+1),h=TT.high().length;let c=S().pool.map(i=>S().P[i]).filter(p=>p.role==='sherpa').sort((a,b)=>b.climb-a.climb);for(const p of c)if(TT.high().length<need)TT.hire(p);
      for(const r of ['cook','doctor']){if(!TT.staff().some(p=>p.role===r)){const p=S().pool.map(i=>S().P[i]).find(p=>p.role===r);if(p)TT.hire(p);}}
      while(TT.useSlot()){const k=care?['train','visit','work','course'][Math.floor(Math.random()*4)]:'work';if(k==='course')TT.study(['weather','medicine','lead','logistics'][Math.floor(Math.random()*4)]);else{const a=TT.OFFACT[k];TT.pay(a.cost,'x');a.f();}}
      if(S().turn>=3)break;TT.nextTurn();}
    if(!S().cl.length){out.end='noclients';break;}
    if(process.env.YOU){S().me.permit=true;if(TT.unlocked()&&process.env.NEW)S().me.permitL=true;}if(process.env.YOU)for(const k in TT.INV)if(!TT.owns(k)&&S().cash>TT.INV[k][1]+250000){TT.invest(k);out.inv=1}Object.assign(S().inv,care?{o2:TT.o2need(),reg:3,ins:'better',fc:'premium'}:mid?{o2:TT.o2need(),reg:2,ins:'better',fc:'standard'}:{o2:Math.round(TT.o2need()*.8),reg:0,food:'basic',ins:'legal',fc:'none',med:'basic',tent:'old'});
    TT.depart();const c0=S().cash;
    let g=0;while(S().phase==='trek'){answer();if(S().phase!=='trek')break;TT.trekNext(care&&(S().ti===4)&&S().extra<1);if(++g>40)throw Error('trek');}
    S().pol.pace=care||mid?'steady':'hard';if(!care&&!mid)S().pol.ice='late';
    g=0;while(S().phase==='bc'){answer();if(S().phase!=='bc')break;
      if(S().push){while(S().push){answer();if(!S().push)break;TT.climbers();if(S().push.over){const u=S().push;if(u.mt==='lhotse'){out.L=out.L||{n:0,t:0,d:0,me:0};u.a.filter(c=>c.k!=='staff').forEach(c=>{out.L.n++;if(c.top)out.L.t++;if(c.st==='dead')out.L.d++;});TT.finishPush();break;}out.push.push(TT.climbers().map(c=>({top:c.top&&c.top-u.dep,en:Math.round(c.en),st:c.st,tot:u.h-u.dep,cold:Math.round(c.cold),o2:Math.round(c.o2)})));TT.finishPush();break;}TT.tick();if(process.env.SEE&&S().push&&(globalThis.Z=globalThis.Z||0)<3)S().push.rep.filter(x=>x.startsWith('You are')).forEach(x=>{Z++;console.log(x)});if(++g>3000)throw Error('push stuck '+JSON.stringify(S().push.a));}continue;}
      if(care)for(const p of TT.clients())if(S().time>0&&!p.expect)TT.talk(p,'expect');else if(S().time>1&&p.at==='bc'){TT.talk(p,R2()?'story':'coach');answer();}
      const free=TT.clients().filter(p=>!p.away&&!p.trip&&p.at==='bc'&&!p.cond&&!p.low&&!p.done&&p.fat<(care?26:mid?36:60));
      const groups=k=>free.filter(p=>p.kind==='camp2'?k==='rot1':process.env.LONG&&k==='rot1'?false:k==='long'?!p.rot1&&!p.rot2&&p.acc>5200:k==='lob'?!p.lob&&!p.rot1:k==='rot1'?!p.rot1:k==='rot2'?p.rot1&&!p.rot2&&!p.rot2s:(p.rot2||p.rot2s||(!care&&!mid&&p.rot1))&&p.att<(care?2:3)&&(!care||p.acc>5700));
      for(const k of care?(process.env.LONG?['lob','long','rot1','push']:['lob','rot1','rot2','push']):mid?['rot1','rot2','push']:['rot1','push']){const a=groups(k).filter(p=>!p.trip);if(!a.length)continue;if(k==='lob'&&S().day>(a[0].kind==='fast'?28:20))continue;if(k==='rot1'&&process.env.LONG&&a.some(p=>p.kind!=='camp2'))continue;if(TT.canGo(k,a.map(p=>p.id)))continue;
        if(k==='push'){if(TT.clients().some(p=>!a.includes(p)&&!p.done&&p.trip&&S().day<46))continue;if(TT.stockPct().c4<(care?97:mid?90:60)&&S().day<50)continue;if(care){const f=TT.forecast(S().day+5,S().day);if(f.w>31||S().day+5<S().route.top)continue;}}
        const esc=TT.freeHigh().sort((x,y)=>x.fat-y.fat);const n=k==='push'?Math.max(a.length+(care?1:0),1):TT.escorts(k,a.length);if(esc.length<Math.min(n,k==='push'?a.length:1))continue;const Y=process.env.YOU&&!S().P.you.trip&&!S().P.you.dead&&!S().P.you.gone&&S().P.you.at==='bc';TT.startTrip(k,Y?[...a.map(p=>p.id),'you']:a.map(p=>p.id),esc.slice(0,n).map(p=>p.id));break;}
      if(S().wantEnd||(!TT.clients().some(p=>!p.done)&&!S().trips.length)){S().trips.slice().forEach(t=>TT.tripPeople(t).forEach(p=>TT.moveTo(p,'bc')));S().q=[];S().phase='close';break;}
      TT.nextDay();if(++g>4000)throw Error('bc');}
    if(S().phase==='over')break;
    if(S().push)throw Error('push at close');
    const r=S().res;const mem=S().mem.filter(m=>m.y===S().year);mem.forEach(m=>out.causes.push(m.cause+' | '+m.role+' | '+m.fault));
    TT.settle({bonus:care?'standard':'none',clean:care});for(const s of S().report.out)if(/\{|undefined|NaN/.test(JSON.stringify(s)))throw Error('bad report '+JSON.stringify(s));
    if(process.env.SEE&&(globalThis.Y9=globalThis.Y9||0)<2){const z=S().report.out.find(x=>x[0]==='Your own summit');if(z){Y9++;console.log(z)}}if(process.env.V&&seed===1)console.log(S().report.y,S().report.led,S().cash,S().report.net);
    out.years.push({t:S().hist.at(-1).t,n:S().hist.at(-1).n,tops:r.cs,dead:mem.length,net:S().report.net,cash:S().cash,lic:S().lic});TT.newYear();}
  if(S().phase==='over')out.end=S().end;return out;}
const R2=()=>Math.random()<.5;
if(process.env.CMP){const a=[];for(let i=1;i<=N;i++)a.push(run('care',i));const y=a.flatMap(x=>x.years),t=k=>y.reduce((q,x)=>q+x[k],0),L=a.map(x=>x.L).filter(Boolean),ls=k=>L.reduce((q,x)=>q+x[k],0),m={};a.forEach(x=>Object.entries(x.lh||{}).forEach(([k,v])=>m[k]=(m[k]||0)+v));const c={};a.flatMap(x=>x.causes).forEach(k=>{const z=k.split(' | ')[0];c[z]=(c[z]||0)+1});console.log('seasons',y.length,'summit',(t('tops')/t('n')).toFixed(2),'deaths',(t('dead')/y.length).toFixed(2),'net',Math.round(t('net')/y.length/1000)+'k','| Lhotse climbs',ls('n'),'top',ls('t'),'dead',ls('d'),JSON.stringify(m));if(process.env.CMP==='2')console.log(c);process.exit();}
for(const mode of ['care','mid','reck']){const a=[];for(let i=1;i<=N;i++)a.push(run(mode,i));const y=a.flatMap(x=>x.years),s=(k)=>y.reduce((t,x)=>t+x[k],0);
 const by=[];for(let j=0;j<Y;j++){const z=a.map(x=>x.years[j]).filter(Boolean);by.push(`y${j+1}: n${z.length} cl${(z.reduce((t,x)=>t+x.n,0)/z.length).toFixed(1)} dead${(z.reduce((t,x)=>t+x.dead,0)/z.length).toFixed(2)} net${Math.round(z.reduce((t,x)=>t+x.net,0)/z.length/1000)}k cash${Math.round(z.reduce((t,x)=>t+x.cash,0)/z.length/1000)}k lic${Math.round(z.reduce((t,x)=>t+x.lic,0)/z.length)}`);}
 console.log(mode,'seasons',y.length,'deaths/season',(s('dead')/y.length).toFixed(3),'summit rate',(s('tops')/s('n')).toFixed(2),'ended',a.filter(x=>x.end).length);console.log(by.join('\n'));
 const c={};a.flatMap(x=>x.causes).forEach(k=>{const z=k.split(' | ')[0]+' '+(k.includes('Client')?'C':'S');c[z]=(c[z]||0)+1});console.log(c);
 const p=a.flatMap(x=>x.push).flat(),t=p.filter(x=>x.top);const av=(z,k)=>(z.reduce((q,x)=>q+x[k],0)/z.length).toFixed(1);console.log('climbs',p.length,'topped',t.length,'uphrs',av(t,'top'),'totalhrs',av(t,'tot'),'en',av(t,'en'),'cold',av(t,'cold'),'o2',av(t,'o2'));
 const e={};a.forEach(x=>x.end&&(e[x.end.slice(0,60)]=(e[x.end.slice(0,60)]||0)+1));console.log(e);const pr={};a.forEach(x=>Object.entries(x.prompts).forEach(([k,v])=>pr[k]=(pr[k]||0)+v));console.log(JSON.stringify(pr));}

{const a=[];for(let i=1;i<=30;i++)a.push(run('care',i+500));let rep=0,tot=0,ss=0;a.forEach(o=>{const l={};ss+=o.years.length;(o.ev||[]).forEach(([y,e])=>{tot++;if(l[e]&&y-l[e]<4)rep++;l[e]=y});});console.log('events/season',(tot/ss).toFixed(1),'repeats within 4 years',rep,'distinct in one 8-season career',new Set((a[0].ev||[]).map(x=>x[1])).size,'of',(a[0].ev||[]).length);}
{const by={};for(const m of ['care','mid'])for(let i=1;i<=140;i++)for(const y of run(m,i+900).years){const k=m+' '+y.t;const b=by[k]=by[k]||{s:0,n:0,t:0,d:0,net:0};b.s++;b.n+=y.n;b.t+=y.tops;b.d+=y.dead;b.net+=y.net}Object.entries(by).sort().forEach(([k,b])=>console.log(k.padEnd(16),'seasons',b.s,'summit',(b.t/b.n).toFixed(2),'deaths',(b.d/b.s).toFixed(2),'net',Math.round(b.net/b.s/1000)+'k'));}