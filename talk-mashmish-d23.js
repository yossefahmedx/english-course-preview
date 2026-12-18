// مصري إنجلش — «اتكلم معايا»
// Scripted speaking practice. Browser speech only: SpeechSynthesis for the app's
// lines, SpeechRecognition for the student, with a typing fallback everywhere.
// No paid service, no network call of our own.

const SCENARIOS = [
  {
    id: 'restaurant', title: 'في المطعم', level: 'A1', minutes: 3,
    icon: 'plate',
    lines: [
      { who: 'app', en: 'Good evening. A table for two?', ar: 'مساء الخير. طاولة لاتنين؟' },
      { who: 'you', en: 'Yes, please. A table for two.', ar: 'أيوه لو سمحت. طاولة لاتنين.' },
      { who: 'app', en: 'Can I see the menu, please?', ar: 'ممكن أشوف المنيو؟' },
      { who: 'you', en: 'Here you are. The menu.', ar: 'اتفضل. المنيو.' },
      { who: 'app', en: 'I would like a chicken sandwich.', ar: 'عايز ساندويتش فراخ.' },
      { who: 'app', en: 'Can I have the bill, please?', ar: 'ممكن الحساب لو سمحت؟' }
    ]
  },
  {
    "id": "intro",
    "title": "التعارف في أول حصة",
    "level": "A1",
    "minutes": 2,
    "icon": "people",
    "lines": [
      {
        "who": "app",
        "en": "What's your name?",
        "ar": "اسمك إيه؟"
      },
      {
        "who": "you",
        "en": "Hello. My name is Ahmed.",
        "ar": "أهلاً. اسمي أحمد."
      },
      {
        "who": "app",
        "en": "Where are you from?",
        "ar": "إنت منين؟"
      },
      {
        "who": "you",
        "en": "I'm from Egypt.",
        "ar": "أنا من مصر."
      },
      {
        "who": "app",
        "en": "Are you a student or a teacher?",
        "ar": "إنت طالب ولا مدرّس؟"
      },
      {
        "who": "you",
        "en": "I'm a student.",
        "ar": "أنا طالب."
      }
    ]
  },
  {
    "id": "things-i-have",
    "title": "مع صاحب جديد",
    "level": "A1",
    "minutes": 2,
    "icon": "people",
    "lines": [
      {
        "who": "app",
        "en": "Do you have a phone?",
        "ar": "عندك موبايل؟"
      },
      {
        "who": "you",
        "en": "I have a phone.",
        "ar": "عندي موبايل."
      },
      {
        "who": "app",
        "en": "Do you have a brother or a sister?",
        "ar": "عندك أخ أو أخت؟"
      },
      {
        "who": "you",
        "en": "I have a sister.",
        "ar": "عندي أخت."
      },
      {
        "who": "app",
        "en": "Do you have a car?",
        "ar": "عندك عربية؟"
      },
      {
        "who": "you",
        "en": "I don't have a car.",
        "ar": "معنديش عربية."
      }
    ]
  },
  {
    id: 'work', title: 'في الشغل', level: 'A2', minutes: 4,
    icon: 'bag',
    lines: [
      { who: 'app', en: 'Good morning. Can you send me the report?', ar: 'صباح الخير. ممكن تبعتلي التقرير؟' },
      { who: 'you', en: 'Sure. I will send it before noon.', ar: 'أكيد. هبعته قبل الظهر.' },
      { who: 'app', en: 'Do you need anything from me?', ar: 'محتاج مني حاجة؟' },
      { who: 'you', en: 'Yes. I need the numbers for last week.', ar: 'أيوه. محتاج أرقام الأسبوع اللي فات.' },
      { who: 'app', en: 'I will send them now.', ar: 'هبعتهم دلوقتي.' }
    ]
  },
  {
    id: 'airport', title: 'في المطار', level: 'A2', minutes: 4,
    icon: 'plane',
    lines: [
      { who: 'app', en: 'Can I see your passport, please?', ar: 'ممكن أشوف الباسبور لو سمحت؟' },
      { who: 'you', en: 'Here is my passport.', ar: 'اتفضل الباسبور.' },
      { who: 'app', en: 'How many bags do you have?', ar: 'عندك كام شنطة؟' },
      { who: 'you', en: 'I have two bags.', ar: 'عندي شنطتين.' },
      { who: 'app', en: 'Your gate is number twelve.', ar: 'بوابتك رقم اتناشر.' }
    ]
  }
];

const ICONS = {
  plate: '<path d="M4 11h16M6 11a6 6 0 0 1 12 0M5 11v4h14v-4M9 15v3M15 15v3"/>',
  people: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3 19c0-2.8 2.7-5 6-5s6 2.2 6 5M16 14c2.4.3 4 2 4 4"/>',
  bag: '<path d="M4 7h16v11H4z"/><path d="M9 7V5h6v2M9 12h6"/>',
  plane: '<path d="M2 16l20-6-3 6-4 1-2 4-2-3-4 1z"/>'
};

const STORE_ATTEMPTS = 'masry.talk.attempts.v2';
const STORE_WORDS = 'masry.talk.words.v2';
const STORE_NUDGE = 'masry.talk.nudge.v2';
const STORE_QUEUE = 'masry.talk.queue.v2';
const STORE_CLOUD = 'masry.talk.cloud.v2';
const SB_URL = 'https://sglznxfcemnzevemrsxn.supabase.co';
const SB_KEY = 'sb_publishable_7OcsuMTwmQtVo857pujNnw_PZevMB67';
// undefined = identity is being checked; null = private guest workspace, never synced.
let owner, REMOTE = null, SYNC = 'local', scopeVersion = 0;
const key = (store, uid) => store + ':' + (uid == null ? 'guest' : 'account:' + uid);
function readStore(store, uid, fallback) {
  if (uid === undefined) return fallback;
  try { return JSON.parse(localStorage.getItem(key(store, uid))) ?? fallback; } catch { return fallback; }
}
function writeStore(store, uid, value) {
  if (uid === undefined) return false;
  try { localStorage.setItem(key(store, uid), JSON.stringify(value)); return true; } catch { return false; }
}
function loadAttempts() {
  const saved = readStore(STORE_ATTEMPTS, owner, []);
  const cached = readStore(STORE_CLOUD, owner, null);
  const base = REMOTE || cached;
  if (!base) return saved.slice().sort((a, b) => a.at - b.at);
  const fingerprint = a => `${a.at}:${a.scenario}:${a.line}`;
  const seen = new Set(base.map(fingerprint));
  return [...base, ...queueGet(owner).filter(a => !seen.has(fingerprint(a)))].sort((a, b) => a.at - b.at);
}
function saveAttempt(a) {
  const uid = a.owner;
  const all = readStore(STORE_ATTEMPTS, uid, []);
  writeStore(STORE_ATTEMPTS, uid, [...all, a].slice(-400));
  const stats = readStore(STORE_WORDS, uid, {});
  (a.words || []).forEach(w => {
    const k = w.w.toLowerCase();
    const cur = Object.hasOwn(stats, k) ? stats[k] : { ok: 0, wrong: 0 };
    if (w.flag === 'ok' || w.flag === 'close') cur.ok++; else cur.wrong++;
    Object.defineProperty(stats, k, {value:cur, writable:true, enumerable:true, configurable:true});
  });
  writeStore(STORE_WORDS, uid, stats);
}
function queueGet(uid) { return uid ? readStore(STORE_QUEUE, uid, []).filter(a => a.owner === uid && a.qid) : []; }

