(function () {
  // 依照需求使用：group_session_1 ~ group_session_8
  var STORAGE_PREFIX = 'group_session_';
  var SEAT_COUNT = 8;

  // 主紀錄表座位欄的成員代碼（含 Leader/Co-Leader）
  var MEMBER_CODES = ['leader', 'co-leader', 'a', 'b', 'c', 'd', 'e', 'f'];
  // 只保存 A-F 的整體反應 textarea
  var MEMBER_NOTE_CODES = ['a', 'b', 'c', 'd', 'e', 'f'];

  var MEMBER_LABELS = {
    'leader': 'Leader',
    'co-leader': 'Co-Leader',
    'a': 'A',
    'b': 'B',
    'c': 'C',
    'd': 'D',
    'e': 'E',
    'f': 'F'
  };

  var MEMBER_TO_SEAT_SPAN_ID = {
    'leader': 'member-seat-leader',
    'co-leader': 'member-seat-co-leader',
    'a': 'member-seat-a',
    'b': 'member-seat-b',
    'c': 'member-seat-c',
    'd': 'member-seat-d',
    'e': 'member-seat-e',
    'f': 'member-seat-f'
  };

  // seatBySeat: { "1": "leader" | "a" ... }（鍵為座位編號字串，值為成員代碼）
  var seatBySeat = {};
  var currentSessionIndex = null;
  var activeSeatMenuEl = null;
  var activeSeatOutsideHandler = null;
  var activeSeatKeyHandler = null;

  function parseSessionFromUrl() {
    var params = new URLSearchParams(window.location.search);
    var raw = params.get('session');
    if (raw == null || raw === '') return null;
    var n = parseInt(raw, 10);
    if (!Number.isFinite(n) || n < 1 || n > 8) return null;
    return n;
  }

  function storageKey(sessionIndex) {
    return STORAGE_PREFIX + String(sessionIndex);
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

  function initTitle() {
    var el = document.getElementById('session-title');
    if (!el) return;

    var n = parseSessionFromUrl();
    if (n != null) {
      var label = '第' + n + '次團體紀錄';
      el.textContent = label;
      document.title = label + ' — 團體紀錄';
    } else {
      el.textContent = '團體紀錄';
      document.title = '團體紀錄';
    }
  }

  function getTextareaValueForMember(code) {
    var row = document.querySelector('#session-record-members tr[data-member-code=\"' + code + '\"]');
    var ta = row ? row.querySelector('textarea.session-notes') : null;
    return ta ? ta.value : '';
  }

  function setTextareaValueForMember(code, value) {
    var row = document.querySelector('#session-record-members tr[data-member-code=\"' + code + '\"]');
    var ta = row ? row.querySelector('textarea.session-notes') : null;
    if (!ta) return;
    ta.value = value == null ? '' : String(value);
  }

  function findSeatByMember(memberCode) {
    var keys = Object.keys(seatBySeat);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (seatBySeat[k] === memberCode) return k;
    }
    return null;
  }

  /** 未分配時座位圖顯示之中性名稱，例如 3號座 */
  function neutralSeatLabel(seatNum) {
    var n = typeof seatNum === 'string' ? parseInt(seatNum, 10) : seatNum;
    if (!Number.isFinite(n) || n < 1 || n > SEAT_COUNT) return '';
    return String(n) + '號座';
  }

  /**
   * 載入或修復後確保：每座位最多一人、每位成員最多一座（同人多座時保留編號較小的座位）。
   */
  function normalizeSeatBySeat() {
    var memberSeen = {};
    var cleaned = {};
    for (var s = 1; s <= SEAT_COUNT; s++) {
      var sk = String(s);
      var m = seatBySeat[sk];
      if (!m || !Object.prototype.hasOwnProperty.call(MEMBER_LABELS, m)) continue;
      if (memberSeen[m]) continue;
      memberSeen[m] = true;
      cleaned[sk] = m;
    }
    seatBySeat = cleaned;
  }

  function applySeatState() {
    // 更新上方座位圖文字 + 標記
    for (var s = 1; s <= SEAT_COUNT; s++) {
      var slotEl = document.getElementById('session-seat-slot-' + s);
      if (!slotEl) continue;

      var seatKey = String(s);
      var assignedMember = seatBySeat[seatKey];
      if (assignedMember) {
        slotEl.dataset.seatText = MEMBER_LABELS[assignedMember] || assignedMember;
        slotEl.dataset.assignedMember = assignedMember;
        slotEl.setAttribute(
          'aria-label',
          neutralSeatLabel(s) + '（目前：' + slotEl.dataset.seatText + '）'
        );
      } else {
        slotEl.dataset.seatText = neutralSeatLabel(s);
        delete slotEl.dataset.assignedMember;
        slotEl.setAttribute('aria-label', neutralSeatLabel(s) + '（目前：未分配）');
      }
    }

    // 更新下方主表「座位」欄
    for (var i = 0; i < MEMBER_CODES.length; i++) {
      var memberCode = MEMBER_CODES[i];
      var spanId = MEMBER_TO_SEAT_SPAN_ID[memberCode];
      var spanEl = spanId ? document.getElementById(spanId) : null;
      if (!spanEl) continue;

      var seatNum = findSeatByMember(memberCode);
      if (seatNum != null) {
        spanEl.textContent = seatNum + '號座';
        spanEl.dataset.assignedSeat = String(seatNum);
        spanEl.setAttribute('aria-label', MEMBER_LABELS[memberCode] + ' 所指派座位：' + seatNum + '號座');
      } else {
        spanEl.textContent = '待選';
        spanEl.dataset.assignedSeat = '';
        spanEl.setAttribute('aria-label', MEMBER_LABELS[memberCode] + ' 所指派座位：待選');
      }
    }
  }

  function collectPayload() {
    return {
      v: 2,
      date: (document.getElementById('session-doc-date') || {}).value || '',
      time: (document.getElementById('session-doc-time') || {}).value || '',
      recorder: (document.getElementById('session-recorder') || {}).value || '',

      // A-F 的整體反應
      a: getTextareaValueForMember('a'),
      b: getTextareaValueForMember('b'),
      c: getTextareaValueForMember('c'),
      d: getTextareaValueForMember('d'),
      e: getTextareaValueForMember('e'),
      f: getTextareaValueForMember('f'),

      // 座位分配（唯一映射）
      seatBySeat: seatBySeat
    };
  }

  function loadPayload(sessionIndex) {
    seatBySeat = {};
    var data = readJSON(storageKey(sessionIndex));
    if (!data || typeof data !== 'object') {
      applySeatState();
      return;
    }

    var dateEl = document.getElementById('session-doc-date');
    var timeEl = document.getElementById('session-doc-time');
    var recEl = document.getElementById('session-recorder');

    if (dateEl && data.date != null) dateEl.value = String(data.date);
    if (timeEl && data.time != null) timeEl.value = String(data.time);
    if (recEl && data.recorder != null) recEl.value = String(data.recorder);

    // A-F（只存 textarea；Leader/Co-Leader 沒有 textarea）
    MEMBER_NOTE_CODES.forEach(function (code) {
      if (!Object.prototype.hasOwnProperty.call(data, code)) return;
      setTextareaValueForMember(code, data[code]);
    });

    // 座位分配（每座位最多一人、每人最多一座，於 assignSeatToMember 維護；載入時採最後鍵序覆寫以容忍舊資料）
    if (data.seatBySeat && typeof data.seatBySeat === 'object') {
      var keys = Object.keys(data.seatBySeat);
      for (var i = 0; i < keys.length; i++) {
        var seatKey = keys[i];
        var num = parseInt(seatKey, 10);
        if (!Number.isFinite(num) || num < 1 || num > SEAT_COUNT) continue;

        var member = data.seatBySeat[seatKey];
        if (!member || !Object.prototype.hasOwnProperty.call(MEMBER_LABELS, member)) continue;
        seatBySeat[String(num)] = member;
      }
    }

    normalizeSeatBySeat();
    applySeatState();
  }

  function debounce(fn, waitMs) {
    var t;
    return function () {
      var ctx = this;
      var args = arguments;
      clearTimeout(t);
      t = setTimeout(function () {
        fn.apply(ctx, args);
      }, waitMs);
    };
  }

  function saveNow() {
    if (currentSessionIndex == null) return;
    writeJSON(storageKey(currentSessionIndex), collectPayload());
  }

  /**
   * 將目前畫面寫入 localStorage；成功時回傳 true。
   *（另可於頁面自行注入 window.showSessionToast(msg) 以改用 toast；可選 window.SESSION_POST_SAVE_REDIRECT_MS 控制 toast 後延遲毫秒。）
   */
  function persistCurrentSessionToStorage() {
    if (currentSessionIndex == null) return false;
    var key = storageKey(currentSessionIndex);
    var payload = collectPayload();
    try {
      localStorage.setItem(key, JSON.stringify(payload));
      var raw = localStorage.getItem(key);
      if (raw == null || raw === '') return false;
      JSON.parse(raw);
      return true;
    } catch (e) {
      return false;
    }
  }

  function runAfterSessionSaveFeedback(onContinue) {
    var msg = '已完成本次團體紀錄，資料已儲存。';
    if (typeof window.showSessionToast === 'function') {
      window.showSessionToast(msg);
      var delay =
        typeof window.SESSION_POST_SAVE_REDIRECT_MS === 'number' && window.SESSION_POST_SAVE_REDIRECT_MS >= 0
          ? window.SESSION_POST_SAVE_REDIRECT_MS
          : 500;
      setTimeout(onContinue, delay);
      return;
    }
    window.alert(msg);
    onContinue();
  }

  /**
   * 「儲存」：畫面已有自動儲存；此按鈕為再次將目前表單寫入 localStorage（含驗證）、
   * 確認完成本次紀錄後提示並返回首頁。
   */
  function bindPrimarySaveButton() {
    var btn = document.getElementById('session-save-btn');
    if (!btn) return;
    btn.addEventListener('click', function (ev) {
      ev.preventDefault();
      closeActiveSeatMenu();
      if (currentSessionIndex == null) {
        window.location.href = 'index.html';
        return;
      }
      if (!persistCurrentSessionToStorage()) {
        window.alert('儲存失敗，請檢查瀏覽器儲存空間或權限後再試。');
        return;
      }
      runAfterSessionSaveFeedback(function () {
        window.location.href = 'index.html';
      });
    });
  }

  function bindAutoSave() {
    var save = function () {
      saveNow();
    };
    var saveDebounced = debounce(save, 300);

    var dateEl = document.getElementById('session-doc-date');
    var timeEl = document.getElementById('session-doc-time');
    var recEl = document.getElementById('session-recorder');

    if (dateEl) {
      dateEl.addEventListener('input', save);
      dateEl.addEventListener('change', save);
    }
    if (timeEl) {
      timeEl.addEventListener('input', save);
      timeEl.addEventListener('change', save);
    }
    if (recEl) {
      recEl.addEventListener('input', saveDebounced);
      recEl.addEventListener('change', save);
    }

    // 只綁定 A-F 的整體反應 textarea
    MEMBER_NOTE_CODES.forEach(function (code) {
      var row = document.querySelector('#session-record-members tr[data-member-code=\"' + code + '\"]');
      var ta = row ? row.querySelector('textarea.session-notes') : null;
      if (!ta) return;

      ta.addEventListener('input', saveDebounced);
      ta.addEventListener('change', save);
    });
  }

  function closeActiveSeatMenu() {
    if (activeSeatMenuEl && activeSeatMenuEl.parentNode) {
      activeSeatMenuEl.parentNode.removeChild(activeSeatMenuEl);
    }
    activeSeatMenuEl = null;

    if (activeSeatOutsideHandler) {
      document.removeEventListener('mousedown', activeSeatOutsideHandler, true);
      activeSeatOutsideHandler = null;
    }
    if (activeSeatKeyHandler) {
      document.removeEventListener('keydown', activeSeatKeyHandler, true);
      activeSeatKeyHandler = null;
    }
  }

  function assignSeatToMember(seatNum, memberCodeOrClear) {
    var seatKey = String(seatNum);

    if (memberCodeOrClear === '__CLEAR__') {
      delete seatBySeat[seatKey];
      applySeatState();
      saveNow();
      return;
    }

    var choiceMember = memberCodeOrClear;
    if (!choiceMember) return;

    // 若該成員已被分配到其他座位，先移除舊座位
    var prevSeat = findSeatByMember(choiceMember);
    if (prevSeat != null && String(prevSeat) !== seatKey) {
      delete seatBySeat[String(prevSeat)];
    }

    // 若此座位已有人，先清空此座位
    if (seatBySeat[seatKey]) {
      delete seatBySeat[seatKey];
    }

    // 設定唯一映射
    seatBySeat[seatKey] = choiceMember;
    applySeatState();
    saveNow();
  }

  function resetAllSeatAssignments() {
    seatBySeat = {};
    closeActiveSeatMenu();
    applySeatState();
    saveNow();
  }

  function openSeatAssignMenu(seatNum, anchorEl) {
    if (!anchorEl) return;

    closeActiveSeatMenu();

    var seatKey = String(seatNum);
    var currentMember = seatBySeat[seatKey];
    var currentMemberLabel = currentMember ? (MEMBER_LABELS[currentMember] || currentMember) : '未分配';

    var rect = anchorEl.getBoundingClientRect();

    var menu = document.createElement('div');
    activeSeatMenuEl = menu;
    menu.setAttribute('role', 'dialog');
    menu.setAttribute('aria-label', neutralSeatLabel(seatNum) + ' 分配成員');

    // 以 inline style 確保不破壞既有版型
    menu.style.position = 'fixed';
    menu.style.zIndex = '9999';
    menu.style.background = '#fff';
    menu.style.border = '1px solid #cfd8e0';
    menu.style.borderRadius = '8px';
    menu.style.boxShadow = '0 10px 30px rgba(0,0,0,0.12)';
    menu.style.padding = '10px 12px';
    menu.style.minWidth = '220px';
    menu.style.left = Math.round(rect.left + rect.width / 2) + 'px';
    menu.style.top = Math.round(rect.bottom + 10) + 'px';
    menu.style.transform = 'translateX(-50%)';

    var title = document.createElement('div');
    title.style.fontSize = '0.85rem';
    title.style.fontWeight = '700';
    title.style.color = '#1e3a5f';
    title.style.marginBottom = '8px';
    title.textContent = neutralSeatLabel(seatNum) + '（目前：' + currentMemberLabel + '）';

    var select = document.createElement('select');
    select.style.width = '100%';
    select.style.padding = '0.45rem 0.55rem';
    select.style.border = '1px solid #d4dae0';
    select.style.borderRadius = '6px';
    select.style.fontSize = '0.9rem';
    select.style.background = '#fff';

    function addOption(value, label) {
      var opt = document.createElement('option');
      opt.value = value;
      opt.textContent = label;
      select.appendChild(opt);
    }

    addOption('__NONE__', '請選擇成員');
    addOption('leader', 'Leader');
    addOption('co-leader', 'Co-Leader');
    addOption('a', 'A');
    addOption('b', 'B');
    addOption('c', 'C');
    addOption('d', 'D');
    addOption('e', 'E');
    addOption('f', 'F');

    // 預選目前已指派的成員；若尚未指派則維持「請選擇成員」
    select.value = currentMember ? currentMember : '__NONE__';

    menu.appendChild(title);
    menu.appendChild(select);
    document.body.appendChild(menu);

    var outsideHandler = function (e) {
      if (!menu.contains(e.target)) {
        closeActiveSeatMenu();
      }
    };

    activeSeatOutsideHandler = outsideHandler;
    document.addEventListener('mousedown', outsideHandler, true);

    var keyHandler = function (e) {
      if (e.key === 'Escape') {
        closeActiveSeatMenu();
      }
    };
    activeSeatKeyHandler = keyHandler;
    document.addEventListener('keydown', keyHandler, true);

    select.addEventListener('change', function () {
      var val = select.value;
      if (val && val !== '__NONE__') {
        assignSeatToMember(seatNum, val);
      }
      closeActiveSeatMenu();
    });
  }

  function bindSeatInteractions() {
    for (var s = 1; s <= SEAT_COUNT; s++) {
      (function (seatNum) {
        var slotEl = document.getElementById('session-seat-slot-' + seatNum);
        if (!slotEl) return;
        slotEl.addEventListener('click', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          openSeatAssignMenu(seatNum, ev.currentTarget);
        });
      })(s);
    }
  }

  function bindResetSeatsButton() {
    var btn = document.getElementById('session-reset-seats-btn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      if (currentSessionIndex == null) return;
      var ok = window.confirm('是否清空所有座位配置？');
      if (!ok) return;
      resetAllSeatAssignments();
    });
  }

  function goToPanss(memberCode, type) {
    var sessionNum = currentSessionIndex != null ? currentSessionIndex : parseSessionFromUrl();
    if (sessionNum == null) return;

    var memberLabel = (MEMBER_LABELS[memberCode] || '').toUpperCase();
    if (!memberLabel) return;

    saveNow();

    var params = new URLSearchParams();
    params.set('session', String(sessionNum));
    params.set('member', memberLabel);
    params.set('type', type);

    window.location.href = 'panss.html?' + params.toString();
  }

  function panssStorageKey(sessionNum, memberCode, type) {
    var memberLabel = (MEMBER_LABELS[memberCode] || '').toUpperCase();
    return 'group_panss_' + String(sessionNum) + '_' + memberLabel + '_' + type;
  }

  function hasPanssResult(sessionNum, memberCode, type) {
    if (sessionNum == null) return false;
    var key = panssStorageKey(sessionNum, memberCode, type);
    var raw = localStorage.getItem(key);
    if (raw == null || raw === '') return false;
    try {
      var data = JSON.parse(raw);
      if (data && typeof data === 'object' && Object.prototype.hasOwnProperty.call(data, 'completed')) {
        return data.completed === true;
      }
      // 舊格式（僅有 scores）視為已完成，以相容舊資料
      return true;
    } catch (e) {
      return false;
    }
  }

  function refreshPanssButtonsStatus() {
    var sessionNum = currentSessionIndex != null ? currentSessionIndex : parseSessionFromUrl();
    if (sessionNum == null) return;

    MEMBER_NOTE_CODES.forEach(function (memberCode) {
      var row = document.querySelector('#session-record-members tr[data-member-code=\"' + memberCode + '\"]');
      if (!row) return;

      var btns = row.querySelectorAll('button.btn-panss');
      if (!btns || btns.length < 2) return;

      var preDone = hasPanssResult(sessionNum, memberCode, 'pre');
      var postDone = hasPanssResult(sessionNum, memberCode, 'post');

      btns[0].textContent = preDone ? '已完成' : '前測';
      btns[1].textContent = postDone ? '已完成' : '後測';
    });
  }

  function bindPanssButtons() {
    MEMBER_NOTE_CODES.forEach(function (memberCode) {
      var row = document.querySelector('#session-record-members tr[data-member-code=\"' + memberCode + '\"]');
      if (!row) return;

      var btns = row.querySelectorAll('button.btn-panss');
      if (!btns || btns.length < 2) return;

      // 第一顆：前測
      btns[0].addEventListener('click', function (ev) {
        ev.preventDefault();
        goToPanss(memberCode, 'pre');
      });

      // 第二顆：後測
      btns[1].addEventListener('click', function (ev) {
        ev.preventDefault();
        goToPanss(memberCode, 'post');
      });
    });

    refreshPanssButtonsStatus();
  }

  function bindPrintThisSession() {
    var btn = document.getElementById('session-print-btn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      closeActiveSeatMenu();
      saveNow();
      window.print();
    });
  }

  function showInvalidSessionParamNotice() {
    var doc = document.querySelector('.session-document');
    if (!doc) return;
    var p = document.createElement('p');
    p.className = 'session-invalid-param';
    p.setAttribute('role', 'alert');
    p.textContent = '網址無有效場次參數，請由首頁選擇第 1～8 次後進入。';
    doc.insertBefore(p, doc.firstChild);
  }

  function bindFlushSaveBeforeLeave() {
    function flush() {
      if (currentSessionIndex != null) saveNow();
    }
    window.addEventListener('pagehide', flush);
    window.addEventListener('beforeunload', flush);
  }

  function bindHomeLinkFlushSave() {
    var link = document.querySelector('a.session-link-home');
    if (!link) return;
    link.addEventListener('click', function (ev) {
      closeActiveSeatMenu();
      if (currentSessionIndex == null) return;
      ev.preventDefault();
      saveNow();
      window.location.href = link.getAttribute('href') || 'index.html';
    });
  }

  function ensureSessionLoginOrRedirect() {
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

  function initStorage() {
    if (!document.body || !document.body.classList.contains('page-session')) return;

    bindHomeLinkFlushSave();
    bindPrimarySaveButton();
    bindPrintThisSession();

    var n = parseSessionFromUrl();
    if (n == null) {
      showInvalidSessionParamNotice();
      return;
    }

    currentSessionIndex = n;
    loadPayload(n);
    bindAutoSave();
    bindSeatInteractions();
    bindResetSeatsButton();
    bindPanssButtons();
    bindFlushSaveBeforeLeave();
    window.addEventListener('focus', refreshPanssButtonsStatus);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        saveNow();
      } else {
        refreshPanssButtonsStatus();
      }
    });
  }

  function init() {
    if (!ensureSessionLoginOrRedirect()) return;
    renderPageAuthBar();
    bindIdleAutoLogout();
    initTitle();
    initStorage();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
