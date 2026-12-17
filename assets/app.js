/* 拼写训练器 · 核心逻辑（无依赖，file:// 可直接运行） */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var KEY = 'cet6-spell-v1';
  var CUTOFF = 4;                 // 凌晨 4 点为日界
  var INTERVALS = [0, 1, 2, 4, 8, 16];
  var WORDS = window.WORDS || [];
  var CORPUS = window.CORPUS || {};
  var META = window.META || {};
  var SCAN = window.SCAN || [];
  var SCAN_MULT = { easy: 1.25, normal: 1.0, hard: 0.8 };
  var TIER_NAME = { A: '必拼', B: '认识', C: '加分', R: '阅读' };
  // 档位选择 → 允许的档位集合
  var TIER_SETS = {
    A: ['A'],
    AB: ['A', 'B'],
    ABC: ['A', 'B', 'C'],
    R: ['R'],
    ALL: ['A', 'B', 'C', 'R']
  };
  function tierSet(t) { return TIER_SETS[t] || TIER_SETS.ABC; }
  function inScope(w, t) { return tierSet(t || state.settings.tier).indexOf(w.tier) >= 0; }

  function corpusOf(w) { return CORPUS[w.w] || {}; }
  function wordRe(word) {
    // 支持词形变化：unify → unified / make → making / adapt → adaptability
    var w = String(word);
    var e = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    var alts = [e];
    if (/y$/i.test(w)) alts.push(e.slice(0, -1) + '(?:y|ies|ied)');
    if (/e$/i.test(w)) alts.push(e.slice(0, -1) + '(?:e|es|ed|ing)');
    return new RegExp('\\b(' + alts.join('|') + '[a-z]{0,8})\\b', 'gi');
  }
  function highlight(text, word) {
    var safe = esc(text);
    try { return safe.replace(wordRe(word), '<b>$1</b>'); } catch (e) { return safe; }
  }
  // 把例句里的目标词挖空（不暴露长度），用于拼写时的语境提示
  function maskWord(text, word) {
    var safe = esc(text);
    try { return safe.replace(wordRe(word), '<span class="blank"></span>'); } catch (e) { return safe; }
  }
  function wordCardHTML(c, withEx) {
    var co = corpusOf(c);
    var ex = '';
    if (withEx && co.ex) {
      ex = '<div class="wc-ex">' + highlight(co.ex, c.w) + '</div>' +
        (co.exZh ? '<div class="wc-exzh">' + esc(co.exZh) + '</div>' : '');
    }
    return '<div class="wordcard">' +
      '<div class="wc-head"><span class="wc-word">' + esc(c.w) + '</span>' +
      (co.ipa ? '<span class="wc-ipa">' + esc(co.ipa) + '</span>' : '') +
      '<span class="tag ' + (c.tier || '').toLowerCase() + '">' + (TIER_NAME[c.tier] || '') + '</span>' +
      '<span class="wc-pos">' + esc(c.pos || '') + '</span></div>' +
      '<div class="wc-zh">' + esc(c.zh) + '</div>' + ex + '</div>';
  }

  /* ================= 工具 ================= */
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function fmt(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function todayKey() {
    var d = new Date();
    if (d.getHours() < CUTOFF) d.setDate(d.getDate() - 1);
    return fmt(d);
  }
  function addDays(key, n) {
    var p = key.split('-').map(Number);
    var d = new Date(p[0], p[1] - 1, p[2]);
    d.setDate(d.getDate() + n);
    return fmt(d);
  }
  function normalize(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/[^a-z]/g, '');
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function lcsFlags(a, b) {
    var m = a.length, n = b.length, i, j, dp = [];
    for (i = 0; i <= m; i++) { dp[i] = []; for (j = 0; j <= n; j++) dp[i][j] = 0; }
    for (i = 1; i <= m; i++) {
      for (j = 1; j <= n; j++) {
        dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
    var mA = new Array(m).fill(false), mB = new Array(n).fill(false);
    i = m; j = n;
    while (i > 0 && j > 0) {
      if (a[i - 1] === b[j - 1]) { mA[i - 1] = true; mB[j - 1] = true; i--; j--; }
      else if (dp[i - 1][j] >= dp[i][j - 1]) i--; else j--;
    }
    return [mA, mB];
  }
  function compare(input, answer) {
    var A = normalize(answer), B = normalize(input);
    var r = lcsFlags(A, B), mA = r[0], mB = r[1];
    var tokens = [], ai = 0, i, ch;
    for (i = 0; i < answer.length; i++) {
      ch = answer[i];
      if (/[A-Za-z]/.test(ch)) { tokens.push({ ch: ch, st: mA[ai] ? 'ok' : 'miss' }); ai++; }
      else tokens.push({ ch: ch, st: 'sep' });
    }
    var extra = '';
    for (i = 0; i < B.length; i++) if (!mB[i]) extra += B[i];
    return { ok: A === B && A.length > 0, tokens: tokens, extra: extra };
  }
  function diffHTML(cmp) {
    var out = '';
    cmp.tokens.forEach(function (t) {
      if (t.st === 'sep') out += '<span class="dim">' + esc(t.ch) + '</span>';
      else out += '<span class="' + t.st + '">' + esc(t.ch) + '</span>';
    });
    return out;
  }

  /* ================= 状态与存储 ================= */
  function defaultState() {
    return {
      v: 2,
      settings: {
        mode: 'listen', dailyNew: 100, tier: 'A',
        accent: 'mix', rate: 0.9, autoPlay: true,
        requireRetype: true, sound: true,
        showZh: true, shuffle: true, showSent: true, speakSent: true,
        scanSpeed: 'normal'
      },
      words: {},
      history: {},
      streak: { last: '', days: 0 },
      scan: { n: 0, ok: 0, sum: 0, hit: 0, want: 0, days: {} }
    };
  }
  var state = defaultState();
  var storageOK = true;

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      if (!data || (data.v !== 1 && data.v !== 2)) return;
      state = Object.assign(defaultState(), data);
      state.settings = Object.assign(defaultState().settings, data.settings || {});
      state.words = data.words || {};
      state.history = data.history || {};
      state.streak = data.streak || { last: '', days: 0 };
      var sd = data.scan || {};
      state.scan = {
        n: sd.n || 0, ok: sd.ok || 0, sum: sd.sum || 0,
        hit: sd.hit || 0, want: sd.want || 0,
        days: Object.assign({}, sd.days || {})
      };
      if (data.v === 1) {
        // v1 -> v2：每日 100 词 + 跨主题穿插乱序
        state.settings.dailyNew = 100;
        state.settings.shuffle = true;
        state.v = 2;
        save();
      }
      return true;
    } catch (e) {
      storageOK = false;
    }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { storageOK = false; banner('进度无法保存（浏览器禁用了本地存储）。请到「设置 → 导出进度 JSON」备份。'); }
  }

  /* ================= 间隔重复 ================= */
  function grade(prev, correct, today) {
    var st = Object.assign({ box: 0, due: today, seen: 0, ok: 0, bad: 0, last: '' }, prev || {});
    st.seen += 1;
    st.last = today;
    if (correct) { st.ok += 1; st.box = Math.min(st.box + 1, 5); }
    else { st.bad += 1; st.box = 1; }
    st.due = correct ? addDays(today, INTERVALS[st.box]) : today;
    return st;
  }
  // 新词按主题轮流取：保证同一天的新词不扎堆在同一个主题里
  function freshByTheme(fresh, limit) {
    var buckets = {}, keys = [];
    fresh.forEach(function (w) {
      var t = w.theme || '其他';
      if (!buckets[t]) { buckets[t] = []; keys.push(t); }
      buckets[t].push(w);
    });
    var out = [], guard = 0;
    while (out.length < limit && guard++ < 10000) {
      var took = false;
      for (var k = 0; k < keys.length && out.length < limit; k++) {
        if (buckets[keys[k]].length) { out.push(buckets[keys[k]].shift()); took = true; }
      }
      if (!took) break;
    }
    return out;
  }

  function buildQueue(words, states, settings, today, todayNew) {
    var tiers = tierSet(settings.tier);
    var due = [], fresh = [];
    words.forEach(function (w) {
      if (tiers.indexOf(w.tier) < 0) return;
      var s = states[w.w];
      if (!s) fresh.push(w);
      else if (s.due <= today) due.push(w);
    });
    due.sort(function (a, b) {
      var sa = states[a.w], sb = states[b.w];
      return (sa.box - sb.box) || (sa.due < sb.due ? -1 : sa.due > sb.due ? 1 : 0);
    });
    var limit = Math.max(0, settings.dailyNew - todayNew);
    return due.concat(freshByTheme(fresh, limit));
  }

  /* ================= 语音 ================= */
  var Speech = (function () {
    var audio = null;
    function markSent(on) { var b = $('#sent'); if (b) b.classList.toggle('speaking', !!on); }
    function stop() {
      if (audio) { try { audio.pause(); } catch (e) {} audio = null; }
      markSent(false);
      if (window.speechSynthesis) { try { speechSynthesis.cancel(); } catch (e) {} }
    }
    function accentOf(card) {
      var a = state.settings.accent;
      if (a === 'mix') return Math.random() < 0.5 ? 'uk' : 'us';
      return a;
    }
    function rate() { return Math.max(0.6, Math.min(1.2, Number(state.settings.rate) || 1)); }
    function tts(text, rateOverride) {
      if (!window.speechSynthesis) return false;
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = rateOverride || rate();
      var vs = speechSynthesis.getVoices() || [];
      var v = vs.filter(function (x) { return /^en[-_]/i.test(x.lang); })[0];
      if (v) u.voice = v;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
      return true;
    }
    function play(card) {
      stop();
      var acc = accentOf(card);
      var src = acc === 'uk' ? card.uk : card.us;
      var a = new Audio(src);
      a.playbackRate = rate();
      a.onended = function () { var b = $('.play-btn'); if (b) b.classList.remove('playing'); };
      var btn = $('.play-btn'); if (btn) btn.classList.add('playing');
      a.onerror = function () { if (acc === 'uk') { playAs(card, 'us'); } else tts(card.w); };
      audio = a;
      var p = a.play();
      if (p && p.catch) p.catch(function () { tts(card.w); });
    }
    function playAs(card, acc) {
      var a = new Audio(acc === 'uk' ? card.uk : card.us);
      a.playbackRate = rate();
      a.onerror = function () { tts(card.w); };
      audio = a;
      var p = a.play(); if (p && p.catch) p.catch(function () { tts(card.w); });
    }
    // 朗读整句例句（assets/audio/sent/<id>.mp3，缺失时退回系统语音）
    function playSentence(card) {
      var co = corpusOf(card);
      if (!co.ex) return false;
      stop();
      var a = new Audio('assets/audio/sent/' + card.id + '.mp3');
      a.playbackRate = rate();
      a.onended = function () { markSent(false); };
      a.onerror = function () { markSent(false); tts(co.ex, 1); };
      audio = a; markSent(true);
      var p = a.play();
      if (p && p.catch) p.catch(function () { markSent(false); tts(co.ex, 1); });
      return true;
    }
    return { play: play, stop: stop, tts: tts, playSentence: playSentence };
  })();

  /* ================= 提示音 ================= */
  var AC = null;
  function beep(ok) {
    if (!state.settings.sound) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var o = AC.createOscillator(), g = AC.createGain();
      o.connect(g); g.connect(AC.destination);
      o.type = 'sine';
      o.frequency.value = ok ? 880 : 220;
      g.gain.setValueAtTime(0.0001, AC.currentTime);
      g.gain.exponentialRampToValueAtTime(0.06, AC.currentTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + 0.18);
      o.start(); o.stop(AC.currentTime + 0.2);
    } catch (e) {}
  }

  /* ================= 会话 ================= */
  var S = { active: false, cards: [], i: 0, right: 0, wrong: 0, newN: 0, phase: 'answer', hint: 0, started: 0, mode: 'listen' };

  function current() { return S.cards[S.i]; }

  function cardMode(i) {
    var m = state.settings.mode;
    if (m !== 'mix') return m;
    return i % 2 === 0 ? 'listen' : 'zh';
  }

  function startSession(cards, opts) {
    opts = opts || {};
    if (!cards.length) { toast('没有要练的词。换个档位或明天再来。'); return; }
    S = { active: true, cards: cards.slice(), i: 0, right: 0, wrong: 0, newN: 0,
          phase: 'answer', hint: 0, started: Date.now(), mode: cardMode(0), demo: !!opts.demo };
    showView('practice');
    renderCard();
  }

  function renderCard() {
    var c = current();
    if (!c) return finish();
    Speech.stop();
    S.phase = 'answer'; S.hint = 0;
    S.mode = cardMode(S.i);
    $('#pMode').textContent = S.mode === 'listen' ? '听音拼写' : '看中写英';
    $('#pCount').textContent = (S.i + 1) + ' / ' + S.cards.length;
    $('#pBar').style.width = ((S.i) / S.cards.length * 100) + '%';
    $('#feedback').innerHTML = '';
    $('.p-card').classList.remove('has-fb');
    $('#nextBtn').hidden = true;
    $('#prevBtn').disabled = S.i === 0;
    var inp = $('#answer');
    inp.value = ''; inp.className = 'answer-input'; inp.disabled = false;
    var hint = $('#hintline');
    var sub = $('#subzh');
    if (S.mode === 'listen') {
      hint.innerHTML = '按 <b>Space</b> 播放发音';
      sub.textContent = state.settings.showZh ? (c.zh || '') : '';
      sub.hidden = !state.settings.showZh;
      if (!S.demo) { setTimeout(function () { if (state.settings.autoPlay) Speech.play(c); }, 260); }
      $('#playBtn').style.display = '';
    } else {
      hint.innerHTML = '中文：<b style="letter-spacing:0">' + esc(c.zh) + '</b> <span class="dim">（' + esc(c.pos || '') + '）</span>';
      sub.textContent = ''; sub.hidden = true;
      $('#playBtn').style.display = 'none';
    }
    inp.placeholder = S.mode === 'listen' ? '输入拼写后回车' : '写出英文后回车';
    renderSentence(false);
    inp.focus();
  }

  // 例句区：answer 阶段挖空，答完补全高亮
  function renderSentence(reveal) {
    var c = current();
    var box = $('#sent');
    if (!c) { box.hidden = true; return; }
    var co = corpusOf(c);
    if (!co.ex || (!reveal && !state.settings.showSent)) { box.hidden = true; return; }
    box.hidden = false;
    box.classList.toggle('revealed', !!reveal);
    box.style.cursor = reveal ? 'pointer' : 'default';
    $('#sentEn').innerHTML = reveal ? highlight(co.ex, c.w) : maskWord(co.ex, c.w);
    var zh = reveal || state.settings.showZh;
    var zhEl = $('#sentZh');
    zhEl.textContent = zh ? (co.exZh || '') : '';
    zhEl.hidden = !zh || !co.exZh;
    $('#sentTip').textContent = reveal ? '🔊 点这里听整句' : '答完可听整句';
  }

  function showHint() {
    var c = current();
    if (!c || S.phase !== 'answer') return;
    S.hint += 1;
    var hint = $('#hintline');
    if (S.hint === 1) {
      hint.innerHTML = '首字母 <b>' + esc(c.first) + '</b> · 共 ' + c.len + ' 个字母' + (c.hyphen ? '（含连字符）' : '');
    } else if (S.hint === 2) {
      hint.innerHTML = '释义：<b style="letter-spacing:0">' + esc(c.zh) + '</b> · ' + esc(c.pos || '') + ' · ' + esc(c.theme);
    } else {
      hint.innerHTML = '答案：<b style="letter-spacing:2px">' + esc(c.w) + '</b>';
      submit(true);
    }
  }

  function isNewWord(w) { return !state.words[w.w]; }

  function submit(forceWrong) {
    if (!S.active) return;
    var c = current(); if (!c) return;
    var inp = $('#answer');
    var val = inp.value;

    if (S.phase === 'retype') {
      if (!normalize(val)) { shake(inp); return; }
      if (normalize(val) === normalize(c.w)) { nextCard(); }
      else { shake(inp); toast('照抄一遍：' + c.w); }
      return;
    }

    var cmp = compare(val, c.w);
    var ok = cmp.ok && !forceWrong;
    if (!val.trim() && !forceWrong) { shake(inp); return; }

    var today = todayKey();
    var wasNew = isNewWord(c);
    var st = grade(state.words[c.w], ok, today);
    state.words[c.w] = st;
    if (wasNew && ok) S.newN += 1;
    if (wasNew) bumpHistory(today, 'new', 1);
    bumpHistory(today, 'n', 1);
    if (ok) { bumpHistory(today, 'ok', 1); S.right += 1; } else { S.wrong += 1; }
    bumpStreak(today);
    save();

    if (ok) {
      beep(true);
      S.phase = 'done';
      $('.p-card').classList.add('has-fb');
      $('#subzh').hidden = true;
      $('#feedback').innerHTML = '<div class="fb-title ok">✓ 正确</div>' + wordCardHTML(c, false);
      inp.classList.add('good'); inp.disabled = true;
      renderSentence(true);
      $('#nextBtn').hidden = false;
      $('#nextBtn').focus();
      if (state.settings.speakSent) setTimeout(function () { if (S.phase === 'done' && current() === c) Speech.playSentence(c); }, 220);
    } else {
      beep(false);
      inp.classList.add('bad');
      $('.p-card').classList.add('has-fb');
      $('#subzh').hidden = true;
      renderSentence(true);
      $('#feedback').innerHTML =
        '<div class="fb-title bad">✗ 拼错了</div>' +
        '<div class="diff">' + diffHTML(cmp) + '</div>' +
        (cmp.extra ? '<div class="fb-sub">多打了：<span class="mono">' + esc(cmp.extra) + '</span></div>' : '') +
        wordCardHTML(c, false) +
        '<div class="fb-sub" style="color:var(--amber)">照抄一遍才能继续</div>';
      if (state.settings.requireRetype) {
        S.phase = 'retype';
        inp.value = ''; inp.className = 'answer-input retype'; inp.disabled = false;
        inp.placeholder = '照抄：' + c.w;
        inp.focus();
      } else {
        S.phase = 'done';
        $('#nextBtn').hidden = false;
        setTimeout(nextCard, 1200);
      }
      queueRetry(c);
    }
  }

  function queueRetry(c) {
    if (c.__requeued) return;
    c.__requeued = true;
    var pos = Math.min(S.i + 6, S.cards.length);
    S.cards.splice(pos, 0, Object.assign({}, c, { __requeued: false }));
  }

  function nextCard() {
    if ($('#reviewMask') && !$('#reviewMask').hidden) return;
    S.i += 1;
    renderCard();
  }

  function showPrev() {
    if (!S.active) return;
    if (S.i <= 0) { toast('已经是第一个词了'); return; }
    $('#reviewBody').innerHTML = wordCardHTML(S.cards[S.i - 1], true);
    $('#reviewMask').hidden = false;
    $('#reviewClose').focus();
  }

  function closePrev() {
    $('#reviewMask').hidden = true;
    var inp = $('#answer');
    if (S.phase === 'done') $('#nextBtn').focus();
    else inp.focus();
  }

  function shuffleArr(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // 跨主题穿插：每个主题内部打散，然后按"剩余词数加权"抽取，且不连续出同一主题
  function interleaveByTheme(cards) {
    var buckets = {}, keys = [];
    cards.forEach(function (c) {
      var t = c.theme || '其他';
      if (!buckets[t]) { buckets[t] = []; keys.push(t); }
      buckets[t].push(c);
    });
    keys.forEach(function (t) { buckets[t] = shuffleArr(buckets[t]); });
    var out = [], total = cards.length, prev = null;
    while (out.length < total) {
      var alive = keys.filter(function (t) { return buckets[t].length && t !== prev; });
      if (!alive.length) alive = keys.filter(function (t) { return buckets[t].length; });
      if (!alive.length) break;
      var weight = 0;
      alive.forEach(function (t) { weight += buckets[t].length; });
      var r = Math.random() * weight, pick = alive[alive.length - 1];
      for (var i = 0; i < alive.length; i++) {
        r -= buckets[alive[i]].length;
        if (r <= 0) { pick = alive[i]; break; }
      }
      out.push(buckets[pick].shift());
      prev = pick;
    }
    return out;
  }

  function shuffleIn(arr) {
    if (!state.settings.shuffle) return arr.slice();
    return interleaveByTheme(arr);
  }

  function finish() {
    if (S.finished) return;
    S.finished = true;
    S.active = false;
    var total = S.right + S.wrong;
    var acc = total ? Math.round(S.right / total * 100) : 0;
    var mins = Math.max(1, Math.round((Date.now() - S.started) / 60000));
    var box = document.createElement('div');
    box.className = 'modal';
    box.innerHTML =
      '<div class="modal-in">' +
      '<h2>本轮完成</h2>' +
      '<div class="grid3" style="margin:16px 0">' +
      '<div class="stat"><div class="k">作答</div><div class="v">' + total + ' <small>词</small></div></div>' +
      '<div class="stat"><div class="k">正确率</div><div class="v">' + acc + '%</div></div>' +
      '<div class="stat"><div class="k">用时</div><div class="v">' + mins + ' <small>分钟</small></div></div>' +
      '</div>' +
      '<p class="muted">答对 ' + S.right + ' · 答错 ' + S.wrong + ' · 新词 ' + S.newN + '</p>' +
      '<div class="row" style="justify-content:flex-end">' +
      '<button class="btn" id="mHome">回首页</button>' +
      '<button class="btn primary" id="mAgain">再来一轮</button>' +
      '</div></div>';
    document.body.appendChild(box);
    $('#mHome', box).onclick = function () { box.remove(); showView('home'); renderHome(); };
    $('#mAgain', box).onclick = function () {
      box.remove();
      var q = shuffleIn(buildQueue(WORDS, state.words, state.settings, todayKey(), todayNewCount()));
      startSession(q);
    };
    renderHome();
  }

  function shake(el) { el.classList.add('bad'); setTimeout(function () { el.classList.remove('bad'); }, 320); }

  /* ================= 统计记录 ================= */
  function bumpHistory(day, field, n) {
    var h = state.history[day] || { n: 0, ok: 0, new: 0 };
    h[field] = (h[field] || 0) + n;
    state.history[day] = h;
  }
  function bumpStreak(day) {
    if (state.streak.last === day) return;
    var y = addDays(day, -1);
    state.streak.days = state.streak.last === y ? (state.streak.days || 0) + 1 : 1;
    state.streak.last = day;
  }
  function todayNewCount() {
    var h = state.history[todayKey()];
    return h ? h.new || 0 : 0;
  }
  function totals() {
    var t = { n: 0, ok: 0, mastered: 0, learned: 0 };
    Object.keys(state.history).forEach(function (d) { t.n += state.history[d].n || 0; t.ok += state.history[d].ok || 0; });
    Object.keys(state.words).forEach(function (w) {
      var s = state.words[w]; t.learned++;
      if (s.box >= 3) t.mastered++;
    });
    return t;
  }

  /* ================= 听力选项扫读 ================= */
  // 练的不是听力，是「放音前把 4 个选项的差异找出来」的速度。
  var SC = { on: false, phase: 'read', cur: null, sec: 0, t0: 0, deadline: 0, tick: null,
             n: 0, ok: 0, sum: 0, lastIdx: -1, lastCat: '', P: '', S: '', mine: {} };

  function scanMult() { return SCAN_MULT[state.settings.scanSpeed] || 1; }
  function scanSeconds(g) { return Math.max(4, Math.round(g.sec * scanMult())); }

  // 四个选项共有的开头 / 结尾——这部分根本不用读
  function commonPrefix(list) {
    if (!list.length) return '';
    var p = String(list[0]);
    for (var i = 1; i < list.length; i++) {
      var s = String(list[i]), j = 0;
      while (j < p.length && j < s.length && p.charAt(j) === s.charAt(j)) j++;
      p = p.slice(0, j);
      if (!p) break;
    }
    return p;
  }
  function commonSuffix(list) {
    var rev = list.map(function (s) { return String(s).split('').reverse().join(''); });
    return commonPrefix(rev).split('').reverse().join('');
  }
  // 逐字打标签：灰=四选项相同，黄=该划的，绿=你划对了，红=你划多了
  function scanCompareHTML(text, diff, P, S, marks) {
    text = String(text);
    var n = text.length, i, cls = new Array(n);
    for (i = 0; i < n; i++) cls[i] = '';
    var pLen = P ? Math.min(P.length, n) : 0;
    for (i = 0; i < pLen; i++) cls[i] = 'dim';
    if (S) {
      var sLen = Math.min(S.length, n - pLen);
      for (i = n - sLen; i < n; i++) if (i >= 0) cls[i] = 'dim';
    }
    var dStart = diff ? text.indexOf(diff, pLen) : -1;
    if (dStart < 0 && diff) dStart = text.indexOf(diff);
    var dEnd = dStart >= 0 ? dStart + diff.length : -1;
    var my = new Array(n);
    for (i = 0; i < n; i++) my[i] = false;
    (marks || []).forEach(function (m) {
      for (var q = Math.max(0, m[0]); q < Math.min(n, m[1]); q++) my[q] = true;
    });
    for (i = 0; i < n; i++) {
      var inD = dEnd > dStart && i >= dStart && i < dEnd;
      if (my[i] && inD) cls[i] = 'ok';
      else if (my[i]) cls[i] = 'extra';
      else if (inD) cls[i] = 'miss';
    }
    var out = '', k = 0;
    while (k < n) {
      var v = cls[k], j = k;
      while (j < n && cls[j] === v) j++;
      var seg = esc(text.slice(k, j));
      out += v ? '<span class="sc-' + v + '">' + seg + '</span>' : seg;
      k = j;
    }
    return out;
  }

  // 只统计「该划的那几个字」有没有被划到
  function scanDiffStat(text, diff, P, marks) {
    var n = text.length, i;
    var pLen = P ? Math.min(P.length, n) : 0;
    var dStart = diff ? text.indexOf(diff, pLen) : -1;
    if (dStart < 0 && diff) dStart = text.indexOf(diff);
    var dEnd = dStart >= 0 ? dStart + diff.length : -1;
    var my = new Array(n);
    for (i = 0; i < n; i++) my[i] = false;
    (marks || []).forEach(function (m) {
      for (var q = Math.max(0, m[0]); q < Math.min(n, m[1]); q++) my[q] = true;
    });
    var r = { want: 0, hit: 0, extra: 0, miss: 0 };
    for (i = 0; i < n; i++) {
      var inD = dEnd > dStart && i >= dStart && i < dEnd;
      if (inD) { r.want += 1; if (my[i]) r.hit += 1; else r.miss += 1; }
      else if (my[i]) r.extra += 1;
    }
    return r;
  }

  // 读题阶段：把用户划的区间画成色块
  function scanReadHTML(text, marks) {
    if (!marks || !marks.length) return esc(text);
    var n = text.length, my = new Array(n), i;
    for (i = 0; i < n; i++) my[i] = false;
    marks.forEach(function (m) {
      for (var q = Math.max(0, m[0]); q < Math.min(n, m[1]); q++) my[q] = true;
    });
    var out = '', k = 0;
    while (k < n) {
      var v = my[k], j = k;
      while (j < n && my[j] === v) j++;
      var seg = esc(text.slice(k, j));
      out += v ? '<span class="sc-mark" data-s="' + k + '" data-e="' + j + '">' + seg + '</span>' : seg;
      k = j;
    }
    return out;
  }

  // 选中位置 → 在 .sc-txt 里的字符下标
  function txtIndex(host, node, offset) {
    if (node === host) return offset;   // 整块被选中
    var walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT, null);
    var idx = 0, t;
    while ((t = walker.nextNode())) {
      if (t === node) return idx + offset;
      idx += t.nodeValue.length;
    }
    return -1;
  }
  function closestTxtEl(node) {
    while (node && node.nodeType !== 1) node = node.parentNode;
    while (node) {
      if (node.classList && node.classList.contains('sc-txt')) return node;
      if (node.id === 'scOpts') return null;
      node = node.parentElement;
    }
    return null;
  }

  function scanRecord(sec, ok, hit, want) {
    var s = state.scan;
    s.n += 1; s.sum += sec; if (ok) s.ok += 1;
    s.hit = (s.hit || 0) + (hit || 0);
    s.want = (s.want || 0) + (want || 0);
    var d = todayKey();
    var day = s.days[d] || { n: 0, ok: 0, sum: 0, hit: 0, want: 0 };
    day.n += 1; day.sum += sec; if (ok) day.ok += 1;
    day.hit = (day.hit || 0) + (hit || 0);
    day.want = (day.want || 0) + (want || 0);
    s.days[d] = day;
    save();
  }

  function scanStopTick() { if (SC.tick) { clearInterval(SC.tick); SC.tick = null; } }

  function scanPick() {
    var cand = SCAN.map(function (g, i) { return i; });
    if (SC.lastCat) {
      var byCat = cand.filter(function (i) { return SCAN[i].cat !== SC.lastCat; });
      if (byCat.length) cand = byCat;
    }
    if (cand.length > 1 && SC.lastIdx >= 0) {
      var byIdx = cand.filter(function (i) { return i !== SC.lastIdx; });
      if (byIdx.length) cand = byIdx;
    }
    return cand[Math.floor(Math.random() * cand.length)];
  }

  function scanBegin() {
    if (!SCAN.length) { toast('没有扫读数据'); return; }
    SC = { on: true, phase: 'read', cur: null, sec: 0, t0: 0, deadline: 0, tick: null,
           n: 0, ok: 0, sum: 0, lastIdx: -1, lastCat: '', P: '', S: '', mine: {} };
    SC.hit = 0; SC.want = 0;
    showView('scan');
    scanNext();
  }

  function scanNext() {
    if (!SC.on) return;
    var idx = scanPick();
    var g = SCAN[idx];
    SC.cur = g; SC.lastIdx = idx; SC.lastCat = g.cat;
    SC.phase = 'read';
    SC.mine = {};
    SC.sec = scanSeconds(g);
    SC.t0 = performance.now();
    SC.deadline = SC.t0 + SC.sec * 1000;
    SC.P = commonPrefix(g.opts.map(function (o) { return o[0]; }));
    SC.S = commonSuffix(g.opts.map(function (o) { return o[0]; }));
    // 只有句末标点这种"公共尾巴"没有意义，还会把句号灰成看不见
    if (SC.S.length < 3 || !/[A-Za-z]/.test(SC.S)) SC.S = '';

    $('#scCat').textContent = g.cat;
    $('#scType').hidden = true;
    $('#scAsk').hidden = true;
    var el = $('#scSec');
    el.textContent = SC.sec.toFixed(1); el.className = '';
    $('#scFill').style.width = '100%';
    $('#scOpts').classList.remove('revealed');
    var html = '';
    g.opts.forEach(function (o, i) {
      html += '<li data-idx="' + i + '"><i>' + 'ABCD'.charAt(i) + '</i>' +
              '<span class="sc-txt">' + esc(o[0]) + '</span></li>';
    });
    $('#scOpts').innerHTML = html;
    $('#scFoot').innerHTML = '鼠标划出四个选项的差异（点色块可取消）· 划完按 <kbd>Enter</kbd> 停表';
    $('#scTally').textContent = SC.n + ' 组';
    scanStartTick();
  }

  function scanPaintOption(idx) {
    var lis = $$('#scOpts li');
    var li = lis[idx];
    if (!li || !SC.cur) return;
    var span = li.querySelector('.sc-txt');
    if (!span) return;
    span.innerHTML = scanReadHTML(SC.cur.opts[idx][0], SC.mine[idx] || []);
  }

  function scanStartTick() {
    scanStopTick();
    SC.tick = setInterval(function () {
      var left = SC.deadline - performance.now();
      if (left <= 0) { scanReveal(SC.sec, true); return; }
      $('#scFill').style.width = Math.max(0, left / (SC.sec * 1000) * 100) + '%';
      var s = left / 1000, el = $('#scSec');
      el.textContent = s.toFixed(1);
      el.className = s <= 3 ? 'warn' : (s <= 6 ? 'mid' : '');
    }, 100);
  }

  function scanReveal(elapsed, timeout) {
    if (!SC.on || SC.phase !== 'read') return;
    scanStopTick();
    SC.phase = 'shown';
    var g = SC.cur, ok = !timeout && elapsed <= SC.sec;

    // 先算划词成绩
    var tot = { want: 0, hit: 0, extra: 0, miss: 0 };
    g.opts.forEach(function (o, i) {
      var r = scanDiffStat(o[0], o[1], SC.P, SC.mine[i] || []);
      tot.want += r.want; tot.hit += r.hit; tot.extra += r.extra; tot.miss += r.miss;
    });
    var rate = tot.want ? Math.round(tot.hit / tot.want * 100) : 0;

    SC.n += 1; SC.sum += elapsed; if (ok) SC.ok += 1;
    SC.hit += tot.hit; SC.want += tot.want;
    scanRecord(elapsed, ok, tot.hit, tot.want);
    beep(ok && rate >= 60);

    $('#scFill').style.width = '0%';
    var el = $('#scSec');
    el.textContent = elapsed.toFixed(1);
    el.className = ok ? 'good' : 'warn';

    var lis = $$('#scOpts li');
    g.opts.forEach(function (o, i) {
      var span = lis[i] && lis[i].querySelector('.sc-txt');
      if (span) span.innerHTML = scanCompareHTML(o[0], o[1], SC.P, SC.S, SC.mine[i] || []);
    });
    $('#scOpts').classList.add('revealed');
    var ty = $('#scType');
    ty.hidden = false; ty.textContent = g.type;
    var ask = $('#scAsk');
    ask.hidden = false; ask.textContent = '问：' + g.ask;

    var marked = Object.keys(SC.mine).some(function (k) { return SC.mine[k].length; });
    var line1 = (ok ? '<b class="sc-okc">✓ 达标</b>' : '<b class="sc-badc">✗ 超时</b>') +
      ' · 用时 ' + elapsed.toFixed(1) + ' 秒 / 限 ' + SC.sec + ' 秒';
    var line2;
    if (!marked) {
      line2 = '<span class="sc-dim2">这组没划 · 黄色就是该划的地方，下一组用鼠标划一下试试</span>';
    } else {
      line2 = '命中 <b class="sc-okc">' + tot.hit + '</b>/' + tot.want + ' 字' +
        (tot.extra ? ' · 多划 <b class="sc-badc">' + tot.extra + '</b> 字' : '') +
        (tot.miss ? ' · 漏 <b class="sc-missc">' + tot.miss + '</b> 字' : '') +
        ' · <b class="sc-dim2">灰</b>=相同 <b class="sc-missc">黄</b>=该划 <b class="sc-okc">绿</b>=划对 <b class="sc-badc">红</b>=划多';
    }
    $('#scFoot').innerHTML = line1 + '<br>' + line2 +
      '<span class="sc-dim2">　按 <kbd>Enter</kbd> 下一组</span>';
    $('#scTally').textContent = SC.n + ' 组';
  }

  // 读题阶段：鼠标划词 / 点击取消
  function scanMouseUp(e) {
    if (!SC.on || SC.phase !== 'read') return;
    var sel = window.getSelection();
    if (!sel) return;

    if (sel.isCollapsed) {
      // 点一下已划的色块 = 取消
      var mk = e.target && e.target.closest ? e.target.closest('.sc-mark') : null;
      if (!mk) return;
      var li0 = mk.closest('li');
      if (!li0) return;
      var i0 = parseInt(li0.dataset.idx, 10);
      var s0 = parseInt(mk.dataset.s, 10), e0 = parseInt(mk.dataset.e, 10);
      SC.mine[i0] = (SC.mine[i0] || []).filter(function (m) {
        return m[1] <= s0 || m[0] >= e0;
      });
      scanPaintOption(i0);
      return;
    }
    if (!sel.rangeCount) return;
    var r = sel.getRangeAt(0);
    var host = closestTxtEl(r.commonAncestorContainer);
    sel.removeAllRanges();
    if (!host) { toast('一次划一个选项里的词'); return; }
    var li = host.parentElement;
    var idx = parseInt(li.dataset.idx, 10);
    var a = txtIndex(host, r.startContainer, r.startOffset);
    var b = txtIndex(host, r.endContainer, r.endOffset);
    if (a < 0 || b < 0) return;
    var s = Math.min(a, b), en = Math.max(a, b);
    if (en - s < 1) return;
    var arr = SC.mine[idx] || (SC.mine[idx] = []);
    var same = -1;
    for (var k = 0; k < arr.length; k++) { if (arr[k][0] === s && arr[k][1] === en) { same = k; break; } }
    if (same >= 0) arr.splice(same, 1); else arr.push([s, en]);
    scanPaintOption(idx);
  }

  function scanClearMarks() {
    if (!SC.on || SC.phase !== 'read') return;
    SC.mine = {};
    $$('#scOpts li').forEach(function (li, i) { scanPaintOption(i); });
  }

  function scanQuit() {
    scanStopTick();
    var n = SC.n, ok = SC.ok, sum = SC.sum, hit = SC.hit || 0, want = SC.want || 0;
    SC.on = false; SC.phase = 'shown';
    if (!n) { showView('home'); renderHome(); return; }
    var avg = sum / n, rate = Math.round(ok / n * 100);
    var mk = want ? Math.round(hit / want * 100) : 0;
    var box = document.createElement('div');
    box.className = 'modal';
    box.innerHTML =
      '<div class="modal-in">' +
      '<h2>扫读小结</h2>' +
      '<div class="grid4" style="margin:16px 0">' +
      '<div class="stat"><div class="k">组数</div><div class="v">' + n + ' <small>组</small></div></div>' +
      '<div class="stat"><div class="k">平均用时</div><div class="v">' + avg.toFixed(1) + ' <small>秒</small></div></div>' +
      '<div class="stat"><div class="k">达标率</div><div class="v">' + rate + '%</div></div>' +
      '<div class="stat"><div class="k">划词命中</div><div class="v">' + mk + '%</div></div>' +
      '</div>' +
      '<p class="muted">达标 ' + ok + ' 组 · 超时 ' + (n - ok) + ' 组。' +
      (rate >= 90 && mk >= 85 ? '速度和准确度都够了，去练听力本身。'
        : (rate < 90 ? '先把速度压到 10 秒以内。' : '速度够了，但划偏了——你眼睛在扫，脑子没在找差异。')) + '</p>' +
      '<div class="row" style="justify-content:flex-end">' +
      '<button class="btn" id="scHome">回首页</button>' +
      '<button class="btn primary" id="scAgain">再来一组</button>' +
      '</div></div>';
    document.body.appendChild(box);
    $('#scHome', box).onclick = function () { box.remove(); showView('home'); renderHome(); };
    $('#scAgain', box).onclick = function () { box.remove(); scanBegin(); };
    renderHome();
    renderScanSpeed();
  }

  function renderScanSpeed() {
    $$('#scSpeed button').forEach(function (b) {
      b.classList.toggle('on', b.dataset.sp === (state.settings.scanSpeed || 'normal'));
    });
  }

  function renderScanStats() {
    var s = state.scan;
    var el = function (id) { return $('#' + id); };
    if (el('scTotalN')) el('scTotalN').textContent = s.n;
    var avg = s.n ? (s.sum / s.n).toFixed(1) + ' <small>秒</small>' : '—';
    if (el('scAvg')) el('scAvg').innerHTML = avg;
    if (el('scRate')) el('scRate').textContent = s.n ? Math.round(s.ok / s.n * 100) + '%' : '—';
    if (el('scMark')) el('scMark').textContent = s.want ? Math.round((s.hit || 0) / s.want * 100) + '%' : '—';
  }

  /* ================= 视图渲染 ================= */
  function showView(name) {
    $$('.view').forEach(function (v) { v.classList.remove('active'); });
    var v = $('#view-' + name); if (v) v.classList.add('active');
    $$('#tabs button').forEach(function (b) { b.classList.toggle('active', b.dataset.view === name); });
    if (name === 'home') renderHome();
    if (name === 'wrong') renderWrong();
    if (name === 'stats') renderStats();
    if (name === 'words') renderWords();
    if (name === 'settings') renderSettings();
    if (name === 'scan') renderScanSpeed();
    if (name !== 'scan' && SC.on) { SC.on = false; scanStopTick(); }
    if (name !== 'practice' && S.active) { /* 切走不打断，但停止发音 */ }
  }

  function renderHome() {
    var today = todayKey();
    var h = state.history[today] || { n: 0, ok: 0, new: 0 };
    var goal = state.settings.dailyNew;
    var pct = Math.min(100, Math.round(h.n / Math.max(goal, 1) * 100));
    $('#ring').style.setProperty('--p', pct);
    $('#ringNum').textContent = h.n;
    $('#ringLabel').textContent = '今日已答 / 目标 ' + goal;
    $('#sStreak').textContent = state.streak.days || 0;
    var due = 0;
    WORDS.forEach(function (w) {
      if (!inScope(w)) return;
      var s = state.words[w.w]; if (s && s.due <= today) due++;
    });
    $('#sDue').textContent = due;
    $('#sAcc').textContent = h.n ? Math.round(h.ok / h.n * 100) + '%' : '—';
    var pool = WORDS.filter(function (w) { return inScope(w); }).length;
    $('#poolInfo').textContent = '当前池：' + pool + ' 词 · ' + (state.settings.mode === 'listen' ? '听音拼写' : state.settings.mode === 'zh' ? '看中写英' : '混合');
    $('#dayChip').textContent = today + ' · 第 ' + ((state.streak.days || 0) + (state.streak.last === today ? 0 : 1)) + ' 天';
    var scEl = $('#homeScanStat');
    if (scEl) {
      var td = (state.scan.days || {})[today];
      scEl.textContent = td && td.n
        ? '今日 ' + td.n + ' 组 · 达标 ' + Math.round(td.ok / td.n * 100) + '% · 平均 ' +
          (td.sum / td.n).toFixed(1) + ' 秒' +
          (td.want ? ' · 划中 ' + Math.round((td.hit || 0) / td.want * 100) + '%' : '')
        : '今日还没练';
    }
  }

  function renderWrong() {
    var list = WORDS.filter(function (w) { var s = state.words[w.w]; return s && s.bad > 0; })
      .map(function (w) { return { w: w, s: state.words[w.w] }; })
      .sort(function (a, b) { return b.s.bad - a.s.bad; });
    var body = $('#wrongBody'); body.innerHTML = '';
    $('#wrongEmpty').hidden = list.length > 0;
    list.forEach(function (x, i) {
      var tr = document.createElement('tr');
      tr.innerHTML = '<td class="dim">' + (i + 1) + '</td>' +
        '<td class="w">' + esc(x.w.w) + '</td>' +
        '<td>' + esc(x.w.zh) + '</td>' +
        '<td class="dim">' + esc(x.w.theme) + '</td>' +
        '<td><b style="color:var(--bad)">' + x.s.bad + '</b></td>' +
        '<td class="dim mono" style="font-size:12px">' + esc(x.s.last || '') + '</td>';
      body.appendChild(tr);
    });
  }

  function renderStats() {
    var t = totals();
    $('#tTotal').textContent = t.n;
    $('#tAcc').textContent = t.n ? Math.round(t.ok / t.n * 100) + '%' : '—';
    $('#tMastered').textContent = t.mastered;
    renderScanStats();
    var bars = $('#bars'); bars.innerHTML = '';
    var days = [];
    for (var i = 13; i >= 0; i--) days.push(addDays(todayKey(), -i));
    days.forEach(function (d) {
      var h = state.history[d];
      var pct = h && h.n ? h.ok / h.n : 0;
      var b = document.createElement('div');
      b.className = 'bar';
      b.innerHTML = '<i style="height:' + Math.max(2, Math.round(pct * 100)) + '%"></i><span>' + d.slice(5) + '</span>';
      b.title = d + '：' + (h ? h.n + ' 题 / ' + Math.round(pct * 100) + '%' : '无记录');
      bars.appendChild(b);
    });
    var themes = {};
    WORDS.forEach(function (w) { themes[w.theme] = themes[w.theme] || { n: 0, m: 0 }; themes[w.theme].n++; });
    Object.keys(state.words).forEach(function (k) {
      var w = WORDS.filter(function (x) { return x.w === k; })[0];
      if (w && state.words[k].box >= 3) themes[w.theme].m++;
    });
    var box = $('#themeStats'); box.innerHTML = '';
    Object.keys(themes).forEach(function (name) {
      var x = themes[name], pct = Math.round(x.m / x.n * 100);
      var row = document.createElement('div');
      row.className = 'theme-row';
      row.innerHTML = '<span class="muted">' + esc(name) + '</span>' +
        '<span class="track"><i style="width:' + pct + '%"></i></span>' +
        '<span class="pct">' + pct + '%</span>';
      box.appendChild(row);
    });
  }

  function renderWords() {
    var q = ($('#search').value || '').toLowerCase().trim();
    var th = $('#fTheme').value, ti = $('#fTier').value;
    var body = $('#wordsBody'); body.innerHTML = '';
    var shown = 0;
    WORDS.forEach(function (w) {
      if (th && w.theme !== th) return;
      if (ti && w.tier !== ti) return;
      if (q && w.w.toLowerCase().indexOf(q) < 0 && (w.zh || '').indexOf(q) < 0) return;
      shown++;
      if (shown > 400) return;
      var s = state.words[w.w];
      var status = !s ? '<span class="dim">未学</span>' :
        (s.box >= 3 ? '<span style="color:var(--ok)">掌握 ' + s.box + '/5</span>' : '<span class="muted">' + s.box + '/5 · ' + s.due + '</span>');
      var tr = document.createElement('tr');
      tr.innerHTML = '<td class="dim">' + w.id + '</td>' +
        '<td class="w">' + esc(w.w) + '</td>' +
        '<td class="dim">' + esc(w.pos) + '</td>' +
        '<td>' + esc(w.zh) + '</td>' +
        '<td class="dim">' + esc(w.theme) + '</td>' +
        '<td>' + status + '</td>';
      body.appendChild(tr);
    });
    $('#wordsCount').textContent = '显示 ' + Math.min(shown, 400) + ' / 共 ' + WORDS.length + ' 词';
  }

  function renderSettings() {
    var s = state.settings;
    $('#setMode').value = s.mode;
    $('#setDaily').value = s.dailyNew;
    $('#setTier').value = s.tier;
    $('#setAccent').value = s.accent;
    $('#setRate').value = s.rate;
    $('#rateVal').textContent = Number(s.rate).toFixed(2).replace(/0$/, '') + '×';
    $('#setAuto').checked = !!s.autoPlay;
    $('#setZh').checked = !!s.showZh;
    $('#setSent').checked = !!s.showSent;
    $('#setSpeakSent').checked = !!s.speakSent;
    $('#setShuffle').checked = !!s.shuffle;
    $('#setRetype').checked = !!s.requireRetype;
    $('#setSound').checked = !!s.sound;
  }

  /* ================= 交互绑定 ================= */
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(t.__h); t.__h = setTimeout(function () { t.classList.remove('show'); }, 1800);
  }
  function banner(msg) {
    var b = $('#banner'); b.textContent = msg; b.hidden = false;
  }

  function beginToday() {
    var q = shuffleIn(buildQueue(WORDS, state.words, state.settings, todayKey(), todayNewCount()));
    if (!q.length) {
      toast('今天的任务已完成，或该档位已学完。');
      return;
    }
    startSession(q);
  }

  function bind() {
    $('#tabs').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-view]');
      if (!b) return;
      var v = b.dataset.view;
      if (v === 'practice' && !S.active) { startSession(shuffleIn(buildQueue(WORDS, state.words, state.settings, todayKey(), todayNewCount()))); return; }
      if (v === 'scan') { if (SC.on) showView('scan'); else scanBegin(); return; }
      showView(v);
    });
    $('#startBtn').onclick = beginToday;
    $('#scQuit').onclick = scanQuit;
    $('#scOpts').addEventListener('mouseup', scanMouseUp);
    document.addEventListener('mouseup', function (e) {
      if (!SC.on || !$('#view-scan').classList.contains('active')) return;
      if ($('#scOpts').contains(e.target)) return;   // 已在 #scOpts 上处理
      scanMouseUp(e);
    });
    $('#homeScanBtn').onclick = scanBegin;
    $('#scSpeed').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-sp]');
      if (!b) return;
      state.settings.scanSpeed = b.dataset.sp;
      save();
      renderScanSpeed();
      toast('计时：' + b.textContent + '（下一组生效）');
    });
    $('#reviewBtn').onclick = function () {
      var list = WORDS.filter(function (w) { var s = state.words[w.w]; return s && s.bad > 0; }).slice(0, 30);
      if (!list.length) { toast('还没有错词'); return; }
      startSession(shuffleIn(list));
    };
    $('#playBtn').onclick = function () { var c = current(); if (c) Speech.play(c); };
    $('#sent').onclick = function () {
      var c = current(); if (!c) return;
      if (S.phase === 'answer') { toast('答完这一词才能听整句'); return; }
      Speech.playSentence(c);
    };
    $('#prevBtn').onclick = showPrev;
    $('#nextBtn').onclick = nextCard;
    $('#reviewClose').onclick = closePrev;
    $('#quitBtn').onclick = function () { if (confirm('退出本轮？进度已保存。')) { S.active = false; Speech.stop(); showView('home'); } };
    $('#practiceWrong').onclick = function () {
      var list = WORDS.filter(function (w) { var s = state.words[w.w]; return s && s.bad > 0; }).slice(0, 30);
      if (!list.length) { toast('还没有错词'); return; }
      startSession(shuffleIn(list));
    };
    $('#exportWrong').onclick = exportWrongCSV;
    $('#answer').addEventListener('keydown', function (e) {
      if (e.isComposing) return;
      if (e.key === 'Enter') {
        e.preventDefault(); e.stopPropagation();
        if (S.phase === 'done') nextCard(); else submit(false);
      }
    });
    // 中文输入法误输入：只保留英文字母、连字符、空格、撇号
    $('#answer').addEventListener('input', function () {
      var v = this.value;
      var cleaned = v.replace(/[^A-Za-z\- ']/g, '');
      if (cleaned !== v) {
        this.value = cleaned;
        if (/[\u4e00-\u9fa5]/.test(v)) toast('输入法切到英文（当前是中文）');
      }
    });
    $('#search').addEventListener('input', renderWords);
    $('#fTheme').onchange = renderWords;
    $('#fTier').onchange = renderWords;

    [['setMode', 'mode'], ['setAccent', 'accent'], ['setTier', 'tier']].forEach(function (p) {
      $('#' + p[0]).onchange = function () { state.settings[p[1]] = this.value; save(); renderHome(); };
    });
    $('#setDaily').onchange = function () {
      var v = Math.max(10, Math.min(300, Number(this.value) || 100));
      state.settings.dailyNew = v; this.value = v; save(); renderHome();
    };
    $('#setRate').oninput = function () {
      state.settings.rate = Number(this.value);
      $('#rateVal').textContent = state.settings.rate.toFixed(2).replace(/0$/, '') + '×';
      save();
    };
    $('#setAuto').onchange = function () { state.settings.autoPlay = this.checked; save(); };
    $('#setZh').onchange = function () {
      state.settings.showZh = this.checked; save();
      if (S.active) {
        var c = current();
        if (c && S.mode === 'listen' && S.phase === 'answer') { $('#subzh').textContent = this.checked ? (c.zh || '') : ''; $('#subzh').hidden = !this.checked; }
        if (c && S.phase === 'answer') renderSentence(false);
      }
    };
    $('#setShuffle').onchange = function () { state.settings.shuffle = this.checked; save(); };
    $('#setSent').onchange = function () {
      state.settings.showSent = this.checked; save();
      if (S.active) {
        var c = current();
        if (c && S.phase === 'answer') renderSentence(false);
      }
    };
    $('#setSpeakSent').onchange = function () { state.settings.speakSent = this.checked; save(); };
    $('#setRetype').onchange = function () { state.settings.requireRetype = this.checked; save(); };
    $('#setSound').onchange = function () { state.settings.sound = this.checked; save(); };

    $('#btnExport').onclick = exportJSON;
    $('#btnImport').onclick = function () { $('#fileImport').click(); };
    $('#fileImport').onchange = importJSON;
    $('#btnReset').onclick = function () {
      if (!confirm('确定清空全部进度？此操作不可撤销。')) return;
      state = defaultState(); save(); renderHome(); toast('已重置');
    };

    $('#hintBtn').onclick = function () { showHint(); };

    document.addEventListener('keydown', function (e) {
      if (!S.active || !$('#view-practice').classList.contains('active')) return;
      if (e.defaultPrevented) return;   // 输入框里已处理过（Enter / 提示等），避免重复触发
      var inp = $('#answer');
      var inInput = document.activeElement === inp;
      var mask = $('#reviewMask');

      // 回看面板打开时：Enter / Esc 关闭
      if (mask && !mask.hidden) {
        if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); closePrev(); }
        return;
      }

      // 带修饰键的提示快捷键：输入法组合中也能用，且不会和字母冲突
      if (e.key === 'F1' || ((e.ctrlKey || e.altKey) && (e.key === 'h' || e.key === 'H'))) {
        e.preventDefault(); showHint(); return;
      }
      if (e.isComposing) return;

      if (e.altKey && e.key === 'ArrowLeft') { e.preventDefault(); showPrev(); return; }
      if (e.key === 'Escape') { $('#quitBtn').click(); return; }
      if (e.code === 'Space') {
        e.preventDefault();
        var c = current();
        if (!c) return;
        // 答完之后：Space 读整句（输入框已禁用，不会和打字冲突）
        if (S.phase === 'done') Speech.playSentence(c);
        else if (S.mode === 'listen') Speech.play(c);
        return;
      }
      // 单独按 H：只在还没开始打字时当提示；且不拦截字符，h 仍会打进输入框
      if (e.key === 'h' || e.key === 'H') {
        if (!inInput || !inp.value) showHint();
        return;
      }
      if (e.key === 'Enter' && !inInput) {
        e.preventDefault();
        if (S.phase === 'done') nextCard(); else submit(false);
      }
    });

    // 扫读页快捷键：Enter 停表 / 下一组，Esc 结束
    document.addEventListener('keydown', function (e) {
      if (!SC.on || !$('#view-scan').classList.contains('active')) return;
      if (e.isComposing) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        if (SC.phase === 'read') scanReveal((performance.now() - SC.t0) / 1000, false);
        else scanNext();
        return;
      }
      if (e.key === 'Backspace') { e.preventDefault(); scanClearMarks(); return; }
      if (e.key === 'Escape') { e.preventDefault(); scanQuit(); }
    });
  }

  /* ================= 导出 / 导入 ================= */
  function download(name, text, type) {
    var blob = new Blob([text], { type: type || 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  }
  function exportJSON() {
    download('拼写进度_' + todayKey() + '.json', JSON.stringify(state, null, 2), 'application/json');
    toast('已导出');
  }
  function importJSON(e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var data = JSON.parse(r.result);
        if (!data || (data.v !== 1 && data.v !== 2)) throw new Error('格式不符');
        state = Object.assign(defaultState(), data);
        state.settings = Object.assign(defaultState().settings, data.settings || {});
        save(); renderHome(); toast('导入成功');
      } catch (err) { toast('导入失败：' + err.message); }
    };
    r.readAsText(f);
  }
  function exportWrongCSV() {
    var rows = [['word', 'pos', 'zh', 'theme', 'wrong', 'last']];
    WORDS.forEach(function (w) {
      var s = state.words[w.w];
      if (s && s.bad > 0) rows.push([w.w, w.pos, w.zh, w.theme, s.bad, s.last || '']);
    });
    if (rows.length === 1) { toast('还没有错词'); return; }
    var csv = '\ufeff' + rows.map(function (r) {
      return r.map(function (x) { return '"' + String(x).replace(/"/g, '""') + '"'; }).join(',');
    }).join('\r\n');
    download('错词本_' + todayKey() + '.csv', csv, 'text/csv;charset=utf-8');
    toast('已导出 ' + (rows.length - 1) + ' 个错词');
  }

  /* ================= 启动 ================= */
  function init() {
    load();
    window.addEventListener('pagehide', save);
    window.addEventListener('beforeunload', save);
    if (!storageOK) banner('浏览器禁用了本地存储，进度可能无法保存。请用 Edge 打开，或改用本地服务器模式（见 README）。');
    $('#brandSub').textContent = 'CET-6 · ' + WORDS.length + ' 词';
    var themes = [];
    WORDS.forEach(function (w) { if (themes.indexOf(w.theme) < 0) themes.push(w.theme); });
    var f = $('#fTheme');
    themes.forEach(function (t) { var o = document.createElement('option'); o.value = t; o.textContent = t; f.appendChild(o); });
    bind();
    renderHome();
    var q = location.search;
    if (q.indexOf('demo=1') >= 0) {
      showView('practice');
      startSession(WORDS.slice(0, 4), { demo: true });
    }
    if (window.speechSynthesis) speechSynthesis.onvoiceschanged = function () {};
  }

  // 供 tests.html 使用：暴露纯函数
  window.__SPELL__ = {
    normalize: normalize, compare: compare, grade: grade, buildQueue: buildQueue,
    todayKey: todayKey, addDays: addDays, lcsFlags: lcsFlags, defaultState: defaultState,
    maskWord: maskWord, highlight: highlight,
    commonPrefix: commonPrefix, commonSuffix: commonSuffix,
    scanCompareHTML: scanCompareHTML, scanDiffStat: scanDiffStat, scanReadHTML: scanReadHTML,
    scanMult: scanMult,
    scanState: function () { return { n: SC.n, ok: SC.ok, phase: SC.phase, sec: SC.sec }; },
    interleaveByTheme: interleaveByTheme, tierSet: tierSet, inScope: inScope,
    settings: function () { return state.settings; },
    session: function () {
      var c = S.active ? current() : null;
      return S.active ? { i: S.i, n: S.cards.length, word: c && c.w, tier: c && c.tier, phase: S.phase, hint: S.hint } : null;
    },
    queue: function () { return S.cards.map(function (c) { return { w: c.w, theme: c.theme, tier: c.tier }; }); },
    state: function () { return state; }
  };

  if (document.getElementById('app')) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})();