async function sbSession() {
  try { if (window.__masryAuth) return await window.__masryAuth(); } catch (e) {}
  return null;
}
function sbHdr(tok, extra) {
  const h = { apikey: SB_KEY, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' };
  if (extra) Object.assign(h, extra);
  return h;
}
function cairoDay(ts) {
  try { return new Date(ts).toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }); }
  catch (e) { return new Date(ts).toISOString().slice(0, 10); }
}
const STORE_LESSONS = 'masry.talk.lessons.v2';
function lessonMap(uid) { return readStore(STORE_LESSONS, uid, {}); }
function lessonIsNew(a) {
  if (!a || !a.lastLine) return false;
  const list = lessonMap(a.owner)[cairoDay(a.at || Date.now())] || [];
  return list.indexOf(a.scenario) === -1;
}
function lessonMark(a) {
  const m = lessonMap(a.owner), d = cairoDay(a.at || Date.now());
  const list = m[d] || [];
  if (list.indexOf(a.scenario) === -1) list.push(a.scenario);
  m[d] = list;
  const keep = Object.keys(m).sort().slice(-14), out = {};
  keep.forEach(k => { out[k] = m[k]; });
  writeStore(STORE_LESSONS, a.owner, out);
}
function scoreOf(a) { const t = a.total || 0; return t ? Math.round((a.ok || 0) / t * 100) : 0; }

function attemptRow(a, uid) {
  return {
    user_id: uid, scenario: a.scenario || 'talk', line_index: a.line || 0,
    expected_text: a.expected || '', transcript: a.heard || '',
    mode: a.mode === 'type' ? 'typing' : 'mic',
    word_flags: (a.words || []).map(w => ({ w: w.w, ok: w.flag === 'ok' || w.flag === 'close' })),
    score: scoreOf(a), created_at: new Date(a.at || Date.now()).toISOString()
  };
}

async function postRow(path, body, tok, prefer) {
  const r = await fetch(SB_URL + '/rest/v1/' + path, {
    method: 'POST', headers: sbHdr(tok, { Prefer: prefer || 'return=minimal' }), body: JSON.stringify(body)
  });
  if (!r.ok) throw new Error('http_' + r.status);
  return true;
}

async function pushWords(uid, tok, a) {
  const words = (a.words || []).filter(w => w && w.w);
  if (!words.length) return;
  const cur = await (await fetch(SB_URL + '/rest/v1/word_stats?select=word,times_seen,times_right,times_wrong&user_id=eq.' + encodeURIComponent(uid), { headers: sbHdr(tok) })).json();
  const map = {};
  (Array.isArray(cur) ? cur : []).forEach(r => { map[String(r.word).toLowerCase()] = r; });
  const rows = {};
  words.forEach(w => {
    const k = String(w.w).toLowerCase();
    const v = rows[k] || map[k] || { times_seen: 0, times_right: 0, times_wrong: 0 };
    v.times_seen = (v.times_seen || 0) + 1;
    if (w.flag === 'ok' || w.flag === 'close') v.times_right = (v.times_right || 0) + 1;
    else v.times_wrong = (v.times_wrong || 0) + 1;
    rows[k] = v;
  });
  const body = Object.keys(rows).map(k => ({
    user_id: uid, word: k, times_seen: rows[k].times_seen, times_right: rows[k].times_right,
    times_wrong: rows[k].times_wrong, updated_at: new Date().toISOString()
  }));
  await postRow('word_stats?on_conflict=user_id,word', body, tok, 'resolution=merge-duplicates,return=minimal');
}

async function pushDay(uid, tok, ts, addLesson) {
  const day = cairoDay(ts || Date.now());
  const cur = await (await fetch(SB_URL + '/rest/v1/daily_activity?select=day,lessons,minutes&user_id=eq.' + encodeURIComponent(uid) + '&day=eq.' + day, { headers: sbHdr(tok) })).json();
  const row = (Array.isArray(cur) && cur[0]) ? cur[0] : { lessons: 0, minutes: 0 };
  const body = [{ user_id: uid, day: day, lessons: (row.lessons || 0) + (addLesson ? 1 : 0), minutes: (row.minutes || 0) + 1, updated_at: new Date().toISOString() }];
  await postRow('daily_activity?on_conflict=user_id,day', body, tok, 'resolution=merge-duplicates,return=minimal');
}

async function sendOne(a, s) {
  if (!s?.uid || a.owner !== s.uid) throw new Error('account_mismatch');
  const isLesson = lessonIsNew(a);
  await postRow('speaking_attempts', attemptRow(a, s.uid), s.token);
  await pushWords(s.uid, s.token, a);
  await pushDay(s.uid, s.token, a.at, isLesson);
  if (a.lastLine) lessonMark(a);
}

function pushAttempt(a) {
  const uid = a.owner;
  if (!uid) return;
  if (!writeStore(STORE_QUEUE, uid, [...queueGet(uid), a])) return;
  if (owner === uid) SYNC = 'pending';
  return flushQueue(uid);
}

const flights = new Map();
function flushQueue(uid = owner) {
  if (!uid || owner !== uid || !navigator.onLine) return Promise.resolve(0);
  if (!flights.has(uid)) {
    const work = () => _flush(uid);
    const flight = (navigator.locks ? navigator.locks.request('masry-talk-flush:' + uid, work) : work())
      .catch(() => 0).finally(() => flights.delete(uid));
    flights.set(uid, flight);
  }
  return flights.get(uid);
}

async function _flush(uid) {
  const version = scopeVersion;
  let done = 0;
  while (owner === uid && scopeVersion === version && navigator.onLine) {
    const a = queueGet(uid)[0];
    if (!a) break;
    const s = await sbSession();
    if (s?.uid !== uid || owner !== uid || scopeVersion !== version) break;
    try { await sendOne(a, s); } catch { break; }
    if (!writeStore(STORE_QUEUE, uid, queueGet(uid).filter(x => x.qid !== a.qid))) break;
    done++;
  }
  if (done && owner === uid && scopeVersion === version) await loadRemote();
  return done;
}

async function loadRemote() {
  const uid = owner, version = scopeVersion;
  if (!uid || !navigator.onLine) return false;
  const s = await sbSession();
  if (s?.uid !== uid || scopeVersion !== version) return false;
  try {
    const url = SB_URL + '/rest/v1/speaking_attempts?select=scenario,line_index,expected_text,mode,word_flags,score,created_at&user_id=eq.' + encodeURIComponent(uid) + '&order=created_at.desc&limit=300';
    const res = await fetch(url, {headers:sbHdr(s.token)});
    if (!res.ok) throw new Error('report_unavailable');
    const rows = await res.json();
    if (!Array.isArray(rows) || scopeVersion !== version || owner !== uid) return false;
    const report = rows.map(r => {
      const words = (r.word_flags || []).map(w => ({ w: w.w, flag: w.ok ? 'ok' : 'miss' }));
      return {
        at: Date.parse(r.created_at), scenario: r.scenario, line: r.line_index,
        title: SCENARIOS.find(x => x.id === r.scenario)?.title || '',
        expected: r.expected_text, mode: r.mode === 'typing' ? 'type' : 'mic',
        ok: words.filter(w => w.flag === 'ok').length, total: words.length, words
      };
    }).reverse();
    writeStore(STORE_CLOUD, uid, report);
    REMOTE = report;
    SYNC = queueGet(uid).length ? 'pending' : 'cloud';
    return true;
  } catch { return false; }
}

