/* 옹고집전 바꾸기 설계실 (국어 6-2 6단원 「시와 이야기로 표현해요」 교과서 9~11차시, 바꾸어 쓰기 전 계획 세우기)
   1 바꾸어 쓰기 규칙 퀴즈 → 2 계획표(칸 = 평가 기준, 생각 먼저 쓰기) → 3 짝 계획 점검·고치기 → 4 계획을 보며 강원아이로 AI 서술형 평가에 쓰기
   계획은 rooms/<방>/students/<번호>/plan, 짝 점검은 students/<번호>/fb/<보낸 번호> 에 저장돼요. */
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCSSwT67k7lXoYDz4qsmHHDRXUqTS0Zh14",
  authDomain: "classroom-games-7ae7d.firebaseapp.com",
  databaseURL: "https://classroom-games-7ae7d-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "classroom-games-7ae7d",
  storageBucket: "classroom-games-7ae7d.firebasestorage.app",
  messagingSenderId: "433158756735",
  appId: "1:433158756735:web:254d9b0b2e36502b4de24a"
};
const APP='ongo';
const STAGES=[null,
  {k:'바꾸기 규칙',t:'바꾸어 쓰기 규칙 퀴즈',tm:3},
  {k:'계획 세우기',t:'바꾸어 쓸 계획 세우기',tm:12},
  {k:'짝 점검',t:'짝 계획 점검하고 고치기',tm:6},
  {k:'이야기 쓰기',t:'강원아이로에 이야기 쓰기',tm:15}];
const NST=4;
const QUIZ1=[
  {id:'q1',q:'옹고집을 “남을 잘 돕는 사람”으로 바꾸면 무엇이 함께 달라져야 할까요?',a:'옹고집의 말과 행동, 사건과 결말',o:['제목만 바꾸면 된다','아무것도 바뀌지 않는다']},
  {id:'q2',q:'바꾼 이야기가 자연스럽게 이어지려면?',a:'사건이 일어난 까닭(원인)과 결과가 이어진다',o:['사건을 되도록 많이 넣는다','끝에서 갑자기 모두 꿈이었다고 한다']},
  {id:'q3',q:'인물의 성격이 잘 드러나게 쓰는 방법은?',a:'인물이 하는 말(대화)과 행동을 쓴다',o:['“착했다”를 여러 번 쓴다','인물 이름을 자주 쓴다']},
  {id:'q4',q:'배경을 “지금 우리 동네”로 바꾸면?',a:'인물의 행동과 사건도 그 배경에 어울리게 바뀐다',o:['배경만 바꾸고 나머지는 그대로 둔다','사또가 그대로 나와 재판한다']},
  {id:'q5',q:'오늘 쓸 이야기 끝에 꼭 덧붙일 것은?',a:'왜 그렇게 바꾸었는지 바꾼 까닭 1~2문장',o:['원래 「옹고집전」 줄거리','친구 이름']}];
const ITEMS=QUIZ1.map(x=>({...x,st:1}));
const WHAT=['인물','배경','사건'];
/* 계획표 칸 = 평가 기준. 실마리: ① 생각을 여는 질문 → ② 빈칸 있는 시작 틀 (완성 문장은 주지 않음) */
const FIELDS=[
  {k:'from',n:'① 원래 이야기에서는',r:'바꾼 부분',big:false,ph:'예) 원래 ○○은/는 …',h:['「옹고집전」에서 내가 바꿀 부분은 원래 어땠나요?','원래 이야기에서 <b>…</b>은/는 <b>…</b>였다.']},
  {k:'to',n:'② 내 이야기에서는 (바꾼 부분 1~2문장)',r:'바꾼 부분',h:['무엇이 어떻게 달라지나요? 읽는 사람이 바로 알 수 있게!','내 이야기에서 <b>…</b>은/는 <b>…</b>(으)로 바뀐다.']},
  {k:'beg',n:'③ 처음 (인물·배경 소개)',r:'사건 흐름',h:['누가, 언제, 어디에 사나요? 바뀐 점이 처음부터 보이나요?','<b>…</b>에 <b>…</b>한 옹고집이 살았다.']},
  {k:'mid',n:'④ 가운데 (사건: 원인 → 결과)',r:'사건 흐름',h:['어떤 일이 왜 일어나나요? 그래서 어떻게 되나요?','<b>…</b> 때문에 <b>…</b>이/가 일어났다. 그래서 <b>…</b>']},
  {k:'end',n:'⑤ 끝 (어떻게 마무리될까)',r:'사건 흐름',h:['사건이 어떻게 풀리나요? 인물은 무엇을 깨닫나요?','결국 <b>…</b>은/는 <b>…</b>하게 되었다.']},
  {k:'talk',n:'⑥ 넣을 대화 (누가 + “말”)',r:'인물 말·행동',h:['성격이 가장 잘 드러나는 장면에서 인물은 무슨 말을 할까요?','<b>…</b>이/가 말했다. “<b>…</b>”']},
  {k:'act',n:'⑦ 성격이 드러나는 행동',r:'인물 말·행동',h:['그 인물만 할 것 같은 행동은 무엇인가요?','<b>…</b>은/는 <b>…</b>을/를 보자마자 <b>…</b>했다.']},
  {k:'theme',n:'⑧ 전하고 싶은 생각 (주제)',r:'창의성·주제',h:['읽은 친구가 무엇을 느꼈으면 하나요?','이 이야기로 <b>…</b>이/가 중요하다는 것을 전하고 싶다.']},
  {k:'why',n:'⑨ 바꾼 까닭 (내 경험·생각)',r:'바꾼 까닭',h:['이렇게 바꾸고 싶었던 내 경험이나 생각은?','내가 <b>…</b>한 적이 있어서 <b>…</b>(으)로 바꾸었다.']},
  {k:'title',n:'⑩ 제목',r:'창의성·주제',big:false,ph:'나중에 바꿔도 돼요',h:['바뀐 인물·배경·사건이 드러나는 제목은?','<b>…</b>한 옹고집 / 옹고집과 <b>…</b>']}];
