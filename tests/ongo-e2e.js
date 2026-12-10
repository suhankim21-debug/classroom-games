// 옹고집전 바꾸기 설계실 자동 테스트: 교사 화면 1개 + 학생 4명이 실제 Firebase 방에서 1~4단계를 끝까지 해 봐요.
// 실행: node tests/ongo-e2e.js   (다른 주소: URL=http://localhost:8000/ongo/ node tests/ongo-e2e.js)
const { chromium } = require('playwright');
const URL = process.env.URL || 'https://suhankim21-debug.github.io/classroom-games/ongo/';
const SHOTS = process.env.SHOTS || '';
const N = 4;
const problems = [];
const fail = m => { problems.push(m); console.log('❌', m); };
(async () => {
  const browser = await chromium.launch({ proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } : undefined });
  const mk = async (label, w = 1000, h = 900) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    p.on('pageerror', e => fail(`[${label}] JS 오류: ${e.message}`));
    p.on('console', m => { if (m.type() === 'error' && !/favicon|TUNNEL|tunnel via proxy|fonts/.test(m.text())) fail(`[${label}] 콘솔 오류: ${m.text()}`); });
    return p;
  };
  const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true }); };
  const T = await mk('교사', 1400, 900);
  await T.goto(URL + '#teacher');
  await T.waitForSelector('.roomcode', { timeout: 20000 });
  const code = (await T.textContent('.roomcode')).trim();
  console.log('방 번호', code);
  const S = [];
  for (let n = 1; n <= N; n++) {
    const p = await mk('학생' + n, 900, 1200);
    await p.goto(URL + '?room=' + code + '&tfwait=1');
    await p.fill('#cw-name', `${n} 학생${n}`);
    await p.click('#enter');
    S.push(p);
  }
  const cnt = async n => T.waitForFunction(n => /이 단계 끝 (\d+)명/.exec(document.querySelector('#cnt').textContent)?.[1] == n, n, { timeout: 30000 })
    .catch(async () => fail(`끝난 학생 수가 ${n}명이 안 됨: ${await T.textContent('#cnt')}`));
  await S[0].waitForSelector('text=선생님 설명을 들어요', { timeout: 15000 }).catch(() => fail('시작 전 대기 화면이 안 보임'));
  await T.waitForSelector('.cw-ansbtn', { timeout: 10000 }).catch(() => fail('답 가리기 버튼이 없음'));
  if (!(await T.evaluate(() => document.documentElement.classList.contains('cw-hide')))) fail('선생님 화면 답이 처음부터 가려져 있지 않음');
  const go = async () => { await T.click('#go'); await T.waitForTimeout(400); };
  const answer = async (p, list, wrong) => {
    await p.waitForSelector('.opts button:not([disabled])', { timeout: 10000 });
    const qt = (await p.textContent('.q')).trim();
    const it = list.find(x => x.q === qt);
    if (!it) { fail('문제를 찾지 못함: ' + qt); return; }
    for (const b of await p.$$('.opts button')) { const o = await b.getAttribute('data-o'); if (wrong ? o !== it.a : o === it.a) { await b.click(); break; } }
    if (wrong) { await p.waitForTimeout(200); return answer(p, list, false); }
    await p.waitForFunction(q => { const e = document.querySelector('.q'); return !e || e.textContent.trim() !== q; }, qt, { timeout: 8000 }).catch(() => {});
  };
  const Q1 = await T.evaluate(() => QUIZ1), FIELDS = await T.evaluate(() => FIELDS.map(f => f.k));
  // 1단계
  await go();
  await Promise.all(S.map(async (p, k) => { for (let i = 0; i < Q1.length; i++) await answer(p, Q1, k === 0 && i === 1); }));
  await cnt(N);
  await T.click('#wrongT');
  if (!/학생1/.test(await T.textContent('#qstat'))) fail('1단계 틀린 학생 이름이 안 보임');
  await shot(T, 't1');
  // 2단계: 계획표
  await T.click('#tsteps button[data-s="2"]');
  await S[0].waitForSelector('text=선생님 설명을 들어요', { timeout: 10000 }).catch(() => fail('2단계 대기 화면이 안 보임'));
  await go();
  await Promise.all(S.map(async (p, k) => {
    await p.waitForSelector('#fform', { timeout: 10000 });
    await p.click('#what button[data-w="인물"]');
    for (const f of FIELDS) await p.fill('#f-' + f, `학생${k + 1}의 옹고집 계획 ${f} 칸에 쓴 내 생각 문장입니다`);
    await p.click('#fin');
    await p.waitForSelector('#fm.ok', { timeout: 8000 }).catch(() => fail(`학생${k + 1} 계획 저장이 안 됨: ` + 'fm'));
  }));
  await cnt(N);
  await shot(S[0], 's2'); await shot(T, 't2');
  // 예시 베끼기 막기
  // 3단계: 짝 점검 (1↔2, 3↔4)
  await T.click('#tsteps button[data-s="3"]');
  await go();
  await Promise.all(S.map(async (p, k) => {
    const to = k % 2 === 0 ? k + 2 : k;
    await p.waitForSelector(`#pick button[data-n="${to}"]`, { timeout: 10000 });
    await p.click(`#pick button[data-n="${to}"]`);
    await p.waitForSelector('#tplan .plan', { timeout: 10000 });
    if (!new RegExp(`학생${to}의`).test(await p.textContent('#tplan'))) fail(`학생${k + 1}: 짝 계획이 안 보임`);
    await p.check('.chks input[data-c="0"]');
    await p.fill('#q', '그때 옹고집은 왜 그랬을까요?');
    await p.fill('#good', '가짜가 나타나는 장면이 재미있어요');
    await p.click('#send');
    await p.waitForSelector('#fbme .card2', { timeout: 10000 }).catch(() => fail(`학생${k + 1}: 받은 점검이 안 보임`));
  }));
  await cnt(N);
  await shot(S[0], 's3');
  // 4단계
  await T.click('#tsteps button[data-s="4"]');
  await go();
  await Promise.all(S.map(async p => {
    await p.waitForSelector('.chks input', { timeout: 10000 });
    for (const c of await p.$$('.chks input')) await c.check();
    await p.click('#fin');
  }));
  await cnt(N);
  await shot(S[0], 's4'); await shot(T, 't4');
  await browser.close();
  if (problems.length) { console.log(`\n문제 ${problems.length}개`); process.exit(1); }
  console.log('\n✅ 모두 통과');
})().catch(e => { console.error(e); process.exit(1); });
