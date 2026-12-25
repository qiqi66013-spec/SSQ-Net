(function () {
  'use strict';

  var MOD = '/data/adb/modules/ssq_net';
  var BIN = MOD + '/bin/ssq-net';

  var hasKsu = (typeof ksu !== 'undefined' && ksu && typeof ksu.exec === 'function');
  var st = null;
  var busy = false;
  var refreshing = false;
  var toastTimer = 0;

  function $(id) { return document.getElementById(id); }

  function toast(msg) {
    var el = $('toast');
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('on'); }, 1500);
  }

  function fail(msg) {
    var el = $('banner');
    el.hidden = false;
    el.textContent = msg;
  }

  function kexec(cmd) {
    return new Promise(function (resolve) {
      if (!hasKsu) {
        resolve({ errno: 127, stdout: '', stderr: '请在 KernelSU 管理器中打开本页面' });
        return;
      }
      var done = false;
      var name = 'ssq_cb_' + Date.now() + '_' + Math.floor(Math.random() * 1000000);
      var timer = setTimeout(function () {
        if (done) return;
        done = true;
        try { delete window[name]; } catch (e) {}
        resolve({ errno: 124, stdout: '', stderr: '执行超时' });
      }, 20000);
      window[name] = function (errno, stdout, stderr) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        try { delete window[name]; } catch (e) {}
        resolve({
          errno: Number(errno) || 0,
          stdout: String(stdout || ''),
          stderr: String(stderr || '')
        });
      };
      try {
        ksu.exec(cmd, '{}', name);
      } catch (e) {
        if (!done) {
          done = true;
          clearTimeout(timer);
          try { delete window[name]; } catch (x) {}
          resolve({ errno: 126, stdout: '', stderr: String(e) });
        }
      }
    });
  }

  function parseTriple(s) {
    if (!s) return null;
    var p = String(s).split(' ');
    if (p.length < 3) return null;
    return { avg: parseFloat(p[0]), jit: parseFloat(p[1]), loss: parseFloat(p[2]) };
  }

  function fmtMs(v) {
    if (!v || isNaN(v.avg) || v.avg < 0) return '超时';
    return v.avg.toFixed(1) + ' ms';
  }

  function fmtJit(v) {
    if (!v || isNaN(v.jit) || v.avg < 0) return '';
    return '抖动 ' + v.jit.toFixed(1) + ' ms · 丢包 ' + (v.loss || 0) + '%';
  }

  function pctDelay(before, after) {
    if (!before || !after || before.avg <= 0 || after.avg <= 0) return '';
    var d = (after.avg - before.avg) / before.avg * 100;
    if (Math.abs(d) < 1) return '持平';
    return (d < 0 ? '↓ ' : '↑ ') + Math.abs(d).toFixed(0) + '%';
  }

  function render() {
    if (!st) return;
    $('banner').hidden = true;
    $('ver').textContent = st.version || '—';

    var on = st.enabled === 1;
    $('sw').classList.toggle('on', on);
    $('sw').setAttribute('aria-checked', on ? 'true' : 'false');
    $('stTitle').textContent = on ? '已开启' : '已关闭';
    $('stDot').classList.toggle('ok', on);

    var cg = st.congestion || {};
    var nw = st.network || {};
    $('stSub').textContent = on
      ? ((st.profileName || '—') + ' · ' + (cg.current || '—') + ' + ' + (nw.qdisc || '—'))
      : '系统原值已还原';

    // 游戏延迟
    var gm = st.game || {};
    var bLat = parseTriple(gm.before), aLat = parseTriple(gm.after);
    $('bLat').textContent = fmtMs(bLat);
    $('bLatJ').textContent = fmtJit(bLat);
    $('aLat').textContent = fmtMs(aLat);
    $('aLatJ').textContent = fmtJit(aLat);
    var dd = pctDelay(bLat, aLat);
    $('deltaHint').textContent = dd
      ? ('延迟变化 ' + dd)
      : '点击右上角“刷新”测试游戏延迟';

    var ccTxt = (cg.current || '—');
    if (on && cg.target && cg.target !== cg.current) ccTxt = ccTxt + ' → ' + cg.target;
    $('vCc').textContent = ccTxt;
    $('vQdisc').textContent = nw.qdisc || '—';
    $('vNet').textContent = nw.iface ? ((nw.type || '网络') + ' · ' + nw.iface) : (nw.type || '未连接');

    var sm = st.summary || {};
    $('vSum').textContent = (sm.ok || 0) + '/' + (sm.total || 0) + (sm.warn ? ' · ' + sm.warn + ' 受限' : '');

    var errs = st.errors || [];
    $('vErr').hidden = errs.length === 0;
    $('vErr').textContent = errs.length ? ('未生效：' + errs.join('、')) : '';

    var ll = st.lowlatency || {};
    var llSup = ll.supported === 1;
    var llOn = ll.enabled === 1;
    $('swLL').classList.toggle('on', llOn);
    $('swLL').setAttribute('aria-checked', llOn ? 'true' : 'false');
    $('swLL').disabled = !llSup;
    $('llHint').textContent = llSup
      ? (llOn ? '已开启 · Wi-Fi 强制低延迟（更耗电）' : '已关闭 · 开启后降低 Wi-Fi 延迟')
      : '本机系统不支持该开关';

    $('sVer').textContent = st.version || '—';
    $('sDev').textContent = (st.device || '未知') + ' · Android ' + (st.android || '?');
    $('sKernel').textContent = st.kernel || '—';
    $('sMgr').textContent = st.manager || '—';
  }

  function refresh() {
    return kexec(BIN + ' status').then(function (r) {
      if (r.errno !== 0) {
        fail(r.stderr || '读取状态失败');
        return;
      }
      var data;
      try { data = JSON.parse(r.stdout); } catch (e) { fail('状态解析失败'); return; }
      st = data;
      render();
    });
  }

  function run(cmd, okMsg) {
    if (busy) return;
    busy = true;
    if (okMsg) toast(okMsg);
    kexec(cmd).then(function (r) {
      busy = false;
      if (r.errno !== 0) {
        var lines = String(r.stderr || '').trim().split('\n');
        toast(lines[lines.length - 1] || '操作失败');
      }
      return refresh();
    });
  }

  function refreshSpeed() {
    if (refreshing || !st) return;
    var which = st.enabled === 1 ? 'after' : 'before';
    var gm = st.game || {};
    var oldAt = which === 'after' ? (gm.afterAt || '') : (gm.beforeAt || '');
    refreshing = true;
    var btn = $('btnRefresh');
    btn.disabled = true;
    btn.textContent = '刷新中';
    toast('正在测游戏延迟…');

    function finish(msg) {
      refreshing = false;
      btn.disabled = false;
      btn.textContent = '刷新';
      if (msg) toast(msg);
    }

    kexec(BIN + ' samplebg ' + which).then(function (r) {
      if (r.errno !== 0) { finish('启动测速失败'); return; }
      var tries = 0;
      function poll() {
        tries++;
        kexec(BIN + ' status').then(function (rr) {
          var d = null;
          try { d = JSON.parse(rr.stdout); } catch (e) {}
          if (d) { st = d; render(); }
          var newAt = d && d.game ? (which === 'after' ? d.game.afterAt : d.game.beforeAt) : '';
          if (newAt && newAt !== oldAt) { finish('刷新完成'); return; }
          if (tries >= 18) { finish('刷新超时'); return; }
          setTimeout(poll, 700);
        });
      }
      setTimeout(poll, 600);
    });
  }

  function openExternal(url) {
    var cmd = "am start -a android.intent.action.VIEW -d '" + url + "' >/dev/null 2>&1";
    kexec(cmd).then(function (r) {
      if (r.errno !== 0) {
        try { window.open(url, '_blank'); } catch (e) { try { location.href = url; } catch (x) {} }
      }
    });
  }

  function loadLogs() {
    kexec(BIN + ' logs 25').then(function (r) {
      if (r.errno === 0 && r.stdout && r.stdout.trim()) {
        $('logBox').textContent = r.stdout;
      } else {
        $('logBox').textContent = '暂无日志';
      }
    });
  }

  function initEvents() {
    $('sw').addEventListener('click', function () {
      if (busy || !st) return;
      var next = st.enabled === 1 ? 0 : 1;
      st.enabled = next;
      render();
      if (next === 1) run(BIN + ' enable', '已开启');
      else run(BIN + ' disable', '已关闭并还原');
    });

    $('btnRefresh').addEventListener('click', refreshSpeed);

    $('swLL').addEventListener('click', function () {
      if (busy || !st) return;
      var ll = st.lowlatency || {};
      if (ll.supported !== 1) { toast('本机不支持'); return; }
      var next = ll.enabled === 1 ? 0 : 1;
      ll.enabled = next;
      render();
      run(BIN + ' config wifi_ll ' + next, next === 1 ? 'Wi-Fi 低延迟已开启' : 'Wi-Fi 低延迟已关闭');
    });

    $('btnSettings').addEventListener('click', function () {
      $('mask').hidden = false;
    });
    $('btnClose').addEventListener('click', function () {
      $('mask').hidden = true;
    });
    $('mask').addEventListener('click', function (e) {
      if (e.target === $('mask')) $('mask').hidden = true;
    });
    $('logFold').addEventListener('toggle', function () {
      if (this.open) loadLogs();
    });

    $('btnChannel').addEventListener('click', function () {
      openExternal('https://t.me/SSQDL');
    });

    $('btnUpdate').addEventListener('click', function () {
      openExternal('https://qiqi66013-spec.github.io/ClickFloat/');
    });

    $('btnReset').addEventListener('click', function () {
      if (busy) return;
      run(BIN + ' reset', '已恢复默认');
    });
  }

  function boot() {
    initEvents();
    if (!hasKsu) {
      fail('请在 KernelSU 管理器中打开本页面（WebUI）');
    }
    refresh();
  }

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) refresh();
  });

  boot();
})();