/* 방법 보기 예시는 다른 이야기(토끼와 거북)로 */
const EXPLAN={from:'원래 토끼는 거북을 놀리고 낮잠을 자다 진다.',to:'내 이야기에서 토끼는 다리를 다쳐 거북과 함께 결승선까지 걸어간다.',beg:'숲속 학교에 달리기를 제일 잘하는 토끼가 살았다.',mid:'경주 날 토끼가 돌부리에 걸려 넘어져 다리를 다쳤다. 그래서 뒤따라오던 거북이 토끼를 부축했다.',end:'둘은 함께 결승선을 넘었고 토끼는 친구가 1등보다 소중하다는 것을 알았다.',talk:'거북이 말했다. “천천히 가도 괜찮아. 같이 가자.”',act:'토끼는 거북의 등짐을 대신 들어 주었다.',theme:'이기는 것보다 함께하는 것이 중요하다.',why:'운동회 이어달리기에서 넘어진 친구를 도와준 적이 있어서 이렇게 바꾸었다.',title:'함께 달린 토끼와 거북'};
const EX=Object.values(EXPLAN);
const RUB=[
  {k:'chg',n:'바꾼 부분',p:25,ok:p=>WHAT.some(w=>(p.what||[]).includes(w))&&len(p.from)>=6&&len(p.to)>=10},
  {k:'flow',n:'사건 흐름',p:25,ok:p=>len(p.beg)>=8&&len(p.mid)>=12&&len(p.end)>=8},
  {k:'char',n:'인물 말·행동',p:20,ok:p=>len(p.talk)>=6&&len(p.act)>=6},
  {k:'idea',n:'창의성·주제',p:20,ok:p=>len(p.theme)>=6&&len(p.title)>=2},
  {k:'why',n:'바꾼 까닭',p:0,ok:p=>len(p.why)>=10}];
const PEER=['무엇을 어떻게 바꾸었는지 바로 알 수 있어요','처음 → 가운데 → 끝이 원인과 결과로 이어져요','대화와 행동에서 인물의 성격이 보여요','바꾼 까닭에 경험이나 생각이 들어 있어요','원래 이야기와 다른 나만의 재미가 있어요'];
const WRITE=['바꾼 부분을 1~2문장으로 먼저 밝혔다','처음 → 가운데 → 끝 순서로 10문장 이상 썼다','큰따옴표(“ ”)로 대화를 1번 이상 넣었다','끝에 바꾼 까닭을 1~2문장 썼다','다 쓰고 처음부터 소리 내어 읽으며 맞춤법·띄어쓰기를 고쳤다'];
function len(s){return String(s||'').replace(/\s/g,'').length;}
const $=(s,el=document)=>el.querySelector(s), $$=(s,el=document)=>[...el.querySelectorAll(s)];
const app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v));}catch(e){return null;}}
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function rec(id,ok){
  if(!me||!id)return;
  if(ME.ans&&ME.ans[id]!==undefined)return;
  ME.ans={...(ME.ans||{}),[id]:ok};
  roomRef(me.room).child(`students/${me.num}/ans/${id}`).transaction(v=>v===null?ok:undefined);
}
function pick(box,{id,q,a,o,onOk,fig=''}){
  const opts=shuffle([a,...o]);let first=true;
  box.innerHTML=`<div class="quiz">${fig}<div class="q">${q}</div><div class="opts">${opts.map(x=>`<button data-o="${esc(x)}">${esc(x)}</button>`).join('')}</div><div class="msg" id="pm" role="status"></div></div>`;
  $$('.opts button',box).forEach(b=>b.onclick=()=>{
    const ok=b.dataset.o===a;if(first){rec(id,ok);first=false;}
    if(ok){b.classList.add('right');$$('.opts button',box).forEach(x=>x.disabled=true);$('#pm',box).className='msg ok';$('#pm',box).textContent='맞았어요!';setTimeout(onOk,RM?0:650);}
    else{b.classList.add('wrong');b.disabled=true;box.classList.remove('shake');void box.offsetWidth;box.classList.add('shake');$('#pm',box).className='msg bad';$('#pm',box).textContent='다시 골라 봐요';}
  });
}
function saver(n,R){return async p=>{Object.assign(R,p);ME['s'+n]={...R};await roomRef(me.room).child('students/'+me.num+'/s'+n).update(p);drawSteps();};}
function layout(n,title,side){
  shell(`<div class="two"><div class="panel grid"><div><span class="band">${n}단계 · ${STAGES[n].k}</span></div><h2>${title}</h2>${side}</div><div class="panel grid" id="work"></div></div>`);
  return $('#work');
}
function doneView(n,html){shell(`<div class="panel quiz pop"><div><span class="band">${n}단계 끝</span></div>${html}<p class="muted">TV를 보며 기다려요.</p></div>`);}

