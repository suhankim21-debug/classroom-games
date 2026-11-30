/* 디지털 공책: 공책에 쓰던 정리를 태블릿에 쓰고, 쓴 글은 계속 저장돼요.
   - 학생: 방 번호 + "번호 이름" → 선생님이 ▶ 학생 활동 시작을 누르면 공책이 열려요. 쓰는 대로 저장(0.7초 뒤).
     📒 내 공책: 지금까지 쓴 모든 쪽을 다시 봐요. 🔁 다른 사람: 태블릿 하나를 짝과 나눠 쓸 때.
   - 선생님(#teacher): QR·방 번호, 학생별/칸별로 쓴 글 보기, 모범 정리(답 가리기), CSV로 기록 내려받기.
   - 저장 위치: 공책 rooms/notebook-6/<쪽>/<번호> (방과 따로라 방을 새로 만들어도 남아요), 방 rooms/<방> (참여·대기). */
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCSSwT67k7lXoYDz4qsmHHDRXUqTS0Zh14",
  authDomain: "classroom-games-7ae7d.firebaseapp.com",
  databaseURL: "https://classroom-games-7ae7d-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "classroom-games-7ae7d",
  storageBucket: "classroom-games-7ae7d.firebasestorage.app",
  messagingSenderId: "433158756735",
  appId: "1:433158756735:web:254d9b0b2e36502b4de24a"
};
const APP='note';
const SETS=window.NOTE_SETS, SET_KEYS=Object.keys(SETS);
const $=(s,el=document)=>el.querySelector(s), $$=(s,el=document)=>[...el.querySelectorAll(s)];
const app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v));}catch(e){return null;}}
function withTimeout(pr,ms=10000){return Promise.race([pr,new Promise((_,rej)=>setTimeout(()=>rej(new Error('TIMEOUT')),ms))]);}
function showError(e){
  const m=String(e&&(e.code||e.message)||e);
  let why='알 수 없는 오류가 났어요.';
  if(/permission/i.test(m)) why='Firebase 데이터베이스의 <b>규칙</b>이 막고 있어요.';
  else if(/TIMEOUT/.test(m)) why='Firebase 서버에 10초 동안 연결되지 않았어요. 학교 인터넷을 확인해 주세요.';
  $('#sub').textContent='연결 문제';
  app.innerHTML=`<div class="panel grid"><h2 style="color:var(--bad)">서버에 연결하지 못했어요</h2><p>${why}</p><p class="muted">오류 내용: <code>${esc(m)}</code></p><div class="row"><button id="retry">다시 시도</button></div></div>`;
  $('#retry').onclick=()=>location.reload();
}
window.addEventListener('unhandledrejection',ev=>showError(ev.reason));
firebase.initializeApp(FIREBASE_CONFIG);
const db=firebase.database();
const TS=()=>firebase.database.ServerValue.TIMESTAMP;
const roomRef=c=>db.ref('rooms/'+c);
const BOOK=db.ref('rooms/notebook-6');
const pageRef=(set,num)=>BOOK.child(set+'/'+num);
const params=new URLSearchParams(location.search);
let ROOM=params.get('room')||'';
let offs=[];const clearOffs=()=>{offs.forEach(f=>f());offs=[];};
function listen(ref,cb){const h=ref.on('value',cb);const off=()=>ref.off('value',h);offs.push(off);return off;}
const setOf=k=>SETS[k]||SETS[SET_KEYS[0]];
const filledN=(set,a)=>setOf(set).items.filter(it=>a&&String(a[it.k]||'').trim()).length;
const when=t=>{if(!t)return '';const d=new Date(t);return `${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`;};

