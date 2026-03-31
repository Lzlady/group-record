(function () {
  var SCORE_MIN = 1;
  var SCORE_MAX = 7;
  var ITEMS = [
    { code: 'P1', cat: '正性症狀（P）', catKey: 'P', item: '妄想' },
    { code: 'P2', cat: '正性症狀（P）', catKey: 'P', item: '思考混亂' },
    { code: 'P3', cat: '正性症狀（P）', catKey: 'P', item: '幻覺行為' },
    { code: 'P4', cat: '正性症狀（P）', catKey: 'P', item: '亢奮' },
    { code: 'P5', cat: '正性症狀（P）', catKey: 'P', item: '誇大' },
    { code: 'P6', cat: '正性症狀（P）', catKey: 'P', item: '多疑／被害' },
    { code: 'P7', cat: '正性症狀（P）', catKey: 'P', item: '敵意' },
    { code: 'N1', cat: '負性症狀（N）', catKey: 'N', item: '情感遲滯' },
    { code: 'N2', cat: '負性症狀（N）', catKey: 'N', item: '情緒撤退' },
    { code: 'N3', cat: '負性症狀（N）', catKey: 'N', item: '人際關係差' },
    { code: 'N4', cat: '負性症狀（N）', catKey: 'N', item: '被動／社交退縮' },
    { code: 'N5', cat: '負性症狀（N）', catKey: 'N', item: '抽象思考困難' },
    { code: 'N6', cat: '負性症狀（N）', catKey: 'N', item: '缺乏自發性與語流' },
    { code: 'N7', cat: '負性症狀（N）', catKey: 'N', item: '刻板思維' },
    { code: 'G1', cat: '一般精神病理（G）', catKey: 'G', item: '身體關注' },
    { code: 'G2', cat: '一般精神病理（G）', catKey: 'G', item: '焦慮' },
    { code: 'G3', cat: '一般精神病理（G）', catKey: 'G', item: '罪惡感' },
    { code: 'G4', cat: '一般精神病理（G）', catKey: 'G', item: '緊張' },
    { code: 'G5', cat: '一般精神病理（G）', catKey: 'G', item: '姿勢與行為異常' },
    { code: 'G6', cat: '一般精神病理（G）', catKey: 'G', item: '憂鬱' },
    { code: 'G7', cat: '一般精神病理（G）', catKey: 'G', item: '動作遲緩' },
    { code: 'G8', cat: '一般精神病理（G）', catKey: 'G', item: '不合作' },
    { code: 'G9', cat: '一般精神病理（G）', catKey: 'G', item: '不尋常想法內容' },
    { code: 'G10', cat: '一般精神病理（G）', catKey: 'G', item: '定向障礙' },
    { code: 'G11', cat: '一般精神病理（G）', catKey: 'G', item: '注意力不佳' },
    { code: 'G12', cat: '一般精神病理（G）', catKey: 'G', item: '判斷力與病識感缺乏' },
    { code: 'G13', cat: '一般精神病理（G）', catKey: 'G', item: '意志障礙' },
    { code: 'G14', cat: '一般精神病理（G）', catKey: 'G', item: '衝動控制不良' },
    { code: 'G15', cat: '一般精神病理（G）', catKey: 'G', item: '過度專注／預占' },
    { code: 'G16', cat: '一般精神病理（G）', catKey: 'G', item: '主動性社交回避' }
  ];

  function parseParam() {
    var params = new URLSearchParams(window.location.search);
    var sessionRaw = params.get('session');
    var memberRaw = params.get('member');
    var typeRaw = params.get('type');

    var session = null;
    if (sessionRaw != null && sessionRaw !== '') {
      var n = parseInt(sessionRaw, 10);
      if (Number.isFinite(n) && n >= 1 && n <= 8) session = n;
    }

    var member = null;
    if (memberRaw != null && memberRaw !== '') {
      var m = String(memberRaw).trim().toUpperCase();
      if (m === 'A' || m === 'B' || m === 'C' || m === 'D' || m === 'E' || m === 'F') {
        member = m;
      }
    }

    var type = null;
    if (typeRaw != null && typeRaw !== '') {
      var t = String(typeRaw).trim().toLowerCase();
      if (t === 'pre' || t === 'post') type = t;
    }

    return { session: session, member: member, type: type };
  }

  function typeToLabel(type) {
    if (type === 'pre') return '前測';
    if (type === 'post') return '後測';
    return '';
  }

  function storageKeyFromParts(session, member, type) {
    return 'group_panss_' + String(session) + '_' + member + '_' + type;
  }

  function readJSON(key) {
    try {
      var raw = localStorage.getItem(key);
      if (raw == null || raw === '') return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  }

  function isValidContext(data) {
    return data.session != null && data.member != null && data.type != null;
  }

  function buildScoreRows(tbody) {
    tbody.innerHTML = '';
    for (var i = 0; i < ITEMS.length; i++) {
      var rowData = ITEMS[i];
      var tr = document.createElement('tr');
      tr.dataset.itemCode = rowData.code;

      var tdCode = document.createElement('th');
      tdCode.scope = 'row';
      tdCode.className = 'panss-item-code';
      tdCode.textContent = rowData.code;

      var tdItem = document.createElement('td');
      tdItem.className = 'panss-item-name';
      tdItem.textContent = rowData.item;

      tr.appendChild(tdCode);
      tr.appendChild(tdItem);

      for (var score = SCORE_MIN; score <= SCORE_MAX; score++) {
        var tdScore = document.createElement('td');
        tdScore.className = 'panss-score-cell';

        var input = document.createElement('input');
        input.type = 'radio';
        input.className = 'panss-score-radio';
        input.name = 'panss-' + rowData.code;
        input.id = 'panss-' + rowData.code + '-' + score;
        input.value = String(score);
        input.dataset.itemCode = rowData.code;
        input.dataset.catKey = rowData.catKey;
        input.setAttribute(
          'aria-label',
          rowData.code + ' ' + rowData.cat + ' — ' + rowData.item + '，分數 ' + score
        );

        tdScore.appendChild(input);
        tr.appendChild(tdScore);
      }

      tbody.appendChild(tr);
    }
  }

  function collectScoresMap() {
    var scores = {};
    for (var i = 0; i < ITEMS.length; i++) {
      var rowData = ITEMS[i];
      var selected = document.querySelector('input[name=\"panss-' + rowData.code + '\"]:checked');
      if (!selected) {
        scores[rowData.code] = null;
      } else {
        var v = parseInt(selected.value, 10);
        scores[rowData.code] = Number.isFinite(v) ? v : null;
      }
    }
    return scores;
  }

  function applyScoresMap(scores) {
    if (!scores || typeof scores !== 'object') return;
    for (var i = 0; i < ITEMS.length; i++) {
      var rowData = ITEMS[i];
      if (!Object.prototype.hasOwnProperty.call(scores, rowData.code)) continue;
      var s = scores[rowData.code];
      if (s == null || s === '') continue;
      var radio = document.getElementById('panss-' + rowData.code + '-' + s);
      if (radio) radio.checked = true;
    }
  }

  function toScoresMapFromLegacyArray(arr) {
    if (!Array.isArray(arr) || arr.length < ITEMS.length) return null;
    var out = {};
    for (var i = 0; i < ITEMS.length; i++) {
      out[ITEMS[i].code] = arr[i] == null ? null : arr[i];
    }
    return out;
  }

  function computeTotals(scoresMap) {
    var p = 0;
    var n = 0;
    var g = 0;
    var answered = 0;
    for (var i = 0; i < ITEMS.length; i++) {
      var rowData = ITEMS[i];
      var v = scoresMap[rowData.code];
      if (v == null || !Number.isFinite(v)) continue;
      answered += 1;
      if (rowData.catKey === 'P') p += v;
      else if (rowData.catKey === 'N') n += v;
      else if (rowData.catKey === 'G') g += v;
    }
    return { p: p, n: n, g: g, all: p + n + g, answered: answered };
  }

  function renderTotals(scoresMap) {
    var totals = computeTotals(scoresMap);
    var pEl = document.getElementById('panss-total-p');
    var nEl = document.getElementById('panss-total-n');
    var gEl = document.getElementById('panss-total-g');
    var aEl = document.getElementById('panss-total-all');
    if (pEl) pEl.textContent = String(totals.p);
    if (nEl) nEl.textContent = String(totals.n);
    if (gEl) gEl.textContent = String(totals.g);
    if (aEl) aEl.textContent = String(totals.all);
  }

  function updateProgressUI(saveBtn) {
    var progressEl = document.getElementById('panss-progress');
    if (!progressEl) return;

    var sm = collectScoresMap();
    var totals = computeTotals(sm);
    var done = totals.answered;
    var total = ITEMS.length;

    if (done >= total) {
      progressEl.textContent = '已完成 ' + total + ' / ' + total + ' 題（已完成）';
      progressEl.classList.add('panss-progress--complete');
    } else {
      progressEl.textContent = '已完成 ' + done + ' / ' + total + ' 題';
      progressEl.classList.remove('panss-progress--complete');
    }

    var btn = saveBtn || document.getElementById('panss-save-btn');
    if (btn && !btn.disabled) {
      if (done >= total) {
        btn.classList.add('panss-save-btn-ready');
      } else {
        btn.classList.remove('panss-save-btn-ready');
      }
    }
  }

  function bindScoreChangeForTotals(tbody, draftKey) {
    tbody.addEventListener('change', function (ev) {
      var t = ev.target;
      if (!t || !t.classList || !t.classList.contains('panss-score-radio')) return;
      var sm = collectScoresMap();
      renderTotals(sm);
      updateProgressUI();
      if (draftKey) saveDraft(draftKey);
    });
  }

  function loadScores(key) {
    var data = readJSON(key);
    if (!data || typeof data !== 'object') return;

    if (data.scores && typeof data.scores === 'object' && !Array.isArray(data.scores)) {
      applyScoresMap(data.scores);
    } else if (Array.isArray(data.scores)) {
      var mapped = toScoresMapFromLegacyArray(data.scores);
      if (mapped) applyScoresMap(mapped);
    } else if (Array.isArray(data)) {
      var mappedLegacy = toScoresMapFromLegacyArray(data);
      if (mappedLegacy) applyScoresMap(mappedLegacy);
    }
  }

  function allAnswered(scoresMap) {
    for (var i = 0; i < ITEMS.length; i++) {
      var code = ITEMS[i].code;
      var v = scoresMap[code];
      if (v == null || !Number.isFinite(v)) return false;
    }
    return true;
  }

  function saveScores(key) {
    var scoresMap = collectScoresMap();
    if (!allAnswered(scoresMap)) {
      window.alert('請完成全部 30 題評分後再儲存');
      return false;
    }
    writeJSON(key, {
      v: 1,
      completed: true,
      scores: scoresMap
    });
    return true;
  }

  function saveDraft(key) {
    var scoresMap = collectScoresMap();
    writeJSON(key, {
      v: 1,
      completed: false,
      scores: scoresMap
    });
  }

  function ensurePanssLoginOrRedirect() {
    var isLoggedIn = sessionStorage.getItem('isLoggedIn');
    if (isLoggedIn === 'true') return true;
    window.location.href = 'login.html';
    return false;
  }

  var IDLE_TIMEOUT_MS = 600000;

  function bindIdleAutoLogout() {
    var timerId = null;

    function logoutByIdle() {
      sessionStorage.removeItem('isLoggedIn');
      sessionStorage.removeItem('staffId');
      window.location.href = 'login.html';
    }

    function resetIdleTimer() {
      if (timerId != null) {
        clearTimeout(timerId);
      }
      timerId = setTimeout(logoutByIdle, IDLE_TIMEOUT_MS);
    }

    document.addEventListener('click', resetIdleTimer, true);
    document.addEventListener('input', resetIdleTimer, true);
    document.addEventListener('keydown', resetIdleTimer, true);
    document.addEventListener('mousemove', resetIdleTimer, true);
    resetIdleTimer();
  }

  function renderPageAuthBar() {
    var root = document.getElementById('page-auth-bar');
    if (!root) return;
    var staffId = String(sessionStorage.getItem('staffId') || '').trim();
    root.innerHTML =
      '<span class="page-auth-label">目前登入：' +
      (staffId ? staffId : '—') +
      '</span>' +
      '<button type="button" class="page-auth-logout" id="page-auth-logout-btn">登出</button>';
    var btn = document.getElementById('page-auth-logout-btn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      sessionStorage.removeItem('isLoggedIn');
      sessionStorage.removeItem('staffId');
      window.location.href = 'login.html';
    });
  }

  function init() {
    if (!ensurePanssLoginOrRedirect()) return;
    renderPageAuthBar();
    bindIdleAutoLogout();
    var summaryEl = document.getElementById('panss-summary');
    var hintEl = document.getElementById('panss-form-hint');
    var tbody = document.getElementById('panss-score-tbody');
    var saveBtn = document.getElementById('panss-save-btn');
    var backBtn = document.getElementById('panss-back-btn');

    if (!summaryEl || !tbody || !saveBtn || !backBtn) return;

    var data = parseParam();
    var sessionLabel = data.session != null ? '第' + data.session + '次團體' : '（場次未指定）';
    var memberLabel = data.member ? '成員 ' + data.member : '（成員未指定）';
    var typeLabel = typeToLabel(data.type);
    if (!typeLabel && data.type == null) typeLabel = '（前測／後測未指定）';

    var parts = [sessionLabel, memberLabel, typeLabel];
    summaryEl.textContent = parts.join(' ｜ ');
    document.title = (isValidContext(data) ? summaryEl.textContent : 'PANSS') + ' — PANSS';

    buildScoreRows(tbody);
    renderTotals(collectScoresMap());
    updateProgressUI(saveBtn);

    if (!isValidContext(data)) {
      if (hintEl) {
        hintEl.hidden = false;
        hintEl.textContent =
          '網址缺少有效參數（session=1–8、member=A–F、type=pre 或 post）。無法填答與儲存，請由團體紀錄主表之 PANSS 按鈕進入。';
      }
      saveBtn.disabled = true;
      saveBtn.classList.remove('panss-save-btn-ready');
      var prog = document.getElementById('panss-progress');
      if (prog) {
        prog.textContent = '—';
        prog.classList.remove('panss-progress--complete');
      }
      var inputs = tbody.querySelectorAll('.panss-score-radio');
      inputs.forEach(function (inp) {
        inp.disabled = true;
      });
      backBtn.addEventListener('click', function () {
        if (data.session != null) {
          window.location.href = 'session.html?session=' + encodeURIComponent(String(data.session));
        } else {
          window.location.href = 'index.html';
        }
      });
      return;
    }

    if (hintEl) {
      hintEl.hidden = true;
    }

    var key = storageKeyFromParts(data.session, data.member, data.type);
    loadScores(key);
    renderTotals(collectScoresMap());
    bindScoreChangeForTotals(tbody, key);
    updateProgressUI(saveBtn);

    var finalized = false;
    function flushDraftIfNeeded() {
      if (finalized) return;
      saveDraft(key);
    }
    function onVisibilityDraft() {
      if (document.hidden) flushDraftIfNeeded();
    }
    window.addEventListener('pagehide', flushDraftIfNeeded);
    window.addEventListener('beforeunload', flushDraftIfNeeded);
    document.addEventListener('visibilitychange', onVisibilityDraft);

    function tearDownAutoDraft() {
      finalized = true;
      window.removeEventListener('pagehide', flushDraftIfNeeded);
      window.removeEventListener('beforeunload', flushDraftIfNeeded);
      document.removeEventListener('visibilitychange', onVisibilityDraft);
    }

    backBtn.addEventListener('click', function () {
      flushDraftIfNeeded();
      tearDownAutoDraft();
      window.location.href = 'session.html?session=' + encodeURIComponent(String(data.session));
    });

    saveBtn.addEventListener('click', function () {
      var ok = saveScores(key);
      if (!ok) return;
      tearDownAutoDraft();
      window.location.href = 'session.html?session=' + encodeURIComponent(String(data.session));
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