function planHTML(p={},opt={}){
  const rows=[['바꿀 것',(p.what||[]).join(', ')],...FIELDS.map(f=>[f.n.replace(/^[①-⑩]\s*/,'').replace(/\s*\(.*\)$/,''),p[f.k]])];
  return `<div class="plan">${opt.head||''}<h3>${esc(p.title||'(제목 아직 없음)')}</h3>${rows.map(([n,v])=>`<div class="pr${v&&String(v).trim()?'':' miss'}"><b>${esc(n)}</b><span>${v&&String(v).trim()?esc(v):'비어 있어요'}</span></div>`).join('')}</div>`;
}
const rubHTML=p=>`<div class="rub">${RUB.map(r=>`<span class="${r.ok(p||{})?'yes':''}">${r.ok(p||{})?'✓':'·'} ${r.n}${r.p?' '+r.p:''}</span>`).join('')}</div>`;
const exBox=()=>`<details class="ex"><summary>🐢 방법 보기: 「토끼와 거북」을 바꾼다면?</summary>${planHTML({...EXPLAN,what:['사건']})}<p class="muted" style="margin:4px 0 0">방법만 보고, 옹고집 이야기는 내 생각으로 써요.</p></details>`;

/* ---------- 1. 바꾸기 규칙 ---------- */
function stage1(){
  const R={i:0,...(ME.s1||{})};const save=saver(1,R);
  if(R.done)return doneView(1,`<div class="emoji">🧭</div><h2>바꾸어 쓰기 규칙 끝!</h2><p>하나를 바꾸면 무엇이 함께 달라져야 하는지 짝과 말해 봐요.</p>`);
  const work=layout(1,'잘 바꾼 이야기의 규칙',`<div class="rules"><b>오늘 쓸 이야기의 조건</b><ul><li>바꾼 부분을 1~2문장으로 먼저 밝히기</li><li>처음·가운데·끝, 10문장 이상</li><li>대화 1번 이상</li><li>끝에 바꾼 까닭 1~2문장</li></ul></div>`);
  const Q=QUIZ1[R.i];
  work.innerHTML=`<div class="prog">${QUIZ1.map((_,k)=>`<span class="${k<R.i?'on':k===R.i?'cur':''}"></span>`).join('')}</div><div id="qb"></div>`;
  pick($('#qb'),{...Q,onOk:async()=>{const last=R.i+1>=QUIZ1.length;await save({i:R.i+1,...(last?{done:true,at:Date.now()}:{})});stage1();}});
}

