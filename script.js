(function () {
  const META_KEY = 'groupRecord_meta';
  const GROUP_SESSION_PREFIX = 'group_session_';
  var MEMBER_LABELS = {
    leader: 'Leader',
    'co-leader': 'Co-Leader',
    a: 'A',
    b: 'B',
    c: 'C',
    d: 'D',
    e: 'E',
    f: 'F'
  };
  var MEMBER_TABLE_CODES = ['leader', 'co-leader', 'a', 'b', 'c', 'd', 'e', 'f'];
  var MEMBER_NOTE_CODES = ['a', 'b', 'c', 'd', 'e', 'f'];
  var SEAT_COUNT = 8;

  /** 與 panss.js ITEMS 順序一致，供匯出頁加總 P／N／G */
  var PANSS_ITEM_DEFS = [
    { code: 'P1', catKey: 'P' },
    { code: 'P2', catKey: 'P' },
    { code: 'P3', catKey: 'P' },
    { code: 'P4', catKey: 'P' },
    { code: 'P5', catKey: 'P' },
    { code: 'P6', catKey: 'P' },
    { code: 'P7', catKey: 'P' },
    { code: 'N1', catKey: 'N' },
    { code: 'N2', catKey: 'N' },
    { code: 'N3', catKey: 'N' },
    { code: 'N4', catKey: 'N' },
    { code: 'N5', catKey: 'N' },
    { code: 'N6', catKey: 'N' },
    { code: 'N7', catKey: 'N' },
    { code: 'G1', catKey: 'G' },
    { code: 'G2', catKey: 'G' },
    { code: 'G3', catKey: 'G' },
    { code: 'G4', catKey: 'G' },
    { code: 'G5', catKey: 'G' },
    { code: 'G6', catKey: 'G' },
    { code: 'G7', catKey: 'G' },
    { code: 'G8', catKey: 'G' },
    { code: 'G9', catKey: 'G' },
    { code: 'G10', catKey: 'G' },
    { code: 'G11', catKey: 'G' },
    { code: 'G12', catKey: 'G' },
    { code: 'G13', catKey: 'G' },
    { code: 'G14', catKey: 'G' },
    { code: 'G15', catKey: 'G' },
    { code: 'G16', catKey: 'G' }
  ];
  var PANSS_TOTAL_ITEMS = PANSS_ITEM_DEFS.length;

  function localKeyForSession(sessionIndex) {
    return 'groupRecord_session_' + String(sessionIndex);
  }

  function groupSessionStorageKey(sessionIndex) {
    return GROUP_SESSION_PREFIX + String(sessionIndex);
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
    } catch (e) {
      // 容量不足或私密模式等情境略過
    }
  }

  function loadMeta() {
    var data = readJSON(META_KEY);
    if (!data || typeof data !== 'object') return;

    var theme = document.getElementById('group-theme');
    var period = document.getElementById('group-period');
    var leader = document.getElementById('leader');
    var coLeader = document.getElementById('co-leader');

    if (theme && data.groupTheme != null) theme.value = String(data.groupTheme);
    if (period && data.groupPeriod != null) period.value = String(data.groupPeriod);
    if (leader && data.leader != null) leader.value = String(data.leader);
    if (coLeader && data.coLeader != null) coLeader.value = String(data.coLeader);
  }

  function saveMeta() {
    writeJSON(META_KEY, {
      groupTheme: (document.getElementById('group-theme') || {}).value || '',
      groupPeriod: (document.getElementById('group-period') || {}).value || '',
      leader: (document.getElementById('leader') || {}).value || '',
      coLeader: (document.getElementById('co-leader') || {}).value || ''
    });
  }

  function loadSessions() {
    var rows = document.querySelectorAll('.overview-table tbody tr');
    rows.forEach(function (row, idx) {
      var n = idx + 1;
      var data = readJSON(localKeyForSession(n));
      if (!data || typeof data !== 'object') return;

      var inputs = row.querySelectorAll('.cell-input');
      if (inputs[0] && data.date != null) inputs[0].value = String(data.date);
      if (inputs[1] && data.time != null) inputs[1].value = String(data.time);
      if (inputs[2] && data.theme != null) inputs[2].value = String(data.theme);
    });
  }

  function saveSession(sessionIndex, row) {
    var inputs = row.querySelectorAll('.cell-input');
    writeJSON(localKeyForSession(sessionIndex), {
      date: inputs[0] ? inputs[0].value : '',
      time: inputs[1] ? inputs[1].value : '',
      theme: inputs[2] ? inputs[2].value : ''
    });
  }

  function bindMeta() {
    var ids = ['group-theme', 'group-period', 'leader', 'co-leader'];
    ids.forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', saveMeta);
      el.addEventListener('change', saveMeta);
    });
  }

  function bindSessions() {
    var rows = document.querySelectorAll('.overview-table tbody tr');
    rows.forEach(function (row, idx) {
      var n = idx + 1;
      row.querySelectorAll('.cell-input').forEach(function (inp) {
        inp.addEventListener('input', function () {
          saveSession(n, row);
        });
        inp.addEventListener('change', function () {
          saveSession(n, row);
        });
      });
    });
  }

  function bindEnterButtons() {
    var rows = document.querySelectorAll('.overview-table tbody tr');
    rows.forEach(function (row, idx) {
      var n = idx + 1;
      var btn = row.querySelector('.btn-enter');
      if (!btn) return;
      btn.addEventListener('click', function () {
        saveMeta();
        saveSession(n, row);
        window.location.href = 'session.html?session=' + encodeURIComponent(String(n));
      });
    });
  }

  function escapeHtml(s) {
    if (s == null) return '';
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function flushIndexFormToStorage() {
    saveMeta();
    var rows = document.querySelectorAll('.overview-table tbody tr');
    rows.forEach(function (row, idx) {
      saveSession(idx + 1, row);
    });
  }

  function findSeatByMember(seatBySeat, memberCode) {
    if (!seatBySeat || typeof seatBySeat !== 'object') return null;
    var keys = Object.keys(seatBySeat);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (seatBySeat[k] === memberCode) return k;
    }
    return null;
  }

  function seatDisplayForMember(seatBySeat, memberCode) {
    var seatKey = findSeatByMember(seatBySeat, memberCode);
    if (seatKey == null) return '待選';
    var num = parseInt(seatKey, 10);
    if (!Number.isFinite(num)) return '待選';
    return num + '號座';
  }

  function sessionPayloadHasContent(d) {
    if (!d || typeof d !== 'object') return false;
    if (d.date || d.time || d.recorder) {
      if (String(d.date || '').trim() || String(d.time || '').trim() || String(d.recorder || '').trim()) return true;
    }
    if (d.seatBySeat && typeof d.seatBySeat === 'object' && Object.keys(d.seatBySeat).length > 0) return true;
    for (var i = 0; i < MEMBER_NOTE_CODES.length; i++) {
      var code = MEMBER_NOTE_CODES[i];
      if (d[code] != null && String(d[code]).trim() !== '') return true;
    }
    return false;
  }

  /** 與 session.js 一致：PANSS 正式完成（completed===true 或舊版無 completed 欄） */
  function hasPanssFormallyCompleted(sessionNum, memberLower, type) {
    if (sessionNum == null) return false;
    var memberUpper = String(MEMBER_LABELS[memberLower] || memberLower).toUpperCase();
    var key = panssStorageKey(sessionNum, memberUpper, type);
    try {
      var raw = localStorage.getItem(key);
      if (raw == null || raw === '') return false;
      var data = JSON.parse(raw);
      if (data && typeof data === 'object' && Object.prototype.hasOwnProperty.call(data, 'completed')) {
        return data.completed === true;
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  /** 八座皆分配且 Leader／Co-Leader／A–F 各座唯一 */
  function isSeatLayoutComplete(seatBySeat) {
    if (!seatBySeat || typeof seatBySeat !== 'object') return false;
    var used = {};
    for (var s = 1; s <= SEAT_COUNT; s++) {
      var sk = String(s);
      var m = seatBySeat[sk];
      if (!m || !Object.prototype.hasOwnProperty.call(MEMBER_LABELS, m)) return false;
      if (used[m]) return false;
      used[m] = true;
    }
    for (var i = 0; i < MEMBER_TABLE_CODES.length; i++) {
      if (!used[MEMBER_TABLE_CODES[i]]) return false;
    }
    return true;
  }

  /**
   * 首頁「完成」：紀錄表 Date／Time／Recorder、座位配置、A–F 整體反應、A–F PANSS 前／後測皆正式完成。
   */
  function isSessionCompleteForOverview(sessionIndex, d) {
    if (!d || typeof d !== 'object') return false;
    if (!String(d.date || '').trim()) return false;
    if (!String(d.time || '').trim()) return false;
    if (!String(d.recorder || '').trim()) return false;
    if (!isSeatLayoutComplete(d.seatBySeat)) return false;
    for (var i = 0; i < MEMBER_NOTE_CODES.length; i++) {
      var code = MEMBER_NOTE_CODES[i];
      if (!String(d[code] || '').trim()) return false;
    }
    for (var j = 0; j < MEMBER_NOTE_CODES.length; j++) {
      var c = MEMBER_NOTE_CODES[j];
      if (!hasPanssFormallyCompleted(sessionIndex, c, 'pre')) return false;
      if (!hasPanssFormallyCompleted(sessionIndex, c, 'post')) return false;
    }
    return true;
  }

  /** 依各次 group_session_N 是否達「完成」條件，更新首頁「完成／未完成」 */
  function setOverviewRowStatusBadge(row, isComplete) {
    var badge = row.querySelector('.status-badge');
    if (!badge) return;
    if (isComplete) {
      badge.textContent = '完成';
      badge.className = 'status-badge status-badge--complete';
    } else {
      badge.textContent = '未完成';
      badge.className = 'status-badge';
    }
  }

  function refreshOverviewStatusFromStorage() {
    var rows = document.querySelectorAll('.overview-table tbody tr');
    rows.forEach(function (row, idx) {
      var n = idx + 1;
      var payload = readJSON(groupSessionStorageKey(n));
      setOverviewRowStatusBadge(row, isSessionCompleteForOverview(n, payload));
    });
  }

  function bindIndexStatusOnReturn() {
    function tick() {
      if (!document.querySelector('.page-index')) return;
      refreshOverviewStatusFromStorage();
    }
    window.addEventListener('pageshow', tick);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) tick();
    });
  }

  function panssStorageKey(sessionNum, memberUpper, type) {
    return 'group_panss_' + String(sessionNum) + '_' + memberUpper + '_' + type;
  }

  function countPanssAnswered(data) {
    if (!data || typeof data !== 'object') return 0;
    var scores = data.scores;
    if (!scores) return 0;
    if (Array.isArray(scores)) {
      var c = 0;
      for (var i = 0; i < scores.length; i++) {
        var v = scores[i];
        if (v != null && Number.isFinite(Number(v))) c += 1;
      }
      return c;
    }
    if (typeof scores === 'object') {
      var keys = Object.keys(scores);
      var c2 = 0;
      for (var j = 0; j < keys.length; j++) {
        var v2 = scores[keys[j]];
        if (v2 != null && Number.isFinite(Number(v2))) c2 += 1;
      }
      return c2;
    }
    return 0;
  }

  function panssStatusLabel(data) {
    if (!data) return '未填寫';
    if (Object.prototype.hasOwnProperty.call(data, 'completed') && data.completed === true) return '已完成';
    if (Object.prototype.hasOwnProperty.call(data, 'completed') && data.completed === false) {
      var n = countPanssAnswered(data);
      return n > 0 ? '暫存（' + n + '/30）' : '未填寫';
    }
    return '已完成';
  }

  function readPanssForMember(sessionNum, memberLower, type) {
    var letter = String(MEMBER_LABELS[memberLower] || memberLower).toUpperCase();
    return readJSON(panssStorageKey(sessionNum, letter, type));
  }

  function scoresMapFromStoredPanss(data) {
    if (!data || typeof data !== 'object') return null;
    var scores = data.scores;
    if (scores && typeof scores === 'object' && !Array.isArray(scores)) return scores;
    if (Array.isArray(scores)) return panssArrayToScoresMap(scores);
    if (Array.isArray(data)) return panssArrayToScoresMap(data);
    return null;
  }

  function panssArrayToScoresMap(arr) {
    if (!Array.isArray(arr) || arr.length < PANSS_TOTAL_ITEMS) return null;
    var out = {};
    for (var i = 0; i < PANSS_ITEM_DEFS.length; i++) {
      var v = arr[i];
      out[PANSS_ITEM_DEFS[i].code] = v == null ? null : Number(v);
    }
    return out;
  }

  function computePanssTotalsFromMap(scoresMap) {
    if (!scoresMap || typeof scoresMap !== 'object') return null;
    var p = 0;
    var n = 0;
    var g = 0;
    var answered = 0;
    for (var i = 0; i < PANSS_ITEM_DEFS.length; i++) {
      var row = PANSS_ITEM_DEFS[i];
      var v = scoresMap[row.code];
      if (v == null || !Number.isFinite(Number(v))) continue;
      v = Number(v);
      answered += 1;
      if (row.catKey === 'P') p += v;
      else if (row.catKey === 'N') n += v;
      else if (row.catKey === 'G') g += v;
    }
    return { p: p, n: n, g: g, all: p + n + g, answered: answered };
  }

  function summarizePanssScores(data) {
    var map = scoresMapFromStoredPanss(data);
    if (!map) return { complete: false, answered: 0, p: null, n: null, g: null, all: null };
    var t = computePanssTotalsFromMap(map);
    if (!t) return { complete: false, answered: 0, p: null, n: null, g: null, all: null };
    var complete = t.answered === PANSS_TOTAL_ITEMS;
    return {
      complete: complete,
      answered: t.answered,
      p: t.p,
      n: t.n,
      g: t.g,
      all: t.all
    };
  }

  function formatPanssSummaryFourCells(summary) {
    if (!summary || summary.answered === 0) {
      return (
        '<td class="export-panss-cell export-panss-empty">—</td>' +
        '<td class="export-panss-cell export-panss-empty">—</td>' +
        '<td class="export-panss-cell export-panss-empty">—</td>' +
        '<td class="export-panss-cell export-panss-empty">—</td>'
      );
    }
    var title = summary.complete ? '' : ' title="已填 ' + summary.answered + '/30 題；下列為已填題之分項合計"';
    var cls = 'export-panss-cell' + (summary.complete ? '' : ' export-panss-partial');
    return (
      '<td class="' + cls + '"' + title + '>' +
      summary.all +
      '</td><td class="' +
      cls +
      '"' +
      title +
      '>' +
      summary.p +
      '</td><td class="' +
      cls +
      '"' +
      title +
      '>' +
      summary.n +
      '</td><td class="' +
      cls +
      '"' +
      title +
      '>' +
      summary.g +
      '</td>'
    );
  }

  function buildPanssExportSummaryTableHtml(sessionNum) {
    var head =
      '<thead><tr>' +
      '<th scope="col" rowspan="2">成員</th>' +
      '<th scope="colgroup" colspan="4">PANSS 前測</th>' +
      '<th scope="colgroup" colspan="4">PANSS 後測</th>' +
      '</tr><tr>' +
      '<th scope="col">總分</th><th scope="col">P</th><th scope="col">N</th><th scope="col">G</th>' +
      '<th scope="col">總分</th><th scope="col">P</th><th scope="col">N</th><th scope="col">G</th>' +
      '</tr></thead>';
    var rows = [];
    for (var i = 0; i < MEMBER_NOTE_CODES.length; i++) {
      var code = MEMBER_NOTE_CODES[i];
      var label = MEMBER_LABELS[code] || code;
      var pre = readPanssForMember(sessionNum, code, 'pre');
      var post = readPanssForMember(sessionNum, code, 'post');
      var preS = summarizePanssScores(pre);
      var postS = summarizePanssScores(post);
      rows.push(
        '<tr><th scope="row">' +
          escapeHtml(label) +
          '</th>' +
          formatPanssSummaryFourCells(preS) +
          formatPanssSummaryFourCells(postS) +
          '</tr>'
      );
    }
    return (
      '<table class="export-panss-summary-table">' +
      head +
      '<tbody>' +
      rows.join('') +
      '</tbody></table>' +
      '<p class="export-panss-footnote">※ 未答滿 30 題時，總分與 P／N／G 均僅為「已填答題項」之分項合計，供暫存進度參考；答滿 30 題後與 PANSS 表單底部加總一致。</p>'
    );
  }

  function buildSeatMapListHtml(seatBySeat) {
    var rows = [];
    for (var s = 1; s <= 8; s++) {
      var code = seatBySeat && seatBySeat[String(s)];
      var who = code ? MEMBER_LABELS[code] || code : '—';
      rows.push('<tr><th scope="row">' + s + ' 號</th><td>' + escapeHtml(who) + '</td></tr>');
    }
    return (
      '<table class="index-print-seat-table"><tbody>' +
      rows.join('') +
      '</tbody></table>'
    );
  }

  function buildMemberTableHtml(sessionNum, payload) {
    var seatBySeat = payload && payload.seatBySeat && typeof payload.seatBySeat === 'object' ? payload.seatBySeat : {};
    var rowHtml = [];
    for (var i = 0; i < MEMBER_TABLE_CODES.length; i++) {
      var code = MEMBER_TABLE_CODES[i];
      var name = MEMBER_LABELS[code] || code;
      var seat = seatDisplayForMember(seatBySeat, code);
      var cells = '';
      if (code === 'leader' || code === 'co-leader') {
        cells =
          '<td class="index-print-na">不適用</td>' +
          '<td class="index-print-na">不適用</td>' +
          '<td class="index-print-na">不適用</td>';
      } else {
        var pre = readPanssForMember(sessionNum, code, 'pre');
        var post = readPanssForMember(sessionNum, code, 'post');
        cells =
          '<td class="index-print-panss">' +
          escapeHtml(panssStatusLabel(pre)) +
          '</td>' +
          '<td class="index-print-notes-cell"><div class="index-print-notes">' +
          escapeHtml((payload && payload[code] != null ? payload[code] : '') || '') +
          '</div></td>' +
          '<td class="index-print-panss">' +
          escapeHtml(panssStatusLabel(post)) +
          '</td>';
      }
      rowHtml.push(
        '<tr><th scope="row">' +
          escapeHtml(name) +
          '</th><td>' +
          escapeHtml(seat) +
          '</td>' +
          cells +
          '</tr>'
      );
    }
    return (
      '<table class="index-print-record-table"><thead><tr>' +
      '<th scope="col">成員</th><th scope="col">座位</th>' +
      '<th scope="col">PANSS 前測</th><th scope="col">整體反應</th><th scope="col">PANSS 後測</th>' +
      '</tr></thead><tbody>' +
      rowHtml.join('') +
      '</tbody></table>'
    );
  }

  function appendSeasonDocHeader(parts, titleHtml, subtitleHtml) {
    parts.push('<div class="index-print-doc">');
    parts.push('<header class="index-print-header">');
    parts.push('<h1 class="index-print-title">' + titleHtml + '</h1>');
    parts.push('<p class="index-print-subtitle">' + subtitleHtml + '</p>');
    parts.push('</header>');
  }

  function appendSeasonMetaSection(parts, meta) {
    var theme = meta.groupTheme != null ? String(meta.groupTheme) : '';
    var period = meta.groupPeriod != null ? String(meta.groupPeriod) : '';
    var leader = meta.leader != null ? String(meta.leader) : '';
    var coLeader = meta.coLeader != null ? String(meta.coLeader) : '';

    parts.push('<section class="index-print-section" aria-label="團體基本資料">');
    parts.push('<h2 class="index-print-section-title">團體基本資料</h2>');
    parts.push('<dl class="index-print-meta-dl">');
    parts.push('<div><dt>團體主題名稱</dt><dd>' + escapeHtml(theme) + '</dd></div>');
    parts.push('<div><dt>團體期間</dt><dd>' + escapeHtml(period) + '</dd></div>');
    parts.push('<div><dt>帶領者</dt><dd>' + escapeHtml(leader) + '</dd></div>');
    parts.push('<div><dt>協同帶領者</dt><dd>' + escapeHtml(coLeader) + '</dd></div>');
    parts.push('</dl>');
    parts.push('</section>');
  }

  function appendOneSessionBlock(parts, n, options) {
    var withPanssExport = options && options.withPanssExport === true;

    var overview = readJSON(localKeyForSession(n)) || {};
    var ovDate = overview.date != null ? String(overview.date) : '';
    var ovTime = overview.time != null ? String(overview.time) : '';
    var ovTheme = overview.theme != null ? String(overview.theme) : '';
    var payload = readJSON(groupSessionStorageKey(n));

    var blockClass = 'index-print-session-block';
    if (n > 1) blockClass += ' index-print-session-block--pagebreak';

    parts.push('<section class="' + blockClass + '" aria-label="第' + n + '次團體紀錄">');
    parts.push('<h2 class="index-print-session-title">第 ' + n + ' 次團體紀錄</h2>');
    parts.push('<div class="index-print-session-overview">');
    parts.push('<span><strong>總覽 · 日期</strong> ' + escapeHtml(ovDate || '—') + '</span>');
    parts.push('<span><strong>時間</strong> ' + escapeHtml(ovTime || '—') + '</span>');
    parts.push('<span><strong>主題</strong> ' + escapeHtml(ovTheme || '—') + '</span>');
    parts.push('</div>');

    if (!sessionPayloadHasContent(payload)) {
      parts.push(
        '<p class="index-print-empty-note">（尚無已儲存之紀錄表內容；若曾於總覽填寫欄位，仍以上方總覽為準。）</p>'
      );
      if (withPanssExport) {
        parts.push('<h3 class="index-print-subhead">PANSS 分數摘要（A–F）</h3>');
        parts.push(buildPanssExportSummaryTableHtml(n));
      }
      parts.push('</section>');
      return;
    }

    var docDate = payload.date != null ? String(payload.date) : '';
    var docTime = payload.time != null ? String(payload.time) : '';
    var recorder = payload.recorder != null ? String(payload.recorder) : '';
    parts.push('<div class="index-print-session-meta">');
    parts.push('<span><strong>紀錄表 · Date</strong> ' + escapeHtml(docDate || '—') + '</span>');
    parts.push('<span><strong>Time</strong> ' + escapeHtml(docTime || '—') + '</span>');
    parts.push('<span><strong>Recorder</strong> ' + escapeHtml(recorder || '—') + '</span>');
    parts.push('</div>');

    parts.push('<h3 class="index-print-subhead">固定座位示意（1–8 號）</h3>');
    parts.push(buildSeatMapListHtml(payload.seatBySeat || {}));

    parts.push('<h3 class="index-print-subhead">主紀錄表</h3>');
    parts.push(buildMemberTableHtml(n, payload));

    if (withPanssExport) {
      parts.push('<h3 class="index-print-subhead">PANSS 分數摘要（A–F）</h3>');
      parts.push(buildPanssExportSummaryTableHtml(n));
    }

    parts.push('</section>');
  }

  function buildSeasonPrintInnerHtml() {
    var meta = readJSON(META_KEY) || {};
    var parts = [];
    appendSeasonDocHeader(
      parts,
      escapeHtml('團體心理治療紀錄（整季）'),
      escapeHtml('GROUP SESSION RECORD — FULL SEASON')
    );
    appendSeasonMetaSection(parts, meta);
    for (var n = 1; n <= 8; n++) {
      appendOneSessionBlock(parts, n, { withPanssExport: false });
    }
    parts.push('</div>');
    return parts.join('');
  }

  function buildSeasonExportInnerHtml() {
    var meta = readJSON(META_KEY) || {};
    var parts = [];
    appendSeasonDocHeader(
      parts,
      escapeHtml('團體心理治療紀錄（整季匯出）'),
      escapeHtml('GROUP SESSION RECORD — FULL SEASON EXPORT')
    );
    appendSeasonMetaSection(parts, meta);
    for (var n = 1; n <= 8; n++) {
      appendOneSessionBlock(parts, n, { withPanssExport: true });
    }
    parts.push('</div>');
    return parts.join('');
  }

  function getExportSeasonPageStyles() {
    return [
      'html{font-size:16px;-webkit-text-size-adjust:100%;}',
      'body.page-export-season{margin:0;padding:1.25rem 1rem 2.5rem;font-family:"Segoe UI","Microsoft JhengHei","PingFang TC","Noto Sans TC",sans-serif;line-height:1.45;color:#111;background:#fff;}',
      '.page-export-season .index-print-doc{max-width:210mm;margin:0 auto;padding:0;background:#fff;color:#111;font-size:10.5pt;line-height:1.45;}',
      '.page-export-season .index-print-header{text-align:center;margin-bottom:1rem;padding-bottom:0.75rem;border-bottom:2px solid #1e3a5f;}',
      '.page-export-season .index-print-title{margin:0;font-size:1.35rem;font-weight:700;color:#111;}',
      '.page-export-season .index-print-subtitle{margin:0.35rem 0 0;font-size:0.72rem;letter-spacing:0.06em;color:#444;text-transform:uppercase;}',
      '.page-export-season .index-print-section{margin-bottom:1.1rem;}',
      '.page-export-season .index-print-section-title,.page-export-season .index-print-session-title{margin:0 0 0.5rem;font-size:1.05rem;font-weight:700;color:#111;border-bottom:1px solid #333;padding-bottom:0.35rem;}',
      '.page-export-season .index-print-meta-dl{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:0.5rem 1.25rem;}',
      '.page-export-season .index-print-meta-dl>div{margin:0;}',
      '.page-export-season .index-print-meta-dl dt{margin:0;font-size:0.75rem;font-weight:600;color:#333;}',
      '.page-export-season .index-print-meta-dl dd{margin:0.15rem 0 0;min-height:1.2em;border-bottom:1px solid #bbb;}',
      '.page-export-season .index-print-session-block{margin-top:1.25rem;padding-top:1rem;border-top:3px double #333;}',
      '.page-export-season .index-print-session-block--pagebreak{page-break-before:always;}',
      '.page-export-season .index-print-session-overview,.page-export-season .index-print-session-meta{display:flex;flex-wrap:wrap;gap:0.35rem 1.25rem;margin:0.35rem 0 0.65rem;font-size:0.88rem;color:#222;}',
      '.page-export-season .index-print-session-overview strong,.page-export-season .index-print-session-meta strong{font-weight:600;color:#111;}',
      '.page-export-season .index-print-subhead{margin:0.85rem 0 0.35rem;font-size:0.92rem;font-weight:700;color:#1e3a5f;}',
      '.page-export-season .index-print-empty-note{margin:0.5rem 0 0;font-size:0.85rem;color:#555;font-style:italic;}',
      '.page-export-season .index-print-seat-table{width:100%;max-width:16rem;border-collapse:collapse;font-size:0.82rem;margin:0 0 0.25rem;}',
      '.page-export-season .index-print-seat-table th,.page-export-season .index-print-seat-table td{border:1px solid #666;padding:0.2rem 0.45rem;text-align:left;}',
      '.page-export-season .index-print-seat-table th{width:3.5rem;background:#e8eaed;-webkit-print-color-adjust:exact;print-color-adjust:exact;}',
      '.page-export-season .index-print-record-table{width:100%;border-collapse:collapse;font-size:0.78rem;margin-top:0.35rem;}',
      '.page-export-season .index-print-record-table th,.page-export-season .index-print-record-table td{border:1px solid #444;padding:0.28rem 0.4rem;vertical-align:top;}',
      '.page-export-season .index-print-record-table thead th{background:#e8eaed!important;font-weight:700;-webkit-print-color-adjust:exact;print-color-adjust:exact;}',
      '.page-export-season .index-print-record-table tbody th{background:#f3f4f6;font-weight:600;-webkit-print-color-adjust:exact;print-color-adjust:exact;}',
      '.page-export-season .index-print-na{text-align:center;color:#666;background:#fafafa;}',
      '.page-export-season .index-print-panss{white-space:nowrap;font-size:0.76rem;}',
      '.page-export-season .index-print-notes{white-space:pre-wrap;word-break:break-word;min-height:2em;}',
      '.page-export-season .export-panss-summary-table{width:100%;border-collapse:collapse;font-size:0.74rem;margin-top:0.35rem;}',
      '.page-export-season .export-panss-summary-table th,.page-export-season .export-panss-summary-table td{border:1px solid #444;padding:0.24rem 0.35rem;text-align:center;vertical-align:middle;}',
      '.page-export-season .export-panss-summary-table thead th{background:#e8eaed;font-weight:700;-webkit-print-color-adjust:exact;print-color-adjust:exact;}',
      '.page-export-season .export-panss-summary-table tbody th{background:#f3f4f6;font-weight:600;text-align:center;-webkit-print-color-adjust:exact;print-color-adjust:exact;}',
      '.page-export-season .export-panss-cell{font-variant-numeric:tabular-nums;}',
      '.page-export-season .export-panss-empty{color:#888;}',
      '.page-export-season .export-panss-partial{font-style:italic;background:#fffbeb;}',
      '.page-export-season .export-panss-footnote{margin:0.35rem 0 0;font-size:0.72rem;color:#555;line-height:1.4;}',
      '.page-export-season .export-season-footer{margin:1.75rem auto 0;max-width:210mm;padding-top:1rem;border-top:1px solid #ccc;font-size:0.82rem;color:#444;text-align:center;}',
      '@media print{body.page-export-season{padding:0;}@page{size:A4;margin:12mm;}.page-export-season .export-season-footer{display:none!important;}}'
    ].join('');
  }

  function openSeasonExportWindow() {
    flushIndexFormToStorage();
    var w = window.open('', '_blank');
    if (!w || !w.document) {
      window.alert('無法開啟新視窗，請允許跳出視窗後再試。');
      return;
    }
    var inner = buildSeasonExportInnerHtml();
    var cssBlock = '<style>' + getExportSeasonPageStyles() + '</style>';
    var title = '團體紀錄 — 整季匯出';
    var docHtml =
      '<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="UTF-8">' +
      '<meta name="viewport" content="width=device-width, initial-scale=1.0">' +
      '<title>' +
      escapeHtml(title) +
      '</title>' +
      cssBlock +
      '</head><body class="page-export-season">' +
      inner +
      '<footer class="export-season-footer no-print">' +
      '<p>可直接使用瀏覽器「列印」（Ctrl+P）選擇「另存 PDF」或「Microsoft Print to PDF」下載。</p>' +
      '</footer></body></html>';
    w.document.open();
    w.document.write(docHtml);
    w.document.close();
    try {
      w.focus();
    } catch (e) {}
  }

  function bindExportSeason() {
    var btn = document.getElementById('index-export-season-btn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      openSeasonExportWindow();
    });
  }

  /** 本專案團體紀錄相關鍵：首頁 meta／總覽、各次 session、PANSS */
  var SEASON_STORAGE_PREFIXES = ['groupRecord_', 'group_session_', 'group_panss_'];

  function collectSeasonStorageKeys() {
    var out = [];
    var snap = [];
    var i;
    for (i = 0; i < localStorage.length; i++) {
      snap.push(localStorage.key(i));
    }
    for (i = 0; i < snap.length; i++) {
      var key = snap[i];
      if (key == null) continue;
      for (var p = 0; p < SEASON_STORAGE_PREFIXES.length; p++) {
        if (key.indexOf(SEASON_STORAGE_PREFIXES[p]) === 0) {
          out.push(key);
          break;
        }
      }
    }
    return out;
  }

  function clearAllSeasonStorage() {
    var keys = collectSeasonStorageKeys();
    for (var i = 0; i < keys.length; i++) {
      try {
        localStorage.removeItem(keys[i]);
      } catch (e) {}
    }
  }

  function resetIndexPageAfterClear() {
    var theme = document.getElementById('group-theme');
    var period = document.getElementById('group-period');
    var leader = document.getElementById('leader');
    var coLeader = document.getElementById('co-leader');
    if (theme) theme.value = '';
    if (period) period.value = '';
    if (leader) leader.value = '';
    if (coLeader) coLeader.value = '';

    var rows = document.querySelectorAll('.overview-table tbody tr');
    rows.forEach(function (row) {
      row.querySelectorAll('.cell-input').forEach(function (inp) {
        inp.value = '';
      });
      setOverviewRowStatusBadge(row, false);
    });

    var printRoot = document.getElementById('index-print-season-root');
    if (printRoot) printRoot.innerHTML = '';
  }

  function bindClearSeason() {
    var btn = document.getElementById('index-clear-season-btn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var msg1 =
        '此操作將清除本季所有首頁資料、8次團體紀錄、座位配置與所有 PANSS 評估內容，是否繼續？';
      if (!window.confirm(msg1)) return;
      var msg2 = '請再次確認，清空後無法復原';
      if (!window.confirm(msg2)) return;
      clearAllSeasonStorage();
      resetIndexPageAfterClear();
    });
  }

  function renderSeasonPrint() {
    var root = document.getElementById('index-print-season-root');
    if (!root) return;
    root.innerHTML = buildSeasonPrintInnerHtml();
  }

  function bindPrintSeason() {
    var btn = document.getElementById('index-print-season-btn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      flushIndexFormToStorage();
      renderSeasonPrint();
      window.print();
    });
  }

  function ensureIndexLoginOrRedirect() {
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
    if (!document.querySelector('.page-index')) return;
    if (!ensureIndexLoginOrRedirect()) return;
    renderPageAuthBar();
    bindIdleAutoLogout();

    loadMeta();
    loadSessions();
    refreshOverviewStatusFromStorage();
    bindMeta();
    bindSessions();
    bindEnterButtons();
    bindPrintSeason();
    bindExportSeason();
    bindClearSeason();
    bindIndexStatusOnReturn();

    window.addEventListener('beforeprint', function () {
      if (!document.querySelector('.page-index')) return;
      flushIndexFormToStorage();
      renderSeasonPrint();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