function startView(){
  clearOffs();ClassWatch.teacherStop();ClassWatch.stop();
  $('#sub').textContent='공책 대신 태블릿에 쓰고, 언제든 다시 봐요';
  app.innerHTML=`<section class="hero"><div class="grid"><h1>디지털<br>공책</h1>
    <p>교과서나 공책에 적던 정리를 태블릿에 써요. 쓴 글은 자동으로 저장되어 다음 시간에도 다시 볼 수 있어요.</p></div>
    <div class="panel grid"><h2>오늘의 쪽</h2><p style="margin:0">${esc(setOf(params.get('set')).title)}</p><p class="muted" style="margin:0">${esc(setOf(params.get('set')).sub)}</p></div></section>
    <div class="choose"><button id="goStu">학생으로 참여하기</button><button class="ghost" id="goTv">선생님 화면 (TV)</button></div>`;
  $('#goStu').onclick=joinView;
  $('#goTv').onclick=()=>{location.hash='teacher';teacherView();};
}

/* ---------- student ---------- */
let me=null;
function parseName(s){const m=String(s).trim().match(/^(\d{1,2})\s*[번.]?\s*(.+)$/);return m?{num:+m[1],name:m[2].trim()}:null;}
function joinView(){
  clearOffs();
  const saved=store(APP+'-student');
  if(saved&&ROOM&&saved.room===ROOM){me=saved;return enterRoom();}
  $('#sub').textContent='학생 화면';
  ClassWatch.student({db,room:ROOM,root:app,gate:true});ClassWatch.step('들어가기');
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
      const rs=await withTimeout(roomRef(code).once("value"));
      if(!rs.exists()||!rs.child('open').exists()){$('#jm').textContent='방 번호를 다시 확인해요.';return chk();}
      // 같은 번호로 다른 이름이 이미 공책을 썼다면 막아요 (남의 공책을 덮어쓰지 않게)
      for(const k of SET_KEYS){
        const n=(await withTimeout(pageRef(k,p.num).child('name').once("value"))).val();
        if(n&&n!==p.name){$('#jm').textContent=`${p.num}번 공책은 "${n}" 이름으로 쓰여 있어요. 번호와 이름을 확인해요.`;return chk();}
      }
      await withTimeout(roomRef(code).child('students/'+p.num).update({name:p.name,at:Date.now()}));
    }catch(e){$('#jm').textContent='연결 문제: '+(e.code||e.message);return chk();}
    ROOM=code;me={room:code,num:p.num,name:p.name};store(APP+'-student',me);
    history.replaceState(null,'','?room='+code);
    enterRoom();
  };
}
let curSet='',saveT=0,pending={};
function enterRoom(){
  clearOffs();
  ClassWatch.student({db,room:me.room,root:app,gate:true});ClassWatch.who(me.num,me.name);
  $('#sub').textContent=`${me.num}번 ${me.name}`;
  app.innerHTML='<div class="panel"><h2>공책을 펴는 중…</h2></div>';
  curSet='';
  listen(roomRef(me.room).child('set'),s=>{const k=SETS[s.val()]?s.val():SET_KEYS[0];if(k!==curSet){flush();curSet=k;pageView();}});
}
async function pageView(){
  const S=setOf(curSet), set=curSet;
  ClassWatch.step('공책 쓰기');
  let P={};
  try{P=(await withTimeout(pageRef(set,me.num).once("value"))).val()||{};}catch(e){return showError(e);}
  if(set!==curSet)return;
  const A=P.a||{};
  app.innerHTML=`<div class="grid" style="max-width:820px;margin:0 auto">
   <div class="panel grid"><div class="row" style="justify-content:space-between"><h2>📒 ${esc(S.title)}</h2><span class="saved" id="sv" data-cw-ignore>${P.at?'저장됨 ✓ '+when(P.at):'아직 안 썼어요'}</span></div>
    <p class="muted" style="margin:0">${esc(S.sub)}</p><p style="margin:0">${esc(S.guide)}</p></div>
   <div class="page">${S.items.map(it=>`<div class="item${String(A[it.k]||'').trim()?' ok':''}" data-k="${it.k}"><label for="f-${it.k}">${esc(it.t)}<small>${esc(it.p)}</small></label><textarea id="f-${it.k}" data-k="${it.k}" rows="2" placeholder="여기에 써요">${esc(A[it.k]||'')}</textarea></div>`).join('')}</div>
   <div class="msg" id="pm" role="status"></div>
   <div class="row"><button id="done">${P.done?'다 썼어요 ✓ (고쳐도 돼요)':'다 썼어요 ✓'}</button><button class="ghost" id="mine">📒 내 공책 (지난 기록)</button><button class="ghost" id="swap">🔁 다른 사람으로 바꾸기</button></div></div>`;
  $$('textarea[data-k]').forEach(t=>t.oninput=()=>{pending[t.dataset.k]=t.value;t.closest('.item').classList.toggle('ok',!!t.value.trim());mark('쓰는 중…','');clearTimeout(saveT);saveT=setTimeout(flush,700);});
  $('#done').onclick=async()=>{
    flush();
    const n=S.items.filter(it=>$('#f-'+it.k).value.trim()).length;
    if(n<S.items.length){$('#pm').className='msg bad';$('#pm').textContent=`아직 빈 칸이 ${S.items.length-n}개 있어요. 그래도 괜찮으면 한 번 더 눌러요.`;if(!$('#done').dataset.arm){$('#done').dataset.arm=1;return;}}
    await pageRef(set,me.num).update({name:me.name,done:Date.now()});
    $('#done').textContent='다 썼어요 ✓ (고쳐도 돼요)';$('#pm').className='msg ok';$('#pm').textContent='선생님 화면에 다 썼다고 표시됐어요. 친구와 바꿔 읽어 봐요.';
  };
  $('#mine').onclick=()=>{flush();mineView();};
  $('#swap').onclick=()=>{flush();store(APP+'-student',null);me=null;ClassWatch.stop();joinView();};
}
function mark(t,c){const e=$('#sv');if(e){e.textContent=t;e.className='saved '+c;}}
function flush(){
  clearTimeout(saveT);
  if(!me||!curSet||!Object.keys(pending).length)return;
  const up={name:me.name,at:TS()};Object.entries(pending).forEach(([k,v])=>up['a/'+k]=v);pending={};
  const set=curSet;
  pageRef(set,me.num).update(up).then(()=>{if(set===curSet)mark('저장됨 ✓ '+when(Date.now()),'ok');}).catch(e=>mark('저장 안 됨! 인터넷 확인 ('+(e.code||e.message)+')','bad'));
}
async function mineView(){
  ClassWatch.step('내 공책 보기');
  app.innerHTML='<div class="panel"><h2>내 공책을 찾는 중…</h2></div>';
  const rows=[];
  try{for(const k of SET_KEYS){const v=(await withTimeout(pageRef(k,me.num).once("value"))).val();if(v&&v.a)rows.push([k,v]);}}catch(e){return showError(e);}
  rows.sort((a,b)=>(b[1].at||0)-(a[1].at||0));
  app.innerHTML=`<div class="grid" style="max-width:820px;margin:0 auto"><div class="panel row" style="justify-content:space-between"><h2>📒 ${esc(me.name)}의 공책</h2><button id="back">← 오늘 쪽으로</button></div>
   <div class="sets">${rows.map(([k,v])=>`<div class="panel grid"><h3>${esc(setOf(k).title)} <small class="muted">${when(v.at)}</small></h3><p class="muted" style="margin:0">${esc(setOf(k).sub)}</p>
     <div class="byitem">${setOf(k).items.map(it=>`<div><b>${esc(it.t)}</b>${esc(v.a[it.k]||'(비어 있어요)')}</div>`).join('')}</div></div>`).join('')||'<div class="panel">아직 쓴 공책이 없어요.</div>'}</div></div>`;
  $('#back').onclick=pageView;
}