/* ---------- 2·3 계획표 ---------- */
let tfs={};
const planRef=()=>roomRef(me.room).child('students/'+me.num+'/plan');
function planForm(stageN){
  const p=ME.plan||{};
  return `<div class="form" id="fform">
   <div class="fld"><label>무엇을 바꿀까요? (하나 이상)</label><div class="chips big" id="what">${WHAT.map(w=>`<button type="button" data-w="${w}" aria-pressed="${(p.what||[]).includes(w)}">${w==='인물'?'👤':w==='배경'?'🏙️':'⚡'} ${w}</button>`).join('')}</div></div>
   ${FIELDS.map(x=>`<div class="fld"><label for="f-${x.k}">${x.n} <span class="muted" style="font-size:.85rem">→ ${x.r}</span></label>
    ${x.big===false?`<input id="f-${x.k}" data-k="${x.k}" autocomplete="off" placeholder="${esc(x.ph||'')}" value="${esc(p[x.k]||'')}">`:`<textarea id="f-${x.k}" data-k="${x.k}" rows="2">${esc(p[x.k]||'')}</textarea>`}
    <div class="tfbox" data-k="${x.k}"></div><div class="msg bad" data-m="${x.k}" role="status"></div></div>`).join('')}</div>`;
}
function wirePlan(stageN,onChange){
  $$('#what button').forEach(b=>b.onclick=async()=>{
    b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');
    const what=$$('#what button').filter(x=>x.getAttribute('aria-pressed')==='true').map(x=>x.dataset.w);
    ME.plan={...(ME.plan||{}),what};await planRef().update({what});onChange&&onChange();
  });
  $$('#fform [data-k]').forEach(el=>{
    const k=el.dataset.k;let tmr=null;
    const push=async()=>{
      const v=el.value.trim();const m=$(`[data-m="${k}"]`);
      if(v.length>8&&ThinkFirst.copied(v,EX,0.7)){m.textContent='방법 보기 예시와 거의 같아요. 옹고집 이야기로, 내 말로 바꿔 써요.';return;}
      m.textContent='';
      const lv=(tfs[k]&&tfs[k].level())||0;
      ME.plan={...(ME.plan||{}),[k]:el.value};
      await planRef().update({[k]:el.value,['hint_'+k]:Math.max(lv,(ME.plan&&ME.plan['hint_'+k])||0)});
      onChange&&onChange();
    };
    el.oninput=()=>{el.dataset.dirty='1';clearTimeout(tmr);tmr=setTimeout(()=>{if(el.dataset.dirty){el.dataset.dirty='';push();}},700);};
    el.onblur=()=>{clearTimeout(tmr);if(!el.dataset.dirty)return Promise.resolve();el.dataset.dirty='';return push();};
  });
  $$('.tfbox').forEach(box=>{const x=FIELDS.find(z=>z.k===box.dataset.k);tfs[x.k]=ThinkFirst.mount(box,{key:`${me.room}-${me.num}-${x.k}-${stageN}`,wait:40,hints:x.h.map(h=>`<p style="margin:2px 0">${h}</p>`)});});
}
const flush=()=>Promise.all($$('#fform input,#fform textarea').map(el=>el.onblur&&el.onblur()));
function stage2(){
  const R={...(ME.s2||{})};const save=saver(2,R);
  const work=layout(2,'「옹고집전」 바꾸어 쓸 계획표',`<div class="rules"><b>계획표 칸 = 평가 기준</b><ul><li>①② 바꾼 부분 25점</li><li>③④⑤ 사건 흐름 25점</li><li>⑥⑦ 인물의 말·행동 20점</li><li>⑧⑩ 창의성·주제 20점</li><li>⑨ 바꾼 까닭은 글 끝에 1~2문장</li></ul><p class="muted" style="margin:4px 0 0">어제 공책에 쓴 개요를 보며 채워요. 막히면 40초 뒤 💡 실마리!</p></div>
    <div id="rubme"></div>${exBox()}`);
  work.innerHTML=planForm(2)+`<div class="row"><button id="fin">계획 다 세웠어요 ✓</button><span class="msg" id="fm" role="status"></span></div>`;
  const upd=()=>{$('#rubme').innerHTML='<b>내 계획 점검</b>'+rubHTML(ME.plan);};
  wirePlan(2,upd);upd();
  $('#fin').onclick=async()=>{
    await flush();
    const miss=RUB.filter(r=>!r.ok(ME.plan||{}));
    if(miss.length){$('#fm').className='msg bad';$('#fm').textContent=`아직 덜 채운 곳: ${miss.map(r=>r.n).join(', ')}. 해당 칸을 더 자세히 써요.`;return;}
    await save({done:true,at:Date.now()});
    $('#fm').className='msg ok';$('#fm').textContent='저장했어요! 짝 점검 전까지 더 다듬어도 돼요.';
  };
}
function stage3(){
  const R={...(ME.s3||{})};const save=saver(3,R);
  if(!R.to){
    shell(`<div class="panel grid" style="max-width:700px;margin:0 auto"><div><span class="band">3단계 · 짝 점검</span></div><h2>누구의 계획을 점검할까요?</h2><p class="muted">옆 짝의 번호를 눌러요.</p><div class="lvl" id="pick" style="grid-template-columns:repeat(4,1fr)"></div></div>`);
    listen(roomRef(me.room).child('students'),s=>{const S=s.val()||{};const el=$('#pick');if(!el)return;
      const others=Object.keys(S).map(Number).filter(n=>n!==me.num).sort((a,b)=>a-b);
      el.innerHTML=others.map(n=>`<button data-n="${n}"><b>${n}</b>${esc(S[n].name)}</button>`).join('')||'<p>아직 친구가 없어요.</p>';
      $$('#pick button').forEach(b=>b.onclick=async()=>{await save({to:+b.dataset.n,toName:S[+b.dataset.n].name});renderStage();});});
    return;
  }
  const tg=R.to;
  const work=layout(3,`${tg}번 ${esc(R.toName||'')}의 계획 점검`,R.sent?`<div class="okbox">${tg}번에게 점검을 보냈어요 ✓</div><h3>내 계획에 온 점검</h3><div id="fbme"></div>`:'<div id="tplan"></div>');
  if(!R.sent)listen(roomRef(me.room).child('students/'+tg+'/plan'),s=>{const el=$('#tplan');if(el)el.innerHTML=planHTML(s.val()||{});});
  if(!R.sent){
    work.innerHTML=`<div class="form"><h3>잘된 것에 ✓</h3><div class="chks">${PEER.map((c,i)=>`<label class="chk"><input type="checkbox" data-c="${i}"> ${c}</label>`).join('')}</div>
      <label for="q">❓ 더 궁금한 점 1개 (“그때 옹고집은 왜 …?”)</label><textarea id="q" rows="2"></textarea>
      <label for="good">👍 가장 재미있는 부분</label><textarea id="good" rows="2"></textarea>
      <div class="row"><button id="send">점검 보내기</button><span class="msg bad" id="sm" role="status"></span></div></div>`;
    $('#send').onclick=async()=>{
      const q=$('#q').value.trim(),good=$('#good').value.trim();
      if(len(q)<4||len(good)<4){$('#sm').textContent='궁금한 점과 재미있는 부분을 한 가지씩 꼭 써요.';return;}
      const checks=$$('.chks input').filter(x=>x.checked).map(x=>+x.dataset.c);
      await roomRef(me.room).child(`students/${tg}/fb/${me.num}`).set({by:`${me.num} ${me.name}`,checks,q,good,at:Date.now()});
      await save({sent:true,done:true,at:Date.now()});renderStage();
    };
    return;
  }
  work.innerHTML=`<h3>받은 점검을 보고 내 계획을 고쳐요</h3>`+planForm(3)+`<div id="rubme"></div>`;
  const upd=()=>{$('#rubme').innerHTML=rubHTML(ME.plan);};
  wirePlan(3,upd);upd();
  const drawFb=()=>{const fb=Object.values(ME.fb||{});const el=$('#fbme');if(!el)return;
    el.innerHTML=fb.map(r=>`<div class="card2"><small>${esc(r.by)}</small>✓ ${(r.checks||[]).length}/${PEER.length}${(r.checks||[]).length<PEER.length?` · 더 살필 것: ${PEER.filter((_,i)=>!(r.checks||[]).includes(i)).map(esc).join(' / ')}`:''}<br>❓ ${esc(r.q)}<br>👍 ${esc(r.good)}</div>`).join('')||'<p class="muted">아직 온 점검이 없어요. 기다리는 동안 내 계획을 다시 읽어요.</p>';};
  onMe=()=>{drawSteps();drawFb();};drawFb();
}

