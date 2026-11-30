// 디지털 공책 자동 테스트: 교사 화면 + 학생 2명. 대기 → 시작 → 쓰기 → 저장 → 다시 열어도 남아 있는지 → 선생님 화면에 보이는지.
// 실행: node tests/note-e2e.js   (다른 주소: URL=http://localhost:8000/note/ node tests/note-e2e.js)
// 테스트 학생은 91·92번을 쓰고 끝나면 지워요(진짜 학생 공책과 겹치지 않게).
const { chromium } = require('playwright');
const URL = process.env.URL || 'https://suhankim21-debug.github.io/classroom-games/note/';
const SHOTS = process.env.SHOTS || '';
const problems = [];
const fail = m => { problems.push(m); console.log('❌', m); };
(async () => {
  const browser = await chromium.launch({ proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } : undefined });
  const mk = async (label, w = 1000, h = 900) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    await ctx.addInitScript(() => { try { Object.keys(localStorage).filter(k => k.startsWith('firebase:host')).forEach(k => localStorage.removeItem(k)); } catch (e) {} });
    const p = await ctx.newPage();
    p.on('pageerror', e => fail(`[${label}] JS 오류: ${e.message}`));
    p.on('console', m => { if (m.type() === 'error' && !/favicon|TUNNEL|tunnel via proxy|fonts/.test(m.text())) fail(`[${label}] 콘솔 오류: ${m.text()}`); });
    return p;
  };
  const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true }); };
  const T = await mk('교사', 1400, 900);
  await T.goto(URL + '?set=mail7#teacher');
  await T.waitForSelector('.roomcode', { timeout: 20000 });
  const code = (await T.textContent('.roomcode')).trim();
  console.log('방 번호', code);
  if (!(await T.evaluate(() => document.documentElement.classList.contains('cw-hide')))) fail('모범 정리(답)가 처음부터 가려져 있지 않음');
  const S = [];
  for (const n of [91, 92]) {
    const p = await mk('학생' + n, 820, 1180);
    await p.goto(URL + '?room=' + code);
    await p.fill('#cw-num', String(n));
    await p.fill('#cw-name', '테스트' + n);
    await p.click('#enter');
    S.push(p);
  }
  await S[0].waitForSelector('.cw-wait', { timeout: 15000 }).catch(() => fail('시작 전 대기 화면이 안 보임'));
  await shot(S[0], 'wait');
  await T.click('.cw-go');
  await S[0].waitForSelector('.cw-wait', { state: 'detached', timeout: 10000 }).catch(() => fail('시작 뒤에도 대기 화면이 남아 있음'));
  await S[0].waitForSelector('#f-e1', { timeout: 15000 });
  await S[0].fill('#f-e1', '무엇을 부탁하는지 한눈에 보이게');
  await S[0].fill('#f-e5', '날짜 후보를 드려서 고르시게');
  await S[1].waitForSelector('#f-e1', { timeout: 15000 });
  await S[1].fill('#f-e2', '학교 학년 이름');
  await S[0].waitForSelector('#sv.ok', { timeout: 10000 }).catch(() => fail('저장됨 표시가 안 뜸'));
  await shot(S[0], 'write');
  // 다시 열어도 남아 있는지
  await S[0].waitForSelector('#f-e1', { timeout: 15000 });
  await S[0].waitForSelector('#f-e1', { timeout: 30000 }).catch(async e => { await S[0].screenshot({ path: '/tmp/claude-0/shots/reload.png' }); console.log(await S[0].textContent('body')); throw e; });
  if ((await S[0].inputValue('#f-e1')) !== '무엇을 부탁하는지 한눈에 보이게') fail('다시 열었을 때 쓴 글이 사라짐');
  // 다 썼어요(빈칸 있으면 두 번)
  await S[0].click('#done'); await S[0].click('#done');
  // 선생님 화면
  await T.waitForFunction(() => /날짜 후보를 드려서/.test(document.querySelector('#main').textContent), null, { timeout: 10000 }).catch(() => fail('선생님 화면에 학생 글이 안 보임'));
  await T.waitForFunction(() => /다 씀 1명/.test(document.querySelector('#cnt').textContent), null, { timeout: 10000 }).catch(async () => fail('다 씀 표시 안 됨: ' + await T.textContent('#cnt')));
  await T.click('[data-v=item]');
  await T.selectOption('#itemSel', 'e2');
  if (!/학교 학년 이름/.test(await T.textContent('#main'))) fail('칸별로 보기에 글이 안 보임');
  await shot(T, 'teacher');
  // 내 공책
  await S[1].click('#mine');
  await S[1].waitForSelector('text=테스트92의 공책', { timeout: 10000 }).catch(() => fail('내 공책 화면이 안 열림'));
  if (!/학교 학년 이름/.test(await S[1].textContent('#app'))) fail('내 공책에 지난 기록이 안 보임');
  // 같은 번호 다른 이름은 막기
  const X = await mk('가짜', 820, 1000);
  await X.goto(URL + '?room=' + code);
  await X.fill('#cw-num', '91'); await X.fill('#cw-name', '다른사람'); await X.click('#enter');
  await X.waitForFunction(() => /이름으로 쓰여 있어요/.test(document.querySelector('#jm').textContent), null, { timeout: 10000 }).catch(() => fail('같은 번호 다른 이름을 막지 않음'));
  // 단어 중간 줄바꿈 금지
  if ((await T.evaluate(() => getComputedStyle(document.documentElement).wordBreak)) !== 'keep-all') fail('word-break: keep-all 아님');
  // 정리
  await T.evaluate(async () => { await firebase.database().ref('rooms/notebook-6/mail7/91').remove(); await firebase.database().ref('rooms/notebook-6/mail7/92').remove(); });
  await browser.close();
  if (problems.length) { console.log(`\n문제 ${problems.length}개`); process.exit(1); }
  console.log('✅ 디지털 공책 테스트 통과');
})().catch(e => { console.error(e); process.exit(1); });