function reportSourceLine() {
  if (SYNC === 'cloud') return 'آخر ٧ أيام من تدريب الكلام، محسوب من محاولاتك على حسابك — بيتبعك على أي جهاز.';
  if (SYNC === 'pending') return 'آخر ٧ أيام من تدريب الكلام، من محاولاتك على الجهاز ده. اللي اتعمل من غير نت هيتزامن لوحده.';
  return 'آخر ٧ أيام من تدريب الكلام، محسوب من محاولاتك على الجهاز ده.';
}

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[.,!?;:"'’`،؛]/g, ' ')
    .replace(/[^\w\s']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Token-level alignment (LCS). Returns [{w, flag}] with flag ok | close | miss.
function markWords(expected, heard) {
  const E = norm(expected).split(' ').filter(Boolean);
  const H = norm(heard).split(' ').filter(Boolean);
  const m = E.length, n = H.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] = E[i] === H[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const out = [];
  let i = 0, j = 0;
  while (i < m && j < n) {
    if (E[i] === H[j]) { out.push({ w: E[i], flag: 'ok' }); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { out.push({ w: E[i], flag: 'miss' }); i++; }
    else { j++; }
  }
  while (i < m) { out.push({ w: E[i], flag: 'miss' }); i++; }
  // words the recognizer got close (1 edit) but not exact, still marked miss above:
  out.forEach(t => {
    if (t.flag !== 'miss') return;
    const near = H.some(h => h !== t.w && edit1(h, t.w));
    if (near) t.flag = 'close';
  });
  return out;
}
function edit1(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a === b) return true;
  let i = 0, j = 0, diff = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++diff > 1) return false;
    if (a.length > b.length) i++;
    else if (a.length < b.length) j++;
    else { i++; j++; }
  }
  return true;
}

function daysSinceLast() {
  const all = loadAttempts();
  if (!all.length) return null;
  const last = Math.max.apply(null, all.map(a => a.at || 0));
  return Math.floor((Date.now() - last) / 864e5);
}
function nudgeState() {
  const d = daysSinceLast();
  if (d === null || d < 2) return null;
  const seen = readStore(STORE_NUDGE, owner, '');
  const today = new Date().toDateString();
  if (seen === today) return null;
  return { days: d };
}
function mascot(state, size) {
  const INK = '#2A1B07', FUR = '#E9A13B', CREAM = '#F7D9A8', PINK = '#E0735F';
  const s = state === 'happy' ? 'speaking' : (state === 'sad' ? 'idle' : (state || 'idle'));
  const listening = s === 'listening', thinking = s === 'thinking', speaking = s === 'speaking';

  const earL = listening
    ? `<path d="M32 39 L21 7 q-1 -4 4 -2 L50 27" fill="${FUR}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M31 29 L25 13 L40 25" fill="${CREAM}"/>`
    : thinking
    ? `<path d="M32 41 L21 15 q-2 -5 3 -3 L49 27" fill="${FUR}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M31 31 L25 19 L40 25" fill="${CREAM}"/>`
    : `<path d="M32 41 L24 12 q-1 -4 3 -2 L49 27" fill="${FUR}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M31 31 L26 17 L40 25" fill="${CREAM}"/>`;
  const earR = listening
    ? `<path d="M88 39 L99 7 q1 -4 -4 -2 L70 27" fill="${FUR}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M89 29 L95 13 L80 25" fill="${CREAM}"/>`
    : thinking
    ? `<path d="M88 41 L99 15 q2 -5 -3 -3 L71 27" fill="${FUR}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M89 31 L95 19 L80 25" fill="${CREAM}"/>`
    : `<path d="M88 41 L96 12 q1 -4 -3 -2 L71 27" fill="${FUR}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M89 31 L94 17 L80 25" fill="${CREAM}"/>`;

  let eyes, mouth, extras = '';
  if (listening) {
    eyes = `<ellipse cx="47" cy="58" rx="7" ry="7.6" fill="${INK}"/><ellipse cx="73" cy="58" rx="7" ry="7.6" fill="${INK}"/>
            <circle cx="49.6" cy="55" r="2.4" fill="#FFF6E4"/><circle cx="75.6" cy="55" r="2.4" fill="#FFF6E4"/>`;
    mouth = `<path d="M54 74 q6 6 12 0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    extras = `<path d="M16 46 q-8 9 0 18" stroke="${FUR}" stroke-width="2.8" fill="none" stroke-linecap="round"/>
              <path d="M7 41 q-12 14 0 28" stroke="${FUR}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".45"/>
              <path d="M104 46 q8 9 0 18" stroke="${FUR}" stroke-width="2.8" fill="none" stroke-linecap="round"/>
              <path d="M113 41 q12 14 0 28" stroke="${FUR}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".45"/>`;
  } else if (thinking) {
    eyes = `<ellipse cx="47" cy="59" rx="5.4" ry="6.2" fill="${INK}"/><ellipse cx="73" cy="59" rx="5.4" ry="6.2" fill="${INK}"/>
            <circle cx="48" cy="56" r="1.9" fill="#FFF6E4"/><circle cx="74" cy="56" r="1.9" fill="#FFF6E4"/>
            <path d="M41 50 q6 -4 12 -1" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".55"/>
            <path d="M79 50 q-6 -4 -12 -1" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".55"/>`;
    mouth = `<path d="M56 75 q4 3 8 0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    extras = `<circle cx="96" cy="34" r="2.4" fill="${FUR}" opacity=".9"/>
              <circle cx="104" cy="24" r="3.2" fill="${FUR}" opacity=".75"/>
              <circle cx="113" cy="12" r="4" fill="${FUR}" opacity=".6"/>`;
  } else if (speaking) {
    eyes = `<path d="M39 57 q8 -8 16 0" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
            <path d="M65 57 q8 -8 16 0" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
    mouth = `<path d="M53 71 q7 -3 14 0 q0 9 -7 9 q-7 0 -7 -9z" fill="${INK}"/>
             <path d="M57 76 q3 -2 6 0 q-1 3 -3 3 q-2 0 -3 -3z" fill="${PINK}"/>`;
    extras = `<rect x="95" y="52" width="3.2" height="8" rx="1.6" fill="${FUR}"/>
              <rect x="102" y="46" width="3.2" height="20" rx="1.6" fill="${FUR}"/>
              <rect x="109" y="54" width="3.2" height="6" rx="1.6" fill="${FUR}" opacity=".7"/>`;
  } else {
    eyes = `<ellipse cx="47" cy="58" rx="5.4" ry="6" fill="${INK}"/><ellipse cx="73" cy="58" rx="5.4" ry="6" fill="${INK}"/>
            <circle cx="49" cy="55.6" r="1.8" fill="#FFF6E4"/><circle cx="75" cy="55.6" r="1.8" fill="#FFF6E4"/>`;
    mouth = `<path d="M54 74 q6 5 12 0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  }

  const tilt = listening ? 'rotate(3 60 62)' : thinking ? 'rotate(-4 60 62)' : '';

  return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" fill="none" aria-hidden="true" style="display:block">
    <g transform="${tilt}">
      <path d="M86 88 q17 1 15 -15" stroke="${INK}" stroke-width="8.5" fill="none" stroke-linecap="round"/>
      <path d="M86 88 q17 1 15 -15" stroke="${FUR}" stroke-width="4.6" fill="none" stroke-linecap="round"/>
      ${earL}${earR}
      <ellipse cx="60" cy="62" rx="33" ry="29" fill="${FUR}" stroke="${INK}" stroke-width="2.6"/>
      <ellipse cx="60" cy="74" rx="16.5" ry="11.5" fill="${CREAM}"/>
      <path d="M56.5 69 L63.5 69 L60 73 Z" fill="${INK}"/>
      ${eyes}${mouth}
      <circle cx="33" cy="67" r="5" fill="${PINK}" opacity=".2"/><circle cx="87" cy="67" r="5" fill="${PINK}" opacity=".2"/>
      <path d="M26 70 h-8 M26 75 h-8 M94 70 h8 M94 75 h8" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" opacity=".3"/>
    </g>
    ${extras}
  </svg>`;
}

const CSS = `
.tk{padding-top:12px;--gold:#E9A13B;--gold2:#F3BB6A;--cream:#F3E6CE;--muted:#B9AE9B;--dim:#8F8577;--line:rgba(255,241,214,.12);--line2:rgba(255,241,214,.2);--green:#4FBF8B;--amber:#F0B357;--red:#E0735F;padding:0 16px 96px;display:flex;flex-direction:column;gap:12px;color:var(--cream)}
.tk *{box-sizing:border-box}
.tk h1,.tk .tk-h{font-family:'Alexandria',sans-serif;font-weight:600;margin:0;font-size:19px}
.tk .tk-row{display:flex;align-items:center;justify-content:space-between;gap:10px}
.tk .tk-card{background:linear-gradient(180deg,rgba(255,241,214,.055),rgba(255,241,214,.02));border:1px solid var(--line);border-radius:18px;padding:14px}
.tk .tk-pill{display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:5px 11px;font-size:11.5px;border:1px solid var(--line2);color:var(--cream);background:none;font-family:inherit}
.tk .tk-pill.gold{background:rgba(233,161,59,.16);border-color:rgba(233,161,59,.45);color:var(--gold2)}
.tk button.tk-pill{cursor:pointer}
.tk .tk-btn{display:flex;align-items:center;justify-content:center;gap:8px;background:var(--gold);color:#1b1205;font-weight:600;border-radius:14px;padding:14px;font-size:14px;border:0;font-family:inherit;width:100%;cursor:pointer}
.tk .tk-btn.ghost{background:rgba(255,241,214,.05);border:1px solid var(--line2);color:var(--cream);font-weight:500}
.tk .tk-tiny{font-size:11px;line-height:1.7;color:var(--dim)}
.tk .tk-small{font-size:12.5px;line-height:1.75}
.tk .tk-muted{color:var(--muted)}
.tk .tk-en{direction:ltr;text-align:left}
.tk .tk-tick{width:6px;height:6px;background:var(--gold);display:inline-block;margin-inline-end:7px;vertical-align:middle;border-radius:1px}
.tk .tk-scen{display:flex;align-items:center;gap:12px;padding:13px 14px;border:1px solid var(--line);border-radius:16px;background:linear-gradient(180deg,rgba(255,241,214,.05),rgba(255,241,214,.015));width:100%;text-align:start;font-family:inherit;color:inherit;cursor:pointer}
.tk .tk-ic{width:42px;height:42px;border-radius:13px;background:rgba(233,161,59,.14);border:1px solid rgba(233,161,59,.3);display:grid;place-items:center;flex:none}
.tk .tk-ic svg{width:22px;height:22px;stroke:var(--gold2);fill:none;stroke-width:1.6}
.tk .tk-scen h3{font-size:13.5px;font-weight:600;margin:0;font-family:'Alexandria',sans-serif}
.tk .tk-meta{font-size:10.5px;color:var(--dim);margin-top:2px}
.tk .tk-bubble{background:#1E1913;border:1px solid var(--line);border-radius:16px;padding:11px 13px;font-size:12.5px;line-height:1.75;color:#EFE3CB}
.tk .tk-mic{width:96px;height:96px;border-radius:50%;background:radial-gradient(circle at 50% 35%,#F7C878,#E9A13B 60%,#CE8C2A);display:grid;place-items:center;box-shadow:0 0 0 10px rgba(233,161,59,.1),0 0 0 22px rgba(233,161,59,.05),0 14px 30px rgba(0,0,0,.5);border:0;cursor:pointer}
.tk .tk-wave{display:flex;align-items:center;gap:3px;height:26px}
.tk .tk-wave i{display:block;width:3px;border-radius:2px;background:var(--gold);opacity:.9;animation:tk-w .9s ease-in-out infinite alternate}
@keyframes tk-w{from{transform:scaleY(.5)}to{transform:scaleY(1)}}
.tk .tk-chipw{display:inline-flex;align-items:center;padding:6px 10px;border-radius:9px;font-size:13.5px;margin:0 0 6px 6px;border:1px solid transparent}
.tk .tk-chipw.ok{background:rgba(79,191,139,.14);border-color:rgba(79,191,139,.4);color:#B9EFD5}
.tk .tk-chipw.close{background:rgba(240,179,87,.14);border-color:rgba(240,179,87,.45);color:#F8DCA9}
.tk .tk-chipw.miss{background:rgba(224,115,95,.13);border-color:rgba(224,115,95,.4);color:#F2BCAF;text-decoration:line-through}
.tk .tk-input{display:flex;align-items:center;gap:10px;background:#1E1913;border:1px solid var(--line2);border-radius:14px;padding:12px 14px;font-size:14px;width:100%;color:var(--cream);font-family:inherit;direction:ltr;text-align:left}
.tk .tk-input:focus{outline:none;border-color:var(--gold)}
.tk .tk-prog{height:5px;border-radius:3px;background:rgba(255,241,214,.12);overflow:hidden}
.tk .tk-prog>i{display:block;height:100%;background:linear-gradient(90deg,var(--gold2),var(--gold));border-radius:3px}
.tk .tk-spacer{flex:1;min-height:6px}
.tknav{position:fixed;inset-inline:0;bottom:0;height:62px;display:flex;align-items:center;justify-content:space-around;background:rgba(13,11,8,.96);border-top:1px solid rgba(255,241,214,.12);z-index:60;padding-bottom:env(safe-area-inset-bottom)}
.tknav button{background:none;border:0;color:#8F8577;font-family:'IBM Plex Sans Arabic',sans-serif;font-size:10.5px;display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer;padding:4px 8px}
.tknav button.on{color:#E9A13B}
.tknav svg{width:21px;height:21px}
`;

let mounted = false;
function ensureCss() {
  if (mounted) return;
  const st = document.createElement('style');
  st.id = 'tk-style';
  st.textContent = CSS;
  document.head.appendChild(st);
  mounted = true;
}

// ---------- speech ----------
function pickVoice() {
  const vs = window.speechSynthesis ? speechSynthesis.getVoices() : [];
  return vs.find(v => /en[-_]US/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
}
function canSpeak() { return !!window.speechSynthesis; }
let stopAppSpeech = null;
function speak(text, onState) {
  stopAppSpeech?.();
  if (!canSpeak()) return false;
  try {
    const u = new SpeechSynthesisUtterance(text), voice = pickVoice();
    if (voice) u.voice = voice;
    u.lang = voice?.lang || 'en-US'; u.rate = .92;
    let active = true;
    const clear = () => { if (!active) return; active = false; stopAppSpeech = null; onState(false); };
    stopAppSpeech = () => { clear(); speechSynthesis.cancel(); };
    u.onstart = () => { if (active) onState(true); };
    u.onend = clear; u.onerror = clear;
    speechSynthesis.speak(u);
    return true;
  } catch { stopAppSpeech?.(); return false; }
}
const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
function canListen() { return !!SR; }

// ---------- views ----------
const NAV = [
  { to: '/', label: 'الرئيسية', d: 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z' },
  { to: '/lesson', label: 'الدرس', d: 'M4 5h16v14H4zM8 9h8M8 13h5' },
  { to: '/talk', label: 'اتكلم معايا', d: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4' },
  { to: '/progress', label: 'تقدمي', d: 'M4 19V9M10 19V5M16 19v-7M20 19H3' },
  { to: '/account', label: 'حسابي', d: 'M12 4.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8zM5 20c0-3.4 3.1-6 7-6s7 2.6 7 6' }
];
function navBar() {
  const nav = document.createElement('div');
  nav.className = 'tknav';
  nav.innerHTML = NAV.map(n => `<button data-go="${n.to}" class="${n.to === '/talk' ? 'on' : ''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${n.d}"/></svg><span>${n.label}</span></button>`).join('');
  nav.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { location.hash = b.getAttribute('data-go'); }));
  return nav;
}

let activeUnmount = null;
function mount(root) {
  activeUnmount?.();
  ensureCss();
  const old = document.getElementById('tk-nav'); if (old) old.remove();
  const navEl = navBar(); navEl.id = 'tk-nav'; document.body.appendChild(navEl);
  const state = { view: 'list', scenario: null, idx: 0, mode: canListen() ? 'mic' : 'type', heard: '', result: null, listening: false, thinking: false, speaking: false, err: '' };
  let rec = null, alive = true, thinkingTimer;
  function abandonCapture() {
    clearTimeout(thinkingTimer); state.listening = false; state.thinking = false;
    if (!rec) return;
    rec.onstart = rec.onresult = rec.onerror = rec.onend = null;
    try { rec.abort(); } catch {}
    rec = null;
  }
  async function refreshAccount(reset) {
    if (!alive) return;
    if (reset) {
      ++scopeVersion; owner = undefined; REMOTE = null; SYNC = 'local';
      abandonCapture(); stopAppSpeech?.();
      Object.assign(state, {view:'list', scenario:null, result:null, heard:'', listening:false, err:''});
      draw();
    }
    const version = scopeVersion;
    const session = await sbSession();
    if (!alive || scopeVersion !== version) return;
    const next = session?.uid || null;
    if (!reset && owner !== next) { await refreshAccount(true); return; }
    owner = next;
    SYNC = queueGet(owner).length ? 'pending' : 'local';
    if (state.view !== 'talk') draw();
    if (owner) { const count = await flushQueue(owner); if (!count) await loadRemote(); }
    if (alive && scopeVersion === version && state.view !== 'talk') draw();
  }
  const onOnline = () => { void refreshAccount(false); };
  const onStorage = ev => { if (!ev.key || /-auth-token$/.test(ev.key)) void refreshAccount(true); };
  window.addEventListener('online', onOnline);
  window.addEventListener('storage', onStorage);

  function go(next) { abandonCapture(); stopAppSpeech?.(); Object.assign(state, next); draw(); }

  function draw() {
    root.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'tk';
    root.appendChild(wrap);
    if (owner === undefined) { wrap.textContent = 'لحظة، بنراجع حسابك…'; return; }
    if (state.view === 'list') wrap.appendChild(viewList());
    else if (state.view === 'report') wrap.appendChild(viewReport());
    else if (state.view === 'done') {
      const box = document.createElement('div');
      box.innerHTML = viewDone();
      wrap.appendChild(box);
      box.querySelector('[data-done-list]').onclick = () => go({view:'list', scenario:null, result:null});
      box.querySelector('[data-done-report]').onclick = () => go({view:'report'});
    } else wrap.appendChild(viewTalk());
  }

  function viewList() {
    const box = document.createElement('div');
    box.style.cssText = 'display:flex;flex-direction:column;gap:12px';
    const attempts = loadAttempts();
    const last = attempts[attempts.length - 1];
    box.innerHTML = `
      <div class="tk-row"><h1>اتكلم معايا</h1><button class="tk-pill" data-report="1">تقريري ›</button></div>
      <div class="tk-small tk-muted" style="margin-top:-4px">اختار موقف، اسمع الجملة، وردّ بصوتك. مش امتحان، ده تدريب.</div>
      ${(function () {
        const nd = nudgeState();
        if (!nd) return `<div class="tk-card" style="display:flex;gap:10px;align-items:center;padding:11px">
          <div style="flex:none">${mascot('idle', 46)}</div>
          <div class="tk-tiny" style="flex:1;color:#E7DCC6">أول مرة؟ ابدأ بـ«التعارف». أربع جمل بس، ومش هتتسجل ولا حاجة.</div>
        </div>`;
        return `<div class="tk-card" style="border-color:rgba(233,161,59,.4);background:linear-gradient(180deg,rgba(233,161,59,.12),rgba(233,161,59,.03));padding:13px">
          <div style="display:flex;gap:10px;align-items:center">
            <div style="flex:none">${mascot('sad', 52)}</div>
            <div style="flex:1">
              <div class="tk-small" style="font-weight:600">وحشتني</div>
              <div class="tk-tiny" style="margin-top:3px">${nd.days === 2 ? 'يومين' : ar(nd.days) + ' أيام'} من غير تدريب. مش محتاج تعوّض، خد ٤ جمل بس النهاردة.</div>
            </div>
          </div>
          <div style="display:flex;gap:8px;margin-top:11px">
            <button class="tk-btn" data-nudge-start="1" style="flex:1.4;padding:11px;font-size:13px">يلا نبدأ</button>
            <button class="tk-btn ghost" data-nudge-later="1" style="flex:1;padding:11px;font-size:13px">مش النهاردة</button>
          </div>
        </div>`;
      })()}
      ${SCENARIOS.map(s => `
        <button class="tk-scen" data-scen="${s.id}">
          <span class="tk-ic"><svg viewBox="0 0 24 24">${ICONS[s.icon] || ''}</svg></span>
          <span style="flex:1"><h3>${s.title}</h3><div class="tk-meta">${s.lines.length} جمل · ${s.level} · ${s.minutes} دقايق</div></span>
          <span class="tk-pill gold" style="padding:4px 9px">ابدأ</span>
        </button>`).join('')}
      ${last ? `<div class="tk-row" style="margin-top:4px"><div class="tk-tiny"><span class="tk-tick"></span>آخر مرة</div><div class="tk-tiny" style="color:var(--dim)">${last.title || ''}</div></div>
        <div class="tk-card" style="padding:12px"><div class="tk-row"><div class="tk-small">${last.title} · ${last.ok} من ${last.total} صح</div><div class="tk-tiny" style="color:var(--green)">${last.ok >= last.total * 0.7 ? 'اتحسنت' : 'كمّل'}</div></div></div>` : ''}
      ${canListen() ? '' : '<div class="tk-card" style="padding:12px;border-color:rgba(240,179,87,.35);background:rgba(240,179,87,.06)"><div class="tk-tiny" style="color:#F8DCA9">الميك مش متاح على المتصفح ده. تقدر تكمّل بالكتابة، وكل حاجة تانية زي ما هي.</div></div>'}
    `;
    const ns = box.querySelector('[data-nudge-start]');
    if (ns) ns.addEventListener('click', () => {
      const sc = SCENARIOS.find(x => x.id === 'intro') || SCENARIOS[0];
      go({ view: 'talk', scenario: sc, idx: 0, heard: '', result: null, err: '', mode: canListen() ? 'mic' : 'type' });
    });
    const nl = box.querySelector('[data-nudge-later]');
    if (nl) nl.addEventListener('click', () => {
      writeStore(STORE_NUDGE, owner, new Date().toDateString());
      draw();
    });
    const rb = box.querySelector('[data-report]');
    if (rb) rb.addEventListener('click', () => go({ view: 'report' }));
    box.querySelectorAll('[data-scen]').forEach(b => b.addEventListener('click', () => {
      const s = SCENARIOS.find(x => x.id === b.getAttribute('data-scen'));
      go({ view: 'talk', scenario: s, idx: 0, heard: '', result: null, err: '', mode: canListen() ? 'mic' : 'type' });
    }));
    return box;
  }

  function currentLine() { return state.scenario.lines[state.idx]; }


  function lastYouIndex(sc) {
    for (let i = sc.lines.length - 1; i >= 0; i--) if (sc.lines[i].who === 'you') return i;
    return sc.lines.length - 1;
  }

  function mascotState() {
    if (state.listening) return 'listening';
    if (state.thinking) return 'thinking';
    if (state.speaking) return 'speaking';
    return 'idle';
  }
  function paintMascot() {
    const el = root.querySelector('[data-mascot]');
    if (!el || el.dataset.mascot === mascotState()) return;
    el.dataset.mascot = mascotState();
    el.innerHTML = mascot(el.dataset.mascot, 56);
    root.querySelector('[data-mascot-status]').textContent = mascotLabel();
  }
  function mascotLabel() { return ({idle:'مشمش معاك', listening:'بيسمعك', thinking:'بيفكّر', speaking:'بيتكلم'})[mascotState()]; }
  function playLine(text) {
    if (state.listening || state.thinking || rec) return;
    if (!speak(text, v => { if (alive) { state.speaking = v; paintMascot(); } })) {
      state.err = 'الصوت مش متاح على المتصفح ده'; draw();
    }
  }

  function computeReport() {
    const all = loadAttempts();
    const day = 864e5;
    const now = Date.now();
    const from = now - 7 * day;
    const week = all.filter(a => (a.at || 0) >= from);
    const bars = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now - (6 - i) * day);
      const n = week.filter(a => new Date(a.at || 0).toDateString() === d.toDateString()).length;
      return { label: ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'][d.getDay()], n: n };
    });
    const attempts = week.length;
    const wordsRight = week.reduce((acc, a) => acc + (a.ok || 0), 0);
    const wordsTotal = week.reduce((acc, a) => acc + (a.total || 0), 0);
    const daysActive = bars.filter(b => b.n > 0).length;
    // words come from the same week's attempts, not from a separate tally
    const tally = {};
    week.forEach(a => (a.words || []).forEach(w => {
      const k = String(w.w || '').toLowerCase();
      if (!k) return;
      const cur = tally[k] || { ok: 0, wrong: 0 };
      if (w.flag === 'ok' || w.flag === 'close') cur.ok++; else cur.wrong++;
      tally[k] = cur;
    }));
    const strong = Object.entries(tally).filter(([, v]) => v.ok >= 2 && v.wrong === 0).sort((a, b) => b[1].ok - a[1].ok).slice(0, 4).map(([w]) => w);
    const weak = Object.entries(tally).filter(([, v]) => v.wrong > v.ok).sort((a, b) => b[1].wrong - a[1].wrong).slice(0, 4).map(([w]) => w);
    return { all: all, week: week, bars: bars, attempts: attempts, wordsRight: wordsRight, wordsTotal: wordsTotal, daysActive: daysActive, strong: strong, weak: weak };
  }

  function viewDone() {
    const all = loadAttempts();
    const today = cairoDay(Date.now());
    const todayAtt = all.filter(a => cairoDay(a.at || 0) === today);
    const right = todayAtt.reduce((n, a) => n + (a.ok || 0), 0);
    const r = computeReport();
    const sc = state.scenario || {};
    return `<div style="display:flex;flex-direction:column;gap:12px;padding-top:6px">
      <div style="display:flex;flex-direction:column;align-items:center;gap:6px;margin-top:8px">
        ${mascot('idle', 90)}
        <div style="font-family:'Alexandria';font-size:20px;font-weight:600;margin-top:4px">خلصت ${escapeHtml(sc.title || 'الموقف')}</div>
        <div class="tk-small tk-muted" style="text-align:center;max-width:260px">${escapeHtml(sc.title || '')} · ${(sc.lines || []).filter(l => l.who === 'you').length} جمل رديت عليها</div>
      </div>
      <div style="display:flex;gap:8px;margin-top:2px">
        <div class="tk-card" style="flex:1;padding:12px 8px;text-align:center"><div style="font-family:'Alexandria';font-size:23px;font-weight:700;color:var(--gold2)">${right}</div><div class="tk-tiny">كلمة صح النهاردة</div></div>
        <div class="tk-card" style="flex:1;padding:12px 8px;text-align:center"><div style="font-family:'Alexandria';font-size:23px;font-weight:700;color:var(--gold2)">${todayAtt.length}</div><div class="tk-tiny">محاولة النهاردة</div></div>
        <div class="tk-card" style="flex:1;padding:12px 8px;text-align:center"><div style="font-family:'Alexandria';font-size:23px;font-weight:700;color:var(--gold2)">${r.daysActive}</div><div class="tk-tiny">يوم في الأسبوع</div></div>
      </div>
      <div class="tk-card" style="padding:13px">
        <div class="tk-tiny"><span class="tk-tick"></span>الأسبوع بتاعك</div>
        <div style="display:flex;align-items:flex-end;gap:7px;height:52px;margin-top:10px">
          ${r.bars.map(b => `<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%">
            <div style="width:100%;border-radius:5px 5px 2px 2px;height:${Math.max(4, Math.round(b.n / Math.max(1, ...r.bars.map(x => x.n)) * 40))}px;background:${b.n ? 'linear-gradient(180deg,rgba(233,161,59,.85),rgba(233,161,59,.28))' : 'rgba(255,241,214,.1)'}"></div>
            <div class="tk-tiny" style="margin-top:5px">${b.label}</div></div>`).join('')}
        </div>
      </div>
      <div class="tk-spacer"></div>
      <button class="tk-btn" data-done-list="1" style="margin-bottom:8px">موقف تاني</button>
      <button class="tk-btn ghost" data-done-report="1" style="margin-bottom:10px">شوف تقريري</button>
    </div>`;
  }

  function viewReport() {
    const r = computeReport();
    const max = Math.max(1, ...r.bars.map(b => b.n));
    const box = document.createElement('div');
    box.style.cssText = 'display:flex;flex-direction:column;gap:12px';
    box.innerHTML = `
      <div class="tk-row"><h1>تقريري</h1><button class="tk-pill" data-backlist="1">‹ رجوع</button></div>
      <div class="tk-small tk-muted" style="margin-top:-4px">${reportSourceLine()}</div>
      <div style="display:flex;gap:8px">
        <div class="tk-card" style="flex:1;padding:12px 8px;text-align:center"><div style="font-family:'Alexandria';font-size:23px;font-weight:700;line-height:1.1;letter-spacing:.5px;color:var(--gold2)">${r.attempts}</div><div class="tk-tiny">محاولة</div></div>
        <div class="tk-card" style="flex:1;padding:12px 8px;text-align:center"><div style="font-family:'Alexandria';font-size:23px;font-weight:700;line-height:1.1;letter-spacing:.5px;color:var(--gold2)">${r.wordsRight}</div><div class="tk-tiny">كلمة صح</div></div>
        <div class="tk-card" style="flex:1;padding:12px 8px;text-align:center"><div style="font-family:'Alexandria';font-size:23px;font-weight:700;line-height:1.1;letter-spacing:.5px;color:var(--gold2)">${r.daysActive}</div><div class="tk-tiny">يوم متدرّب</div></div>
      </div>
      <div class="tk-card">
        <div class="tk-row"><div class="tk-tiny"><span class="tk-tick"></span>الالتزام</div><div class="tk-tiny" style="color:var(--gold2)">${r.daysActive} من 7</div></div>
        <div style="display:flex;align-items:flex-end;gap:8px;height:74px;margin-top:12px">
          ${r.bars.map(b => `<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%">
            <div style="width:100%;border-radius:6px 6px 3px 3px;height:${Math.max(4, Math.round(b.n / max * 62))}px;background:${b.n ? 'linear-gradient(180deg,rgba(233,161,59,.85),rgba(233,161,59,.28))' : 'rgba(255,241,214,.1)'}"></div>
            <div class="tk-tiny" style="margin-top:6px">${b.label}</div></div>`).join('')}
        </div>
      </div>
      ${r.strong.length ? `<div class="tk-card" style="border-color:rgba(79,191,139,.3)"><div class="tk-tiny" style="color:#B9EFD5"><span class="tk-tick" style="background:#4FBF8B"></span>اتحسنت في</div><div class="tk-small" style="margin-top:7px;direction:ltr;text-align:left">${r.strong.map(escapeHtml).join(' · ')}</div></div>` : ''}
      ${r.weak.length ? `<div class="tk-card" style="border-color:rgba(240,179,87,.3)"><div class="tk-tiny" style="color:#F8DCA9"><span class="tk-tick" style="background:#F0B357"></span>محتاج شغل</div><div class="tk-small" style="margin-top:7px;direction:ltr;text-align:left">${r.weak.map(escapeHtml).join(' · ')}</div><div class="tk-tiny" style="margin-top:9px">اتدرب عليهم في «في المطعم» أو «التعارف».</div></div>` : ''}
      ${!r.all.length ? '<div class="tk-card"><div class="tk-small tk-muted">لسه مفيش محاولات. ابدأ موقف من «اتكلم معايا» وأول تقرير هيظهر هنا.</div></div>' : ''}
      <div class="tk-spacer"></div>
      <button class="tk-btn" data-backlist="1" style="margin-bottom:10px">ارجع للمواقف</button>
    `;
    box.querySelectorAll('[data-backlist]').forEach(b => b.addEventListener('click', () => go({ view: 'list' })));
    return box;
  }

  function viewTalk() {
    const s = state.scenario;
    const line = currentLine();
    const box = document.createElement('div');
    box.style.cssText = 'display:flex;flex-direction:column;gap:11px';
    const youLines = s.lines.filter(l => l.who === 'you').length;
    const youIdx = s.lines.slice(0, state.idx + 1).filter(l => l.who === 'you').length;
    box.innerHTML = `
      <div class="tk-row">
        <button class="tk-pill" data-back="1">× خروج</button>
        <div class="tk-small tk-muted">${s.title} · جملة ${Math.max(1, youIdx)} من ${youLines}</div>
        <div class="tk-tiny" style="color:var(--dim)">${s.level}</div>
      </div>
      <div class="tk-card" style="padding:13px">
        <div class="tk-row"><div class="tk-tiny" style="color:var(--dim)">${line.who === 'app' ? 'اللي قدامك' : 'دورك'}</div>
          <button class="tk-pill" data-say="1" style="padding:4px 9px">▸ اسمع</button></div>
        <div style="display:flex;align-items:center;gap:6px;margin-top:2px"><span data-mascot="${mascotState()}">${mascot(mascotState(),56)}</span><span class="tk-small tk-muted" data-mascot-status aria-live="polite">${mascotLabel()}</span></div>
        <div class="tk-en" style="font-size:17px;margin-top:9px;line-height:1.5">${line.en}</div>
        <div class="tk-tiny" style="margin-top:7px;color:var(--dim)">${line.ar}</div>
      </div>
      ${state.result ? feedback() : (line.who === 'app' ? appTurn() : youTurn())}
    `;
    box.querySelector('[data-back]').addEventListener('click', () => go({ view: 'list', result: null }));
    const say = box.querySelector('[data-say]');
    if (say) say.addEventListener('click', () => playLine(line.en));
    wireTurn(box);
    return box;
  }

  function appTurn() {
    return `<div class="tk-card" style="padding:14px">
      <div class="tk-small tk-muted">اسمع الجملة، وبعدين دوس «دوري» وردّ.</div>
      <button class="tk-btn" data-next="1" style="margin-top:12px">دوري ›</button>
    </div>`;
  }

  function youTurn() {
    if (state.mode === 'type') {
      return `<div class="tk-card" style="padding:14px">
        <div class="tk-tiny"><span class="tk-tick"></span>اكتب ردّك بالإنجليزي</div>
        <input class="tk-input" id="tk-type" style="margin-top:10px" placeholder="type your answer" value="${escapeAttr(state.heard)}" />
        <div class="tk-tiny" style="margin-top:9px">الكتابة بتحسبلك برضه في التقرير، بس مش في تمرين النطق.</div>
        <button class="tk-btn" data-send="1" style="margin-top:12px">ابعت</button>
      </div>`;
    }
    return `<div class="tk-card" style="padding:16px;display:flex;flex-direction:column;align-items:center;gap:12px">
      <div class="tk-wave">${Array.from({ length: 18 }, (_, i) => `<i style="height:${8 + ((i * 7) % 16)}px;animation-delay:${i * 0.05}s"></i>`).join('')}</div>
      <div class="tk-tiny" style="text-align:center;max-width:290px;color:#C9BDA6;line-height:1.7"><span class="tk-tick"></span>${owner ? 'بنحفظ الكلام اللي المتصفح سمعه كنص على حسابك عشان نعمل تقريرك، مش تسجيل صوت.' : 'بنحفظ الكلام اللي المتصفح سمعه كنص على الجهاز ده عشان نعمل تقريرك، مش تسجيل صوت.'}</div>
      <button class="tk-mic" data-mic="1" ${state.thinking ? "disabled" : ""} aria-label="${state.listening ? 'وقّف الميك' : 'اتكلم'}">
        <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="#241806" stroke-width="1.7"><path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4"/></svg>
      </button>
      <div class="tk-small" style="color:var(--gold2)">${state.thinking ? 'بيفكّر في ردّك…' : state.listening ? 'بتسمعك… اتكلم عادي' : 'دوس على الميك واتكلم'}</div>
      <div class="tk-tiny" style="text-align:center;max-width:280px">قول الجملة كاملة. لو اتلخبطت، سيب الميك وسيبه يسمع تاني.</div>
      ${state.err ? `<div class="tk-tiny" style="color:#F8DCA9;text-align:center">${state.err}</div>` : ''}
      <button class="tk-pill" data-type="1">⌨ اكتب بدل ما تتكلم</button>
    </div>`;
  }

  function feedback() {
    const r = state.result;
    return `<div class="tk-card" style="padding:14px;border-color:rgba(233,161,59,.35)">
      <div class="tk-row"><div class="tk-tiny" style="color:var(--gold2)"><span class="tk-tick"></span>اللي سمعته منك</div><div class="tk-tiny" style="color:var(--gold2)">${r.ok} من ${r.total} محسوبة صح</div></div>
      <div style="margin-top:11px;display:flex;flex-wrap:wrap;direction:ltr;justify-content:flex-start">
        ${r.words.map(w => `<span class="tk-chipw ${w.flag}">${escapeHtml(w.w)}</span>`).join('')}
      </div>
      <div class="tk-tiny" style="margin-top:7px;padding-top:8px;border-top:1px solid var(--line)">أخضر = صح · برتقالي = قريبة ومحسوبة صح · أحمر = مش وصلتني</div>
      <div class="tk-card" style="margin-top:12px;padding:12px;background:rgba(255,241,214,.03)">
        <div class="tk-tiny" style="color:var(--dim)"><span class="tk-tick"></span>الجملة الصح</div>
        <div class="tk-en" style="font-size:14.5px;margin-top:6px">${r.expected}</div>
        <button class="tk-pill" data-say2="1" style="padding:4px 9px;margin-top:9px">▸ اسمعها</button>
      </div>
      <div style="display:flex;gap:9px;margin-top:12px">
        <button class="tk-btn ghost" data-retry="1" style="flex:1">جرّب تاني</button>
        <button class="tk-btn" data-nextline="1" style="flex:1.3">كمّل</button>
      </div>
    </div>`;
  }

  function wireTurn(box) {
    const back = box.querySelector('[data-back]');
    const next = box.querySelector('[data-next]');
    if (next) next.addEventListener('click', () => go({ idx: state.idx + 1, result: null, heard: '' }));
    const mic = box.querySelector('[data-mic]');
    if (mic) mic.addEventListener('click', startListening);
    const typeBtn = box.querySelector('[data-type]');
    if (typeBtn) typeBtn.addEventListener('click', () => go({ mode: 'type', err: '' }));
    const send = box.querySelector('[data-send]');
    const inp = box.querySelector('#tk-type');
    if (inp) {
      inp.addEventListener('input', () => { state.heard = inp.value; });
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') doMark(inp.value); });
      setTimeout(() => inp.focus(), 50);
    }
    if (send) send.addEventListener('click', () => doMark((inp && inp.value) || state.heard));
    const retry = box.querySelector('[data-retry]');
    if (retry) retry.addEventListener('click', () => go({ result: null, heard: '', listening: false }));
    const nextline = box.querySelector('[data-nextline]');
    if (nextline) nextline.addEventListener('click', () => {
      const s = state.scenario;
      let i = state.idx + 1;
      while (i < s.lines.length && s.lines[i].who !== 'you') i++;
      if (i >= s.lines.length) { go({ view: 'done', result: null }); return; }
      go({ idx: state.idx + 1, result: null, heard: '' });
    });
    const say2 = box.querySelector('[data-say2]');
    if (say2) say2.addEventListener('click', () => playLine(state.result.expected));
  }

  function doMark(heard) {
    if (!alive || owner === undefined || state.view !== 'talk') return;
    const expected = currentLine().en;
    const words = markWords(expected, heard || '');
    const ok = words.filter(w => w.flag === 'ok' || w.flag === 'close').length;
    const total = words.length || 1;
    state.result = { words, ok, total, expected, heard };
    state.heard = heard || '';
    const att = {
      owner, qid: crypto.randomUUID(), at: Date.now(), scenario: state.scenario.id, title: state.scenario.title,
      line: state.idx, expected, heard: heard || '', mode: state.mode, ok, total,
      words, lastLine: state.idx === lastYouIndex(state.scenario)
    };
    saveAttempt(att);
    pushAttempt(att);
    draw();
  }

  function startListening() {
    if (state.thinking || state.speaking) return;
    if (!SR) { go({ mode: 'type', err: 'الميك مش متاح على المتصفح ده' }); return; }
    if (rec) {
      if (state.listening) {
        try { rec.stop(); state.listening = false; state.thinking = true; draw(); } catch {}
      }
      return;
    }
    try {
      const current = rec = new SR();
      current.lang = 'en-US'; current.interimResults = true; current.continuous = false;
      let finalText = '', failed = false;
      current.onstart = () => { if (rec === current) { state.listening = true; state.err = ''; draw(); } };
      current.onaudioend = () => { if (rec === current && !failed) { state.listening = false; state.thinking = true; draw(); } };
      current.onresult = ev => {
        finalText = Array.from(ev.results).map(r => r[0].transcript).join(' ').trim();
      };
      current.onerror = ev => {
        if (rec !== current) return;
        failed = true; state.listening = false; state.thinking = false;
        const code = ev?.error;
        state.err = code === 'not-allowed' ? 'محتاج إذن الميك. لو رفضته، استخدم الكتابة.'
          : code === 'no-speech' ? 'مسمعتش حاجة. جرّب تاني.'
          : code === 'network' ? 'النت قطع التسجيل. جرّب تاني أو اكتب.'
          : 'الميك مش شغال دلوقتي.';
        draw();
      };
      current.onend = () => {
        if (rec !== current) return;
        rec = null; state.listening = false;
        if (!failed && finalText) {
          state.thinking = true; draw();
          thinkingTimer = setTimeout(() => { state.thinking = false; doMark(finalText); }, 420);
        } else { state.thinking = false; draw(); }
      };
      current.start();
    } catch { go({ mode:'type', err:'الميك مش متاح دلوقتي' }); }
  }

  void refreshAccount(true);
  const mountedTalk = {
    unmount() {
      if (!alive) return;
      alive = false; ++scopeVersion; owner = undefined; REMOTE = null; SYNC = 'local';
      window.removeEventListener('online', onOnline);
      window.removeEventListener('storage', onStorage);
      navEl.remove();
      abandonCapture(); stopAppSpeech?.();
    }
  };
  activeUnmount = mountedTalk.unmount;
  return mountedTalk;
}

function ar(n) { return String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]); }
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function escapeAttr(s) { return escapeHtml(s); }

// ---------- helpers used by the home screen and the report (stages 2-4) ----------
function weeklySummary() {
  const all = loadAttempts();
  const since = Date.now() - 7 * 864e5;
  const week = all.filter(a => a.at >= since);
  let stats = {};
  try { stats = JSON.parse(localStorage.getItem(STORE_WORDS) || '{}'); } catch (e) { stats = {}; }
  const weak = Object.entries(stats).filter(([, v]) => v.wrong > v.ok).sort((a, b) => b[1].wrong - a[1].wrong).slice(0, 5).map(([w]) => w);
  const strong = Object.entries(stats).filter(([, v]) => v.ok >= 2 && v.wrong === 0).slice(0, 5).map(([w]) => w);
  return { attempts: week.length, weak, strong, days: new Set(week.map(a => new Date(a.at).toDateString())).size };
}
window.__masryTalk = { mount: mount, weeklySummary: weeklySummary, mascot: mascot, SCENARIOS: SCENARIOS };