/* ---------- 4. 강원아이로에 쓰기 ---------- */
function stage4(){
  const R={...(ME.s4||{})};const save=saver(4,R);
  const work=layout(4,'계획을 보며 강원아이로에 써요',`${planHTML(ME.plan||{})}`);
  const ck=R.ck||[];
  work.innerHTML=`<div class="rules"><b>쓰는 순서</b><ol style="margin:.3em 0 0;padding-left:1.3em"><li>첫머리: ①② <b>바꾼 부분</b> 1~2문장</li><li>③ 처음 → ④ 가운데 → ⑤ 끝 (한 칸을 2~4문장으로 늘려요)</li><li>⑥ 대화는 “ ”, ⑦ 행동은 그 장면에 넣어요</li><li>맨 끝: ⑨ <b>바꾼 까닭</b> 1~2문장</li></ol></div>
   <div class="form"><h3>다 쓰고 스스로 점검해요</h3><div class="chks">${WRITE.map((c,i)=>`<label class="chk"><input type="checkbox" data-c="${i}" ${ck.includes(i)?'checked':''}> ${c}</label>`).join('')}</div>
   <div class="row"><button id="fin" ${R.done?'disabled':''}>${R.done?'제출했어요 ✓':'강원아이로에 제출했어요'}</button><span class="msg" id="fm" role="status"></span></div></div>`;
  $$('.chks input').forEach(x=>x.onchange=()=>save({ck:$$('.chks input').filter(y=>y.checked).map(y=>+y.dataset.c)}));
  $('#fin').onclick=async()=>{
    const c=$$('.chks input').filter(y=>y.checked).length;
    if(c<WRITE.length){$('#fm').className='msg bad';$('#fm').textContent='점검 5개를 모두 확인하고 눌러요.';return;}
    await save({done:true,at:Date.now()});renderStage();
  };
}

function startView(){
  clearOffs();clearInterval(tick);ClassWatch.teacherStop();
  $('#sub').textContent='6학년 국어 · 6. 시와 이야기로 표현해요 (이야기 바꾸어 쓰기)';
  app.innerHTML=`<section class="hero"><div class="grid"><h1>옹고집전<br>바꾸기 설계실</h1>
   <p>이야기를 바꾸기 전에 먼저 설계도를 그려요. 무엇을 어떻게 바꿀지, 처음·가운데·끝, 넣을 대화와 바꾼 까닭까지 계획하고 짝과 점검한 뒤 강원아이로에 이야기를 써요.</p></div>
   <div class="panel"><div class="rules"><b>계획표 칸 = 평가 기준</b><ul><li>바꾼 부분 · 사건 흐름 · 인물의 말과 행동</li><li>창의성과 주제 · 바꾼 까닭</li></ul></div></div></section>
   <div class="choose"><button id="goStu">학생으로 참여하기</button><button class="ghost" id="goTv">선생님 화면 (TV)</button></div>`;
  $('#goStu').onclick=joinView; $('#goTv').onclick=()=>{location.hash='teacher';teacherView();};
}
/* ---------- student: room ---------- */
let me=null, ROOMV={}, ME={}, cur=1, onMe=null;
function enterRoom(){
  clearOffs();ClassWatch.student({db,room:me.room,root:app});ClassWatch.who(me.num,me.name);
  $('#sub').textContent=`${me.num}번 ${me.name}`;
  app.innerHTML='<div class="panel"><h2>들어가는 중…</h2></div>';
  let ready=false;ROOMV={};onMe=null;
  baseOffs=[];
  listen(roomRef(me.room).child('students/'+me.num),s=>{
    const v=s.val();
    if(!v){store(APP+'-student',null);me=null;clearOffs();return joinView();}
    ME=v;
    if(!ready){ready=true;if(ROOMV.stage){cur=ROOMV.stage;renderStage();}return;}
    if(typeof onMe==='function')onMe();
  });
  listen(roomRef(me.room).child('stage'),s=>{
    const st=s.val()||1;const was=ROOMV.stage;ROOMV.stage=st;
    if(!ready)return;
    if(was!==st){cur=st;renderStage();} else drawSteps();
  });
  listen(roomRef(me.room).child('go'),s=>{
    const g=s.val()||0;const was=ROOMV.go||0;ROOMV.go=g;
    if(!ready)return;
    if((cur>was)!==(cur>g))renderStage(); else drawSteps();
  });
  baseOffs=offs.slice();
}
let baseOffs=[];
function dropStageListeners(){offs.filter(f=>!baseOffs.includes(f)).forEach(f=>f());offs=baseOffs.slice();tfs={};}
function waitView(){
  ClassWatch.step('대기',{n:cur,total:NST,wait:true});
  shell(`<div class="panel quiz pop"><div><span class="band">${cur}단계 · ${STAGES[cur].k}</span></div><div class="emoji" aria-hidden="true">👂</div>
    <h2 style="font-size:1.8rem">선생님 설명을 들어요</h2><p>선생님이 <b>시작</b>을 누르면 활동이 열려요. 태블릿은 잠깐 내려놓아요.</p></div>`);
}
function stepDone(n){return !!(ME['s'+n]&&ME['s'+n].done);}
function drawSteps(){
  const el=$('#steps');if(!el)return;
  el.innerHTML=Array.from({length:NST},(_,i)=>i+1).map(n=>`<button data-s="${n}" ${n>ROOMV.stage||n>(ROOMV.go||0)?'disabled':''} ${n===cur?'aria-current="step"':''} class="${stepDone(n)?'done':''}"><b>${n}</b>${STAGES[n].k}${stepDone(n)?' ✓':''}</button>`).join('');
  $$('#steps button').forEach(b=>b.onclick=()=>{cur=+b.dataset.s;renderStage();});
}
function shell(inner){
  app.innerHTML=`<div class="grid"><nav class="steps" id="steps" aria-label="활동 단계" style="grid-template-columns:repeat(4,1fr)"></nav>${inner}<div style="text-align:right"><button class="ghost" id="relog" style="font-size:.85rem;padding:.4em .8em">다른 이름으로 들어가기</button></div></div>`;
  $('#relog').onclick=()=>{store(APP+'-student',null);me=null;clearOffs();joinView();};
  drawSteps();
}
function renderStage(){
  dropStageListeners();
  if(cur>(ROOMV.go||0))return waitView();
  ClassWatch.step(STAGES[cur].k,{n:cur,total:NST,wait:stepDone(cur)});
  onMe=()=>drawSteps();
  if(cur===1)return stage1();
  if(cur===2)return stage2();
  if(cur===3)return stage3();
  return stage4();
}

