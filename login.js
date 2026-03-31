(function () {
  const ALLOWED_STAFF_IDS = ['B6564', 'B5610', 'B4886'];

  function normalizeStaffId(v) {
    return String(v || '').trim().toUpperCase();
  }

  function setErrorMessage(errorEl, message) {
    if (!errorEl) return;
    var msg = String(message || '').trim();
    if (msg === '') {
      errorEl.textContent = '';
      errorEl.hidden = true;
      return;
    }
    errorEl.textContent = msg;
    errorEl.hidden = false;
  }

  function isAllowedStaffId(staffId) {
    return ALLOWED_STAFF_IDS.indexOf(staffId) >= 0;
  }

  function init() {
    if (!document.body || !document.body.classList.contains('page-login')) return;

    var form = document.getElementById('login-form');
    var staffIdInput = document.getElementById('staffId');
    var errorEl = document.getElementById('login-error-msg');
    if (!form || !staffIdInput || !errorEl) return;

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();

      var staffId = normalizeStaffId(staffIdInput.value);
      staffIdInput.value = staffId;

      if (!isAllowedStaffId(staffId)) {
        setErrorMessage(errorEl, '無權限使用此系統');
        return;
      }

      setErrorMessage(errorEl, '');
      sessionStorage.setItem('isLoggedIn', 'true');
      sessionStorage.setItem('staffId', staffId);
      window.location.href = 'index.html';
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
