/* TriggerTrack "Install app" helper.
   1. Load in <head>:  <script src="/install-app.js"></script>
   2. Add anywhere:    <button type="button" data-install-app>Install app</button>   */
(function () {
  var deferredPrompt = null;
  var root = document.documentElement;
  var ua = navigator.userAgent;
  var isIOS = /iphone|ipad|ipod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroid = /android/i.test(ua);
  var isInApp = /FBAN|FBAV|Instagram|; wv\)/i.test(ua);
  var installed = window.matchMedia('(display-mode: standalone)').matches ||
    navigator.standalone === true;

  var style = document.createElement('style');
  style.textContent =
    '.tt-installed [data-install-app]{display:none!important}' +
    '.tt-sheet{border:1px solid #2c2c2c;border-radius:20px;background:#1a1a1a;color:#f2f2f2;' +
    'width:min(360px,calc(100vw - 32px));padding:20px;font:15px/1.5 system-ui,sans-serif}' +
    '.tt-sheet::backdrop{background:rgba(0,0,0,.7)}' +
    '.tt-sheet h2{margin:0 0 12px;font-size:19px}' +
    '.tt-sheet ol{margin:0 0 12px;padding-left:20px}.tt-sheet li{margin-bottom:8px}' +
    '.tt-sheet p{margin:0 0 16px;color:#a8a8a8;font-size:13px}' +
    '.tt-sheet button{width:100%;padding:13px;border:0;border-radius:12px;' +
    'background:#356b49;color:#fff;font:600 15px system-ui,sans-serif}';
  style.textContent +=
    '@media (prefers-color-scheme:light){.tt-sheet{background:#fff;color:#24352c;border-color:#e6e2dc}' +
    '.tt-sheet p{color:#5c6f64}}';
  root.appendChild(style);
  if (installed) root.classList.add('tt-installed');

  // Android/desktop Chrome: keep the native prompt for our own button
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
  });
  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    root.classList.add('tt-installed');
  });

  function guide() {
    var steps, note = '';
    if (isInApp) {
      steps = ['Open this app’s menu', 'Choose <b>Open in browser</b>', 'Tap <b>Install app</b> again'];
    } else if (isIOS) {
      steps = ['Tap <b>•••</b> or the <b>Share</b> icon in your browser bar', 'Tap <b>Share</b> if you see a menu',
        'Tap <b>View More</b> if needed, then <b>Add to Home Screen</b>',
        'Keep <b>Open as Web App</b> on and tap <b>Add</b>'];
      note = 'The installed app may start empty. If you have already logged entries here, export a backup first and import it in the app.';
    } else if (/SamsungBrowser/i.test(ua)) {
      steps = ['Tap the <b>download</b> icon (arrow in a circle) in the address bar', 'Tap <b>Add</b>',
        'Wait for <b>TriggerTrack added to Apps</b>, then open it from your Apps screen'];
      note = 'It can take up to half a minute. No icon? You may already have it, so check your Apps screen.';
    } else if (isAndroid) {
      steps = ['Tap the <b>⋮</b> menu in your browser', 'Tap <b>Install app</b> or <b>Add to Home screen</b>', 'Confirm'];
    } else {
      steps = ['Open your browser menu', 'Choose <b>Install</b> or <b>Add to Dock</b>, if offered'];
    }
    var d = document.createElement('dialog');
    d.className = 'tt-sheet';
    d.innerHTML = '<h2>Install TriggerTrack</h2><ol><li>' + steps.join('</li><li>') + '</li></ol>' +
      (note ? '<p>' + note + '</p>' : '') + '<button type="button">Got it</button>';
    d.querySelector('button').onclick = function () { d.close(); };
    d.onclose = function () { d.remove(); };
    document.body.appendChild(d);
    d.showModal();
  }

  // Delegated, so it also works for buttons rendered later (React, Vue, etc.)
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('[data-install-app]')) return;
    if (!deferredPrompt) return guide();
    deferredPrompt.prompt();
    deferredPrompt = null;
  });
})();