function withTimeout(pr,ms=10000){return Promise.race([pr,new Promise((_,rej)=>setTimeout(()=>rej(new Error('TIMEOUT')),ms))]);}
function showError(e){
  const m=String(e&&(e.code||e.message)||e);
  let why='알 수 없는 오류가 났어요.';
  if(/permission/i.test(m)) why='Firebase 데이터베이스의 <b>규칙</b>이 막고 있어요. Realtime Database → 규칙 탭을 확인해 주세요.';
  else if(/TIMEOUT/.test(m)) why='Firebase 서버에 10초 동안 연결되지 않았어요. 학교 인터넷이 Firebase를 막고 있을 수 있어요.';
  $('#sub').textContent='연결 문제';
  app.innerHTML=`<div class="panel grid"><h2 style="color:var(--bad)">서버에 연결하지 못했어요</h2><p>${why}</p><p class="muted">오류 내용: <code>${esc(m)}</code></p><div class="row"><button id="retry">다시 시도</button><button class="ghost" id="home">처음으로</button></div></div>`;
  $('#retry').onclick=()=>location.reload(); $('#home').onclick=()=>{location.hash='';startView();};
}
window.addEventListener('unhandledrejection',ev=>showError(ev.reason));
firebase.initializeApp(FIREBASE_CONFIG);
const db=firebase.database();
const roomRef=c=>db.ref('rooms/'+c);
const params=new URLSearchParams(location.search);
let ROOM=params.get('room')||'';
let offs=[];const clearOffs=()=>{offs.forEach(f=>f());offs=[];baseOffs=[];};
function listen(ref,cb){const h=ref.on('value',cb);const off=()=>ref.off('value',h);offs.push(off);return off;}

function parseName(s){const m=String(s).trim().match(/^(\d{1,2})\s*[번.]?\s*(.+)$/);return m?{num:+m[1],name:m[2].trim()}:null;}
function joinView(){
  clearOffs();
  const saved=store(APP+'-student');
  if(saved&&ROOM&&saved.room===ROOM){me=saved;return enterRoom();}
  $('#sub').textContent='학생 화면';
  ClassWatch.student({db,room:ROOM,root:app});ClassWatch.step('들어가기');
  app.innerHTML=`<div class="grid" style="max-width:560px;margin:0 auto">
   <div class="panel grid"><h2>방 번호</h2><input id="rm" inputmode="numeric" maxlength="4" placeholder="TV에 보이는 4자리" value="${esc(ROOM)}"></div>
   <div class="panel grid"><h2>"번호 이름"을 써요</h2><input id="nm" placeholder="예) 7 김민수" autocomplete="off"></div>
   <div class="msg bad" id="jm" role="status"></div>
   <div class="row"><button id="enter" disabled>들어가기</button><button class="ghost" id="home">처음으로</button></div></div>`;
  const chk=()=>{$('#enter').disabled=!(/^\d{4}$/.test($('#rm').value)&&parseName($('#nm').value));};
  $('#rm').oninput=chk;$('#nm').oninput=chk;
  $('#home').onclick=startView;
  ClassWatch.joinForm();
  $('#enter').onclick=async()=>{
    const code=$('#rm').value, p=parseName($('#nm').value);
    $('#enter').disabled=true;
    try{
      const open=await withTimeout(roomRef(code).child('open').get());
      if(!open.exists()){$('#jm').textContent='방 번호를 다시 확인해요.';return chk();}
      const r=await withTimeout(roomRef(code).child('students/'+p.num).transaction(c=>c?undefined:{name:p.name,joinedAt:Date.now()},undefined,false));
      if(!r.committed){const c=r.snapshot.val();
        if(!(c&&c.name===p.name)){$('#jm').textContent=`${p.num}번은 이미 "${c.name}" 이름으로 들어와 있어요. 번호를 확인해요.`;return chk();}}
    }catch(e){$('#jm').textContent='연결 문제: '+(e.code||e.message);return chk();}
    ROOM=code;me={room:code,num:p.num,name:p.name};store(APP+'-student',me);
    history.replaceState(null,'','?room='+code);
    enterRoom();
  };
}