/* ---------- teacher ---------- */
let RD={},PAGES={},view='stu',pick='';
async function teacherView(){
  clearOffs();
  $('#sub').textContent='선생님 화면 · 연결 중';
  app.innerHTML='<div class="panel grid" style="text-align:center"><h2>방을 만드는 중이에요…</h2></div>';
  let code=store(APP+'-teacher-room');
  const want=SETS[params.get('set')]?params.get('set'):null;
  try{
    if(!code||!(await withTimeout(roomRef(code).child('open').once("value"))).exists()){
      code=String(Math.floor(1000+Math.random()*9000));
      await withTimeout(roomRef(code).set({open:Date.now(),app:APP,set:want||SET_KEYS[0],go:false}));
      store(APP+'-teacher-room',code);
    }else await withTimeout(roomRef(code).update(want?{set:want,go:false}:{go:false}));
  }catch(e){return showError(e);}
  ROOM=code;
  ClassWatch.teacher({db,room:code,gate:true});
  const url=location.origin+location.pathname+'?room='+code;
  $('#sub').textContent='선생님 화면 · TV에 띄워 주세요';
  app.innerHTML=`<div class="tv">
   <div class="grid">
    <div class="panel qr"><h2>태블릿으로 접속</h2><div id="qrbox"></div><div>방 번호 <span class="roomcode">${code}</span></div><p class="muted" style="word-break:break-all;font-size:.75rem;margin:0">${esc(url)}</p></div>
    <div class="panel grid"><h2>공책 쪽</h2><select id="setSel" aria-label="공책 쪽 고르기">${SET_KEYS.map(k=>`<option value="${k}">${esc(SETS[k].title)}</option>`).join('')}</select>
     <div class="msg" id="gostat" role="status" style="font-size:1rem"></div></div>
    <div class="panel grid"><div class="row" style="justify-content:space-between"><h2>참여</h2><span class="muted" id="cnt"></span></div><div class="people" id="ppl"></div></div>
    <div class="row"><button class="ghost" id="csv">⬇ 기록 내려받기 (CSV)</button><button class="ghost" id="newroom">새 방</button><button class="ghost" id="home">처음으로</button></div>
   </div>
   <div class="grid" id="main"></div></div>`;
  if(window.QRCode){try{new QRCode($('#qrbox'),{text:url,width:200,height:200,correctLevel:QRCode.CorrectLevel.M});}catch(e){}}
  let pOff=null,pSet='';
  listen(roomRef(code),s=>{RD=s.val()||{};const k=SETS[RD.set]?RD.set:SET_KEYS[0];
    if(k!==pSet){pSet=k;pick='';$('#setSel').value=k;pOff&&pOff();PAGES={};pOff=listen(BOOK.child(k),p=>{PAGES=p.val()||{};renderTV();});}
    renderTV();});
  $('#setSel').onchange=e=>roomRef(code).update({set:e.target.value});
  $('#csv').onclick=downloadCSV;
  let arm=0;
  $('#newroom').onclick=()=>{if(Date.now()-arm<3000){store(APP+'-teacher-room',null);teacherView();}else{arm=Date.now();$('#newroom').textContent='한 번 더 누르면 새 방';setTimeout(()=>{const b=$('#newroom');if(b)b.textContent='새 방';},3000);}};
  $('#home').onclick=()=>{location.hash='';startView();};
}
function rows(){
  const R={},inRoom=RD.students||{};
  Object.entries(PAGES).forEach(([n,v])=>R[n]={n:+n,name:v.name,p:v});
  Object.entries(inRoom).forEach(([n,v])=>{R[n]=R[n]||{n:+n,name:v.name,p:{}};R[n].here=true;});
  return Object.values(R).sort((a,b)=>a.n-b.n);
}
function renderTV(){
  const main=$('#main');if(!main)return;
  const k=SETS[RD.set]?RD.set:SET_KEYS[0], S=SETS[k], L=rows(), here=L.filter(x=>x.here);
  const gs=$('#gostat');if(gs){const go=RD.go===true;gs.className='msg '+(go?'ok':'bad');gs.textContent=go?'학생 공책이 열려 있어요.':'학생들은 대기 중이에요. 설명을 마치면 오른쪽 아래 [▶ 학생 활동 시작]을 눌러요.';}
  $('#cnt').textContent=`지금 ${here.length}명 · 다 씀 ${L.filter(x=>x.p.done).length}명`;
  $('#ppl').innerHTML=here.map(x=>`<span class="${x.p.done?'ok':''}">${x.n} ${esc(x.name)} · ${filledN(k,x.p.a)}/${S.items.length}</span>`).join('')||'<span class="muted" style="background:none">아직 아무도 없어요</span>';
  const tabs=`<div class="row"><div class="seg"><button data-v="stu" aria-pressed="${view==='stu'}">학생별로 보기</button><button data-v="item" aria-pressed="${view==='item'}">칸별로 보기</button></div>
    ${view==='item'?`<select id="itemSel" aria-label="칸 고르기">${S.items.map(it=>`<option value="${it.k}" ${it.k===(pick||S.items[0].k)?'selected':''}>${esc(it.t)}</option>`).join('')}</select>`:''}</div>`;
  let body;
  if(view==='item'){
    const it=S.items.find(x=>x.k===pick)||S.items[0];
    const w=L.filter(x=>x.p.a&&String(x.p.a[it.k]||'').trim());
    body=`<div class="panel grid"><h2>${esc(it.t)} <small class="muted" style="font-size:1rem">${w.length}명 씀</small></h2><div class="byitem">${w.map(x=>`<div><b>${x.n} ${esc(x.name)}</b>${esc(x.p.a[it.k])}</div>`).join('')||'<p class="muted">아직 쓴 학생이 없어요.</p>'}</div></div>`;
  }else{
    body=`<div class="cards">${L.map(x=>`<div class="ncard${x.p.done?' done':''}"><h3><span>${x.n} ${esc(x.name)}</span><small class="muted">${filledN(k,x.p.a)}/${S.items.length}${x.p.done?' ✓':''}</small></h3>
      <dl>${S.items.map(it=>{const v=String((x.p.a||{})[it.k]||'').trim();return `<dt>${esc(it.t)}</dt><dd class="${v?'':'empty'}">${v?esc(v):'—'}</dd>`;}).join('')}</dl><small class="muted">${x.p.at?'마지막 저장 '+when(x.p.at):''}</small></div>`).join('')||'<div class="panel">아직 쓴 공책이 없어요.</div>'}</div>`;
  }
  main.innerHTML=`<div class="panel grid"><h2>📒 ${esc(S.title)}</h2><p class="muted" style="margin:0">${esc(S.sub)}</p>
    <div class="ans cw-ans"><b>모범 정리</b><ol>${S.items.map(it=>`<li><b>${esc(it.t)}</b> ${esc(it.ans)}</li>`).join('')}</ol></div>${tabs}</div>${body}`;
  $$('[data-v]').forEach(b=>b.onclick=()=>{view=b.dataset.v;renderTV();});
  const is=$('#itemSel');if(is)is.onchange=e=>{pick=e.target.value;renderTV();};
}
function downloadCSV(){
  const k=SETS[RD.set]?RD.set:SET_KEYS[0], S=SETS[k];
  const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
  const lines=[['번호','이름',...S.items.map(it=>it.t),'다 씀','마지막 저장'].map(q).join(',')]
    .concat(rows().map(x=>[x.n,x.name,...S.items.map(it=>(x.p.a||{})[it.k]||''),x.p.done?'O':'',x.p.at?new Date(x.p.at).toLocaleString('ko-KR'):''].map(q).join(',')));
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+lines.join('\r\n')],{type:'text/csv'}));a.download=`공책_${S.title}.csv`;a.click();
}

/* ---------- route ---------- */
if(location.hash==='#watch'&&ROOM){$('#sub').textContent='학생 화면 보기 · 선생님 전용';ClassWatch.teacher({db,room:ROOM,solo:true});}
else if(location.hash==='#teacher')teacherView();
else if(ROOM)joinView();
else startView();