let tick=null,RD={};
async function teacherView(){
  clearOffs();
  $('#sub').textContent='선생님 화면 · 연결 중';
  app.innerHTML='<div class="panel grid" style="text-align:center"><h2>방을 만드는 중이에요…</h2></div>';
  let code=store(APP+'-teacher-room');
  try{
    if(!code||!(await withTimeout(roomRef(code).child('open').get())).exists()){
      code=String(Math.floor(1000+Math.random()*9000));
      await withTimeout(roomRef(code).set({open:Date.now(),app:APP,stage:1,timer:{min:STAGES[1].tm,left:STAGES[1].tm*60,endAt:0}}));
      store(APP+'-teacher-room',code);
    }
  }catch(e){return showError(e);}
  ROOM=code;
  ClassWatch.teacher({db,room:code});
  const url=location.origin+location.pathname+'?room='+code;
  $('#sub').textContent='선생님 화면 · TV에 띄워 주세요';
  app.innerHTML=`<div class="tv">
   <div class="grid">
    <div class="panel qr"><h2>태블릿으로 접속</h2><div id="qrbox"></div><div>방 번호 <span class="roomcode">${code}</span></div><p class="muted" style="word-break:break-all;font-size:.75rem;margin:0">${esc(url)}</p><p class="muted" style="font-size:.85rem;margin:0">수업 중에는 <b>같은 방</b>을 써요. [새 방]을 누르지 마세요.</p></div>
    <div class="panel grid"><div class="timer" id="tm">5:00</div><div class="row" style="justify-content:center"><button class="ghost" id="minus" aria-label="1분 줄이기">－1</button><button id="go">시작</button><button class="ghost" id="plus" aria-label="1분 늘리기">＋1</button></div><div class="msg" id="gostat" role="status" style="text-align:center;font-size:1rem"></div></div>
    <div class="panel grid"><h2>단계 열기</h2><div class="tsteps" id="tsteps"></div></div>
    <div class="panel grid"><div class="row" style="justify-content:space-between"><h2>참여</h2><span class="muted" id="cnt"></span></div><div class="people" id="ppl"></div></div>
    <div class="row"><button class="ghost" id="newroom">새 방</button><button class="ghost" id="home">처음으로</button></div>
   </div>
   <div class="grid" id="main"></div></div>`;
  if(window.QRCode){try{new QRCode($('#qrbox'),{text:url,width:200,height:200,correctLevel:QRCode.CorrectLevel.M});}catch(e){}}
  const ref=roomRef(code);
  listen(ref,s=>{RD=s.val()||{};renderTV();});
  const tm=()=>RD.timer||{min:5,left:300,endAt:0};
  $('#minus').onclick=()=>{const t=tm();if(!t.endAt){const m=Math.max(1,t.min-1);ref.child('timer').set({min:m,left:m*60,endAt:0});}};
  $('#plus').onclick=()=>{const t=tm();if(!t.endAt){const m=Math.min(30,t.min+1);ref.child('timer').set({min:m,left:m*60,endAt:0});}};
  $('#go').onclick=()=>{const t=tm();if(t.endAt)ref.child('timer').set({min:t.min,left:Math.max(0,Math.round((t.endAt-Date.now())/1000)),endAt:0});else{const l=t.left>0?t.left:t.min*60;ref.child('timer').set({min:t.min,left:l,endAt:Date.now()+l*1000});const st=RD.stage||1;if((RD.go||0)<st)ref.child('go').set(st);}};
  $('#newroom').onclick=()=>{if(confirmNew())return;};
  $('#home').onclick=()=>{location.hash='';startView();};
  clearInterval(tick);tick=setInterval(renderTime,250);
}
let newArm=0;
function confirmNew(){ /* 실수로 누르지 않게 두 번 눌러야 새 방 */
  if(Date.now()-newArm<3000){store(APP+'-teacher-room',null);teacherView();return true;}
  newArm=Date.now();$('#newroom').textContent='한 번 더 누르면 새 방';setTimeout(()=>{const b=$('#newroom');if(b)b.textContent='새 방';},3000);return false;
}
function setStage(n){roomRef(ROOM).update({stage:n,timer:{min:STAGES[n].tm,left:STAGES[n].tm*60,endAt:0}});}
function renderTime(){
  const el=$('#tm');if(!el)return clearInterval(tick);
  const t=RD.timer||{min:5,left:300,endAt:0};
  const left=t.endAt?Math.max(0,Math.round((t.endAt-Date.now())/1000)):t.left;
  el.textContent=left===0&&t.endAt?'시간 끝!':`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`;
  el.classList.toggle('end',!!t.endAt&&left===0);
  const waitSt=(RD.go||0)<(RD.stage||1);
  $('#go').textContent=t.endAt?'멈춤':waitSt?'▶ 활동 시작':'시작';
  const gs=$('#gostat');if(gs){gs.textContent=waitSt?`학생들은 대기 중이에요. 설명을 마치면 [▶ 활동 시작]을 눌러요.`:`${RD.stage||1}단계 활동이 열려 있어요.`;gs.className='msg '+(waitSt?'bad':'ok');}$('#minus').disabled=$('#plus').disabled=!!t.endAt;
}
const students=()=>{const s=RD.students||{};return Object.keys(s).map(Number).sort((a,b)=>a-b).map(n=>({n,...s[n]}));};
let tvStage=0,tvAll=false,showWrong=false,tvBig=0;
function renderTV(){
  const main=$('#main');if(!main)return;
  const st=RD.stage||1, S=students();
  $('#tsteps').innerHTML=Array.from({length:NST},(_,i)=>i+1).map(n=>`<button data-s="${n}" ${n===st?'aria-current="step"':''}><b>${n}</b> ${STAGES[n].t}</button>`).join('');
  $$('#tsteps button').forEach(b=>b.onclick=()=>setStage(+b.dataset.s));
  const doneIn=x=>!!(x['s'+st]&&x['s'+st].done);
  $('#cnt').textContent=`${S.length}명 · 이 단계 끝 ${S.filter(doneIn).length}명`;
  $('#ppl').innerHTML=S.map(x=>`<span class="${doneIn(x)?'ok':''}">${x.n} ${esc(x.name)}</span>`).join('')||'<span class="muted" style="background:none">아직 아무도 없어요</span>';
  if(tvStage!==st){tvStage=st;tvBig=0;}
  const mid=st===1?`<div class="panel grid"><h2>🧭 하나를 바꾸면, 무엇이 함께 달라질까?</h2>
      <div class="rules"><b>오늘 강원아이로에 쓸 이야기의 조건</b><ul><li>바꾼 부분 1~2문장으로 먼저 밝히기</li><li>처음·가운데·끝, 10문장 이상</li><li>대화 1번 이상</li><li>끝에 바꾼 까닭 1~2문장</li></ul></div>
      <div class="rub">${RUB.map(r=>`<span>${r.n}${r.p?' '+r.p+'점':''}</span>`).join('')}<span>표현·맞춤법 10점</span></div></div>`
    :plansBox(S,st);
  main.innerHTML=`<div id="tvmid">${mid}</div><div id="tvq">${quizBox(S,st)}</div>`;
  $$('[data-big]').forEach(b=>b.onclick=()=>{tvBig=tvBig===+b.dataset.big?0:+b.dataset.big;renderTV();});
  const w=$('#wrongT');if(w)w.onclick=()=>{showWrong=!showWrong;renderTV();};
  const a=$('#allT');if(a)a.onclick=()=>{tvAll=!tvAll;renderTV();};
}
function plansBox(S,st){
  const head=st===2?'📝 계획표 (실시간) · 초록 배지 = 채운 평가 기준':st===3?'🤝 짝 점검: 누가 누구를 점검했나':'✍️ 강원아이로 쓰기: 스스로 점검 진행';
  const cards=S.map(x=>{
    const p=x.plan||{};const big=tvBig===x.n;
    const hints=FIELDS.map(f=>p['hint_'+f.k]||0);
    const fb=Object.values(x.fb||{});
    const s3=x.s3||{}, s4=x.s4||{};
    const info=st===3?`<p style="margin:0">${s3.to?`➡️ ${s3.to}번 점검${s3.sent?' ✓':' 중'}`:'짝 고르는 중'} · 받은 점검 ${fb.length}개</p>${big?fb.map(r=>`<div class="card2"><small>${esc(r.by)}</small>❓ ${esc(r.q)}<br>👍 ${esc(r.good)}</div>`).join(''):''}`
      :st===4?`<p style="margin:0">스스로 점검 ${(s4.ck||[]).length}/${WRITE.length}${s4.done?' · <span class="okc">제출 ✓</span>':''}</p>`:'';
    return `<div class="panel grid ${big?'tvwide':''}"><div class="row" style="justify-content:space-between"><h3>${x.n} ${esc(x.name)}</h3>${rubHTML(p)}</div>
      ${big?`<div class="tvbig2">${planHTML(p)}</div>`:`<p style="margin:0"><b>${esc((p.what||[]).join('·')||'?')}</b> · ${esc(p.to||'아직 바꾼 부분을 안 썼어요')}</p>`}
      ${info}<p class="muted" style="margin:0;font-size:.9rem">${ThinkFirst.summary(hints)} (칸 기준)</p>
      <div class="row"><button class="ghost" data-big="${x.n}">${big?'작게':'크게 보기'}</button></div></div>`;
  }).join('');
  return `<div class="panel grid"><h2>${head}</h2></div><div class="gal2">${cards||'<p class="muted">아직 아무도 없어요.</p>'}</div>`;
}
function quizStats(S,st){
  return ITEMS.map(q=>({q,no:ITEMS.filter(x=>x.st===q.st).indexOf(q)+1})).filter(r=>tvAll||r.q.st===st).map(r=>{
    const done=S.filter(x=>x.ans&&x.ans[r.q.id]!==undefined);
    const miss=done.filter(x=>x.ans[r.q.id]===false);
    const ok=done.length-miss.length;
    return {...r,done:done.length,ok,miss,rate:done.length?Math.round(ok/done.length*100):null};
  });
}
function quizBox(S,st){
  const R=quizStats(S,st).sort((a,b)=>(a.rate??101)-(b.rate??101)||a.q.st-b.q.st||a.no-b.no);
  const btns=`<div class="row"><button class="ghost" id="allT">${tvAll?'이 단계만':'모든 단계 보기'}</button><button class="ghost" id="wrongT">${showWrong?'이름 가리기':'틀린 학생 이름 보기'}</button></div>`;
  if(!R.length)return `<div class="panel grid" id="qstat"><div class="row" style="justify-content:space-between"><h2>문제별 정답률 (${st}단계)</h2>${btns}</div><p class="muted" style="margin:0">이 단계는 쓰기 활동이라 문제가 없어요. [모든 단계 보기]로 1단계 퀴즈 결과를 다시 볼 수 있어요.</p></div>`;
  return `<div class="panel grid" id="qstat"><div class="row" style="justify-content:space-between"><h2>문제별 정답률 ${tvAll?'(모든 단계)':`(${st}단계)`}</h2>${btns}</div>
   <p class="muted" style="margin:0">처음 답한 것이 맞은 비율이에요. 낮은 문제부터 보여요. 다시 골라서 맞힌 학생도 틀린 학생에 들어가요.</p>
   <div class="qrate">${R.map(r=>`<div class="qrow${r.rate!==null&&r.rate<70?' low':''}" data-q="${r.q.id}">
     <div class="qt"><b>${r.q.st}-${r.no}</b> ${esc(r.q.q)}<br><small class="muted cw-ans">정답: ${esc(r.q.a)}</small></div>
     <div class="qb cw-ans"><div class="track"><div style="width:${r.rate||0}%"></div></div><span class="pc">${r.rate===null?'-':r.rate+'%'}</span><small class="muted">${r.ok}/${r.done}명</small></div>
     <div class="qw cw-ans">${r.miss.length?`틀린 학생 <b>${r.miss.length}명</b>${showWrong?`: <span class="who">${r.miss.map(x=>`<span style="white-space:nowrap">${esc(x.n)} ${esc(x.name)}</span>`).join(', ')}</span>`:''}`:'<span class="muted">틀린 학생 없음</span>'}</div></div>`).join('')}</div></div>`;
}

/* ---------- route ---------- */
if(location.hash==='#watch'&&ROOM){$('#sub').textContent='학생 화면 보기 · 선생님 전용';ClassWatch.teacher({db,room:ROOM,solo:true});}
else if(location.hash==='#teacher')teacherView();
else if(ROOM)joinView();
else startView();
