(function () {
  
  var $ = function (id) { return document.getElementById(id); };
  var stage = $('stage'), na = $('na'), st = $('st'), list = $('list');
  // The player starts hidden. Showing it, or restoring the last offset on
  // refresh, was leaving the page scrolled below the video.
  var stickWatchTop = !!stage;
  function scrollWatchTop() {
    try { window.scrollTo(0, 0); } catch (e) {}
    try {
      if (document.documentElement) document.documentElement.scrollTop = 0;
      if (document.body) document.body.scrollTop = 0;
    } catch (e2) {}
  }
  if (stage) {
    try { if (history && 'scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
    try {
      document.documentElement.style.overflowAnchor = 'none';
      document.body.style.overflowAnchor = 'none';
    } catch (e3) {}
    scrollWatchTop();
    window.addEventListener('pageshow', scrollWatchTop);
  }
  var player = null, playing = null, quality = 360, fps = 24, vbrLow = true, streamFormat = '134+140', startAt = 0;
  var speed83 = 1, attempt83 = null, thumbs83 = [], thumbCanvas83, thumbAt83 = -10;
  var manualBuffer83 = false, lastNetwork83 = 0, boostUntil83 = 0;
  function rate83() { return isLive ? 1 : speed83; }
  function saved83() {
    try {
      var q = Number(localStorage.getItem('tv83Quality'));
      if (q === 480 || q === 720) return q;
    } catch (_) {}
    return 360;
  }
  function rememberQuality107(q) {
    if (q !== 360 && q !== 480 && q !== 720) return;
    try { localStorage.setItem('tv83Quality',String(q)); } catch (_) {}
  }
  quality = saved83();
  function tune83() {
    var now = Date.now();
    if (manualBuffer83 || isLive || now - lastNetwork83 < 1500) return;
    lastNetwork83 = now;
    var conn = typeof navigator !== 'undefined' && navigator.connection || {};
    if (rebuffering) boostUntil83 = now + 60000;
    var weak = /^(slow-2g|2g|3g)$/.test(conn.effectiveType) || conn.rtt > 400 || boostUntil83 > now;
    bufTarget = Math.min(60, Math.round((conn.saveData ? 12 : weak ? 42 : 24) * rate83()));
  }
  function stats83() {
    try {
      var d = JSON.parse(localStorage.getItem('tv83Stats'));
      if (d && d.since > Date.now()-7*86400000 && d.since <= Date.now() && d.by && typeof d.by === 'object' &&
          [360,480,720].every(function(q){
            var r = d.by[q];
            return !r || ['ok','fail','ms','info','stream','denied','recovered'].every(function(k){
              return typeof r[k] === 'number' && isFinite(r[k]) && r[k]>=0;
            });
          })) return d;
    } catch (_) {}
    return {since:Date.now(),by:{}};
  }
  function begin83(at) {
    attempt83 = {at:at || Date.now(), q:quality, info:0, stream:0};
  }
  function end83(ok) {
    var a = attempt83;
    if (!a) return;
    attempt83 = null;
    var d = stats83(), r = d.by[a.q] || {ok:0,fail:0,ms:0,info:0,stream:0,denied:0,recovered:0};
    if (ok) {
      r.ok++;
      r.ms += Math.max(0,Date.now()-a.at);
    } else r.fail++;
    r.info += a.info;
    r.stream += a.stream;
    if (a.info || a.stream) { r.denied++; if (ok) r.recovered++; }
    d.by[a.q] = r;
    if(a.kind100){
      var phases=d.phases100||(d.phases100={});
      var bucket=phases[a.kind100]||(phases[a.kind100]=[]);
      bucket.push(ok?Math.max(0,Date.now()-a.at):-1);if(bucket.length>50)bucket.shift();
    }
    try {
      localStorage.setItem('tv83Stats',JSON.stringify(d));
    } catch (_) {}
    show83();
  }
  function show83() {
    var el = $('metrics83');
    if (!el) return;
    var d = stats83(), lines = [];
    [360,480,720].forEach(function(q) {
      var r = d.by[q];
      if (!r) return;
      lines.push(q+'p · 성공 '+r.ok+' · 실패 '+r.fail+' ('+(100*r.fail/(r.ok+r.fail)).toFixed(1)+'%) · 성공 평균 '+(r.ok ? (r.ms/r.ok/1000).toFixed(2)+'초' : '—')+
        '\n403 응답 · 정보 '+r.info+' / 스트림 '+r.stream+' · 자동 복구 '+r.recovered+'/'+r.denied+(r.denied?' ('+Math.round(r.recovered*100/r.denied)+'%)':''));
    });
    Object.keys(d.phases100||{}).forEach(function(k){
      var all=d.phases100[k],xs=all.filter(function(x){return x>=0;}).sort(function(a,b){return a-b;});
      lines.push(k+' · '+xs.length+'/'+all.length+' 성공'+(xs.length?' · P50 '+(xs[Math.ceil(xs.length*.5)-1]/1000).toFixed(2)+'초 · P95 '+(xs[Math.ceil(xs.length*.95)-1]/1000).toFixed(2)+'초':''));
    });
    el.textContent = lines.join('\n\n') || '기록 없음';
  }
  function changeSpeed83() {
    if (isLive || !stageFrameReady || !player || !player.audioOut || prerolling || rebuffering || seamPlayer || ended) return;
    var out = player.audioOut, resume = !paused && !out._held;
    if (resume && !audioContextRunning(out)) return;
    if (resume) parkScheduledAudio(out);
    speed83 = speed83 === 1 ? 1.25 : speed83 === 1.25 ? 1.5 : speed83 === 1.5 ? 2 : 1;
    if (resume) scheduleHeldAudio(out);
    $('speed83').textContent = speed83+'×';
    lastNetwork83 = 0;
  }
  function capture83() {
    if (!stage || !stageFrameReady || isLive || paused || seeking || document.hidden || !playing) return;
    var at = currentPos();
    if (!isFinite(at) || Math.abs(at-thumbAt83)<4) return;
    thumbAt83 = at;
    try {
      if (!thumbCanvas83) {
        thumbCanvas83 = document.createElement('canvas');
        thumbCanvas83.width = 128;
        thumbCanvas83.height = 72;
      }
      thumbCanvas83.getContext('2d').drawImage(stage,0,0,128,72);
      thumbs83.push({at:at,url:thumbCanvas83.toDataURL('image/jpeg',0.55)});
      if (thumbs83.length>48) thumbs83.shift();
    } catch (_) {}
  }
  function preview83(at) {
    var box = $('thumb83');
    if (!box) return;
    if(typeof tools100!=='undefined'&&tools100&&at==null)tools100.preview(null);
    box.hidden = at == null;
    if (box.hidden) return;
    var best = null, dist = 2.5;
    thumbs83.forEach(function(t){ var delta=Math.abs(at-t.at); if (delta<dist) {best=t;dist=delta;} });
    var label100=typeof tools100!=='undefined'&&tools100&&tools100.chapter(at);
    $('thumbTime83').textContent = fmtPlayClock(at)+(label100?' · '+label100:'');
    if(typeof tools100!=='undefined'&&tools100)tools100.preview(at,best);
    $('thumbImg83').hidden = !best;
    if (best) $('thumbImg83').src = best.url;
  }
  if ($('speed83')) $('speed83').onclick = changeSpeed83;
  if ($('reset83')) $('reset83').onclick = function(){
    try { localStorage.removeItem('tv83Stats'); } catch (_) {}
    show83();
  };
  show83();
  var preservedStageFrame = '';
  var stageFrameReady = false, stagePrerollReady = false;
  var duration = 0, isLive = false, fpsCount = 0, lastFps = 0;
  var durationSource = '';
  var bufEnd = 0;
  var paused = false, tickTimer = null, syncTimer = null, forceTimer = null, audioTimer = null;
  var pausePos = -1;
  var pauseWall = 0;
  var pauseHeard = 0;
  var pauseUnread = -1;
  var resumeAt = 0;
  var lastHeard = 0;
  var lastPlaybackPos = 0;
  var resumeHeard = 0;
  var resumePending = false;
  var resumeSyncTimer = null;
  // Keep enough real audio cushion to absorb transport jitter without letting
  // a long scheduled queue make video recovery visibly late.
  var AUDIO_QUEUE_SEC = 3.5;
  var AUDIO_CUT_FADE_SEC = 0.008;
  var BUFFER_SEEK_MAX_SEC = 60;
  var BUFFER_SEEK_MARGIN_SEC = 1;
  var SEEK_AUDIO_PREROLL_SEC = 3;
  var PREROLL_SEC = 3;
  var SUBS_DETAIL_BUFFER_SEC = 5;
  var SUBS_DETAIL_STABLE_MS = 1000;
  var SUBS_DETAIL_FALLBACK_MS = 10000;
  var SUBS_WARM_BUFFER_SEC = 5;
  var BACKGROUND_MIN_BUFFER_SEC = 3;
  var BACKGROUND_MAX_BUFFER_WAIT_MS = 12000;
  var AUTO_REBUFFER_WINDOW_MS = 30000;
  var AUTO_REBUFFER_TRIGGER_COUNT = 2;
  var AUTO_VIDEO_SCALE_STEPS = [1, 0.75, 0.6];
  var AUTO_VIDEO_RESTORE_BUFFER_SEC = 8;
  var AUTO_VIDEO_RESTORE_STABLE_MS = 30000;
  var AUTO_VIDEO_RESTORE_QUIET_MS = 45000;
  var AUTO_VIDEO_USER_IGNORE_MS = 8000;
  var AUTO_VIDEO_PRESSURE_EARLY_SEC = 10;
  var AUTO_VIDEO_PRESSURE_CRITICAL_SEC = 3;
  var AUTO_VIDEO_PRESSURE_SAMPLE_MS = 1000;
  var AUTO_VIDEO_PRESSURE_TREND_SEC_PER_SEC = 1;
  var AUTO_VIDEO_PRESSURE_EMERGENCY_AUDIO_SEC = 1;
  var AUTO_VIDEO_PRESSURE_EMERGENCY_TIME_TO_EMPTY_SEC = 1;
  var AUTO_VIDEO_PRESSURE_HOLD_MS = 1200;
  var AUTO_VIDEO_PRESSURE_CRITICAL_HOLD_MS = 500;
  var AUTO_VIDEO_DOWNSHIFT_COOLDOWN_MS = 15000;
  var bufTarget = 60;
  // 60s at 720p is about 15MB of mpeg1. Pause also stops at 45% of these
  // arrays, so they are sized so one minute stays under that line.
  var PLAY_VIDEO_BUFFER_BYTES = 36 * 1024 * 1024;
  var PLAY_AUDIO_BUFFER_BYTES = 4 * 1024 * 1024;
  var seamPlayer = null;
  var seamCanvas = null;
  var seamTimer = null;
  var seamSpliceAt = 0;
  var seamQuality = 0;
  var seamAutoQuality = false;
  var seamAutoDeadline = 0;
  var seamReady = false;
  var seamHasFrame = false;
  var seamStarted = 0;
  var seamTriggerReason = '';
  var seamLegacy = false;
  var armingSeam = false;
  var VIDEO_CATCH_FRAMES = 2;
  var VIDEO_CATCH_MAX_FRAMES = 24;
  var SYNC_INTERVAL_MS = 250;
  var prerolling = false;
  var prerollAt = 0;
  var prerollTimer = null;
  var rebuffering = false;
  // Set when the user pauses before the first sound. Resume stays on the
  // preroll path instead of the mid-play catch-up path.
  var startupPauseHeld = false;
  var lastStreamErr = '';
  var netBytes = 0, firstPacketAt = 0;
  var lastNetGrowthAt = 0;
  var pauseNet0 = -1;
  var streamHeld = false;
  var needStreamRestart = false;
  var overflowFails = 0;
  var videoFail = 0;
  var ended = false;
  var streamEnded = false;
  // A repeat keeps the previous title length. An encoder close far before
  // that label is a dropped stream, not the credits.
  var earlyResumeAt = -1;
  var earlyResumeLegacy = false;
  var pendingEarlyContinue = false;
  var forceShortFinish = false;
  var repeatEnabled = false;
  var repeatRunCount = 0;
  var repeatAskOpen = false;
  var repeatHeld = false;
  var autoplayNext = false;
  var autoplayLoaded = false;
  var autoQuality = false;
  var autoQualityLoaded = false;
  var autoQualityTouched = false;
  var autoQualityUpSince = 0;
  var autoQualityDownSince = 0;
  var autoQualityDownStartBuffer = 0;
  var autoQualityCooldownUntil = 0;
  var autoQualityLastSwitchAt = 0;
  var autoQualityDebugAt = {};
  var AUTO_QUALITY_UP_BUFFER_SEC = 20; //버퍼 20초 이상이면 화질 업그레이드
  var AUTO_QUALITY_UP_STABLE_MS = 8000; //버퍼 상향 조건을 8초 이상 유지 화질 업그레이드
  var AUTO_QUALITY_DOWN_BUFFER_SEC = 15;
  var AUTO_QUALITY_DOWN_EMERGENCY_SEC = 10;
  var AUTO_QUALITY_DOWN_TREND_SEC = 3000;
  var AUTO_QUALITY_HYSTERESIS_SEC = 5;
  var AUTO_QUALITY_RECOVERY_QUIET_MS = 5000;
  var AUTO_QUALITY_CANDIDATE_TIMEOUT_MS = 12000;
  var SEAM_JOIN_AUDIO_READY_SEC = 2.5;
  var endMode = '';
  var nextToken = 0;
  var nextItem = null;
  var nextDue = false;
  var nextReady = false;
  var nextLookupRestorePlayback = false;
  var nextLookupPauseOverridden = false;
  var nextNetHold = false;
  var netLive = [];
  var netParked = [];
  var origGet = tv.get;
  var origPost = tv.post;
  var repeatTimer = null;
  var repeatAt = 0;
  // One startup load only. Pausing freezes it. Another video, a seek, or a
  // short load somewhere else does not add to this clock.
  var STARTUP_LOAD_LIMIT_MS = 15000;
  var startupLoadToken = 0;
  var startupLoadTimer = null;
  var startupLoadLeft = 0;
  var startupLoadTick = 0;
  var startupLoadActive = false;
  var attemptedPlaySrc = '';
  var attemptedPlayAt = 0;
  var endCoastFrom = 0;
  var endCoastPos = 0;
  // 다음 영상 자동 재생, 반복 재생. 이 횟수만큼 끝나면 확인을 묻는다.
  var AUTO_NEXT_LIMIT = 30;
  var REPEAT_PLAY_LIMIT = 30;
  // 채널 영상 한 페이지. 한 줄이 3장이라 3의 배수로 둔다.
  var VIDEO_PAGE = 18;

  // While the next-video button is resolving playback, every other request waits.
  function netFinish(rec, code, data) {
    var at = netLive.indexOf(rec);
    if (at >= 0) netLive.splice(at, 1);
    if (rec.dropped) return;
    if (rec.cb) rec.cb(code, data);
  }

  function netCall(kind, path, body, cb, essential) {
    if (nextNetHold && !essential) {
      netParked.push({ kind: kind, path: path, body: body, cb: cb });
      return null;
    }
    var rec = { kind: kind, path: path, body: body, cb: cb, essential: !!essential, dropped: false, x: null };
    var x = kind === 'POST'
      ? origPost(path, body, function (code, data) { netFinish(rec, code, data); })
      : origGet(path, function (code, data) { netFinish(rec, code, data); });
    rec.x = x;
    netLive.push(rec);
    return x;
  }

  function forgetLive(x) {
    if (!x) return;
    var i;
    for (i = 0; i < netLive.length; i++) {
      if (netLive[i].x === x) {
        netLive[i].dropped = true;
        netLive.splice(i, 1);
        break;
      }
    }
    try { if (x.readyState !== 4) x.abort(); } catch (e) {}
  }

  // Invalidate only reads whose callbacks the new view would already ignore.
  function discardReads(prefix) {
    function matches(r) { return r.kind === 'GET' && r.path.indexOf(prefix) === 0; }
    netParked = netParked.filter(function (r) { return !matches(r); });
    netLive.slice().forEach(function (r) { if (matches(r)) forgetLive(r.x); });
  }

  function invalidateCommentReads() {
    commentsRequestSeq++;
    discardReads('/api/youtube/comments?');
  }

  function suspendForNextVideo() {
    if (qualityPrep) cancelQualityPrep();
    cancelDetails();
    forgetLive(subStatsRequest);
    cancelPassivePlaybackLoads();
    nextNetHold = true;
    sendStreamCtrl(true, true);
    var pending = netLive.slice();
    var i;
    for (i = 0; i < pending.length; i++) {
      var rec = pending[i];
      if (rec.essential || rec.kind==='POST' || (rec.x && rec.x.readyState === 4)) {
        continue;
      }
      netParked.push({ kind: rec.kind, path: rec.path, body: rec.body, cb: rec.cb });
      forgetLive(rec.x);
    }
  }

  function releaseNextNetHold() {
    if (!nextNetHold && !netParked.length) return;
    nextNetHold = false;
    var jobs = netParked.splice(0);
    var i;
    for (i = 0; i < jobs.length; i++) netCall(jobs[i].kind, jobs[i].path, jobs[i].body, jobs[i].cb, false);
  }

  // The list page is leaving. Drop every open list request so the watch
  // page can use the connection immediately.
  function dropPageLoads() {
    if (qualityPrep) cancelQualityPrep();
    beginReq();
    if (relatedTimer) { clearTimeout(relatedTimer); relatedTimer = null; }
    subsWarmGen++;
    forgetLive(subsWarmXhr);
    subsWarmXhr = null;
    subsWarmId = '';
    subsWarmPaint = null;
    if (typeof abortWatchListPrefetch === 'function') abortWatchListPrefetch();
    pager.busy = false;
    nextNetHold = false;
    netParked = [];
    var pending = netLive.slice();
    var i;
    for (i = 0; i < pending.length; i++) forgetLive(pending[i].x);
  }

  tv.get = function (path, cb, essential) { return netCall('GET', path, null, cb, !!essential); };
  tv.post = function (path, body, cb, essential) { return netCall('POST', path, body, cb, !!essential); };

  function updateRepeatButton() {
    var button = $('btnRepeat');
    if (!button) return;
    button.classList.toggle('on', repeatEnabled);
    button.setAttribute('aria-pressed', repeatEnabled ? 'true' : 'false');
  }

  // Repeat stays on for the same video (seek, restart, the repeat itself).
  // Moving to another video turns the button off.
  function otherVideo(src) {
    var nextId = videoIdFromSrc(src);
    var curId = videoIdFromSrc(playing) || (watchItem && watchItem.id) || '';
    if (nextId && curId) return nextId !== curId;
    return !!(playing && src && playing !== src);
  }

  function disarmRepeat() {
    repeatEnabled = false;
    repeatRunCount = 0;
    repeatHeld = false;
    hideRepeatAsk();
    updateRepeatButton();
  }

  function paintAutoplayButton() {
    var button = $('btnAutoplay');
    if (!button) return;
    button.classList.toggle('on', autoplayNext);
    button.setAttribute('aria-pressed', autoplayNext ? 'true' : 'false');
    button.setAttribute('aria-checked', autoplayNext ? 'true' : 'false');
  }

  function paintAutoQualityButton() {
    var button = $('btnAutoQuality');
    if (!button) return;
    button.classList.toggle('on', autoQuality);
    button.setAttribute('aria-pressed', autoQuality ? 'true' : 'false');
    button.setAttribute('aria-checked', autoQuality ? 'true' : 'false');
  }

  function paintQualityButtons() {
    var buttons = document.querySelectorAll('.qbtn');
    for (var i = 0; i < buttons.length; i++) {
      var selected = (parseInt(buttons[i].getAttribute('data-q'), 10) || 360) === (qualityPrep ? qualityPrep.target : typeof seamTriggerReason!=="undefined"&&seamTriggerReason==="manual100"?seamQuality:quality);
      buttons[i].classList.toggle('on', selected);
      buttons[i].setAttribute('aria-pressed', selected ? 'true' : 'false');
    }
  }

  var qualityChange107 = 0;
  function setAutoQualityPreference(enabled, source) {
    enabled = !!enabled;
    if (enabled && quality >= 720) {
      setStatus('자동 화질은 360p와 480p에서 사용할 수 있습니다');
      return false;
    }
    var previous = autoQuality;
    if (enabled && qualityPrep) cancelQualityPrep();
    autoQuality = enabled;
    var change107 = ++qualityChange107;
    autoQualityTouched = true;
    autoQualityLoaded = true;
    autoQualityUpSince = 0;
    autoQualityDownSince = 0;
    autoQualityDownStartBuffer = 0;
    paintAutoQualityButton();
    debugPlayback('auto-quality-preference-changed', { enabled: autoQuality, quality: quality, source: source || 'toggle' });
    if (!autoQuality && seamPlayer && seamAutoQuality) cancelSeam('preference-disabled');
    function apply107() {
      if (enabled) { try { localStorage.removeItem('tv83Quality'); } catch (_) {} }
      else if (!source) rememberQuality107(quality);
    }
    if (!signedIn) { apply107(); return true; }
    tv.post('/api/prefs', { autoQuality: autoQuality }, function (code, data) {
      if (change107 !== qualityChange107) return;
      if (data && data.ok) {
        apply107();
        debugPlayback('auto-quality-preference-saved', { enabled: autoQuality });
        return;
      }
      autoQuality = previous;
      autoQualityLoaded = true;
      paintAutoQualityButton();
      debugPlayback('auto-quality-preference-save-failed', { code: code, restored: previous });
    });
    return true;
  }

  function loadAutoplayPref() {
    if (!signedIn) {
      autoplayNext = false;
      autoQuality = false;
      autoQualityLoaded = true;
      paintAutoplayButton();
      paintAutoQualityButton();
      debugPlayback('auto-quality-preference-loaded', { enabled: autoQuality, source: 'default-no-pin' });
      return;
    }
    var gen = prefGen;
    var histGen = searchHistGen;
    tv.get('/api/prefs?_=' + Date.now(), function (c, d) {
      if (gen !== prefGen) return;
      if (histGen === searchHistGen) applySearchPrefs(d);
      if (autoplayLoaded) return;
      autoplayLoaded = true;
      autoplayNext = !!(d && d.ok && d.autoplayNext);
      if (!autoQualityTouched) {
        autoQuality = !!(d && d.ok && d.autoQuality === true) && quality < 720;
        if (autoQuality) { try { localStorage.removeItem('tv83Quality'); } catch (_) {} }
      }
      autoQualityLoaded = true;
      paintAutoplayButton();
      paintAutoQualityButton();
      debugPlayback('auto-quality-preference-loaded', {
        enabled: autoQuality,
        source: d && d.ok ? 'server' : 'default',
        touchedDuringLoad: autoQualityTouched
      });
      if (!volTouched && d && d.ok && d.volume != null && d.volume !== '') {
        var pct = parseInt(d.volume, 10);
        if (pct === pct) {
          if (pct > 0) lastVol = pct;
          setVol(pct, { quiet: true });
        }
      }
    });
  }
  var audioMediaCursor = 0;
  // Browser reload is not a user gesture. The audio context stays suspended,
  // so the picture follows this wall clock until samples can really start.
  var silentClockFrom = 0;
  var silentClockBase = 0;
  var releasingSilent = false;
  var videoShownAt = 0;
  var videoFrames = 0;
  var lastVideoDecodeAt = 0;
  var rebufferVideoDecodeAt = 0;
  var lastFrameInterval = 0;
  var lastOutputWatchAt = 0;
  var outputGapSince = 0;
  var seeking = false;
  var seekPick = 0;
  var seekTouch = false;
  var seekSent = 0;
  var seekTarget94 = -1;
  var seekDebounce = null;
  var pendingSeekSec = null;
  var pendingSeekOpts = null;
  var pendingSeekRatio = null;
  var seekSettleUntil = 0;
  var streamRetry = 0;
  var streamGen = 0;
  var pipeTok = 0;
  var pipeLegacy = false;
  var recoveringStream = false;
  var lastRebufferSkipLog = 0;
  var lastSyncRestart = 0;
  var lastDeadVideoRestart = 0;
  var prerollRecoveryCount = 0;
  var lastSocketRestart = 0;
  var driftSince = 0;
  var driftAlerted = false;
  var videoLeadSince = 0;
  var videoCatching = false;
  var audioStarvedSince = 0;
  var videoStartWall = 0;
  var fsOn = false, fsAlign = 'top', tapHide = null, chromeTimer = null;
  var keepFsOnBoot = false;
  try {
    keepFsOnBoot = sessionStorage.getItem('tv_fs_keep') === '1';
    if (keepFsOnBoot) sessionStorage.removeItem('tv_fs_keep');
  } catch (eKeepFs) {}
  var feedHost = null;
  var feedScroll = null;
  var feedLayerMode = 'flow';
  var feedLayerLayout = false;
  var feedAnimToken = 0;
  var keepLayerOnBoot = false;
  try {
    if (stage) {
      keepLayerOnBoot = sessionStorage.getItem('tv_feed_layer') === '1';
      if (keepLayerOnBoot) sessionStorage.removeItem('tv_feed_layer');
    }
  } catch (eKeepLayer) {}
  var soundUnlockBound = false, soundResyncing = false, wantSoundHint = false;
  var currentFeed = 'home';
  var videoAr = 16 / 9;
  var favIds = {};
  var subIds = {};
  var lastItems = [];
  var lastChannels = [];
  var lastQuery = '';
  var lastSearchItems = [];
  var lastSearchChannels = [];
  var watchItem = null;
  var watchChannel = null;
  var membersShownId = '';
  var libRaw = [];
  var subsFindQ = '';
  var libSort = 'new';
  var libToolsOn = false;
  var libFiltersOpen = false;
  var suggestSortSet = false;
  var nextVidBusy = false;
  var libEmpty = '결과 없음';
  var suggestCacheItem = null;
  var relatedCacheItem = null;
  var favCacheItem = null;
  var watchPrefetchGen = 0;
  var watchPrefetchXhr = null;
  var watchPrefetchId = '';
  var watchPrefetchMask = {};
  var suggestHoldTimer = 0;
  var suggestHoldSeq = 0;
  var suggestHoldForce = false;
  var signedIn = false;
  var prefGen = 0;
  var playbackDebug = !!(window.tv && window.tv.getDebug ? window.tv.getDebug() : /(?:^|[?&])debug=1(?:&|$)/.test(String(window.location.search || '')));
  var lastDebugStatus = '';
  var subList = [];
  var subKept = {};
  var subRailWasIn = {};
  var favHeldOff = {};
  var favWant = {};
  var favKnown = {};
  var favPending = {};
  var favFail = {};
  var watchDetailLoading = false;
  var subVideoCache = {};
  var relatedShareId = '';
  var relatedShareSeq = 0;
  var sharedSubLoadId = '';
  var subStatsInflightId = '', subStatsRequest=null;
  var subsWarmGen = 0;
  var subsWarmId = '';
  var subsWarmXhr = null;
  var subsWarmPaint = null;
  var subsWarmHoldLogged = false;
  var pipePending = false;
  var pendingWatchSourceOpen = false;
  var pendingRelated88 = null;
  var playbackPipeWaitSince = 0;
  var pendingSubStats = null;
  var subStatsTimer = null;
  var subStatsStableChannel = '';
  var subStatsStableSince = 0;
  var adaptiveVideoScale = 1;
  var adaptiveRebufferTimes = [];
  var adaptiveLastRebufferAt = 0;
  var adaptiveIgnoreUntil = 0;
  var adaptiveWarmupUntil = 0;
  var adaptiveManualRestart = false;
  var adaptiveStableSince = 0;
  var adaptiveRestoreAttemptAt = 0;
  var adaptivePressureSince = 0;
  var adaptivePressureSampleAt = 0;
  var adaptivePressureSampleBuffer = 0;
  var adaptivePressureSampleAudioBuffer = 0;
  var adaptiveEmergencyWaitLogged = false;
  var adaptiveLastScaleChangeAt = 0;
  var subsOpen = null;
  var subPriority = 0;
  var subsLoggedDone = '';
  var subsRosterLogged = '';
  var SUBS_WARM_HEAD = 8;
  // Around the opened channel: next, previous, two ahead, two back.
  var SUBS_WARM_AROUND = [1, -1, 2, -2];
  var selectedCh = '';
  var feedSubCh = null;
  var subsMapReady = false;
  var feedSubListPending = false;
  var restoreCh = '';
  var pendingScroll = 0;
  var relatedTimer = null;
  var playbackFeedBusy = false;
  var playbackFeedXhr = null;
  var playbackFeedToken = 0;
  var playbackFeedPending = null;
  var pager = { mode: '', q: '', id: '', name: '', offset: 0, more: false, busy: false };
  var chAvatarMap = {};
  var hydrateTimer = null;
  var reqSeq = 0;
  var playReq = 0;
  var subFeedGen = 0;
  var subPending = {};
  var subWant = {};
  var subTapAt = {};
  var commentsId = '';
  var commentsOffset = 0;
  var commentsMore = false;
  var commentsLoading = false;
  var commentsOpened = false;
  var commentsSort = 'top';
  var commentsCache = {};
  var commentsRequestSeq = 0;

  // Fetch statistics only after cards have been painted. Never replace the scrolling list.
  var detailRequests = [];
  function cancelDetails() {
    var pending = detailRequests.splice(0);
    pending.forEach(function (x) { forgetLive(x); });
  }
  function fastList(url, callback) {
    var seq = reqSeq;
    return tv.get(url + (url.indexOf('?')<0?'?':'&') + 'fast=1', function (code,data) {
      callback(code,data);
      if (!stillReq(seq) || !data || !data.details || !data.items) return;
      var feed = currentFeed;
      var play = playReq;
      var valid = function () { return stillReq(seq) && play === playReq && currentFeed === feed; };
      function later() {
        if (!valid() || !list) return;
        if (stage && playing && !stageFrameReady && !paused) {
          if (Date.now() - start < 50000) setTimeout(later,700);
          return;
        }
        var xhr = tv.post('/api/list-details',{ticket:data.details},function (status,extra) {
          var index = detailRequests.indexOf(xhr);
          if (index >= 0) detailRequests.splice(index,1);
          if (!valid() || !extra || !extra.ok) return;
          var map = Object.create(null);
          extra.items.forEach(function (row) { map[row.id] = row; });
          function merge(item) {
            var row = item && map[item.id];
            if (!row) return;
            if (row.views > 0) item.views = row.views;
            if (row.uploaded > 0) item.uploaded = row.uploaded;
            if (typeof row.members === 'boolean') item.members = row.members;
          }
          [data.items,libRaw,lastItems].forEach(function (rows) { if (rows) rows.forEach(merge); });
          if (feed === 'home' && pager.mode === 'home' && repairHome(seq)) return;
          var cards = list.querySelectorAll('.yt-card[data-id]');
          var byId = Object.create(null);
          data.items.forEach(function (row) { byId[row.id] = row; });
          for (var i=0; i<cards.length; i++) {
            var card = cards[i], item = byId[card.getAttribute('data-id')];
            if (!item) continue;
            var stats = card.querySelector('.tv-stats');
            var views = tv.fmtViews(item.views);
            var fields = [views ? '조회수 ' + views : cleanName(item.views_text || ''),tv.fmtAgo(item.uploaded) || cleanName(item.published || '')].filter(Boolean);
            if (stats && fields.length) { stats.textContent = fields.join(' · '); stats.hidden = false; }
            if (item.views) card.setAttribute('data-views',item.views);
            if (item.uploaded) card.setAttribute('data-uploaded',item.uploaded);
            var badge = card.querySelector('.members-only');
            if (item.members) {
              card.setAttribute('data-members','1');
              var cell = card.querySelector('.yt-card-text');
              if (cell && !badge) {
                badge = document.createElement('div');
                badge.className = 'members-only';
                badge.textContent = '회원전용 영상';
                cell.appendChild(badge);
              }
            } else if (item.members === false) {
              card.removeAttribute('data-members');
              if (badge) badge.parentNode.removeChild(badge);
            }
          }
        });
        if (xhr) detailRequests.push(xhr);
      }
      var start = Date.now();
      setTimeout(later,350);
    });
  }

  function beginReq() { cancelDetails(); return ++reqSeq; }
  function stillReq(seq) { return seq === reqSeq; }
  // Playback keeps its own generation. A tab or channel list must not retire
  // an in-flight /api/media/info response, or the stage spinner never ends.
  function beginPlay() { forgetLive(subStatsRequest); cancelDetails(); return ++playReq; }
  function stillPlay(seq) { return seq === playReq; }

  function commentTime(ts, text) {
    if (!ts) return String(text || '작성 시간 확인 불가');
    ts = Number(ts) || 0;
    if (ts > 100000000000) ts /= 1000;
    var diff = Math.max(0, Date.now() - ts * 1000);
    var min = Math.floor(diff / 60000);
    if (min < 1) return '방금';
    if (min < 60) return min + '분 전';
    var hour = Math.floor(min / 60);
    if (hour < 24) return hour + '시간 전';
    return Math.floor(hour / 24) + '일 전';
  }

  function commentLikes(value) {
    if (value == null || value === '') return '좋아요 정보 없음';
    var n = Number(value);
    if (!isFinite(n)) return String(value);
    return n.toLocaleString('ko-KR');
  }

  function like89(item) {
    var count = item.likes == null ? '' : escapeHtml(commentLikes(item.likes));
    return '<span class="comment-like-count" aria-label="좋아요 ' + count + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10h4v11H3zM7 10l5-8c2 0 3 1 2 5l-.5 2H20c1.4 0 2.2 1.1 1.8 2.6l-2.2 7.6c-.3 1-1 1.8-2.3 1.8H7z" style="fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round"/></svg>' + count + '</span>';
  }

  function replies89(item) {
    if (!item.replyCursor && !item.replyCount) return '';
    var label='답글' + (item.replyCount ? ' ' + commentLikes(item.replyCount) + '개' : '');
    if (!item.replyCursor) return '<span class="reply-unavailable">' + label + '</span>';
    var r=item.thread89;
    var open=!!(r && r.open);
    var html='<button type="button" class="comment-reply" data-reply89="toggle" aria-expanded="'+open+'">'+label+(open?' 접기':' 보기')+'</button>';
    if (!open) return html;
    html+='<div class="thread89" aria-busy="'+!!r.busy+'">';
    for (var i=0;i<r.items.length;i++) html+=commentHtml(r.items[i],true);
    if (r.busy) html+='<div role="status">답글 불러오는 중…</div>';
    else if (r.failed || r.next) html+='<button type="button" data-reply89="more">'+(r.failed?'답글 다시 시도':'답글 더보기')+'</button>';
    else if (!r.items.length) html+='<div role="status">표시할 답글이 없습니다</div>';
    return html+'</div>';
  }

  function replyClick89(e) {
    var button=e.target, action=button && button.getAttribute && button.getAttribute('data-reply89');
    if (!action || !commentsOpened) return;
    var list=$('commentsList'), node=button;
    while (node && node.parentNode!==list) node=node.parentNode;
    var page=commentsCache[commentOrder()];
    if (!node || !page || !page.visible) return;
    var item=page.visible[Array.prototype.indexOf.call(list.children,node)];
    if (!item || !item.replyCursor) return;
    var r=item.thread89 || (item.thread89={items:[],next:item.replyCursor,seen:Object.create(null)});
    function paint() {
      var current=commentsCache[commentOrder()];
      if (!current || !current.visible) return;
      var index=current.visible.indexOf(item);
      if (index<0 || !list.children[index]) return;
      var box=list.children[index].querySelector('.reply-slot89');
      if (box) box.innerHTML=replies89(item);
    }
    if (action==='toggle') r.open=!r.open;
    if (!r.open || r.busy || !r.next || (action==='toggle' && r.items.length)) { paint(); return; }
    r.busy=true;
    r.failed=false;
    paint();
    var video=commentsId, cursor=r.next;
    tv.get('/api/youtube/comments?id='+encodeURIComponent(video)+'&parent='+encodeURIComponent(item.id)+'&reply='+encodeURIComponent(cursor),function(code,data){
      if (video!==commentsId || item.thread89!==r) return;
      r.busy=false;
      r.failed=code!==200 || !data || !data.ok || !Array.isArray(data.items);
      if (!r.failed) {
        data.items.slice(0,10).forEach(function(row){
          if (!row || !row.id || !row.text || r.seen[row.id]) return;
          r.seen[row.id]=true;
          r.items.push(row);
        });
        r.next=data.more && data.next!==cursor ? data.next : '';
      }
      paint();
    });
  }

  function commentHtml(item, nested) {
    var meta = '';
    var when = commentTime(item.time, item.timeText);
    if (when) meta = when;
    var author = String(item.author || 'YouTube 사용자');
    var initial = escapeHtml(author.charAt(0) || '?');
    var avatar = /^https:\/\//i.test(item.avatar || '')
      ? '<img loading="lazy" decoding="async" src="' + escapeHtml(item.avatar) + '" alt="" referrerpolicy="no-referrer">'
      : '<span>' + initial + '</span>';
    return '<article class="comment-item"><div class="comment-avatar">' + avatar + '</div><div class="comment-body">'
      + '<div class="comment-author">' + escapeHtml(author) + '<span class="comment-meta">' + escapeHtml(meta) + '</span></div>'
      + '<div class="comment-text">' + escapeHtml(item.text || '') + '</div>'
      + '<div class="comment-actions">' + like89(item) + (nested===true?'':'<div class="reply-slot89">'+replies89(item)+'</div>') + '</div>' 
      + '</div></article>';
  }

  function setCommentsState(text, loading) {
    var state = $('commentsState');
    if (!state) return;
    state.textContent = text || '';
    state.className = 'comments-state' + (loading ? ' loading' : '');
  }

  function renderCommentsLoading(message) {
    var list = $('commentsList');
    if (!list || list.children.length) return;
    var label = message || '댓글을 불러오는 중...';
    list.innerHTML = '<div class="comments-loading-card" aria-live="polite">'
      + '<span class="comments-loading-spinner" aria-hidden="true"></span>'
      + '<strong>' + escapeHtml(label) + '</strong><span>댓글 정보와 좋아요 수를 가져오고 있습니다</span></div>'
      + '<div class="comment-skeleton"><i></i><div><b></b><em></em><em></em></div></div>'
      + '<div class="comment-skeleton"><i></i><div><b></b><em></em><em></em></div></div>';
  }

  function updateCommentSortButtons() {
    var buttons = document.querySelectorAll('[data-comment-sort]');
    for (var i = 0; i < buttons.length; i++) {
      var selected = buttons[i].getAttribute('data-comment-sort') === commentsSort;
      buttons[i].className = 'comment-sort' + (selected ? ' on' : '');
      buttons[i].setAttribute('aria-pressed', selected ? 'true' : 'false');
    }
  }

  function updatePreview86(busy,failed) {
    var el = $('commentsPreviewText');
    if (!el) return;
    // The cache belongs to one video. Keep its pick through sort and paging.
    var page = commentsCache.top || commentsCache.new;
    if (!commentsCache.preview91 && page && page.items.length) {
      var ranked = page.items.map(function(row,index) {
        var n = row.likes == null || row.likes === '' ? -1 : Number(row.likes);
        return {row:row, likes:isFinite(n) && n>=0 ? n : -1, index:index};
      });
      ranked.sort(function(a,b){ return b.likes-a.likes || a.index-b.index; });
      commentsCache.preview91 = ranked[Math.floor(Math.random()*Math.min(10,ranked.length))];
    }
    var pick=commentsCache.preview91, best=pick && pick.row, likes=pick && pick.likes;
    el.setAttribute('aria-busy',String(!best && busy));
    el.textContent = !commentsId ? '' : best ?
      (best.author || '사용자') + (likes >= 0 ? ' · 좋아요 ' + commentLikes(likes) : '') + ' · ' + best.text :
      busy ? '댓글 불러오는 중…' : failed ? '댓글 다시 불러오기' : '표시할 댓글이 없습니다';
  }

  function commentOrder() { return commentsSort.indexOf('new') === 0 ? 'new' : 'top'; }

  function resetComments(id, type) {
    var next = type === 'youtube' && /^[\w-]{11}$/.test(id || '') ? id : '';
    if (next && next === commentsId) {
      if ($('commentsBox')) $('commentsBox').style.display='block';
      return;
    }
    invalidateCommentReads();
    commentsId = next;
    commentsOffset = 0;
    commentsMore = commentsLoading = commentsOpened = false;
    commentsSort = 'top';
    commentsCache = {};
    updateCommentSortButtons();
    closeComments();
    var box = $('commentsBox'), list = $('commentsList');
    if (box) box.style.display = next ? 'block' : 'none';
    if (list) { list.innerHTML = ''; list.scrollTop = 0; }
    updatePreview86(!!next,false);
    commentStatus('',false,false);
    if (!next) return;
    var seq = commentsRequestSeq;
    var previewAt100=Date.now();
    function previewWhenReady() {
      if (seq !== commentsRequestSeq || commentsOpened || !commentsId) return;
      if (ended) { updatePreview86(false,true); return; }
      if (!stageFrameReady || prerolling || rebuffering || nextNetHold || document.hidden || (listPending88() && Date.now()-previewAt100<6500) ||
          (!paused && packedAhead() < Math.min(2,remainSec()))) {
        setTimeout(previewWhenReady,1000);
        return;
      }
      loadComments();
    }
    setTimeout(previewWhenReady,500);
  }

  function commentStatus(text, busy, retry) {
    setCommentsState(text,busy);
    var action = $('commentsAction');
    if (action) {
      action.hidden = busy || !retry;
    }
    if ($('commentsList')) $('commentsList').setAttribute('aria-busy',String(!!busy));
  }

  function autoComments90() {
    var list=$('commentsList');
    if (!commentsOpened || !commentsMore || commentsLoading || !list || !list.clientHeight) return;
    var page=commentsCache[commentOrder()];
    if (!page) return;
    var y=list.scrollTop;
    var same=Math.abs(y-page.scroll90)<1;
    var up=y<page.scroll90;
    page.scroll90=y;
    var short=list.scrollHeight<=list.clientHeight+1;
    if (!short && same) return;
    if (short || (!up && y+list.clientHeight>=list.scrollHeight-120) ||
        (up && commentsSort.indexOf('-asc')>0 && y<=120)) loadComments();
  }

  function fillComments90() {
    var list=$('commentsList');
    if (commentsOpened && commentsMore && list && list.clientHeight && list.scrollHeight<=list.clientHeight+1) autoComments90();
  }

  function paintComments(reset) {
    var page = commentsCache[commentOrder()], list = $('commentsList');
    if (!page || !list) return;
    var asc = commentsSort.indexOf('-asc') > 0;
    var items = page.items.slice();
    if (asc) {
      items.reverse();
      if (commentsSort==='top-asc') items.sort(function(a,b){
        return (a.likes == null ? Infinity : a.likes) - (b.likes == null ? Infinity : b.likes);
      });
    }
    var y = reset ? 0 : list.scrollTop;
    var oldHeight = list.scrollHeight;
    var anchor = null, delta = 0;
    if (!reset && asc && page.visible && list.children) {
      for (var i=0;i<list.children.length;i++) {
        var child = list.children[i];
        if (child.offsetTop+child.offsetHeight>y+list.offsetTop) {
          anchor=page.visible[i]; delta=child.offsetTop-y; break;
        }
      }
    }
    if (!reset && !asc && page.painted && page.painted <= items.length) {
      list.insertAdjacentHTML('beforeend', items.slice(page.painted).map(commentHtml).join(''));
    } else {
      list.innerHTML = items.map(commentHtml).join('');
    }
    page.painted = items.length;
    page.visible = items;
    list.scrollTop = !reset && asc ? Math.max(0,y+list.scrollHeight-oldHeight) : y;
    if (anchor && list.children[items.indexOf(anchor)]) list.scrollTop=list.children[items.indexOf(anchor)].offsetTop-delta;
    page.scroll90=list.scrollTop;
    commentsOffset = page.offset;
    commentsMore = page.more;
    commentStatus(items.length ? items.length + '개' + (asc ? ' · 불러온 댓글 기준' : '') : '표시할 댓글이 없습니다',false,false);
    if ($('commentsState')) $('commentsState').setAttribute('data-load-ms',String(page.ms));
    fillComments90();
  }

  function loadComments() {
    if (!commentsId || commentsLoading) return;
    var id = commentsId, kind = commentOrder(), page = commentsCache[kind];
    if (page && !page.more) { paintComments(true); return; }
    var seq = ++commentsRequestSeq, offset = page ? page.offset : 0;
    commentsLoading = true;
    updatePreview86(true,false);
    commentsMore = false;
    if (commentsOpened && !page) renderCommentsLoading();
    commentStatus(page ? '댓글 더 불러오는 중…' : '',true,false);
    var started = Date.now();
    tv.get('/api/youtube/comments?id=' + encodeURIComponent(id) + '&limit=20&offset=' + offset + '&sort=' + kind, function(code,data) {
      if (seq !== commentsRequestSeq || id !== commentsId || kind !== commentOrder()) return;
      commentsLoading = false;
      if (code !== 200 || !data || !data.ok || !Array.isArray(data.items)) {
        if (!page && $('commentsList')) $('commentsList').innerHTML = '';
        updatePreview86(false,true);
        commentStatus(code === 401 ? '로그인이 필요합니다' : '댓글을 불러오지 못했습니다',false,true);
        return;
      }
      var items = page ? page.items.slice() : [];
      var seen = Object.create(null);
      function key(x) { return x.id || JSON.stringify([x.author,x.text,x.time]); }
      items.forEach(function(x){seen[key(x)]=true;});
      data.items.forEach(function(x){
        if (!x || typeof x.text !== 'string' || !x.text || seen[key(x)]) return;
        seen[key(x)] = true;
        items.push(x);
      });
      commentsCache[kind] = {items:items, offset:offset+data.items.length,
        more:!!(data.more && data.items.length && offset+data.items.length<100),
        painted:page && page.painted, visible:page && page.visible, ms:Date.now()-started};
      updatePreview86(false,false);
      if (!commentsOpened && !page) { commentStatus('',false,false); return; }
      paintComments(!page);
    });
  }

  function openComments() {
    if (!commentsId) return;
    commentsOpened = true;
    if ($('commentsPanel')) $('commentsPanel').hidden = false;
    if ($('commentsPreview')) $('commentsPreview').setAttribute('aria-expanded','true');
    var cached = commentsCache[commentOrder()];
    if (cached && cached.painted == null) paintComments(true);
    else if (cached) fillComments90();
    if (!cached) {
      if (commentsLoading) renderCommentsLoading();
      else loadComments();
    }
  }

  function closeComments() {
    commentsOpened = false;
    if ($('commentsPanel')) $('commentsPanel').hidden = true;
    if ($('commentsPreview')) $('commentsPreview').setAttribute('aria-expanded','false');
  }

  function toggleComments() {
    if (commentsOpened) closeComments();
    else openComments();
  }

  function setCommentSort(sort) {
    if (!commentsOpened || !/^(?:top|top-asc|new|new-asc)$/.test(sort) || commentsSort === sort) return;
    var previous = commentOrder();
    commentsSort = sort;
    updateCommentSortButtons();
    if (previous !== commentOrder()) {
      var previousPage=commentsCache[previous];
      if (previousPage) previousPage.items.forEach(function(x){
        if (x.thread89 && x.thread89.busy) x.thread89=null;
      });
      invalidateCommentReads();
      commentsLoading = commentsMore = false;
    }
    if (commentsCache[commentOrder()]) {
      paintComments(true);
      if (commentsLoading) { commentsMore = false; commentStatus('댓글 더 불러오는 중…',true,false); }
    } else if (!commentsLoading) { if ($('commentsList')) $('commentsList').innerHTML = ''; loadComments(); }
  }

  function isBotErr(s) {
    return /봇이 아님|not a bot|Sign in to confirm|봇으로 차단|페이지를 새로고침해야|page needs to be reloaded|Forbidden|403|format is not available/i.test(String(s || ''));
  }
  function showBotHelp(on) {
    var b = $('btnBotHelp');
    if (!b) return;
    b.style.display = on ? 'inline-block' : 'none';
  }
  // Channel-list loads must not replace the playback line or the stage loader.
  function setListStatus(t) {
    if (stage && playing) return;
    setStatus(t);
  }

  function setStatus(t) {
    if (st) {
      st.textContent = t;
      st.className = String(t || '') === '회원전용 영상입니다' ? 'stat members' : 'stat';
    }
    var stageStatus = $('stageStatus');
    var stageLoader = $('stageLoader');
    var stageRepeat = $('stageRepeat');
    var stageRepeatCount = $('stageRepeatCount');
    var repeatMatch = String(t || '').match(/^(\d+)초 (?:후|뒤에) (?:다시 재생합니다|다음 영상을 재생합니다)$/);
    if (stageStatus) {
      var membersMsg = String(t || '') === '회원전용 영상입니다';
      var showStageStatus = membersMsg || /다른 영상 재생으로 중지|재생할 수 없|플레이어 오류|시작하지 못했습니다|받지 못했습니다|이동하지 못했습니다/.test(String(t || ''));
      var canRetry = showStageStatus && !membersMsg;
      var stageText = $('stageStatusText');
      if (stageText) stageText.textContent = showStageStatus ? t : '';
      else stageStatus.textContent = showStageStatus ? t : '';
      stageStatus.className = 'stage-status' + (showStageStatus ? ' on' : '') + (membersMsg ? ' members' : '') + (canRetry ? ' can-retry' : '');
    }
    if (stageLoader) {
      updateStageLoader(t);
    }
    if (stageRepeat) {
      var nextCountdown = !!(repeatMatch && /다음 영상을 재생합니다$/.test(String(t || '')));
      stageRepeat.className = repeatMatch ? ('stage-repeat on' + (nextCountdown ? ' next' : '')) : 'stage-repeat';
      if (repeatMatch && stageRepeatCount) stageRepeatCount.textContent = repeatMatch[1];
      stageRepeat.setAttribute('aria-label', nextCountdown ? '다음 영상 재생' : '반복 재생 대기');
    }
    syncCenterIconCover();
    showBotHelp(isBotErr(t));
    if (playbackDebug && t !== lastDebugStatus) {
      lastDebugStatus = t;
      console.log('[tesla-video status]', t);
    }
  }

  function syncCenterIconCover() {
    var icon = $('tapIcon');
    var group = $('tapControls');
    var loader = $('stageLoader');
    var repeat = $('stageRepeat');
    var failed = $('stageStatus') && $('stageStatus').className.indexOf('can-retry') >= 0;
    var busy = (loader && loader.classList.contains('on')) || (repeat && repeat.classList.contains('on')) || !!failed;
    if (group && group.classList) group.classList.toggle('is-covered', !!busy);
    if (icon && icon.classList) icon.classList.toggle('is-covered', !!busy);
  }

  function stageBusyCover() {
    if (membersShownId && playing && membersShownId === videoIdFromSrc(playing)) return true;
    // A delayed title request must never cover a playable frame.
    if (stageFrameReady && (paused || stagePrerollReady) && !prerolling && !rebuffering && !pipePending) return false;
    return !!(watchDetailLoading || pipePending || prerolling || rebuffering || (player && !stageFrameReady));
  }

  function clearWatchPoster() {
    var bg = $('stageLoadingBg');
    if (!bg) return;
    bg.style.backgroundImage = '';
    if (bg.removeAttribute) bg.removeAttribute('data-poster');
  }

  function syncStageCover() {
    var bg = $('stageLoadingBg');
    if (!bg) return;
    var on = stageBusyCover();
    var next = on ? 'stage-loading-bg on' : 'stage-loading-bg';
    if (bg.className !== next) bg.className = next;
    if (!on && stageFrameReady && bg.getAttribute('data-poster') === '1') {
      clearWatchPoster();
      fitStage();
    }
  }

  function applyWatchPreview(src) {
    var id = videoIdFromSrc(src);
    var rec = readWatchPreview(id);
    if (!rec) {
      clearWatchPoster();
      return;
    }
    var title = rec.title || '';
    if (title) {
      if ($('npTitle')) $('npTitle').textContent = title;
      if ($('watchH')) $('watchH').textContent = title;
      try { document.title = title; } catch (eTitle) {}
    }
    if (rec.channelName && $('chName')) $('chName').textContent = rec.channelName;
    if ($('chAv') && rec.channelName) {
      $('chAv').innerHTML = avatarInner('', rec.channelName);
      $('chAv').setAttribute('data-chid', rec.channelId || '');
      $('chAv').setAttribute('data-chname', rec.channelName);
    }
    if (rec.views || rec.uploaded) paintWatchMeta({ views: rec.views || 0, uploaded: rec.uploaded || 0 });
    var dur = parseFloat(rec.duration) || 0;
    if (dur > 0) {
      duration = dur;
      durationSource = src;
      isLive = false;
      paintSeekBar();
    }
    var bg = $('stageLoadingBg');
    if (bg && !rec.thumbnail) clearWatchPoster();
    if (bg && rec.thumbnail) {
      bg.style.backgroundImage = 'url("' + String(rec.thumbnail).replace(/["\\\n\r]/g, '') + '")';
      bg.setAttribute('data-poster', '1');
      fitStage();
    }
    if ($('loadingCurtain')) $('loadingCurtain').className = 'loading-curtain';
    if (document.body && document.body.classList) document.body.classList.remove('watch-loading');
  }

  function updateStageLoader(status) {
    var stageLoader = $('stageLoader');
    if (!stageLoader) {
      syncStageCover();
      return;
    }
    var playbackShown = stageFrameReady && stagePrerollReady && !prerolling && !rebuffering && !pipePending;
    var textLoading = !playbackShown && /지정한 위치로 이동 중|불러오는 중/.test(String(status || ''));
    var waitingForPlayback = !!player && (!stageFrameReady || !stagePrerollReady);
    var busy = textLoading || waitingForPlayback || prerolling || rebuffering || pipePending || watchDetailLoading;
    var statusBox = $('stageStatus');
    var blocked = statusBox && statusBox.classList.contains('on');
    var visible = !blocked && (nextVidBusy || (!playbackShown && busy && (!paused || !stageFrameReady || pipePending)));
    var cls = visible ? 'stage-loader on' : 'stage-loader';
    if (stageLoader.className !== cls) stageLoader.className = cls;
    if (visible) {
      var phase = pipePending ? '불러오는 중' : rebuffering ? '버퍼 채우는 중' : netBytes > 0 ? '재생 준비 중' :
        (player && player.source && player.source.__tvMetaSeen) ? '첫 데이터 대기 중' : '영상 주소 확인 중';
      if (/영상 주소를 다시 확인하는 중/.test(String(status || ''))) phase = status;
      if (/다시 연결|다시 받는|재연결|다시 준비/.test(String(status || ''))) phase = '다시 연결하는 중';
      if (stageLoader.getAttribute('data-phase') !== phase) {
        stageLoader.setAttribute('data-phase', phase);
      }
      var line = $('st');
      if (line) {
        if (line.textContent !== phase) line.textContent = phase;
        line.__loadingPhase = phase;
      }
    } else {
      var previous = $('st');
      if (previous && previous.__loadingPhase) {
        // Do not erase a later pause, denial or playback error.
        if (previous.textContent === previous.__loadingPhase) previous.textContent = '';
        previous.__loadingPhase = '';
      }
    }
    syncStageCover();
    syncCenterIconCover();
  }

  // Local, opt-in startup trace. Never persist a URL, video ID or PIN.
  var tvClock=(function(){
    var enabled=false, key='tv_start_clock18', pending=null, box=null, hide=null;
    var stamps=null, attempt=0, retries=0;
    try{
      var flag=/(?:^|[?&])timing=([01])(?:&|$)/.exec(window.location.search);
      if(flag)sessionStorage.setItem(key,flag[1]);
      enabled=sessionStorage.getItem(key)==='1';
      if(enabled && stage){
        var raw=sessionStorage.getItem(key+'_click');
        sessionStorage.removeItem(key+'_click');
        var data=JSON.parse(raw);
        if(data && Number.isFinite(data.at) && Date.now()>=data.at && Date.now()-data.at<30000)pending={at:data.at};
      }
    }catch(_){}
    if(!enabled)return null;
    function paint(){
      if(!stamps)return;
      try{
        if(!box){
          box=document.createElement('div');
          box.style.cssText='position:absolute;z-index:9999;top:16%;left:3%;max-width:93%;pointer-events:none;background:rgba(0,0,0,.83);padding:7px 10px;border-radius:6px;color:white;font:14px/1.5 sans-serif;white-space:pre-wrap';
          $('playerBox').appendChild(box);
        }
        function sec(a,b){return a!=null && b!=null && b>=a?((b-a)/1000).toFixed(2)+'초':'…';}
        var t=stamps;
        box.textContent=t.label+' · 시도 '+attempt+(retries?' · 서버 재연결 '+retries:'')+' · '+(t.click==null?'연결부터':'선택부터')+' '+sec(t.click==null?t.ws:t.click,t.start)+
          '\n화면 전환 '+(t.click==null?'—':sec(t.click,t.ws))+' · 주소 응답 '+sec(t.ws,t.meta)+
          '\n첫 데이터 '+sec(t.meta,t.data)+' · 첫 디코딩 '+sec(t.data,t.frame)+' · 재생 대기 '+sec(t.frame,t.start);
        box.style.display='block';
        if(t.start!=null)hide=setTimeout(function(){box.style.display='none';},20000);
      }catch(_){}
    }
    return {
      reconnect:function(){if(stamps && stamps.start==null){retries++;paint();}},
      source:function(mode){
        if(!stamps || stamps.start!=null)return;
        stamps.label=mode==='hit'?'캐시 사용':mode==='join'?'진행 중인 조회 공유':mode==='new'?'새 조회':'확인 불가';
      },
      select:function(){
        var clicked={at:Date.now()};
        attempt=0; retries=0;
        if(!stage)try{sessionStorage.setItem(key+'_click',JSON.stringify(clicked));}catch(_){}
        else pending=clicked;
      },
      launch:function(){
        clearTimeout(hide);
        attempt=pending?1:attempt+1;
        stamps={ws:Date.now(),click:pending?pending.at:null,label:'응답 대기'};
        pending=null;
        paint();
      },
      mark:function(k){
        if(!stamps || stamps.start!=null || stamps[k]!=null)return;
        stamps[k]=Date.now();paint();
      }
    };
  })();
  function debugPlayback(label, extra) {
    if (!playbackDebug || !window.console || !console.log) return;
    var data = extra || {};
    data.label = label;
    data.at = new Date().toISOString();
    try { console.log('[tesla-video playback]', data); } catch (e) {}
  }

  function debugAutoQuality(label, extra, intervalMs) {
    if (!playbackDebug) return;
    var reason = extra && extra.reason ? ':' + extra.reason : '';
    var key = label + reason;
    var now = Date.now();
    var lastAt = autoQualityDebugAt[key] || 0;
    if (now - lastAt < (intervalMs || 0)) return;
    autoQualityDebugAt[key] = now;
    debugPlayback(label, extra);
  }

  function qsVal(name) {
    var raw = String(window.location.search || '');
    if (raw.charAt(0) === '?') raw = raw.substring(1);
    if (!raw && String(window.location.hash || '').indexOf('?') >= 0) {
      raw = window.location.hash.substring(window.location.hash.indexOf('?') + 1);
    }
    var p = raw.split('&');
    for (var i = 0; i < p.length; i++) {
      var kv = p[i].split('=');
      if (kv[0] === name) {
        try { return decodeURIComponent((kv[1] || '').replace(/\+/g, ' ')); }
        catch (e) { return kv[1] || ''; }
      }
    }
    return '';
  }

  function rememberWatch(id, url) {
    var rec = { v: id || '', url: url || '', ts: Date.now() };
    try { sessionStorage.setItem('tv_watch', JSON.stringify(rec)); } catch (e) {}
    try { localStorage.setItem('tv_watch', JSON.stringify(rec)); } catch (e2) {}
  }

  function rememberWatchPreview(el) {
    if (!el) return;
    var av = el.querySelector ? el.querySelector('.yt-card-av') : null;
    var rec = {
      id: el.getAttribute('data-id') || '',
      url: el.getAttribute('data-url') || '',
      title: el.getAttribute('data-title') || '',
      thumbnail: el.getAttribute('data-thumb') || '',
      duration: parseFloat(el.getAttribute('data-dur') || '0') || 0,
      views: parseInt(el.getAttribute('data-views') || '0', 10) || 0,
      uploaded: parseInt(el.getAttribute('data-uploaded') || '0', 10) || 0,
      channelId: (av && av.getAttribute('data-chid')) || '',
      channelName: (av && av.getAttribute('data-chname')) || ''
    };
    if (!rec.title) {
      var titleEl = el.querySelector && el.querySelector('.t');
      if (titleEl) rec.title = titleEl.textContent || '';
    }
    if (!rec.thumbnail) {
      var img = el.querySelector && el.querySelector('.yt-thumb-wrap img');
      if (img) rec.thumbnail = img.getAttribute('src') || '';
    }
    try { sessionStorage.setItem('tv_watch_preview', JSON.stringify(rec)); } catch (e) {}
  }

  function readWatchPreview(id) {
    var rec = null;
    try { rec = JSON.parse(sessionStorage.getItem('tv_watch_preview') || 'null'); } catch (e) {}
    if (!rec || !rec.id) return null;
    if (id && rec.id !== id) return null;
    return rec;
  }

  function stashWatchStart(id, at) {
    try {
      if (id && at > 0) sessionStorage.setItem('tv_watch_at', JSON.stringify({ id: id, at: at }));
      else sessionStorage.removeItem('tv_watch_at');
    } catch (e) {}
  }

  function takeWatchStart(id) {
    var at = 0;
    try {
      var rec = JSON.parse(sessionStorage.getItem('tv_watch_at') || 'null');
      sessionStorage.removeItem('tv_watch_at');
      if (rec && rec.id && (!id || rec.id === id) && rec.at > 0) at = rec.at;
    } catch (e) {}
    return at;
  }

  function pageWasReloaded() {
    try {
      var nav = performance.getEntriesByType && performance.getEntriesByType('navigation');
      if (nav && nav[0] && nav[0].type) return nav[0].type === 'reload';
    } catch (e) {}
    try {
      return !!(performance.navigation && performance.navigation.type === 1);
    } catch (e2) {}
    return false;
  }

  // Only videos longer than ten minutes can resume. A point under 60 seconds
  // starts from the beginning. The last 3% still starts over.
  var RESUME_MIN_SEC = 60;
  var RESUME_MIN_DURATION_SEC = 10 * 60;
  var RESUME_TAIL_RATIO = 0.03;

  function resumeLimits(dur) {
    dur = parseFloat(dur) || 0;
    if (!(dur > RESUME_MIN_DURATION_SEC)) return null;
    var minRemain = dur * RESUME_TAIL_RATIO;
    if (dur - RESUME_MIN_SEC < minRemain) return null;
    return { minPos: RESUME_MIN_SEC, minRemain: minRemain };
  }

  function resumeSeconds(pos, dur) {
    pos = parseFloat(pos) || 0;
    dur = parseFloat(dur) || 0;
    var limits = resumeLimits(dur);
    if (!limits || !(pos > 0)) return 0;
    if (pos < limits.minPos) return 0;
    if (dur - pos < limits.minRemain) return 0;
    return Math.floor(pos);
  }

  function keepWatchPos(pos, dur) {
    pos = parseFloat(pos) || 0;
    if (!(pos > 0)) return false;
    dur = parseFloat(dur) || 0;
    if (!(dur > 0)) return true;
    return resumeSeconds(pos, dur) > 0;
  }

  var watchPosById = {};
  var lastSavedWatchPos = -1;

  function resumeFor(id, dur, fallbackPos) {
    if (!id || histRemoved[id]) return { at: 0, pct: 0 };
    var rec = watchPosById[id];
    var pos = 0;
    var useDur = parseFloat(dur) || 0;
    if (rec) {
      pos = parseFloat(rec.position) || 0;
      if (!(useDur > 0)) useDur = parseFloat(rec.duration) || 0;
    } else {
      pos = parseFloat(fallbackPos) || 0;
    }
    var at = resumeSeconds(pos, useDur);
    if (!at || !(useDur > 0)) return { at: 0, pct: 0 };
    var pct = Math.round(at / useDur * 1000) / 10;
    if (pct < 0.8) pct = 0.8;
    if (pct > 100) pct = 100;
    return { at: at, pct: pct };
  }

  function persistWatchPosCache() {
    var rows = [];
    var id;
    for (id in watchPosById) {
      if (!Object.prototype.hasOwnProperty.call(watchPosById, id)) continue;
      var rec = watchPosById[id];
      if (!rec || !keepWatchPos(rec.position, rec.duration)) continue;
      rows.push([id, Math.floor(rec.position), Math.floor(parseFloat(rec.duration) || 0), rec.ts || 0]);
    }
    rows.sort(function (a, b) { return (b[3] || 0) - (a[3] || 0); });
    try { localStorage.setItem('tv_watch_pos', JSON.stringify(rows.slice(0, 400))); } catch (e) {}
  }

  function paintCardProgress() {
    if (!list || !list.querySelectorAll) return;
    var cards = list.querySelectorAll('.yt-card[data-id]');
    var i;
    for (i = 0; i < cards.length; i++) {
      var card = cards[i];
      var id = card.getAttribute('data-id') || '';
      var dur = card.getAttribute('data-dur') || '0';
      var prog = resumeFor(id, dur);
      card.setAttribute('data-pos', String(prog.at || 0));
      var wrap = card.querySelector('.yt-thumb-wrap');
      if (!wrap) continue;
      var bar = wrap.querySelector('.yt-progress');
      if (!prog.at) {
        if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
        if (wrap.classList) wrap.classList.remove('has-progress');
        continue;
      }
      if (!bar) {
        bar = document.createElement('span');
        bar.className = 'yt-progress';
        bar.setAttribute('aria-hidden', 'true');
        bar.appendChild(document.createElement('i'));
        wrap.appendChild(bar);
      }
      if (bar.firstChild && bar.firstChild.style) bar.firstChild.style.width = prog.pct + '%';
      if (wrap.classList) wrap.classList.add('has-progress');
    }
  }

  function setWatchPosition(id, pos, dur) {
    if (!id || histRemoved[id]) return;
    pos = Math.floor(parseFloat(pos) || 0);
    dur = Math.floor(parseFloat(dur) || 0);
    var prev = watchPosById[id];
    var useDur = dur || (prev && prev.duration) || 0;
    if (!keepWatchPos(pos, useDur)) delete watchPosById[id];
    else watchPosById[id] = { position: pos, duration: useDur, ts: Date.now() };
    var i;
    for (i = 0; i < libRaw.length; i++) {
      if (libRaw[i] && libRaw[i].id === id) libRaw[i].position = pos;
    }
    persistWatchPosCache();
    paintCardProgress();
  }

  function ingestWatchPositions(items) {
    var rows = uniqueHistory(items || []);
    var i;
    for (i = 0; i < rows.length; i++) {
      var it = rows[i];
      if (!it || !it.id) continue;
      var hasPos = it.position != null && it.position !== '';
      var pos = parseFloat(it.position) || 0;
      var dur = parseFloat(it.duration) || 0;
      var ts = parseInt(it.ts, 10) || 0;
      var prev = watchPosById[it.id];
      var useDur = dur || (prev && prev.duration) || 0;
      if (prev && prev.ts && ts && ts < prev.ts) {
        if (!hasPos) continue;
        if (!(parseFloat(prev.position) > 0) && keepWatchPos(pos, useDur)) prev.position = Math.floor(pos);
        if (!(parseFloat(prev.duration) > 0) && dur > 0) prev.duration = dur;
        continue;
      }
      if (hasPos && !keepWatchPos(pos, useDur)) {
        if (!prev || !(prev.ts > ts)) delete watchPosById[it.id];
        continue;
      }
      if (keepWatchPos(pos, useDur)) {
        watchPosById[it.id] = {
          position: Math.floor(pos),
          duration: useDur,
          ts: ts || (prev && prev.ts) || 0
        };
      } else if (prev && !(parseFloat(prev.duration) > 0) && dur > 0) {
        prev.duration = dur;
      }
    }
    persistWatchPosCache();
    paintCardProgress();
  }

  function loadWatchPosCache() {
    var rows = null;
    try { rows = JSON.parse(localStorage.getItem('tv_watch_pos') || 'null'); } catch (e) {}
    var i;
    if (rows && rows.length) {
      for (i = 0; i < rows.length; i++) {
        var row = rows[i];
        if (!row || !row[0] || !keepWatchPos(row[1], row[2])) continue;
        watchPosById[row[0]] = {
          position: Math.floor(parseFloat(row[1]) || 0),
          duration: parseFloat(row[2]) || 0,
          ts: parseInt(row[3], 10) || 0
        };
      }
    }
    var local = historyGet();
    if (local && local.length) ingestWatchPositions(local);
  }

  function postWatchPosition(pos, beacon) {
    var item = watchItem;
    if (!stage || !item || !item.id) return;
    var body = {
      id: item.id,
      position: Math.max(0, Math.floor(pos) || 0),
      channel_id: item.channel_id || '',
      title: item.title || '',
      url: item.url || playing || '',
      thumbnail: item.thumbnail || '',
      duration: duration || item.duration || 0,
      uploader: item.uploader || ''
    };
    try {
      var h = historyGet();
      for (var i = 0; i < h.length; i++) {
        if (h[i] && h[i].id === body.id) {
        h[i].position = body.position;
        h[i].ts = Date.now();
        if (body.duration) h[i].duration = body.duration;
      }
      }
      localStorage.setItem('tv_hist', JSON.stringify(h.slice(0, 40)));
    } catch (e) {}
    setWatchPosition(body.id, body.position, body.duration);
    if (beacon && navigator.sendBeacon) {
      try {
        var blob = new Blob([JSON.stringify(body)], { type: 'application/json' });
        if (navigator.sendBeacon(tv.url('/api/history/watch'), blob)) return;
      } catch (e2) {}
    }
    tv.post('/api/history/watch', body, function () {});
  }

  function saveWatchPosition(force, beacon) {
    if (!stage || isLive || !watchItem || !watchItem.id) return;
    var pos = currentPos();
    if (!(pos >= 0)) return;
    var dur = duration || watchItem.duration || 0;
    if (!(dur > 0)) return;
    var limits = resumeLimits(dur);
    if (!limits) pos = 0;
    else if (dur - pos < limits.minRemain) pos = 0;
    else if (pos < limits.minPos) return;
    else pos = Math.floor(pos);
    if (!force && pos === lastSavedWatchPos) return;
    if (!force && pos !== 0 && lastSavedWatchPos >= 0 && Math.abs(pos - lastSavedWatchPos) < 5) return;
    lastSavedWatchPos = pos;
    postWatchPosition(pos, !!beacon);
  }

  function readWatch() {
    var v = qsVal('v');
    var u = qsVal('url');
    if (v || u) {
      rememberWatch(v, u);
      return { v: v, url: u };
    }
    var rec = null;
    try { rec = JSON.parse(sessionStorage.getItem('tv_watch') || 'null'); } catch (e) {}
    if (!rec) {
      try { rec = JSON.parse(localStorage.getItem('tv_watch') || 'null'); } catch (e2) {}
    }
    return rec || { v: '', url: '' };
  }

  function videoIdFromSrc(src) {
    var s = String(src || '');
    var m = s.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([a-zA-Z0-9_-]{11})/);
    if (m) return m[1];
    if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
    return '';
  }

  // Title and channel name stay out of the address. Apache rejects a query that contains two parenthesis groups.
  function readMembersMap() {
    var all = null;
    try { all = JSON.parse(sessionStorage.getItem('tv_members') || 'null'); } catch (e) { return {}; }
    if (!all || typeof all !== 'object') return {};
    if (all.id) {
      var one = {};
      one[all.id] = all;
      return one;
    }
    return all;
  }

  function rememberMembersHint(meta) {
    if (!meta || !meta.id) return;
    var all = readMembersMap();
    var prev = all[meta.id] || {};
    all[meta.id] = {
      id: String(meta.id),
      channel_id: meta.channel_id || prev.channel_id || '',
      name: meta.name || prev.name || '',
      title: meta.title || prev.title || '',
      uploaded: meta.uploaded || prev.uploaded || 0,
      thumbnail: meta.thumbnail || prev.thumbnail || '',
      duration: meta.duration || prev.duration || 0,
      views: meta.views || prev.views || 0,
      url: meta.url || prev.url || '',
      ts: Date.now()
    };
    var keys = [];
    for (var k in all) if (Object.prototype.hasOwnProperty.call(all, k)) keys.push(k);
    keys.sort(function (a, b) { return (all[a].ts || 0) - (all[b].ts || 0); });
    while (keys.length > 40) delete all[keys.shift()];
    try { sessionStorage.setItem('tv_members', JSON.stringify(all)); } catch (e2) {}
  }

  function storedMembers(id) {
    if (!id) return null;
    var rec = readMembersMap()[id];
    if (rec && rec.id === id) return rec;
    return null;
  }

  function membersHintFor(id) {
    var stored = storedMembers(id);
    var qid = qsVal('v');
    if (qsVal('m') === '1' && id && (!qid || qid === id)) {
      return {
        id: id,
        channel_id: qsVal('ch') || (stored && stored.channel_id) || '',
        name: (stored && stored.name) || '',
        title: (stored && stored.title) || '',
        uploaded: (stored && stored.uploaded) || 0,
        thumbnail: (stored && stored.thumbnail) || '',
        duration: (stored && stored.duration) || 0,
        views: (stored && stored.views) || 0,
        url: (stored && stored.url) || ''
      };
    }
    return stored;
  }

  function membersLinkQuery(channelId) {
    var q = '&m=1';
    if (channelId) q += '&ch=' + encodeURIComponent(channelId);
    return q;
  }

  function setWatchFrom(from) {
    try {
      if (from === 'favs') sessionStorage.setItem('tv_watch_from', 'favs');
      else sessionStorage.removeItem('tv_watch_from');
    } catch (e) {}
  }

  function setWatchSub(id) {
    try {
      if (id) sessionStorage.setItem('tv_watch_sub', id);
      else sessionStorage.removeItem('tv_watch_sub');
    } catch (e) {}
  }

  // A video opened from the favorites tab keeps that list. The address is the
  // source of truth so a refresh does not fall back to the channel list.
  function watchFromFavs() {
    if (qsVal('from') === 'favs') return true;
    if (qsVal('v') || qsVal('url')) return false;
    try { return sessionStorage.getItem('tv_watch_from') === 'favs'; } catch (e) { return false; }
  }

  // A video opened from a subscribed channel keeps that channel selected.
  function watchSubChannel() {
    if (qsVal('from') === 'favs') return '';
    var q = qsVal('sub');
    if (q) return q;
    if (qsVal('v') || qsVal('url') || !stage) return '';
    try { return sessionStorage.getItem('tv_watch_sub') || ''; } catch (e) { return ''; }
  }

  function watchOriginQuery(favs, subId) {
    if (favs) return '&from=favs';
    if (subId) return '&sub=' + encodeURIComponent(subId);
    return '';
  }

  function watchKeepsSubList() {
    if (!watchSubChannel()) return false;
    return currentFeed !== 'search' && currentFeed !== 'related' && currentFeed !== 'suggest' && currentFeed !== 'favs' && currentFeed !== 'history';
  }

  var histAskId = '';
  var histAskBusy = false;
  var histRemoved = {};

  function historyGet() {
    try { return JSON.parse(localStorage.getItem('tv_hist') || '[]'); } catch (e) { return []; }
  }
  function historyAdd(item) {
    if (item && item.id) delete histRemoved[item.id];
    var prevPos = 0;
    historyGet().forEach(function (x) {
      if (x && x.id === item.id && parseFloat(x.position) > prevPos) prevPos = parseFloat(x.position) || 0;
    });
    var clipDur = parseFloat(item.duration) || 0;
    var cannotResume = clipDur > 0 && !resumeLimits(clipDur);
    if (cannotResume) item.position = 0;
    else if (!(parseFloat(item.position) > 0) && prevPos && resumeSeconds(prevPos, clipDur) > 0) item.position = prevPos;
    var h = historyGet().filter(function (x) { return x.id !== item.id; });
    h.unshift(item);
    try { localStorage.setItem('tv_hist', JSON.stringify(h.slice(0, 24))); } catch (e) {}
    if (cannotResume && item.id) setWatchPosition(item.id, 0, item.duration);
    var histBody = {
      id: item.id,
      channel_id: item.channel_id || '',
      title: item.title || '',
      url: item.url || '',
      thumbnail: item.thumbnail || '',
      duration: item.duration || 0,
      uploader: item.uploader || ''
    };
    if (cannotResume) histBody.position = 0;
    tv.post('/api/history/watch', histBody, function () {});
    noteHistoryPlaying(item);
  }

  function dropLocalHistory(id) {
    histRemoved[id] = true;
    if (id && watchPosById[id]) delete watchPosById[id];
    persistWatchPosCache();
    try {
      var cur = historyGet().filter(function (x) { return x && x.id !== id; });
      localStorage.setItem('tv_hist', JSON.stringify(cur.slice(0, 40)));
    } catch (e) {}
    var snap = feedSnap.history;
    if (snap && snap.items && id) {
      var kept = [];
      var si;
      for (si = 0; si < snap.items.length; si++) {
        if (snap.items[si] && snap.items[si].id !== id) kept.push(snap.items[si]);
      }
      snap.items = kept;
      snap.offset = kept.length;
      snap.status = '최근 재생 ' + kept.length + '개';
    }
    paintCardProgress();
  }

  function loadServerHistory() {
    tv.get('/api/history', function (c, d) {
      if (!d || !d.ok || !d.items || !d.items.length) return;
      var cur = historyGet();
      var map = {};
      cur.forEach(function (x) { if (x && x.id) map[x.id] = x; });
      d.items.forEach(function (x) {
        if (!x || !x.id || histRemoved[x.id]) return;
        if (!map[x.id]) {
          cur.push(x);
          return;
        }
        var local = map[x.id];
        var localTs = parseInt(local.ts, 10) || 0;
        var serverTs = parseInt(x.ts, 10) || 0;
        var localHas = local.position != null && local.position !== '';
        var serverHas = x.position != null && x.position !== '';
        if (serverHas && (!localHas || serverTs > localTs)) local.position = x.position;
        if (!(parseFloat(local.duration) > 0) && parseFloat(x.duration) > 0) local.duration = x.duration;
        if (serverTs > localTs) local.ts = x.ts;
      });
      try { localStorage.setItem('tv_hist', JSON.stringify(cur.slice(0, 40))); } catch (e) {}
      ingestWatchPositions((d.items || []).concat(historyGet()));
    });
  }

  function uniqueHistory(items) {
    var best = {};
    var order = [];
    var i;
    for (i = 0; i < (items || []).length; i++) {
      var it = items[i];
      if (!it || !it.id || histRemoved[it.id]) continue;
      var ts = parseInt(it.ts, 10) || 0;
      var prev = best[it.id];
      if (!prev) {
        best[it.id] = it;
        order.push(it.id);
        continue;
      }
      var prevTs = parseInt(prev.ts, 10) || 0;
      if (ts > prevTs) {
        var newerHasPos = it.position != null && it.position !== '';
        if (!newerHasPos && parseFloat(prev.position) > 0) it.position = prev.position;
        best[it.id] = it;
      } else if ((prev.position == null || prev.position === '') && parseFloat(it.position) > 0) {
        prev.position = it.position;
      }
    }
    var rows = [];
    for (i = 0; i < order.length; i++) rows.push({ it: best[order[i]], i: i });
    rows.sort(function (a, b) {
      return ((parseInt(b.it.ts, 10) || 0) - (parseInt(a.it.ts, 10) || 0)) || (a.i - b.i);
    });
    var out = [];
    for (i = 0; i < rows.length; i++) out.push(rows[i].it);
    return out;
  }

  function listScrollY() {
    if (feedScroll && feedLayerMode && feedLayerMode !== 'flow') return feedScroll.scrollTop || 0;
    return pageScrollY();
  }

  function restoreListScroll(y) {
    if (!(y > 0)) return;
    if (feedScroll && feedLayerMode && feedLayerMode !== 'flow') {
      feedScroll.scrollTop = y;
      return;
    }
    restorePageScroll(y);
  }

  function noteHistoryPlaying(item) {
    if (currentFeed !== 'history' || !item || !item.id || histRemoved[item.id]) return;
    var keptPos = parseFloat(item.position) || 0;
    var hi;
    for (hi = 0; hi < libRaw.length; hi++) {
      if (libRaw[hi] && libRaw[hi].id === item.id && parseFloat(libRaw[hi].position) > keptPos) keptPos = parseFloat(libRaw[hi].position) || 0;
    }
    var row = {
      id: item.id,
      channel_id: item.channel_id || '',
      title: item.title || '',
      url: item.url || '',
      thumbnail: item.thumbnail || '',
      duration: item.duration || 0,
      uploader: item.uploader || '',
      views: item.views || 0,
      position: keptPos,
      ts: Date.now()
    };
    var next = [row];
    for (var i = 0; i < libRaw.length; i++) {
      if (libRaw[i] && libRaw[i].id !== row.id) next.push(libRaw[i]);
    }
    libRaw = next;
    var y = listScrollY();
    setStatus('최근 재생 ' + libRaw.length + '개');
    applyLibView('최근 재생이 없습니다.');
    restoreListScroll(y);
  }

  function looksLikeUrl(s) {
    return /youtube\.com|youtu\.be|twitch\.tv|^https?:\/\//i.test(s) || /^[a-zA-Z0-9_-]{11}$/.test(s.trim());
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function clearSearchBox() {
    lastQuery = '';
    var ids = ['q', 'qWatch', 'qWatchTab'];
    for (var i = 0; i < ids.length; i++) {
      var el = $(ids[i]);
      if (!el) continue;
      el.value = '';
      el._guardQ = '';
      el._guardUntil = 0;
      if (el._paintClear) el._paintClear();
    }
  }

  function bindSearchClear(input) {
    if (!input || input._paintClear) return;
    var parent = input.parentNode;
    if (!parent) return;
    var wrap = document.createElement('span');
    wrap.className = 'inp-clear-wrap';
    parent.insertBefore(wrap, input);
    wrap.appendChild(input);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'inp-clear';
    btn.tabIndex = -1;
    btn.hidden = true;
    btn.setAttribute('aria-label', '검색어 지우기');
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6 L18 18 M18 6 L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
    wrap.appendChild(btn);
    function paint() {
      var has = input.value.length > 0;
      btn.className = 'inp-clear' + (has ? ' on' : '');
      btn.hidden = !has;
      btn.setAttribute('aria-hidden', has ? 'false' : 'true');
    }
    input.addEventListener('input', paint);
    input._clearBtn = btn;
    function keepSearchFocus(e) {
      if (e && e.preventDefault) e.preventDefault();
      if (input._histBound) holdSearchHist(800);
    }
    btn.addEventListener('touchstart', function () {
      if (input._histBound) holdSearchHist(800);
    }, false);
    btn.addEventListener('mousedown', keepSearchFocus, false);
    btn.onclick = function (e) {
      if (e) {
        if (e.preventDefault) e.preventDefault();
        if (e.stopPropagation) e.stopPropagation();
      }
      if (input._histBound) holdSearchHist(800);
      input.value = '';
      input._guardQ = '';
      input._guardUntil = 0;
      paint();
      var ev;
      try { ev = new Event('input', { bubbles: true }); }
      catch (err) {
        ev = document.createEvent('Event');
        ev.initEvent('input', true, false);
      }
      input.dispatchEvent(ev);
      try { input.focus(); } catch (e2) {}
      if (input._histBound) showSearchHist(input);
    };
    input._paintClear = paint;
    paint();
  }

  function saveBrowseState() {
    if (stage) return;
    try {
      localStorage.setItem('tv_browse', JSON.stringify({
        feed: currentFeed || 'home',
        q: currentFeed === 'search' ? (lastQuery || (($('q') && $('q').value) || '')) : '',
        selectedCh: selectedCh || '',
        scroll: window.scrollY || 0,
        ts: Date.now()
      }));
    } catch (e) {}
  }

  function readBrowseState() {
    try { return JSON.parse(localStorage.getItem('tv_browse') || 'null'); } catch (e) { return null; }
  }

  function maybeScroll() {
    if (!pendingScroll) return;
    var y = pendingScroll;
    pendingScroll = 0;
    setTimeout(function () { try { window.scrollTo(0, y); } catch (e) {} }, 80);
  }

  function restoreBrowse() {
    if (qsVal('home') === '1') {
      try { history.replaceState({}, '', tv.url('/player/')); } catch (e) {}
      loadHome();
      return;
    }
    var st = readBrowseState();
    if (!st || !st.feed) { loadHome(); return; }
    pendingScroll = parseInt(st.scroll, 10) || 0;
    if (st.feed === 'subs') {
      restoreCh = st.selectedCh || '';
      loadSubs();
    } else if (st.feed === 'favs') loadFavs();
    else if (st.feed === 'history') loadHistory();
    else if (st.feed === 'music') search('음악 공식 뮤직비디오', 'music');
    else if (st.feed === 'game') search('게임 실황', 'game');
    else if (st.feed === 'news') search('뉴스 헤드라인', 'news');
    else if (st.feed === 'search' && st.q) {
      if ($('q')) $('q').value = st.q;
      search(st.q, 'search');
    } else loadHome();
  }

  function looksAv(url) {
    return /ggpht|googleusercontent|yt3\./i.test(String(url || ''));
  }

  function cleanName(s) {
    s = String(s || '').trim();
    if (!s || s === 'NA' || s === 'NaN' || s === 'None' || s === 'null') return '';
    return s;
  }

  function rememberAvatars(arr) {
    (arr || []).forEach(function (it) {
      if (!it) return;
      var id = it.channel_id;
      var av = it.avatar || it.thumbnail;
      if (id && looksAv(av)) chAvatarMap[id] = av;
    });
  }

  function avatarFor(it) {
    if (!it) return '';
    if (looksAv(it.avatar)) return it.avatar;
    if (it.channel_id && chAvatarMap[it.channel_id]) return chAvatarMap[it.channel_id];
    if (it.channel_id && subIds[it.channel_id] && looksAv(subIds[it.channel_id].thumbnail || subIds[it.channel_id].avatar)) {
      return subIds[it.channel_id].avatar || subIds[it.channel_id].thumbnail;
    }
    return '';
  }

  function applyAvatarNode(el, url, name) {
    if (!el || !url) return;
    var cls = String(el.className || '');
    if (cls.indexOf('yt-card') >= 0 && cls.indexOf('yt-card-av') < 0) return;
    el.innerHTML = avatarInner(url, name || el.getAttribute('data-chname') || '?');
  }

  function hydrateAvatars() {
    if (hydrateTimer) clearTimeout(hydrateTimer);
    hydrateTimer = setTimeout(function () {
      hydrateTimer = null;
      var nodes = document.querySelectorAll('[data-chid]');
      var ids = [];
      var seen = {};
      for (var i = 0; i < nodes.length; i++) {
        var id = nodes[i].getAttribute('data-chid');
        if (!id || seen[id]) continue;
        if (chAvatarMap[id]) {
          applyAvatarNode(nodes[i], chAvatarMap[id], nodes[i].getAttribute('data-chname') || '');
          seen[id] = true;
          continue;
        }
        if (nodes[i].getElementsByTagName('img').length) continue;
        seen[id] = true;
        ids.push(id);
      }
      if (!ids.length) return;
      tv.get('/api/youtube/avatars?ids=' + encodeURIComponent(ids.slice(0, 12).join(',')), function (code, data) {
        if (!data || !data.ok || !data.avatars) return;
        Object.keys(data.avatars).forEach(function (cid) {
          var rec = data.avatars[cid];
          var url = rec && (rec.avatar || rec.thumbnail);
          if (!url) return;
          chAvatarMap[cid] = url;
          var els = document.querySelectorAll('[data-chid="' + cid + '"]');
          for (var j = 0; j < els.length; j++) applyAvatarNode(els[j], url, (rec && rec.name) || '');
        });
      });
    }, 60);
  }

  function goYtHome() {
    try { sessionStorage.removeItem('tv_watch_back'); } catch (e0) {}
    try {
      localStorage.setItem('tv_browse', JSON.stringify({ feed: 'home', q: '', selectedCh: '', scroll: 0, ts: Date.now() }));
    } catch (e) {}
    clearSearchBox();
    if (stage) location.href = tv.url('/player/?home=1');
    else loadHome();
  }

  function avatarInner(thumb, name) {
    var letter = String(name || '?').charAt(0);
    var useImg = thumb && !/mqdefault|hqdefault|maxresdefault|i\.ytimg/i.test(thumb);
    if (useImg) {
      return '<img src="' + escapeHtml(thumb) + '" alt="" referrerpolicy="no-referrer" onerror="this.style.display=\'none\';var n=this.nextSibling;if(n)n.style.display=\'block\'">'
        + '<span class="sub-letter" style="display:none">' + escapeHtml(letter) + '</span>';
    }
    return '<span class="sub-letter">' + escapeHtml(letter) + '</span>';
  }

  function resetPager(mode, extra) {
    extra = extra || {};
    pager.mode = mode || '';
    pager.watchCard89=false;
    pager.q = extra.q || '';
    pager.id = extra.id || '';
    pager.name = extra.name || '';
    pager.offset = 0;
    pager.more = false;
    pager.visible = VIDEO_PAGE;
    pager.hiddenCards = false;
    pager.retry = false;
    pager.homeFallback = false;
    pager.ticket = {};
    pager.fills = 0;
    pager.busy = false;
    paintMoreBar();
  }

  function paintMoreBar() {
    var bar = $('moreBar');
    if (!bar) return;
    if (!pager.mode || (!pager.more && !hasHiddenCards())) {
      bar.style.display = 'none';
      return;
    }
    bar.style.display = 'block';
    bar.textContent = pager.busy ? '불러오는 중...' : pager.retry ? '다시 불러오기' : '더 보기';
    bar.disabled = !!pager.busy;
    scheduleFill();
  }

  function hasHiddenCards() {
    return pager.hiddenCards && lastItems && lastItems.length > pager.visible;
  }

  function scheduleFill() {
    if (!pager.mode || (!pager.more && !hasHiddenCards()) || pager.busy || pager.retry || pager.fills >= 3 || pager.fillPending) return;
    var ticket = pager.ticket;
    pager.fillPending = true;
    setTimeout(function () {
      pager.fillPending = false;
      if (ticket !== pager.ticket) { scheduleFill(); return; }
      if (!list || !list.getClientRects().length || document.hidden) return;
      if (nearBottom(true)) onScrollMore(true);
    }, 60);
  }

  function uniqueNew(base, add) {
    var seen = {};
    (base || []).forEach(function (it) { if (it && it.id) seen[it.id] = true; });
    var out = [];
    (add || []).forEach(function (it) {
      if (!it || !it.id || seen[it.id]) return;
      seen[it.id] = true;
      out.push(it);
    });
    return out;
  }

  function cardChannelName(it) {
    var name = cleanName(it.uploader || it.channel || it.name || '');
    if (!name && it.channel_id && subIds[it.channel_id]) name = cleanName(subIds[it.channel_id].name);
    if (!name && pager.mode === 'subchannel' && pager.name) name = cleanName(pager.name);
    if (!name && pager.mode === 'ytchannel' && pager.name) name = cleanName(pager.name);
    if (!name && watchChannel && watchChannel.name) name = cleanName(watchChannel.name);
    return name;
  }

  var confirmed105='';
  function current105(){
    return stage&&playing&&!ended&&confirmed105===playing?videoIdFromSrc(playing):'';
  }
  function confirm105(){
    if(!playing||ended||!stageFrameReady||!videoStartWall||confirmed105===playing)return;
    confirmed105=playing;markPlayingCards();
  }
  function clear105(){
    if(!confirmed105)return;
    confirmed105='';markPlayingCards();
  }
  function markPlayingCards() {
    var id=current105();
    var titles=document.querySelectorAll('[data-playing105]');
    for(var j=0;j<titles.length;j++)titles[j].setAttribute('data-now',id&&titles[j].getAttribute('data-playing105')===id?'1':'0');
    if (!list) return;
    var cards = list.querySelectorAll('.yt-card');
    var i;
    for (i = 0; i < cards.length; i++) {
      var card = cards[i];
      var on = !!(id && card.getAttribute('data-id') === id);
      if (card.classList) card.classList.toggle('is-playing', on);
      if(!on&&!card.querySelector('.yt-now-shade,.yt-now'))continue;
      var wrap = card.querySelector('.yt-thumb-wrap');
      if (!wrap) continue;
      var shade = wrap.querySelector('.yt-now-shade');
      var label = wrap.querySelector('.yt-now');
      if (on) {
        if (!shade) {
          shade = document.createElement('span');
          shade.className = 'yt-now-shade';
          shade.setAttribute('aria-hidden', 'true');
          var img = wrap.querySelector('img');
          if (img && img.nextSibling) wrap.insertBefore(shade, img.nextSibling);
          else wrap.appendChild(shade);
        }
        if (!label) {
          label = document.createElement('span');
          label.className = 'yt-now';
          label.textContent = '지금 재생 중';
          if (shade.nextSibling) wrap.insertBefore(label, shade.nextSibling);
          else wrap.appendChild(label);
        }
      } else {
        if (shade && shade.parentNode) shade.parentNode.removeChild(shade);
        if (label && label.parentNode) label.parentNode.removeChild(label);
      }
    }
  }

  function formatSubscribers(value) {
    var n = parseInt(value, 10) || 0;
    if (n < 1000) return n ? (n + '명') : '';
    if (n < 10000) return (Math.round(n / 100) / 10).toString().replace(/\.0$/, '') + '천명';
    if (n < 100000000) return (Math.round(n / 1000) / 10).toString().replace(/\.0$/, '') + '만명';
    return (Math.round(n / 1000000) / 100).toString().replace(/\.0+$/, '') + '억명';
  }

  function thumb105(it){
    var url=String(it.thumbnail||'').trim();
    if(/^https?:\/\//i.test(url))return url.replace(/^http:/i,'https:');
    return /^[\w-]{11}$/.test(it.id||'')?'https://i.ytimg.com/vi/'+it.id+'/mqdefault.jpg':'';
  }
  function fallback105(img,id,wrap){
    var base='https://i.ytimg.com/vi/'+id+'/';
    var paths=/^[\w-]{11}$/.test(id||'')?['mqdefault.jpg','hqdefault.jpg']:[];
    var i=img.try105||0;
    while(i<paths.length){
      var next=base+paths[i++];img.try105=i;
      if(next===img.src||next===img.original105)continue;
      if(!img.original105)img.original105=img.src;
      img.src=next;return;
    }
    img.onerror=null;img.hidden=true;img.style.display='none';
    wrap.classList.add('noImage105');
  }
  if(list)list.addEventListener('error',function(e){
    var img=e.target,wrap=img&&img.parentNode;
    if(!wrap||img.tagName!=='IMG'||!wrap.classList.contains('yt-thumb-wrap'))return;
    var card=wrap.closest('.yt-card');
    if(card)fallback105(img,card.getAttribute('data-id'),wrap);
  },true);
  function cardHtml(it) {
    var thumb=thumb105(it);
    var dur = tv.fmtDur(it.duration);
    var views = tv.fmtViews(it.views);
    var viewsText = views ? ('조회수 ' + views) : cleanName(it.views_text || '');
    var ago = tv.fmtAgo(it.uploaded) || cleanName(it.published || '');
    var chName = cardChannelName(it);
    var playingNow = !!(it.id && current105()===it.id);
    var chId = it.channel_id || '';
    if (!chId && (pager.mode === 'subchannel' || pager.mode === 'ytchannel')) chId = pager.id || '';
    if (!chId && stage && currentFeed === 'related' && watchChannel) chId = watchChannel.channel_id || '';
    var html = '<div class="yt-card' + (playingNow ? ' is-playing' : '') + '" data-id="' + escapeHtml(it.id || '') + '" data-url="' + escapeHtml(it.url || ('https://www.youtube.com/watch?v=' + it.id)) + '"';
    html += ' data-title="' + escapeHtml(it.title || '') + '" data-thumb="' + escapeHtml(thumb) + '"';
    html += ' data-dur="' + escapeHtml(String(it.duration || 0)) + '" data-views="' + escapeHtml(String(it.views || 0)) + '"';
    var prog = resumeFor(it.id, it.duration, it.position);
    html += ' data-uploaded="' + escapeHtml(String(it.uploaded || 0)) + '" data-pos="' + escapeHtml(String(prog.at || 0)) + '"';
    html += ' data-ch100="' + escapeHtml(chId||'') + '" data-by100="' + escapeHtml(chName||'') + '"';
    if (it.members) html += ' data-members="1"';
    html += '>';
    html += '<div class="yt-thumb-wrap' + (prog.at ? ' has-progress' : '') + (thumb?'':' noImage105') + '">';
    if(thumb)html+='<img src="'+escapeHtml(thumb)+'" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">';
    if (((currentFeed==='history'||currentFeed==='favs')&&it.id)||(/^[a-zA-Z0-9_-]{11}$/.test(it.id||'')&&!it.members)) html+='<button type="button" class="add100" aria-label="영상 메뉴" aria-haspopup="dialog"><svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><circle cx="10" cy="4" r="1.9"/><circle cx="10" cy="10" r="1.9"/><circle cx="10" cy="16" r="1.9"/></svg></button>';
    if (playingNow) html += '<span class="yt-now-shade" aria-hidden="true"></span><span class="yt-now">지금 재생 중</span>';
    if (prog.at) html += '<span class="yt-progress" aria-hidden="true"><i style="width:' + prog.pct + '%"></i></span>';
    if (dur) html += '<span class="yt-dur">' + dur + '</span>';
    html += '</div>';
    html += '<table class="yt-card-body"><tr>';
    html += '<td class="yt-card-av-td"><div class="yt-card-av" data-chid="' + escapeHtml(chId) + '" data-chname="' + escapeHtml(chName) + '">' + avatarInner(avatarFor(it), chName || it.title || '?') + '</div></td>';
    html += '<td class="yt-card-text"><div class="t" data-fav-title="1" data-star="' + escapeHtml(it.id||'') + '" data-favorite="' + (favIds[it.id]?'1':'0') + '">' + escapeHtml(it.title || '') + '</div>';
    if (it.members) html += '<div class="members-only">회원전용 영상</div>';
    if (currentFeed === 'search' && pager.mode === 'search' && chId) {
      html += '<div class="d yt-ch-link" data-open-ch="' + escapeHtml(chId) + '" data-open-chname="' + escapeHtml(chName || '') + '">' + escapeHtml(chName || '채널') + '</div>';
    } else {
      html += '<div class="d">' + escapeHtml(chName || '채널') + '</div>';
    }
    var stats = [];
    if (viewsText) stats.push(viewsText);
    if (ago) stats.push(ago);
    if (currentFeed === 'history') {
      var watched = tv.fmtAgo(it.ts);
      if (watched) stats.push(watched + ' 재생');
      if (prog.at) stats.push(tv.fmtDur(prog.at) + '부터');
    }
    html += '<div class="d tv-stats"' + (stats.length ? '' : ' hidden') + '>' + escapeHtml(stats.join(' · ')) + '</div>';
    if (it.reason) html += '<div class="d">' + escapeHtml(it.reason) + '</div>';
    html += '</td></tr></table></div>';
    return html;
  }

  function appendCards(items) {
    if (!list || !items || !items.length) return;
    var html = '';
    for (var i = 0; i < items.length; i++) html += cardHtml(items[i]);
    var box = document.createElement('div');
    box.innerHTML = html;
    while (box.firstChild) list.appendChild(box.firstChild);
    rememberAvatars(items);
    hydrateAvatars();
  }

  function nearBottom(fill) {
    if (feedHost && feedScroll && feedLayerMode && feedLayerMode !== 'flow') {
      var topL = feedScroll.scrollTop || 0;
      var hL = feedScroll.clientHeight || 0;
      var fullL = feedScroll.scrollHeight || 0;
      return hL > 0 && (fill ? fullL <= hL + 1 : topL > 0 && topL + hL >= fullL - 520);
    }
    var el = document.documentElement;
    var top = window.pageYOffset || el.scrollTop || (document.body && document.body.scrollTop) || 0;
    var h = window.innerHeight || el.clientHeight || 0;
    var full = Math.max(el.scrollHeight || 0, (document.body && document.body.scrollHeight) || 0);
    return h > 0 && (fill ? full <= h + 1 : top > 0 && top + h >= full - 520);
  }

  function onScrollMore(fill) {
    var mask = $('pinMask');
    if (mask && mask.className.indexOf('on') >= 0) return;
    if (pager.busy || pager.retry || (!pager.more && !hasHiddenCards())) return;
    if (fill === true) pager.fills++;
    else if (!nearBottom(false)) return;
    loadMore();
  }

  function pagerKeepsLib(mode) {
    return mode === 'subchannel' || mode === 'home' || mode === 'search' || mode === 'related' || mode === 'suggest';
  }

  function feedUsesLibView(feed) {
    return feed === 'home' || feed === 'music' || feed === 'game' || feed === 'news'
      || feed === 'favs' || feed === 'history' || feed === 'related' || feed === 'search' || feed === 'suggest' || feed === 'subs';
  }

  function loadMore(remaining, budget) {
    if (pager.busy || !pager.mode) return;
    pager.retry = false;
    if (hasHiddenCards()) {
      var start = pager.visible;
      pager.visible += VIDEO_PAGE;
      appendCards(lastItems.slice(start, pager.visible));
      paintMoreBar();
      return;
    }
    if (!pager.more || pager.mode === 'favs' || pager.mode === 'history') return;
    var seq = reqSeq, mode = pager.mode, off = pager.offset;
    var ticket = pager.ticket = {};
    var limit = remaining || VIDEO_PAGE;
    var fallback = mode === 'home' && pager.homeFallback;
    if (budget == null) budget = 2;
    pager.busy = true;
    paintMoreBar();
    var done = function (code, data) {
      if (pager.ticket !== ticket) return;
      pager.busy = false;
      if (!stillReq(seq) || pager.mode !== mode || pager.offset !== off) {
        paintMoreBar();
        return;
      }
      if (code !== 200 || !data || !data.ok || !Array.isArray(data.items)) {
        pager.retry = true;
        paintMoreBar();
        return;
      }
      var rows = data.items;
      var add = uniqueNew(pagerKeepsLib(mode) ? libRaw : lastItems, rows);
      if (mode === 'home') add = add.filter(homePublic);
      // The API cursor counts source rows, including duplicates and hidden cards.
      pager.offset += rows.length;
      pager.more = rows.length > 0 && (data.more === true || (data.more == null && rows.length >= limit));
      if (add.length) {
        pager.visible = lastItems.length + add.length;
        if (pagerKeepsLib(mode)) {
          var y = listScrollY();
          libRaw = libRaw.concat(add);
          if (mode === 'search' && currentFeed === 'search') {
            lastSearchItems = libRaw.slice();
            rememberFeedSnap(searchSnapKey(pager.q, 'search'));
          }
          applyLibView();
          restoreListScroll(y);
        } else {
          lastItems = lastItems.concat(add);
          if (mode==='ytchannel') libRaw=lastItems.slice();
          appendCards(add);
        }
      }
      if (mode === 'home' && !fallback && data.quick) refreshHomeStats(seq, off);
      if (pager.more && add.length < limit && budget > 0) {
        loadMore(limit - add.length, budget - 1);
        return;
      }
      if (pager.more && !add.length) pager.retry = true;
      paintMoreBar();
    };
    if (fallback) {
      fastList('/api/youtube/search?q=' + encodeURIComponent('인기 급상승') + '&limit=' + limit + '&offset=' + off, done);
    } else if (pager.mode === 'home') {
      fastList('/api/youtube/home?limit=' + limit + '&offset=' + pager.offset, done);
    } else if (pager.mode === 'search') {
      var chQ = (currentFeed && currentFeed !== 'search') ? '&channels=0' : '';
      fastList('/api/youtube/search?q=' + encodeURIComponent(pager.q) + '&limit=' + limit + '&offset=' + pager.offset + chQ, done);
    } else if (pager.mode === 'ytchannel') {
      fastList('/api/youtube/channel?id=' + encodeURIComponent(pager.id) + '&name=' + encodeURIComponent(pager.name) + '&limit=' + limit + '&offset=' + pager.offset, done);
    } else if (pager.mode === 'subchannel') {
      fastList('/api/subscriptions/channel?id=' + encodeURIComponent(pager.id) + '&limit=' + limit + '&offset=' + pager.offset, done);
    } else if (pager.mode === 'related') {
      fastList('/api/youtube/related?id=' + encodeURIComponent((watchItem && watchItem.id) || '') + relatedRequestExtra() + '&limit=' + limit + '&offset=' + pager.offset, done);
    } else if (pager.mode === 'suggest') {
      fastList('/api/youtube/suggest?id=' + encodeURIComponent(suggestTargetId() || pager.id || '') + '&limit=' + limit + '&offset=' + pager.offset, done);
    } else {
      pager.busy = false;
      pager.more = false;
      paintMoreBar();
    }
  }

  function renderChannelHits(channels) {
    if (!channels || !channels.length) return '';
    var html = '<div class="ch-hits">';
    for (var i = 0; i < channels.length; i++) {
      var ch = channels[i];
      var id = ch.channel_id || '';
      if (!id) continue;
      var on = !!subIds[id];
      var chName = cleanName(ch.name || '') || id;
      html += '<table class="ch-hit"><tr>';
      html += '<td class="ch-hit-main" data-ch="' + escapeHtml(id) + '">';
      html += '<div class="ch-hit-av" data-chid="' + escapeHtml(id) + '" data-chname="' + escapeHtml(chName) + '">' + avatarInner(avatarFor(ch) || ch.thumbnail || ch.avatar || '', chName) + '</div>';
      html += '<div class="ch-hit-meta"><div class="ch-hit-name">' + escapeHtml(chName) + '</div>';
      html += '<div class="ch-hit-sub">채널' + (formatSubscribers(ch.subscribers) ? ' · 구독자 ' + escapeHtml(formatSubscribers(ch.subscribers)) : '') + '</div></div></td>';
      html += '<td class="ch-hit-action" data-sub="' + escapeHtml(id) + '" data-subname="' + escapeHtml(chName) + '">';
      html += '<span class="sub-btn' + (on ? ' on' : '') + '">' + (on ? '구독중' : '구독') + '</span>';
      html += '</td></tr></table>';
    }
    html += '</div>';
    return html;
  }

  function scrollWatchResults() {
    if (!stage) return;
    // The tabs sit under the search field. Landing on the tabs scrolls that field off the top.
    var el = $('qWatch') || $('chips') || $('relH') || list;
    if (!el) return;
    setTimeout(function () {
      if (feedScroll && feedLayerMode && feedLayerMode !== 'flow') {
        feedScroll.scrollTop = 0;
        return;
      }
      var y = 0;
      try {
        y = el.getBoundingClientRect().top + (window.pageYOffset || (document.documentElement && document.documentElement.scrollTop) || 0);
      } catch (e) {
        var n = el;
        while (n) {
          y += n.offsetTop || 0;
          n = n.offsetParent;
        }
      }
      try { window.scrollTo(0, Math.max(0, y - 10)); } catch (e2) {}
    }, 80);
  }

  function renderItems(items, emptyText, channels) {
    pager.hiddenCards = !!(pager.visible && items && items.length > pager.visible);
    if (pager.hiddenCards) items = items.slice(0, pager.visible);
    var chHtml = renderChannelHits(channels || []);
    if ((!items || !items.length) && !chHtml) {
      list.innerHTML = '<div class="notice">' + (emptyText || '결과 없음') + '</div>';
      paintMoreBar();
      maybeScroll();
      if (stage && pager.mode === 'search' && pager.visible === VIDEO_PAGE) scrollWatchResults();
      return;
    }
    var html = chHtml;
    if (chHtml && pager.watchCard89 && (!items || !items.length)) html += '<div class="notice">' + escapeHtml(emptyText || '결과 없음') + '</div>';
    for (var i = 0; i < (items || []).length; i++) html += cardHtml(items[i]);
    list.innerHTML = html || '<div class="notice">' + (emptyText || '결과 없음') + '</div>';
    rememberAvatars(items);
    rememberAvatars(channels);
    maybeScroll();
    paintMoreBar();
    hydrateAvatars();
    if (stage && pager.mode === 'search' && pager.visible === VIDEO_PAGE) scrollWatchResults();
  }

  function clearFeedChips() {
    var box = $('chips');
    if (!box) return;
    var chips = box.querySelectorAll('.chip');
    for (var i = 0; i < chips.length; i++) chips[i].className = 'chip';
  }

  function setChip(feed, noFocus89) {
    currentFeed = feed;
    var box = $('chips');
    var chips = box ? box.querySelectorAll('.chip') : [];
    for (var i = 0; i < chips.length; i++) {
      chips[i].className = 'chip' + (chips[i].getAttribute('data-feed') === feed ? ' on' : '');
    }
    var bar = $('watchTabSearch');
    if (bar) bar.style.display = stage ? 'block' : 'none';
    if (stage && !noFocus89 && feed === 'search' && $('qWatchTab')) {
      if (lastQuery && !$('qWatchTab').value) $('qWatchTab').value = lastQuery;
      try { $('qWatchTab').focus(); } catch (e) {}
    }
    paintSortChips();
  }

  function renderSkeleton() {
    if (!list) return;
    var html = '';
    for (var i = 0; i < 6; i++) {
      html += '<div class="yt-card yt-skel" aria-hidden="true"><div class="yt-thumb-wrap"></div><table class="yt-card-body"><tr><td class="yt-card-av-td"><div class="yt-card-av"></div></td><td class="yt-card-text"><div class="t">불러오는 중</div><div class="d">&nbsp;</div><div class="d">&nbsp;</div></td></tr></table></div>';
    }
    list.innerHTML = html;
  }

  function renderListSpinner() {
    if (!list) return;
    list.innerHTML = '<div class="list-loading" role="status" aria-label="불러오는 중"><span></span></div>';
  }

  var feedSnap = {};
  var SEARCH_HIST_PAGE_SIZE = 10;
  var searchHistoryOn = true;
  var recentSearches = [];
  var searchHistPage = 0;
  var searchHistGen = 0;
  var searchHistRev = 0;
  var searchHistSavedAt = 0;
  var searchBack = null;
  var searchHistInput = null;
  var searchHistLock = false;

  function setFeedSpin(on) {
    var el = $('btnListRefresh');
    if (!el) return;
    if (on) el.classList.add('busy');
    else el.classList.remove('busy');
    el.setAttribute('aria-busy', on ? 'true' : 'false');
  }

  function rememberFeedSnap(key) {
    if (!key) return;
    var items = (libRaw && libRaw.length) ? libRaw.slice() : [];
    if (!items.length) return;
    if(items.length>180){delete feedSnap[key];return;}
    var keys100=Object.keys(feedSnap);
    if(keys100.length>=10&&!feedSnap[key])delete feedSnap[keys100[0]];
    feedSnap[key] = {
      items: items,
      channels: (lastChannels || []).slice(),
      status: (st && st.textContent) || '',
      rel: ($('relH') && $('relH').textContent) || '',
      more: !!pager.more,
      homeFallback: !!pager.homeFallback,
      offset: pager.offset || items.length
    };
  }

  function paintRemembered(snap, emptyText, opts) {
    if (!snap || !snap.items || !snap.items.length) return false;
    libRaw = snap.items.slice();
    lastItems = libRaw.slice();
    if (snap.channels) lastChannels = snap.channels.slice();
    pager.offset = snap.offset || libRaw.length;
    pager.more = !!snap.more;
    if (pager.mode === 'home') pager.homeFallback = !!snap.homeFallback;
    if (snap.rel && $('relH')) $('relH').textContent = snap.rel;
    if (snap.status && !(opts && opts.quietStatus)) setStatus(snap.status);
    applyLibView(emptyText || '결과 없음');
    paintMoreBar();
    return true;
  }

  function searchSnapKey(q, chip) {
    if (chip === 'music' || chip === 'game' || chip === 'news') return chip;
    if (!chip || chip === 'search') return 'search:' + String(q || '');
    return '';
  }

  function cacheHeld(entry, id) {
    if (!entry || !entry.data || !entry.data.items || !entry.data.items.length) return false;
    if (id && entry.id !== id) return false;
    return true;
  }

  function favSnap() {
    if (feedSnap.favs && feedSnap.favs.items && feedSnap.favs.items.length) return feedSnap.favs;
    var items = [];
    if (favCacheItem && favCacheItem.data && favCacheItem.data.items && favCacheItem.data.items.length) items = favCacheItem.data.items;
    else {
      var id;
      for (id in favIds) {
        if (favIds[id] && favIds[id].id && favIds[id].title) items.push(favIds[id]);
      }
    }
    if (!items.length) return null;
    return { items: items, status: '즐겨찾기 ' + items.length + '개', more: false, offset: items.length, channels: [] };
  }

  function historySnap() {
    if (feedSnap.history && feedSnap.history.items && feedSnap.history.items.length) return feedSnap.history;
    var items = uniqueHistory(historyGet()).filter(function (it) { return it && it.id && it.title; });
    if (!items.length) return null;
    return { items: items, status: '최근 재생 ' + items.length + '개', more: false, offset: items.length, channels: [] };
  }

  function heldSuggest(id) {
    if (!id) return null;
    var snap = feedSnap['suggest:' + id];
    if (snap && snap.items && snap.items.length) return snap;
    if (!cacheHeld(suggestCacheItem, id)) return null;
    return {
      items: suggestCacheItem.data.items,
      more: !!suggestCacheItem.data.more,
      offset: suggestCacheItem.data.items.length,
      status: '추천 영상',
      rel: '추천 영상',
      channels: []
    };
  }

  function heldRelated(id) {
    if (!id) return null;
    var snap = feedSnap['related:' + id];
    if (snap && snap.items && snap.items.length) return snap;
    if (!cacheHeld(relatedCacheItem, id)) return null;
    return {
      items: relatedCacheItem.data.items,
      more: relatedCacheItem.data.more !== false,
      offset: relatedCacheItem.data.items.length,
      rel: ($('relH') && $('relH').textContent) || '이 채널의 다른 영상',
      channels: []
    };
  }

  function normSearchQuery(q) {
    return String(q || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  }

  function sameSearchList(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    var i;
    for (i = 0; i < a.length; i++) {
      if (normSearchQuery(a[i]).toLowerCase() !== normSearchQuery(b[i]).toLowerCase()) return false;
    }
    return true;
  }

  function nextSearchRev() {
    var now = Date.now();
    if (now > searchHistRev) searchHistRev = now;
    else searchHistRev++;
    return searchHistRev;
  }

  function applySearchPrefs(d) {
    if (!d || !d.ok) return;
    if (d.searchHistory === true || d.searchHistory === false) searchHistoryOn = d.searchHistory;
    if (!searchHistoryOn) recentSearches = [];
    else if (Array.isArray(d.recentSearches)) recentSearches = d.recentSearches.slice();
    if (typeof d.searchRev === 'number' && d.searchRev > searchHistRev) searchHistRev = d.searchRev;
    paintSearchHist();
  }

  function acceptSearchSave(gen, sent, data) {
    if (gen !== searchHistGen) return;
    if (!(data && data.ok)) return;
    if (data.searchHistory === false) {
      searchHistoryOn = false;
      recentSearches = [];
      paintSearchHist();
      return;
    }
    if (Array.isArray(data.recentSearches) && sameSearchList(data.recentSearches, sent)) {
      recentSearches = data.recentSearches.slice();
    }
    if (typeof data.searchRev === 'number' && data.searchRev > searchHistRev) searchHistRev = data.searchRev;
    paintSearchHist();
  }

  function rememberSearchQuery(q) {
    if (!searchHistoryOn) return;
    q = normSearchQuery(q);
    if (!q) return;
    if (recentSearches.length && normSearchQuery(recentSearches[0]).toLowerCase() === q.toLowerCase() && Date.now() - searchHistSavedAt < 1000) return;
    searchHistSavedAt = Date.now();
    searchHistPage = 0;
    var next = [q];
    var i;
    for (i = 0; i < recentSearches.length && next.length < 12; i++) {
      var prev = normSearchQuery(recentSearches[i]);
      if (prev && prev.toLowerCase() !== q.toLowerCase()) next.push(prev);
    }
    recentSearches = next;
    var gen = ++searchHistGen;
    var sent = next.slice();
    paintSearchHist();
    tv.post('/api/prefs', { recentSearches: sent, searchRev: nextSearchRev() }, function (code, data) {
      acceptSearchSave(gen, sent, data);
    });
  }

  function removeRecentSearch(q) {
    var next = [];
    var i;
    for (i = 0; i < recentSearches.length; i++) {
      if (recentSearches[i] !== q) next.push(recentSearches[i]);
    }
    recentSearches = next;
    var gen = ++searchHistGen;
    var sent = next.slice();
    paintSearchHist();
    tv.post('/api/prefs', { recentSearches: sent, searchRev: nextSearchRev() }, function (code, data) {
      acceptSearchSave(gen, sent, data);
    });
  }

  function setSearchHistoryOn(on) {
    var prevOn = searchHistoryOn;
    var prevList = recentSearches.slice();
    searchHistoryOn = !!on;
    recentSearches = [];
    var gen = ++searchHistGen;
    paintSearchHist();
    tv.post('/api/prefs', { searchHistory: searchHistoryOn, recentSearches: [], searchRev: nextSearchRev() }, function (code, data) {
      if (gen !== searchHistGen) return;
      if (!(data && data.ok)) {
        searchHistoryOn = prevOn;
        recentSearches = prevList;
        paintSearchHist();
        return;
      }
      if (data.searchHistory === true || data.searchHistory === false) searchHistoryOn = data.searchHistory;
      recentSearches = [];
      if (typeof data.searchRev === 'number' && data.searchRev > searchHistRev) searchHistRev = data.searchRev;
      paintSearchHist();
    });
  }

  var suggest91 = null;
  function cancelSuggest91() {
    var old = suggest91;
    suggest91 = null;
    if (!old) return;
    clearTimeout(old.timer);
    if (old.xhr && old.xhr.readyState !== 4) old.xhr.abort();
  }

  function drawSuggest91(s, items, waiting) {
    if (suggest91 !== s || s.input !== searchHistInput || s.input.value.trim() !== s.q) return;
    var rows = [], seen = Object.create(null), key = s.q.toLowerCase();
    function add(v, local) {
      if (typeof v !== 'string' || rows.length >= 10) return;
      v = v.trim().replace(/\s+/g, ' ');
      var k = v.toLowerCase();
      if (!k || seen[k] || (local && k.indexOf(key) < 0) || looksLikeUrl(v)) return;
      seen[k] = true;
      rows.push(v);
    }
    items.forEach(function (v) { add(v, false); });
    if (searchHistoryOn) recentSearches.forEach(function (v) { add(v, true); });
    [lastChannels, lastItems, lastSearchItems].forEach(function (list) {
      for (var i = 0; list && i < list.length && rows.length < 10; i++) {
        var it = list[i] || {};
        add(it.name || it.channel, true);
        add(it.title, true);
      }
    });
    s.rows = rows;
    s.index = -1;
    var box = $('searchHistList');
    box.innerHTML = rows.map(function (v) {
      return '<div class="search-hist-row" data-search-q="' + escapeHtml(v) + '"><span class="search-hist-q" style="max-width:100%">' + escapeHtml(v) + '</span></div>';
    }).join('') || '<div class="search-hist-empty">' + (waiting ? '불러오는 중…' : '추천 검색어가 없습니다') + '</div>';
    box.scrollTop = 0;
  }

  function startSuggest91(input) {
    var q = input.value.trim();
    if (suggest91 && suggest91.input === input && suggest91.q === q) return;
    cancelSuggest91();
    if (!q) { paintSearchHist(); return; }
    if (q.length > 100 || /@|:\/\/|youtube\.com|youtu\.be|twitch\.tv/i.test(q)) { hideSearchHist(); return; }
    var s = suggest91 = { input: input, q: q };
    $('searchHistTitle').textContent = '예상 검색어';
    $('searchHistToggle').style.display = 'none';
    var memo100=startSuggest91.memo100||(startSuggest91.memo100=new Map());
    var hit100=memo100.get(q);
    if(hit100&&hit100.until>Date.now()){drawSuggest91(s,hit100.values,false);return;}
    drawSuggest91(s, [], true);
    s.timer = setTimeout(function () {
      if (suggest91 !== s || input.value.trim() !== q) return;
      var xhr = s.xhr = new XMLHttpRequest();
      xhr.open('POST', tv.url('/api/youtube/autocomplete'), true);
      xhr.timeout = 2400;
      xhr.setRequestHeader('Content-Type', 'application/json');
      xhr.onloadend = function () {
        var items;
        try { if (xhr.status === 200) items = JSON.parse(xhr.responseText).items; } catch (ignore) {}
        if(suggest91!==s||input.value.trim()!==q)return;
        if(Array.isArray(items)&&items.length){
          if(memo100.size>=16)memo100.delete(memo100.keys().next().value);
          memo100.set(q,{until:Date.now()+30000,values:items.slice(0,10)});
        }
        if (s.index < 0) drawSuggest91(s, Array.isArray(items) ? items : [], false);
      };
      xhr.send(JSON.stringify({q:q}));
    }, 150);
  }

  function paintSearchHist() {
    if (suggest91) return;
    if ($('searchHistTitle')) $('searchHistTitle').textContent = '최근 검색 기록';
    if ($('searchHistToggle')) $('searchHistToggle').style.display = '';
    var panel = $('searchHist');
    if (!panel) return;
    var btn = $('searchHistToggle');
    if (btn) {
      btn.textContent = searchHistoryOn ? '켜짐' : '꺼짐';
      btn.className = 'search-hist-toggle' + (searchHistoryOn ? ' on' : '');
    }
    var box = $('searchHistList');
    if (!box) return;
    if (!searchHistoryOn) {
      box.innerHTML = '<div class="search-hist-empty">최근 검색 기록이 꺼져 있습니다</div>';
      return;
    }
    if (!recentSearches.length) {
      box.innerHTML = '<div class="search-hist-empty">최근 검색이 없습니다</div>';
      return;
    }
    var size = SEARCH_HIST_PAGE_SIZE > 0 ? SEARCH_HIST_PAGE_SIZE : 10;
    var pages = Math.ceil(recentSearches.length / size);
    if (searchHistPage < 0) searchHistPage = 0;
    if (searchHistPage > pages - 1) searchHistPage = pages - 1;
    var start = searchHistPage * size;
    var end = start + size;
    if (end > recentSearches.length) end = recentSearches.length;
    var html = '';
    var i;
    for (i = start; i < end; i++) {
      var q = recentSearches[i];
      html += '<div class="search-hist-row" data-search-q="' + escapeHtml(q) + '">';
      html += '<button type="button" class="search-hist-x" data-search-x="' + escapeHtml(q) + '" aria-label="검색 기록 지우기">×</button>';
      html += '<span class="search-hist-q">' + escapeHtml(q) + '</span></div>';
    }
    if (pages > 1) {
      html += '<div class="search-hist-pager">';
      html += '<button type="button" class="search-hist-page" data-search-page="prev"' + (searchHistPage <= 0 ? ' disabled' : '') + '>이전</button>';
      html += '<span class="search-hist-page-n">' + (searchHistPage + 1) + ' / ' + pages + '</span>';
      html += '<button type="button" class="search-hist-page" data-search-page="next"' + (searchHistPage >= pages - 1 ? ' disabled' : '') + '>다음</button>';
      html += '</div>';
    }
    box.innerHTML = html;
  }

  function ensureSearchHist() {
    var panel = $('searchHist');
    if (panel) return panel;
    panel = document.createElement('div');
    panel.id = 'searchHist';
    panel.className = 'search-hist';
    panel.innerHTML = '<div class="search-hist-head"><button type="button" class="search-hist-close" id="searchHistClose">닫기</button><button type="button" class="search-hist-toggle" id="searchHistToggle">켜짐</button><span id="searchHistTitle">최근 검색 기록</span></div><div class="search-hist-list" id="searchHistList"></div>';
    document.body.appendChild(panel);
    var searchHistActAt = 0;
    function histNode(node, attr) {
      while (node && node !== panel) {
        if (attr === 'toggle' && node.id === 'searchHistToggle') return node;
        if (attr === 'close' && node.id === 'searchHistClose') return node;
        if (attr !== 'toggle' && node.getAttribute && node.getAttribute(attr)) return node;
        node = node.parentNode;
      }
      return null;
    }
    function runHistAction(e) {
      var now = Date.now();
      if (now - searchHistActAt < 700) return;
      var toggle = histNode(e.target, 'toggle');
      var closer = histNode(e.target, 'close');
      var pageBtn = histNode(e.target, 'data-search-page');
      var del = histNode(e.target, 'data-search-x');
      var row = histNode(e.target, 'data-search-q');
      if (!toggle && !closer && !pageBtn && !del && !row) return;
      searchHistActAt = now;
      if (e.preventDefault) e.preventDefault();
      if (e.stopPropagation) e.stopPropagation();
      if (closer) {
        closeSearchHist();
        return;
      }
      holdSearchHist(800);
      if (pageBtn) {
        if (pageBtn.disabled) return;
        var size = SEARCH_HIST_PAGE_SIZE > 0 ? SEARCH_HIST_PAGE_SIZE : 10;
        var pages = Math.ceil(recentSearches.length / size) || 1;
        var dir = pageBtn.getAttribute('data-search-page');
        if (dir === 'prev' && searchHistPage > 0) searchHistPage--;
        if (dir === 'next' && searchHistPage < pages - 1) searchHistPage++;
        paintSearchHist();
        return;
      }
      if (toggle) {
        setSearchHistoryOn(!searchHistoryOn);
        return;
      }
      if (del) {
        removeRecentSearch(del.getAttribute('data-search-x'));
        return;
      }
      var q = row.getAttribute('data-search-q');
      var input = searchHistInput;
      searchHistHoldUntil = 0;
      hideSearchHist();
      if (input) {
        input.value = q;
        if (input._paintClear) input._paintClear();
      }
      if (input && input.id === 'q') submitHomeSearch(q);
      else doWatchSearch(q);
    }
    panel.onmousedown = function (e) {
      if (e && e.preventDefault) e.preventDefault();
      holdSearchHist(800);
    };
    var moved91 = false;
    panel.addEventListener('touchstart', function () { moved91 = false; holdSearchHist(800); }, false);
    panel.addEventListener('touchmove', function () { moved91 = true; }, false);
    panel.addEventListener('touchend', function (e) {
      if (!moved91) runHistAction(e);
    }, false);
    panel.addEventListener('mouseup', function (e) {
      if (e && e.button) return;
      runHistAction(e);
    }, false);
    return panel;
  }

  var searchHistHideTimer = 0;
  var searchHistHoldUntil = 0;

  function holdSearchHist(ms) {
    var until = Date.now() + (ms || 700);
    if (until > searchHistHoldUntil) searchHistHoldUntil = until;
  }

  function hideSearchHist() {
    cancelSuggest91();
    if (searchHistHideTimer) {
      clearTimeout(searchHistHideTimer);
      searchHistHideTimer = 0;
    }
    var panel = $('searchHist');
    if (panel) panel.className = 'search-hist';
  }

  function closeSearchHist() {
    searchHistHoldUntil = 0;
    var input = searchHistInput;
    hideSearchHist();
    if (input) {
      try { input.blur(); } catch (eClose) {}
    }
  }

  function placeSearchHist() {
    var input = searchHistInput;
    var panel = $('searchHist');
    if (!input || !panel || panel.className.indexOf(' on') < 0) return;
    var rect = input.getBoundingClientRect();
    var sx = window.pageXOffset || (document.documentElement && document.documentElement.scrollLeft) || 0;
    var sy = window.pageYOffset || (document.documentElement && document.documentElement.scrollTop) || 0;
    var left = rect.left + sx;
    if (left < 8) left = 8;
    var viewW = window.innerWidth || (document.documentElement && document.documentElement.clientWidth) || 320;
    var width = rect.width;
    if (width < 220) width = 220;
    var maxW = viewW - 16;
    if (maxW > 80 && width > maxW) width = maxW;
    panel.style.left = left + 'px';
    panel.style.top = (rect.bottom + sy + 6) + 'px';
    panel.style.width = width + 'px';
  }

  var searchHistResize = false;
  function watchSearchHistResize() {
    if (searchHistResize) return;
    searchHistResize = true;
    window.addEventListener('resize', function () { placeSearchHist(); }, false);
  }

  function showSearchHist(input) {
    if (searchHistLock || !input) return;
    searchHistInput = input;
    var panel = ensureSearchHist();
    panel.className = 'search-hist on';
    startSuggest91(input);
    placeSearchHist();
    watchSearchHistResize();
  }

  function bindSearchHist(input) {
    if (!input || input._histBound) return;
    input._histBound = true;
    function openHist() { showSearchHist(input); }
    input.addEventListener('focus', function () {
      if (searchHistHideTimer) {
        clearTimeout(searchHistHideTimer);
        searchHistHideTimer = 0;
      }
      openHist();
    });
    input.setAttribute('autocomplete', 'off');
    input.addEventListener('input', openHist);
    input.addEventListener('compositionend', function () {
      if (searchHistInput === input && $('searchHist') && $('searchHist').className.indexOf(' on') >= 0) openHist();
    });
    input.addEventListener('keydown', function (e) {
      var s = suggest91;
      if (!s || s.input !== input || e.isComposing || input._composing) return;
      if (e.key === 'Escape') { hideSearchHist(); return; }
      if (!s.rows.length || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
      e.preventDefault();
      var box = $('searchHistList');
      if (s.index >= 0) box.children[s.index].style.background = '';
      var n = s.rows.length;
      s.index = e.key === 'ArrowDown' ? (s.index+1)%n : (s.index < 1 ? n-1 : s.index-1);
      var row = box.children[s.index];
      row.style.background = 'rgba(128,128,128,.35)';
      row.scrollIntoView({block:'nearest'});
    });
    input.addEventListener('click', openHist);
    input.addEventListener('touchend', openHist);
    input.addEventListener('blur', function (e) {
      var next = e && e.relatedTarget;
      if (next && input._clearBtn && (next === input._clearBtn || (input.parentNode && input.parentNode.contains(next)))) holdSearchHist(800);
      if (Date.now() < searchHistHoldUntil) {
        if (input._histReturning) return;
        input._histReturning = true;
        setTimeout(function () {
          input._histReturning = false;
          if (input !== searchHistInput || Date.now() >= searchHistHoldUntil) return;
          try { input.focus(); } catch (err) {}
          openHist();
        }, 0);
        return;
      }
      hideSearchHist();
    });
  }

  function hideSearchBack() {
    searchBack = null;
    var btn = $('searchBack');
    if (btn) btn.className = 'search-back';
  }

  function ensureSearchBack() {
    var btn = $('searchBack');
    if (btn) return btn;
    if (!list || !list.parentNode) return null;
    btn = document.createElement('button');
    btn.id = 'searchBack';
    btn.type = 'button';
    btn.className = 'search-back';
    btn.textContent = '← 검색 결과';
    list.parentNode.insertBefore(btn, list);
    btn.onclick = function () { returnToSearchResults(); };
    return btn;
  }

  function showSearchBack(on) {
    var btn = ensureSearchBack();
    if (!btn) return;
    btn.className = on ? 'search-back on' : 'search-back';
  }

  function returnToSearchResults() {
    var back = searchBack;
    hideSearchBack();
    if (!back) return;
    beginReq();
    searchHistLock = true;
    setChip('search');
    searchHistLock = false;
    hideSearchHist();
    setFeedSpin(false);
    if (stage) showWatchFilters();
    else showLibTools(true, 'list');
    showSubsRail(false);
    lastQuery = back.q || '';
    lastSearchItems = (back.items || []).slice();
    lastSearchChannels = (back.channels || []).slice();
    lastItems = lastSearchItems.slice();
    lastChannels = lastSearchChannels.slice();
    libRaw = lastSearchItems.slice();
    resetPager('search', { q: lastQuery });
    pager.offset = back.offset || libRaw.length;
    pager.more = !!back.more;
    if ($('q') && !stage) $('q').value = lastQuery;
    if ($('qWatch')) $('qWatch').value = lastQuery;
    if ($('qWatchTab')) $('qWatchTab').value = lastQuery;
    if ($('relH')) $('relH').textContent = '검색 결과';
    var extra = lastChannels.length ? (' · 채널 ' + lastChannels.length + '개') : '';
    setStatus('"' + lastQuery + '" 검색 결과 ' + libRaw.length + '개' + extra);
    applyLibView('검색 결과 없음');
    paintMoreBar();
    restoreListScroll(back.scroll || 0);
  }

  function paintLibFilter() {
    var btn = $('btnLibFilter');
    var open = !!(libToolsOn && libFiltersOpen);
    if (btn) {
      btn.style.display = 'flex';
      btn.classList.toggle('on', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? '필터 닫기' : '필터');
    }
    if ($('libTools')) $('libTools').style.display = open ? 'block' : 'none';
    if ($('libSorts')) $('libSorts').style.display = open ? '' : 'none';
  }

  function showLibTools(on, kind) {
    libToolsOn = !!on;
    paintLibFilter();
  }

  function paintSortChips() {
    var box = $('libSorts');
    if (!box) return;
    var btns = box.querySelectorAll('[data-sort]');
    for (var i = 0; i < btns.length; i++) {
      var s = btns[i].getAttribute('data-sort');
      if (s === 'rec') btns[i].style.display = currentFeed === 'suggest' ? '' : 'none';
      btns[i].className = 'chip' + (s === libSort ? ' on' : '');
    }
  }

  function ensureSuggestSort() {
    if (!suggestSortSet) {
      suggestSortSet = true;
      libSort = 'rec';
    }
    paintSortChips();
  }

  function resetLib() {
    libSort = 'new';
    suggestSortSet = false;
    paintSortChips();
  }

  function applyLibView(emptyText) {
    if (emptyText) libEmpty = emptyText;
    var items = libRaw.slice();
    if (libSort === 'title') {
      items.sort(function (a, b) { return String(a.title || '').localeCompare(String(b.title || ''), 'ko'); });
    } else if (libSort === 'views') {
      items.sort(function (a, b) { return (b.views || 0) - (a.views || 0); });
    } else if (libSort === 'dur') {
      items.sort(function (a, b) { return (b.duration || 0) - (a.duration || 0); });
    } else if (currentFeed === 'favs' && (libSort === 'old' || libSort === 'new')) {
      items = sortFavsBySaved(items, libSort);
    } else if (currentFeed === 'history' && (libSort === 'old' || libSort === 'new')) {
      items = sortHistoryByWatch(items, libSort);
    } else if (currentFeed === 'home' && (libSort === 'old' || libSort === 'new')) {
      if (libSort === 'old') items.reverse();
    } else if (libSort === 'old' || libSort === 'new') {
      if (hasSortTime(items)) {
        var indexed = items.map(function (it, i) { return { it: it, i: i }; });
        indexed.sort(function (a, b) {
          var d = sortTime(a.it) - sortTime(b.it);
          if (libSort === 'new') d = -d;
          return d || (a.i - b.i);
        });
        items = indexed.map(function (row) { return row.it; });
      } else if (libSort === 'old') {
        items.reverse();
      }
    }
    lastItems = items;
    var channels = currentFeed === 'search' ? (lastChannels || []) : [];
    if (currentFeed !== 'search') lastChannels = [];
    if (currentFeed === 'subs') {
      renderRail();
      if (!selectedCh) return;
    }
    renderItems(items, libEmpty, channels);
  }

  function coarseTime(ms) {
    ms = parseInt(ms, 10) || 0;
    if (ms > 0 && ms < 1e12) ms *= 1000;
    if (!(ms > 0)) return true;
    var d = new Date(ms);
    var midnight = d.getUTCHours() === 0 && d.getUTCMinutes() === 0 && d.getUTCSeconds() === 0 && d.getUTCMilliseconds() === 0;
    var noon = d.getUTCHours() === 12 && d.getUTCMinutes() === 0 && d.getUTCSeconds() === 0 && d.getUTCMilliseconds() === 0;
    return midnight || noon;
  }

  function favSavedAt(it) {
    return parseInt(it && it.saved, 10) || 0;
  }

  function sortFavsBySaved(items, mode) {
    var indexed = [];
    var hasSaved = false;
    for (var i = 0; i < items.length; i++) {
      indexed.push({ it: items[i], i: i });
      if (favSavedAt(items[i])) hasSaved = true;
    }
    if (hasSaved) {
      indexed.sort(function (a, b) {
        var d = favSavedAt(a.it) - favSavedAt(b.it);
        if (mode === 'new') d = -d;
        return d || (a.i - b.i);
      });
    } else if (mode === 'old') {
      indexed.reverse();
    }
    var out = [];
    for (var j = 0; j < indexed.length; j++) out.push(indexed[j].it);
    return out;
  }

  function historyWatchedAt(it) {
    return parseInt(it && it.ts, 10) || 0;
  }

  function sortHistoryByWatch(items, mode) {
    var indexed = [];
    var i;
    for (i = 0; i < items.length; i++) indexed.push({ it: items[i], i: i });
    indexed.sort(function (a, b) {
      var d = historyWatchedAt(a.it) - historyWatchedAt(b.it);
      if (mode === 'new') d = -d;
      return d || (a.i - b.i);
    });
    var out = [];
    for (i = 0; i < indexed.length; i++) out.push(indexed[i].it);
    return out;
  }

  function sortTime(it) {
    if (!it) return 0;
    var uploaded = parseInt(it.uploaded, 10) || 0;
    var ts = parseInt(it.ts, 10) || 0;
    if (uploaded && ts) {
      if (coarseTime(uploaded) && !coarseTime(ts)) return ts;
      if (coarseTime(ts) && !coarseTime(uploaded)) return uploaded;
    }
    return uploaded || ts;
  }

  function hasSortTime(arr) {
    for (var i = 0; i < arr.length; i++) if (sortTime(arr[i])) return true;
    return false;
  }

  function showWatchFilters() {
    if (!stage) return;
    showLibTools(true, 'watch');
  }

  function showSubsRail(on) {
    var td = $('subsTd');
    var split = document.querySelector('.feed-split');
    if (td) td.style.display = '';
    if (split) {
      var watch = split.className.indexOf('watch-feed') >= 0;
      split.className = 'feed-split subs-on' + (watch ? ' watch-feed' : '');
    }
    if (!on && selectedCh) {
      selectedCh = '';
      feedSubCh = null;
      feedSubListPending = false;
      renderRail();
    }
    paintFeedSub();
  }

  function feedSubVisibleId() {
    if (currentFeed === 'subs' && selectedCh) return selectedCh;
    if (!stage) return '';
    var id = watchSubChannel();
    if (!id) return '';
    if (currentFeed === 'search' || currentFeed === 'related' || currentFeed === 'suggest' || currentFeed === 'favs' || currentFeed === 'history') return '';
    return id;
  }

  function feedSubKnown(id) {
    var ch = subChannelById(id) || subIds[id] || null;
    if (ch && (ch.name || ch.uploader)) return ch;
    if (feedSubCh && feedSubCh.channel_id === id && (feedSubCh.name || feedSubCh.uploader)) return feedSubCh;
    if (watchChannel && watchChannel.channel_id === id && (watchChannel.name || watchChannel.uploader)) {
      return {
        channel_id: id,
        name: watchChannel.name || watchChannel.uploader || '',
        uploader: watchChannel.uploader || watchChannel.name || '',
        avatar: watchChannel.avatar || '',
        thumbnail: watchChannel.thumbnail || ''
      };
    }
    return null;
  }

  function finishFeedSubLoad(id) {
    if (selectedCh !== id && feedSubVisibleId() !== id) return;
    feedSubListPending = false;
    paintFeedSub();
  }

  function paintFeedSub() {
    var box = $('feedSub');
    if (!box) return;
    var id = feedSubVisibleId();
    var ch = id ? feedSubKnown(id) : null;
    var name = ch ? (ch.name || ch.uploader || '') : '';
    var show = !!(id && name);
    box.style.display = show ? '' : 'none';
    if (!show) return;
    if (selectedCh !== id) {
      selectedCh = id;
      renderRail();
    }
    feedSubCh = ch;
    if ($('feedSubName')) $('feedSubName').textContent = name;
    var btn = $('btnFeedSub');
    if (!btn) return;
    if (!subsMapReady || feedSubListPending) {
      btn.className = 'sub-btn is-loading';
      btn.textContent = '구독중';
      btn.disabled = true;
      btn.setAttribute('aria-busy', 'true');
      btn.setAttribute('aria-label', '구독 확인 중');
      return;
    }
    btn.disabled = false;
    btn.removeAttribute('aria-busy');
    var on = !!subIds[id];
    btn.className = 'sub-btn' + (on ? ' on' : '');
    btn.textContent = on ? '구독중' : '구독';
    btn.setAttribute('aria-label', on ? '구독중' : '구독');
  }

  function syncSubListMembership(ch, on, drop) {
    if (!ch || !ch.channel_id) return;
    var id = ch.channel_id;
    var idx = -1;
    var i;
    for (i = 0; i < subList.length; i++) {
      if (subList[i] && subList[i].channel_id === id) { idx = i; break; }
    }
    if (on) {
      delete subKept[id];
      if (idx < 0) {
        if (!ch.ts) ch.ts = Date.now();
        subList.push(ch);
        subList = sortSubList(subList);
      }
    } else if (drop && idx >= 0) {
      subList.splice(idx, 1);
      delete subKept[id];
    } else if (idx >= 0) {
      subKept[id] = subList[idx];
    }
    renderRail();
  }

  function withKeptSubs(items) {
    var rows = (items || []).slice();
    var seen = {};
    var i;
    for (i = 0; i < rows.length; i++) {
      if (rows[i] && rows[i].channel_id) seen[rows[i].channel_id] = true;
    }
    var extra = false;
    for (var id in subKept) {
      if (!Object.prototype.hasOwnProperty.call(subKept, id)) continue;
      if (seen[id] || !subKept[id]) continue;
      rows.push(subKept[id]);
      extra = true;
    }
    return extra ? sortSubList(rows) : rows;
  }

  function isUnread(ch) {
    if (!ch || !ch.last_video_id) return false;
    if (selectedCh && selectedCh === ch.channel_id) return false;
    if (ch.unread) return true;
    var seen = parseInt(ch.last_seen, 10) || 0;
    var vts = parseInt(ch.last_video_ts, 10) || 0;
    if (!seen) return true;
    return vts > seen;
  }

  function filteredSubList() {
    var q = String(subsFindQ || '').toLowerCase();
    if (!q) return subList.slice();
    return subList.filter(function (ch) {
      return String(ch.name || '').toLowerCase().indexOf(q) >= 0;
    });
  }

  function renderRail() {
    var rail = $('subsRail');
    if (!rail) return;
    var vis = filteredSubList();
    var html = '';
    for (var i = 0; i < vis.length; i++) {
      var ch = vis[i];
      var on = selectedCh && selectedCh === ch.channel_id;
      html += '<div class="sub-ch' + (on ? ' on' : '') + '" data-ch="' + escapeHtml(ch.channel_id) + '">';
      html += '<div class="sub-av" data-chid="' + escapeHtml(ch.channel_id || '') + '" data-chname="' + escapeHtml(ch.name || ch.channel_id || '') + '">' + avatarInner(avatarFor(ch) || ch.thumbnail || ch.avatar || '', ch.name || ch.channel_id) + '</div>';
      html += '<span class="sub-ch-name">' + escapeHtml(ch.name || ch.channel_id) + '</span>';
      if (isUnread(ch)) html += '<span class="sub-dot"></span>';
      html += '</div>';
    }
    if (!html) html = '<div class="notice">구독한 채널이 없습니다</div>';
    rail.innerHTML = html;
    rememberAvatars(subList);
    hydrateAvatars();
    revealSelectedChannel(0);
  }

  function pageScrollY() {
    return window.pageYOffset || (document.documentElement && document.documentElement.scrollTop) || (document.body && document.body.scrollTop) || 0;
  }

  function restorePageScroll(y) {
    if (!(y > 0)) return;
    try { window.scrollTo(0, y); } catch (e) {}
    try { if (document.body) document.body.scrollTop = y; } catch (e2) {}
  }

  // Set when a rail tap should show the new channel list from its first video.
  var channelListPin = '';

  // Narrow layout stacks the channel rail above the videos. Wide layout keeps it in the side column.
  function channelRailHorizontal() {
    if (feedScroll && feedLayerMode && feedLayerMode !== 'flow') return false;
    try {
      return !!(window.matchMedia && window.matchMedia('(max-width: 760px)').matches);
    } catch (e) {
      return false;
    }
  }

  function channelListHead() {
    if (channelRailHorizontal()) {
      var stick = document.querySelector('.subs-stick');
      if (stick && stick.getBoundingClientRect) return stick;
      var td = $('subsTd');
      if (td && td.getBoundingClientRect) return td;
    }
    var sub = $('feedSub');
    if (sub && sub.style.display !== 'none') return sub;
    return list || sub;
  }

  function scrollChannelListTop() {
    var el = channelListHead();
    if (!el || !el.getBoundingClientRect) return;
    function go() {
      if (!el || !el.getBoundingClientRect) return;
      if (feedScroll && feedLayerMode && feedLayerMode !== 'flow') {
        var rail = document.querySelector('.subs-td');
        var railH = 0;
        if (rail && rail.getBoundingClientRect) {
          var pos = '';
          try { pos = window.getComputedStyle(rail).position; } catch (ePos) {}
          if (pos === 'sticky') railH = rail.getBoundingClientRect().height || 0;
        }
        var top = feedScroll.getBoundingClientRect().top + railH;
        var delta = el.getBoundingClientRect().top - top;
        if (delta < -2) feedScroll.scrollTop += delta;
        if (feedScroll.scrollTop < 0) feedScroll.scrollTop = 0;
        return;
      }
      var current = window.pageYOffset || (document.documentElement && document.documentElement.scrollTop) || 0;
      var target = current + el.getBoundingClientRect().top - 8;
      if (target < 0) target = 0;
      if (current > target + 2) {
        try { window.scrollTo(0, target); } catch (e) {}
      }
    }
    go();
    setTimeout(go, 0);
    setTimeout(go, 80);
  }

  function subChannelById(id) {
    for (var i = 0; i < subList.length; i++) {
      if (subList[i].channel_id === id) return subList[i];
    }
    return null;
  }

  function rememberSubCache(id, data) {
    var prev = subVideoCache[id];
    var items = (data && data.items) ? data.items.slice() : [];
    var changed100=prev&&prev.items&&items.some(function(x,i){return !prev.items[i]||prev.items[i].id!==x.id;});
    if(prev&&prev.items&&data&&data.more!==false&&items.length)items=items.concat(uniqueNew(items,prev.items)).slice(0,180);
    var ids100=Object.keys(subVideoCache);
    if(!prev&&ids100.length>=32)delete subVideoCache[ids100[0]];
    subVideoCache[id] = {
      ok: true,
      failed: false,
      items: items,
      more: !!(data && data.more !== false && items.length > 0),
      channel: (data && data.channel) || (prev && prev.channel) || null,
      ts100:Date.now(),detailed: !!(!changed100 && prev && prev.detailed)
    };
    if (relatedShareId === id && relatedShareSeq && stillReq(relatedShareSeq) && currentFeed === 'related') {
      paintSharedRelated(id);
    }
  }

  function markSubFailed(id, error) {
    subVideoCache[id] = { ok: false, failed: true, items: null, error: String(error || '실패'), channel: null, more: false };
    if (!(relatedShareId === id && relatedShareSeq && stillReq(relatedShareSeq) && currentFeed === 'related')) return;
    var seq = relatedShareSeq;
    relatedShareId = '';
    relatedShareSeq = 0;
    loadRelated((watchItem && watchItem.id) || '', (watchItem && watchItem.title) || '', seq);
  }

  function subChannelName(id) {
    var ch = subChannelById(id) || subIds[id];
    return (ch && (ch.name || ch.channel_id)) || id || '';
  }

  function subLoadProgress() {
    var total = 0;
    var done = 0;
    var failed = 0;
    var i;
    for (i = 0; i < subList.length; i++) {
      var cid = subList[i] && subList[i].channel_id;
      if (!cid) continue;
      total++;
      var cached = subVideoCache[cid];
      if (cached && cached.ok) done++;
      else if (cached && cached.failed) failed++;
    }
    return { total: total, done: done, failed: failed, pending: total - done - failed };
  }

  function selectedSubIndex() {
    var i;
    if (!selectedCh) return -1;
    for (i = 0; i < subList.length; i++) {
      if (subList[i] && subList[i].channel_id === selectedCh) return i;
    }
    return -1;
  }

  // The rail stays on the YouTube screens. Prefetch the top of that rail.
  // Opening a channel also prefetches two after it and two before it.
  function subsAroundIndex(i) {
    var sel = selectedSubIndex();
    if (sel < 0 || i === sel) return false;
    var n;
    for (n = 0; n < SUBS_WARM_AROUND.length; n++) {
      if (sel + SUBS_WARM_AROUND[n] === i) return true;
    }
    return false;
  }

  function subsWarmTarget(i) {
    if (i < 0 || i >= subList.length) return false;
    if (!(subList[i] && subList[i].channel_id)) return false;
    if (i < SUBS_WARM_HEAD) return true;
    return subsAroundIndex(i);
  }

  function subWarmProgress() {
    var total = 0;
    var done = 0;
    var failed = 0;
    var i;
    for (i = 0; i < subList.length; i++) {
      if (!subsWarmTarget(i)) continue;
      total++;
      var cached = subVideoCache[subList[i].channel_id];
      if (cached && cached.ok) done++;
      else if (cached && cached.failed) failed++;
    }
    return { total: total, done: done, failed: failed, pending: total - done - failed };
  }

  function logSubs(msg) {
    if (!playbackDebug || !window.console || !console.log) return;
    try { console.log('[tesla-video subs]', msg); } catch (e) {}
  }

  function logSubsRoster() {
    var ids = [];
    var parts = [];
    var i;
    for (i = 0; i < subList.length; i++) {
      var ch = subList[i];
      if (!ch || !ch.channel_id) continue;
      ids.push(ch.channel_id);
      parts.push((parts.length + 1) + '.' + (ch.name || ch.channel_id) + '(재생 ' + (ch.watch_count || 0) + ')');
    }
    var key = ids.join(',');
    if (!key || key === subsRosterLogged) return;
    subsRosterLogged = key;
    subsLoggedDone = '';
    logSubs('구독 채널 ' + parts.length + '개');
    var shown = parts.length;
    var extra = 0;
    if (parts.length > 20) {
      shown = SUBS_WARM_HEAD;
      extra = parts.length - shown;
    }
    for (i = 0; i < shown; i++) logSubs(parts[i]);
    if (extra) logSubs('외 ' + extra + '개');
  }

  function showSubsLoadStatus() {
    if (currentFeed !== 'subs' || playing) return;
    var p = subWarmProgress();
    var all = subLoadProgress();
    if (!all.total) return;
    var ch = subChannelById(selectedCh);
    var head = (ch && selectedCh) ? ((ch.name || '채널') + ' · ' + ((libRaw && libRaw.length) || 0) + '개') : ('구독 ' + all.total + '개');
    var tail = p.pending
      ? ('미리받기 ' + (p.done + p.failed) + '/' + p.total + (subsWarmId ? (' · ' + subChannelName(subsWarmId)) : ''))
      : (p.failed ? ('미리받기 확인 끝 · 실패 ' + p.failed) : ('미리받기 ' + p.done + '/' + p.total));
    setStatus(head + ' · ' + tail);
  }

  function logSubsStart(kind, id) {
    var p = subWarmProgress();
    logSubs(kind + ' ' + (p.done + p.failed + 1) + '/' + p.total + ' · ' + subChannelName(id) + ' · ' + id);
    showSubsLoadStatus();
  }

  function logSubsEnd(kind, id, detail) {
    var p = subWarmProgress();
    var all = subLoadProgress();
    logSubs(kind + ' ' + p.done + '/' + p.total + ' · 실패 ' + p.failed + ' · ' + subChannelName(id) + (detail ? (' · ' + detail) : ''));
    if (p.total > 0 && p.pending === 0) {
      var outside = all.total > p.total;
      var key = p.done + ':' + p.failed + ':' + p.total + ':' + (outside ? String(selectedSubIndex()) : 'all');
      if (subsLoggedDone !== key) {
        subsLoggedDone = key;
        if (outside) {
          logSubs('미리받기 범위 끝 · 성공 ' + p.done + ' · 실패 ' + p.failed + ' · 범위 ' + p.total + ' · 구독 ' + all.total + '개');
        } else {
          logSubs(p.failed
            ? ('구독 채널 영상 확인 끝 · 성공 ' + p.done + ' · 실패 ' + p.failed + ' · 전체 ' + p.total)
            : ('구독 채널 영상 모두 불러옴 · ' + p.done + '/' + p.total));
        }
      }
    }
    showSubsLoadStatus();
  }

  function mergeOpenChannel(id, channel) {
    if (!channel) return;
    for (var j = 0; j < subList.length; j++) {
      if (subList[j].channel_id !== id) continue;
      subList[j] = channel;
      if (selectedCh === id) {
        subList[j].unread = false;
        subList[j].last_seen = Date.now();
      }
      subIds[id] = subList[j];
    }
    rememberAvatars([channel]);
    renderRail();
  }

  function paintSubItems(id, items, more) {
    var ch = subChannelById(id) || subIds[id] || { name: '' };
    var y = pageScrollY();
    var pin = channelListPin === id;
    libRaw = (items || []).slice();
    pager.offset = libRaw.length;
    pager.more = more !== false && libRaw.length > 0;
    setListStatus((ch.name || '채널') + ' · ' + libRaw.length + '개');
    applyLibView('이 채널에 영상이 없습니다');
    paintMoreBar();
    if (pin) {
      channelListPin = '';
      scrollChannelListTop();
    } else {
      restorePageScroll(y);
    }
    showSubsLoadStatus();
  }

  function subStatsVisible(id) {
    if (currentFeed === 'subs' && selectedCh === id) return true;
    return !!(currentFeed === 'related' && relatedShareId === id);
  }

  function subStatsReady(id) {
    if (!subStatsVisible(id)) return false;
    if (!playing || !stage) return true;
    if (!stagePrerollReady || prerolling || rebuffering) return false;
    if (paused) return true;
    if (subStatsStableChannel !== id) {
      subStatsStableChannel = id;
      subStatsStableSince = 0;
    }
    var now = Date.now();
    if (packedAhead() >= SUBS_DETAIL_BUFFER_SEC) {
      if (!subStatsStableSince) subStatsStableSince = now;
      if (now - subStatsStableSince >= SUBS_DETAIL_STABLE_MS) return true;
    } else {
      subStatsStableSince = 0;
    }
    return !!(videoStartWall && now - videoStartWall >= SUBS_DETAIL_FALLBACK_MS
      && audioAheadSec() >= 0.2 && stageFrameReady && lastVideoDecodeAt
      && now - lastVideoDecodeAt < 1500);
  }

  function fetchSubStats(id, seq) {
    if (subStatsInflightId === id || (subVideoCache[id] && subVideoCache[id].detailed)) return;
    forgetLive(subStatsRequest);
    subStatsInflightId = id;
    logSubs('상세 확인 시작 · ' + subChannelName(id) + ' · ' + id);
    subPriority++;
    var detail = subStatsRequest = tv.get('/api/subscriptions/channel?id=' + encodeURIComponent(id) + '&limit=' + VIDEO_PAGE, function (code, data) {
      if(subStatsRequest===detail) subStatsRequest=null;
      if (subPriority > 0) subPriority--;
      if (subStatsInflightId === id) subStatsInflightId = '';
      if (!data || !data.ok || !data.items) {
        logSubs('상세 확인 실패 · ' + subChannelName(id) + ' · ' + ((data && data.error) || '응답 없음'));
        return;
      }
      // A tab switch bumps the list generation. Keep this detail pass when the
      // quick list is still what the 채널 영상 tab is showing.
      var seqLive = stillReq(seq);
      if (!seqLive && subVideoCache[id] && subVideoCache[id].detailed) return;
      var byId = {};
      var i;
      for (i = 0; i < data.items.length; i++) {
        if (data.items[i] && data.items[i].id) byId[data.items[i].id] = data.items[i];
      }
      var cached = subVideoCache[id];
      var base = data.items.length ? data.items.slice() : (cached && cached.items || []).slice();
      if(data.more!==false&&cached&&cached.items)base=base.concat(uniqueNew(base,cached.items)).slice(0,180);
      for (i = 0; i < base.length; i++) {
        if (base[i] && byId[base[i].id]) base[i] = byId[base[i].id];
      }
      subVideoCache[id] = {
        ok: true,
        failed: false,
        ts100:Date.now(),items: base.slice(),
        more: data.more !== false && base.length > 0,
        channel: data.channel || (cached && cached.channel) || null,
        detailed: true
      };
      if (data.channel) mergeOpenChannel(id, data.channel);
      var memberCount = 0;
      for (i = 0; i < base.length; i++) if (base[i] && base[i].members) memberCount++;
      logSubs('상세 확인 완료 · ' + subChannelName(id) + ' · 영상 ' + base.length + '개 · 회원전용 ' + memberCount + '개');
      if (currentFeed === 'related' && relatedShareId === id && (seqLive || stillReq(relatedShareSeq))) {
        if (libRaw.length > base.length) {
          for (i = 0; i < libRaw.length; i++) {
            if (libRaw[i] && byId[libRaw[i].id]) libRaw[i] = byId[libRaw[i].id];
          }
          var sharedY = pageScrollY();
          applyLibView('채널 영상이 없습니다');
          paintMoreBar();
          restorePageScroll(sharedY);
          return;
        }
        paintSharedRelated(id);
        return;
      }
      if (!seqLive || currentFeed !== 'subs' || selectedCh !== id) return;
      if (libRaw.length > base.length) {
        for (i = 0; i < libRaw.length; i++) {
          if (libRaw[i] && byId[libRaw[i].id]) libRaw[i] = byId[libRaw[i].id];
        }
        var y = pageScrollY();
        applyLibView('이 채널에 영상이 없습니다');
        paintMoreBar();
        restorePageScroll(y);
        return;
      }
      paintSubItems(id, base, data.more);
    });
    if(detail) detail.onabort=function(){
      if(subPriority>0)subPriority--;
      if(subStatsRequest===detail){subStatsRequest=null;subStatsInflightId='';}
    };
  }

  function refreshSubStats(id, seq) {
    if (subVideoCache[id] && subVideoCache[id].detailed) return;
    if (!nextNetHold && subStatsReady(id)) {
      pendingSubStats = null;
      subStatsStableChannel = '';
      subStatsStableSince = 0;
      fetchSubStats(id, seq);
      return;
    }
    pendingSubStats = { id: id, seq: seq };
    logSubs('상세 확인 대기 · ' + subChannelName(id));
    if (subStatsTimer) return;
    function check() {
      subStatsTimer = null;
      var request = pendingSubStats;
      if (!request) return;
      if (!stillReq(request.seq) || !subStatsVisible(request.id)) {
        pendingSubStats = null;
        subStatsStableChannel = '';
        subStatsStableSince = 0;
        return;
      }
      if (nextNetHold || !subStatsReady(request.id)) {
        subStatsTimer = setTimeout(check, 500);
        return;
      }
      pendingSubStats = null;
      subStatsStableChannel = '';
      subStatsStableSince = 0;
      fetchSubStats(request.id, request.seq);
    }
    subStatsTimer = setTimeout(check, 500);
  }

  function sortSubList(items) {
    return (items || []).slice().sort(function (a, b) {
      var ac = a.watch_count || 0;
      var bc = b.watch_count || 0;
      if (bc !== ac) return bc - ac;
      return (b.ts || 0) - (a.ts || 0);
    });
  }

  function warmDelay() {
    if (subPriority > 0) return 600;
    if (playing) return 2000;
    return currentFeed==='subs' ? 240 : 800;
  }

  // Hold background channel work through playback startup and preroll.
  function playbackNeedsPipe() {
    if (!playing || ended) {
      playbackPipeWaitSince = 0;
      return false;
    }
    if (pipePending || !player || prerolling || !stagePrerollReady) {
      playbackPipeWaitSince = 0;
      return true;
    }
    var ahead = packedAhead();
    var remain = remainSec();
    if (remain <= 0.5 || ahead >= remain - 0.2 || ahead >= SUBS_WARM_BUFFER_SEC) {
      playbackPipeWaitSince = 0;
      return false;
    }
    var now = Date.now();
    var stablePlayback = !rebuffering && ahead >= BACKGROUND_MIN_BUFFER_SEC
      && lastVideoDecodeAt && now - lastVideoDecodeAt < 1500;
    if (!stablePlayback) {
      playbackPipeWaitSince = 0;
      return true;
    }
    if (!playbackPipeWaitSince) playbackPipeWaitSince = now;
    return now - playbackPipeWaitSince < BACKGROUND_MAX_BUFFER_WAIT_MS;
  }

  function queuePlaybackFeedRequest(kind, id, title, seq) {
    if (relatedTimer) clearTimeout(relatedTimer);
    var pending = { kind: kind, id: id, title: title, seq: seq };
    playbackFeedPending = pending;
    var token = ++playbackFeedToken;
    function startWhenReady() {
      relatedTimer = null;
      if (token !== playbackFeedToken) return;
      if (!stillReq(seq) || currentFeed !== kind) {
        playbackFeedPending = null;
        warmOtherChannels();
        return;
      }
      if (nextVidBusy || nextNetHold) {
        relatedTimer = setTimeout(startWhenReady, 500);
        return;
      }
      playbackFeedBusy = true;
      function done() {
        if (token !== playbackFeedToken) return;
        playbackFeedBusy = false;
        playbackFeedXhr = null;
        playbackFeedPending = null;
        warmOtherChannels();
      }
      playbackFeedXhr = kind === 'related'
        ? loadRelated(id, title, seq, done)
        : loadSuggest(id, seq, done);
    }
    startWhenReady();
  }

  // Background work yields to an outstanding visible list, even after video buffering ends.
  function listPending88() {
    if (pendingWatchSourceOpen || (pendingRelated88 && stillReq(pendingRelated88.seq) && currentFeed === 'related')) return true;
    return netLive.some(function(r) {
      return r.kind === 'GET' && !r.dropped &&
        (/^\/api\/youtube\/(suggest|related|search|channel|home)\?/.test(r.path) ||
         r.path === '/api/history' || r.path === '/api/favorites' ||
         (r.path.indexOf('/api/subscriptions/channel?') === 0 && r.path.indexOf('passive=1') < 0));
    });
  }

  function prioritizeList88(id) {
    // Preserve an in-flight channel request when it can serve the selection.
    if (id && subsWarmId === id) return;
    if (subsWarmXhr || watchPrefetchXhr || playbackFeedPending) {
      cancelPassivePlaybackLoads();
      playbackFeedPending = null;
      subsWarmPaint = null;
      setTimeout(warmOtherChannels, 600);
    }
  }

  function cancelPassivePlaybackLoads() {
    if (relatedTimer) { clearTimeout(relatedTimer); relatedTimer = null; }
    playbackFeedToken++;
    playbackFeedBusy = false;
    forgetLive(playbackFeedXhr);
    playbackFeedXhr = null;
    subsWarmGen++;
    forgetLive(subsWarmXhr);
    subsWarmXhr = null;
    if (subsWarmId) logSubs('미리받기 중단 · 재생 이동 우선');
    subsWarmId = '';
    abortWatchListPrefetch();
  }

  function resumePassivePlaybackLoads() {
    var pending = playbackFeedPending;
    if (pending && stillReq(pending.seq) && currentFeed === pending.kind) {
      queuePlaybackFeedRequest(pending.kind, pending.id, pending.title, pending.seq);
    } else playbackFeedPending = null;
    warmOtherChannels();
  }

  function warmBusy(cid) {
    if (!cid || subVideoCache[cid] || cid === subsWarmId) return true;
    if (subsOpen && cid === subsOpen.id) return true;
    if (selectedCh && cid === selectedCh) return true;
    return false;
  }

  function nextWarmId() {
    var sel = selectedSubIndex();
    var n;
    var i;
    var cid;
    if (sel >= 0) {
      for (n = 0; n < SUBS_WARM_AROUND.length; n++) {
        i = sel + SUBS_WARM_AROUND[n];
        if (i < 0 || i >= subList.length || !subList[i]) continue;
        cid = subList[i].channel_id;
        if (warmBusy(cid)) continue;
        return cid;
      }
    }
    for (i = 0; i < SUBS_WARM_HEAD && i < subList.length; i++) {
      if (!subList[i]) continue;
      cid = subList[i].channel_id;
      if (warmBusy(cid)) continue;
      return cid;
    }
    return '';
  }

  function cacheFresh(entry, id) {
    if (!entry || !entry.data || !entry.at || Date.now() - entry.at >= 600000) return false;
    if (id && entry.id !== id) return false;
    return true;
  }

  function listWaiting() {
    if (!list) return false;
    if (list.querySelector('.list-loading, .yt-skel')) return true;
    return !list.querySelector('.yt-card');
  }

  function watchPrefetchVideoId() {
    if (!watchItem || !watchItem.id || watchItem.members) return '';
    if (membersShownId && membersShownId === watchItem.id) return '';
    return watchItem.id;
  }

  function nextWatchPrefetchKind(id) {
    var done = watchPrefetchMask[id] || {};
    if (!done.suggest && !cacheFresh(suggestCacheItem, id)) return 'suggest';
    if (!done.related && !cacheFresh(relatedCacheItem, id) && !watchSubChannel()) return 'related';
    if (!done.favs && !cacheFresh(favCacheItem)) return 'favs';
    return '';
  }

  function abortWatchListPrefetch() {
    watchPrefetchGen++;
    forgetLive(watchPrefetchXhr);
    watchPrefetchXhr = null;
    watchPrefetchId = '';
  }

  // One list at a time, after the same buffer wait as channel prefetch.
  // Does not bump the playback or list generation.
  function startWatchPrefetch(id, kind, done) {
    var gen = ++watchPrefetchGen;
    var label = kind === 'suggest' ? '추천 영상' : (kind === 'related' ? '채널 영상' : '즐겨찾기');
    var url = kind === 'suggest'
      ? ('/api/youtube/suggest?id=' + encodeURIComponent(id) + '&limit=' + VIDEO_PAGE)
      : (kind === 'related'
        ? ('/api/youtube/related?id=' + encodeURIComponent(id) + relatedRequestExtra() + '&limit=' + VIDEO_PAGE)
        : '/api/favorites?map=1');
    logSubs('목록 미리받기 · ' + label);
    if(kind!=='favs')url+='&fast=1';
    var request = tv.get(url, function (code, data) {
      if (watchPrefetchXhr === request) watchPrefetchXhr = null;
      if (gen !== watchPrefetchGen) return;
      if (!watchPrefetchMask[id]) watchPrefetchMask[id] = {};
      watchPrefetchMask[id][kind] = true;
      if (watchPrefetchVideoId() !== id) {
        if (done) done();
        return;
      }
      if (data && data.ok) {
        logSubs('목록 미리받기 완료 · ' + label);
        if (kind === 'suggest') {
          suggestCacheItem = { id: id, data: data, at: Date.now() };
          if (currentFeed === 'suggest' && suggestTargetId() === id && listWaiting()) {
            if (suggestHoldTimer) { clearTimeout(suggestHoldTimer); suggestHoldTimer = 0; }
            suggestHoldSeq = 0;
            suggestHoldForce = false;
            renderSuggestResult(id, 200, data, reqSeq);
          }
        } else if (kind === 'related') {
          relatedCacheItem = { id: id, data: data, at: Date.now() };
          if (currentFeed === 'related' && listWaiting()) paintRelatedResult(id, data, reqSeq);
        } else {
          favCacheItem = { data: data, at: Date.now() };
          if (currentFeed === 'favs' && listWaiting()) paintFavResult(reqSeq, data);
        }
      } else {
        logSubs('목록 미리받기 실패 · ' + label);
      }
      if (done) done();
    });
    watchPrefetchXhr = request;
  }

  // One channel at a time. The rail is always visible, so the top of the
  // rail is prefetched on entry. A selected channel first prefetches the
  // next, previous, two-ahead, and two-back channels that are not cached.
  function warmOtherChannels() {
    var gen = ++subsWarmGen;
    function step() {
      if (gen !== subsWarmGen) return;
      logSubsRoster();
      if (playbackNeedsPipe() || listPending88()) {
        if (!subsWarmHoldLogged) {
          subsWarmHoldLogged = true;
          logSubs('미리받기 일시정지 · 재생 버퍼 채우는 중');
        }
        setTimeout(step, 600);
        return;
      }
      if (subsWarmHoldLogged) {
        subsWarmHoldLogged = false;
        logSubs('미리받기 다시 시작');
      }
      if (nextVidBusy || playbackFeedBusy || playbackFeedPending || pendingWatchSourceOpen || subPriority > 0 || pendingSubStats || subsWarmId || watchPrefetchXhr) {
        setTimeout(step, 600);
        return;
      }
      var prefetchVideoId = currentFeed==='subs' && nextWarmId() ? '' : watchPrefetchVideoId();
      if (prefetchVideoId && watchPrefetchId !== prefetchVideoId) {
        var prefetchKind = nextWatchPrefetchKind(prefetchVideoId);
        if (!prefetchKind) watchPrefetchId = prefetchVideoId;
        else {
          startWatchPrefetch(prefetchVideoId, prefetchKind, function () {
            if (gen !== subsWarmGen) return;
            step();
          });
          return;
        }
      }
      var nextId = nextWarmId();
      if (!nextId) return;
      setTimeout(function () {
        if (gen !== subsWarmGen) return;
        if (playbackNeedsPipe() || listPending88() || nextVidBusy || playbackFeedBusy || playbackFeedPending || pendingWatchSourceOpen || subPriority > 0 || pendingSubStats || watchPrefetchXhr) {
          step();
          return;
        }
        if (nextWarmId() !== nextId || subPriority > 0 || subVideoCache[nextId] || subsWarmId || (subsOpen && subsOpen.id === nextId) || (selectedCh && nextId === selectedCh)) {
          step();
          return;
        }
        subsWarmId = nextId;
        logSubsStart('미리받기', nextId);
        var request = tv.get('/api/subscriptions/channel?id=' + encodeURIComponent(nextId) + '&limit=' + VIDEO_PAGE + '&quick=1&passive=1', function (code, data) {
          if (subsWarmXhr === request) subsWarmXhr = null;
          if (subsWarmId === nextId) subsWarmId = '';
          var paint = subsWarmPaint && subsWarmPaint.id === nextId ? subsWarmPaint : null;
          if (data && data.ok) {
            rememberSubCache(nextId, data);
            logSubsEnd('미리받기 완료', nextId, '영상 ' + ((data.items && data.items.length) || 0) + '개');
            if (paint && stillReq(paint.seq) && currentFeed === 'subs' && selectedCh === nextId) {
              subsWarmPaint = null;
              if (data.channel) mergeOpenChannel(nextId, data.channel);
              finishFeedSubLoad(nextId);
              paintSubItems(nextId, (subVideoCache[nextId] && subVideoCache[nextId].items) || [], data.more);
              if (data.quick) refreshSubStats(nextId, paint.seq);
            } else if (currentFeed === 'subs' && data.channel && selectedCh !== nextId) {
              mergeOpenChannel(nextId, data.channel);
            }
          } else {
            if (paint && stillReq(paint.seq) && currentFeed==='subs' && selectedCh===nextId) {
              subsWarmPaint=null;
              openChannel(nextId);
              return;
            }
            markSubFailed(nextId, (data && data.error) || '응답 없음');
            logSubsEnd('미리받기 실패', nextId, (data && data.error) || '응답 없음');
            if (paint && stillReq(paint.seq) && currentFeed === 'subs' && selectedCh === nextId) {
              subsWarmPaint = null;
              finishFeedSubLoad(nextId);
              setListStatus((data && data.error) || '채널 영상을 불러오지 못했습니다');
              pager.more = false;
              paintMoreBar();
              if (list) list.innerHTML = '<div class="notice">이 채널의 영상을 가져오지 못했습니다. 다시 눌러 보세요.</div>';
              if (channelListPin === nextId) {
                channelListPin = '';
                scrollChannelListTop();
              }
            }
          }
          if (gen !== subsWarmGen) return;
          step();
        });
        subsWarmXhr = request;
      }, warmDelay());
    }
    step();
  }

  function openChannel(id, opts) {
    opts = opts || {};
    var ch = subChannelById(id);
    if (!ch || !id) return;
    pendingWatchSourceOpen = false;
    prioritizeList88(id);
    if (subStatsRequest && subStatsInflightId!==id) forgetLive(subStatsRequest);
    if (currentFeed !== 'subs') resetLib();
    setChip('subs');
    showLibTools(true, 'subs');
    showSubsRail(true);
    var seq = opts.keepSeq ? reqSeq : beginReq();
    var feedGen = ++subFeedGen;
    var cached = subVideoCache[id];
    selectedCh = id;
    feedSubCh = ch;
    feedSubListPending = !(cached && cached.ok);
    paintFeedSub();
    if (opts.scrollListTop) {
      channelListPin = id;
      scrollChannelListTop();
    }
    ch.unread = false;
    ch.last_seen = Date.now();
    saveBrowseState();
    renderRail();
    revealSelectedChannel(0);
    tv.post('/api/subscriptions/seen', { channel_id: id }, function () {});
    resetPager('subchannel', { id: id, name: ch.name || '' });
    if (cached && cached.ok) {
      logSubs('선택 캐시 · ' + subChannelName(id) + ' · 영상 ' + ((cached.items && cached.items.length) || 0) + '개 · ' + id);
      finishFeedSubLoad(id);
      paintSubItems(id, cached.items || [], cached.more);
      if(Date.now()-(cached.ts100||0)>300000)cached.detailed=false;
      refreshSubStats(id, seq);
      warmOtherChannels();
      return;
    }
    if (cached && cached.failed) delete subVideoCache[id];
    if (subsWarmId === id || (subsOpen && subsOpen.id === id)) {
      subsWarmPaint = { id: id, seq: seq };
      if (subsOpen && subsOpen.id === id) subsOpen.seq = seq;
      logSubs('선택 · 이미 미리받는 중 · ' + subChannelName(id) + ' · ' + id);
      setListStatus((ch.name || '채널') + ' 영상을 불러오는 중...');
      renderSkeleton();
      return;
    }
    setListStatus((ch.name || '채널') + ' 영상을 불러오는 중...');
    renderSkeleton();
    logSubsStart('선택', id);
    subPriority++;
    var owner88 = subsOpen = { id: id, seq: seq };
    tv.get('/api/subscriptions/channel?id=' + encodeURIComponent(id) + '&limit=' + VIDEO_PAGE + '&quick=1', function (code, data) {
      if (subPriority > 0) subPriority--;
      var ticket = subsOpen;
      var mine = ticket === owner88;
      if (!mine && ticket && ticket.id === id) return;
      var paintSeq = mine ? ticket.seq : seq;
      if (mine && subsOpen === ticket) subsOpen = null;
      var live = (mine || subFeedGen === feedGen) && currentFeed === 'subs' && selectedCh === id && (opts.keepSeq || stillReq(paintSeq));
      if (data && data.ok) {
        rememberSubCache(id, data);
        logSubsEnd('선택 완료', id, '영상 ' + ((data.items && data.items.length) || 0) + '개');
        if (!live) {
          if (currentFeed === 'subs' && !subsOpen) warmOtherChannels();
          return;
        }
        if (data.channel) mergeOpenChannel(id, data.channel);
        finishFeedSubLoad(id);
        paintSubItems(id, (subVideoCache[id] && subVideoCache[id].items) || data.items || [], data.more);
        if (data.quick) {
          refreshSubStats(id, paintSeq);
          warmOtherChannels();
        }
        return;
      }
      if (subsOpen && subsOpen.id === id) return;
      if (subVideoCache[id] && subVideoCache[id].ok) return;
      markSubFailed(id, (data && data.error) || '응답 없음');
      logSubsEnd('선택 실패', id, (data && data.error) || '응답 없음');
      if (!live) {
        if (currentFeed === 'subs' && !subsOpen) warmOtherChannels();
        return;
      }
      finishFeedSubLoad(id);
      setListStatus((data && data.error) || '채널 영상을 불러오지 못했습니다');
      pager.more = false;
      paintMoreBar();
      if (list) list.innerHTML = '<div class="notice">이 채널의 영상을 가져오지 못했습니다. 다시 눌러 보세요.</div>';
      if (channelListPin === id) {
        channelListPin = '';
        scrollChannelListTop();
      }
      warmOtherChannels();
    });
  }

  function loadHome() {
    var seq = beginReq();
    setChip('home');
    clearSearchBox();
    hideSearchHist();
    hideSearchBack();
    lastChannels = [];
    resetLib();
    showLibTools(true, 'list');
    showSubsRail(false);
    resetPager('home');
    pager.homeBudget = 3;
    pager.homeFallback = false;
    saveBrowseState();
    var remembered = paintRemembered(feedSnap.home, '영상을 불러오지 못했습니다');
    var keptY = remembered ? listScrollY() : 0;
    if (remembered) setFeedSpin(true);
    else {
      libRaw = [];
      setStatus('추천 영상을 불러오는 중...');
      renderSkeleton();
      setFeedSpin(false);
    }
    fastList('/api/youtube/home?limit=' + VIDEO_PAGE, function (code, data) {
      if (!stillReq(seq) || currentFeed !== 'home') return;
      setFeedSpin(false);
      if (code === 401) { setStatus('PIN이 필요합니다. 새로고침 후 다시 입력하세요.'); return; }
      if (!data || !data.ok || !data.items || !data.items.length) {
        if (remembered) return;
        setStatus((data && data.error) ? (data.error + ' → 인기 영상으로 대체') : '홈 실패, 인기 영상으로 대체');
        completeHomePage(seq, 0);
        return;
      }
      setStatus(data.source === 'custom' ? '맞춤 추천' : '최근 인기');
      pager.homeFallback = false;
      libRaw = data.items.filter(homePublic);
      if (!libRaw.length) delete feedSnap.home;
      pager.offset = data.items.length;
      pager.more = data.more === true;
      paintMoreBar();
      applyLibView(libRaw.length ? '영상을 불러오지 못했습니다' : '공개 추천 영상을 찾는 중...');
      rememberFeedSnap('home');
      if (remembered) restoreListScroll(keptY);
      if (data.quick) refreshHomeStats(seq, 0);
      completeHomePage(seq, 3);
    });
  }

  // The first custom batch is a preview. A nonzero offset waits for the
  // server's queued recommendations. Share the pager lock with More.
  function homePublic(row) { return row && row.members !== true && !(typeof tools100!=='undefined'&&tools100&&tools100.blocked(row)); }
  function repairHome(seq) {
    if (!stillReq(seq) || currentFeed !== 'home' || pager.mode !== 'home') return false;
    var next = libRaw.filter(homePublic);
    if (next.length === libRaw.length) return false;
    var y = listScrollY();
    libRaw = next;
    if (!next.length) delete feedSnap.home;
    applyLibView(pager.homeFallback ? '표시할 공개 영상이 없습니다' : '공개 추천 영상을 찾는 중...');
    rememberFeedSnap('home');
    restoreListScroll(y);
    completeHomePage(seq,3);
    return true;
  }
  function completeHomePage(seq, budget) {
    if (!stillReq(seq) || currentFeed !== 'home' || pager.mode !== 'home' ||
        pager.busy || libRaw.length >= VIDEO_PAGE) return;
    if (!budget || !pager.more || !pager.offset || pager.homeBudget === 0) {
      if (!libRaw.length && !pager.homeFallback) {
        pager.homeFallback = true;
        pager.busy = true;
        fastList('/api/youtube/search?q=' + encodeURIComponent('인기 급상승') + '&limit=' + VIDEO_PAGE, function(code,data) {
          if (!stillReq(seq) || currentFeed !== 'home' || pager.mode !== 'home') return;
          pager.busy = false;
          pager.more = !!(code === 200 && data && data.ok && data.more);
          pager.offset = data && Array.isArray(data.items) ? data.items.length : 0;
          libRaw = code === 200 && data && data.ok && Array.isArray(data.items) ? data.items.filter(homePublic) : [];
          setStatus('최근 인기');
          applyLibView('표시할 공개 영상이 없습니다');
          paintMoreBar();
          rememberFeedSnap('home');
        });
      }
      return;
    }
    if (typeof pager.homeBudget === 'number') pager.homeBudget--;
    var off = pager.offset, count = VIDEO_PAGE - libRaw.length;
    pager.busy = true;
    paintMoreBar();
    fastList('/api/youtube/home?limit=' + count + '&offset=' + off, function (code, data) {
      if (!stillReq(seq) || currentFeed !== 'home' || pager.mode !== 'home') return;
      pager.busy = false;
      paintMoreBar();
      if (pager.offset !== off) return;
      if (code === 401) { setStatus('PIN이 필요합니다. 새로고침 후 다시 입력하세요.'); return; }
      if (code !== 200 || !data || !data.ok ||
          (data.source !== 'custom' && data.source !== 'more') || !Array.isArray(data.items)) {
        if (!libRaw.length) completeHomePage(seq, 0);
        return;
      }
      var add = uniqueNew(libRaw, data.items.filter(homePublic)).slice(0, count);
      pager.offset += data.items.length;
      if (add.length) {
        var y = listScrollY();
        libRaw = libRaw.concat(add);
        applyLibView();
        restoreListScroll(y);
      }
      pager.more = data.more === true;
      paintMoreBar();
      rememberFeedSnap('home');
      completeHomePage(seq, data.items.length ? budget - 1 : 0);
    });
  }

  function mergeHomeItems(items) {
    if (!items || !items.length || currentFeed !== 'home') return;
    var byId = {};
    var i;
    for (i = 0; i < items.length; i++) {
      if (items[i] && items[i].id) byId[items[i].id] = items[i];
    }
    var changed = false;
    for (i = 0; i < libRaw.length; i++) {
      var src = libRaw[i] && byId[libRaw[i].id];
      if (!src) continue;
      libRaw[i] = src;
      changed = true;
    }
    if (!changed || repairHome(reqSeq)) return;
    var y = pageScrollY();
    applyLibView('영상을 불러오지 못했습니다');
    paintMoreBar();
    restorePageScroll(y);
  }

  function refreshHomeStats(seq, offset) {
    tv.get('/api/youtube/home?limit=' + VIDEO_PAGE + '&offset=' + (offset || 0) + '&stats=1', function (code, data) {
      if (!stillReq(seq) || currentFeed !== 'home') return;
      if (!data || !data.ok || !data.items) return;
      mergeHomeItems(data.items);
    });
  }

  function loadFavs() {
    var seq = beginReq();
    setChip('favs');
    lastChannels = [];
    resetLib();
    hideSearchHist();
    hideSearchBack();
    showLibTools(true, 'favs');
    showSubsRail(false);
    resetPager('favs');
    saveBrowseState();
    var held = favSnap();
    var keptY = 0;
    if (held) {
      libRaw = mergeHeldFavs(held.items);
      setStatus(held.status || ('즐겨찾기 ' + libRaw.length + '개'));
      applyLibView('즐겨찾기가 없습니다.');
      keptY = listScrollY();
      setFeedSpin(true);
    } else {
      setStatus('즐겨찾기를 불러오는 중...');
      renderSkeleton();
      setFeedSpin(false);
    }
    fastList('/api/favorites', function (code, data) {
      if (!stillReq(seq) || currentFeed !== 'favs') return;
      setFeedSpin(false);
      if (!data || !data.ok) {
        if (held) return;
        setStatus((data && data.error) || '즐겨찾기를 불러오지 못했습니다');
        libRaw = [];
        applyLibView('즐겨찾기를 불러오지 못했습니다.');
        return;
      }
      favCacheItem = { data: data, at: Date.now() };
      var favItems = data.items || [];
      favIds = {};
      for (var i = 0; i < favItems.length; i++) favIds[favItems[i].id] = favItems[i];
      libRaw = mergeHeldFavs(favItems);
      setStatus('즐겨찾기 ' + libRaw.length + '개');
      applyLibView('즐겨찾기가 없습니다.');
      rememberFeedSnap('favs');
      if (held) restoreListScroll(keptY);
    });
  }

  function loadHistory() {
    var seq = beginReq();
    setChip('history');
    lastChannels = [];
    resetLib();
    hideSearchHist();
    hideSearchBack();
    showLibTools(true, 'history');
    showSubsRail(false);
    resetPager('history');
    pager.more = false;
    paintMoreBar();
    saveBrowseState();
    var held = historySnap();
    var keptY = 0;
    if (held) {
      paintRemembered(held, '최근 재생이 없습니다.');
      keptY = listScrollY();
      setFeedSpin(true);
    } else {
      libRaw = [];
      setStatus('최근 재생을 불러오는 중...');
      renderSkeleton();
      setFeedSpin(false);
    }
    tv.get('/api/history', function (code, data) {
      if (!stillReq(seq) || currentFeed !== 'history') return;
      setFeedSpin(false);
      if (code === 401) {
        delete feedSnap.history;
        setStatus('PIN이 필요합니다. 새로고침 후 다시 입력하세요.');
        libRaw = [];
        applyLibView('PIN이 필요합니다. 새로고침 후 다시 입력하세요.');
        return;
      }
      if (!data || !data.ok) {
        if (held) return;
        setStatus((data && data.error) || '최근 재생을 불러오지 못했습니다');
        libRaw = [];
        applyLibView('최근 재생을 불러오지 못했습니다');
        return;
      }
      ingestWatchPositions((data.items || []).concat(historyGet()));
      var fresh = uniqueHistory(data.items || []);
      var byId = {};
      var i;
      for (i = 0; i < fresh.length; i++) if (fresh[i] && fresh[i].id) byId[fresh[i].id] = fresh[i];
      for (i = 0; i < libRaw.length; i++) {
        var row = libRaw[i];
        if (!row || !row.id || histRemoved[row.id]) continue;
        var prev = byId[row.id];
        if (!prev || (parseInt(row.ts, 10) || 0) > (parseInt(prev.ts, 10) || 0)) byId[row.id] = row;
      }
      var merged = [];
      var seen = {};
      var both = libRaw.concat(fresh);
      for (i = 0; i < both.length; i++) {
        if (!both[i] || !both[i].id || seen[both[i].id] || histRemoved[both[i].id]) continue;
        seen[both[i].id] = true;
        merged.push(byId[both[i].id]);
      }
      libRaw = uniqueHistory(merged);
      setStatus('최근 재생 ' + libRaw.length + '개');
      applyLibView('최근 재생이 없습니다.');
      rememberFeedSnap('history');
      if (held) restoreListScroll(keptY);
    });
  }

  function hideHistAsk() {
    if (histAskBusy) return;
    histAskId = '';
    var el = $('histAsk');
    if (el) el.className = 'auto-ask';
    var yes = $('histAskYes');
    var no = $('histAskNo');
    if (yes) yes.disabled = false;
    if (no) no.disabled = false;
  }

  function setHistAskError(msg) {
    var text = $('histAskText');
    if (text) text.textContent = msg;
  }

  function showHistAsk(id) {
    if (!id || histAskBusy) return;
    var item = null;
    var i;
    for (i = 0; i < libRaw.length; i++) {
      if (libRaw[i] && libRaw[i].id === id) { item = libRaw[i]; break; }
    }
    if (!item) {
      for (i = 0; i < lastItems.length; i++) {
        if (lastItems[i] && lastItems[i].id === id) { item = lastItems[i]; break; }
      }
    }
    histAskId = id;
    var el = $('histAsk');
    if (!el) {
      el = document.createElement('div');
      el.id = 'histAsk';
      el.className = 'auto-ask';
      el.innerHTML = '<div class="auto-ask-box"><h2>최근 재생에서 지울까요?</h2><p id="histAskText"></p><div class="auto-ask-actions"><button type="button" class="btn btn-gray" id="histAskNo">취소</button><button type="button" class="btn btn-red" id="histAskYes">지우기</button></div></div>';
      document.body.appendChild(el);
      $('histAskNo').onclick = function () { hideHistAsk(); };
      $('histAskYes').onclick = function () { confirmHistRemove(); };
    }
    var text = $('histAskText');
    if (text) text.textContent = (item && item.title) || '이 영상';
    el.className = 'auto-ask on';
  }

  function confirmHistRemove() {
    var id = histAskId;
    if (!id || histAskBusy) return;
    histAskBusy = true;
    var yes = $('histAskYes');
    var no = $('histAskNo');
    if (yes) yes.disabled = true;
    if (no) no.disabled = true;
    tv.post('/api/history/remove', { id: id }, function (code, data) {
      histAskBusy = false;
      if (yes) yes.disabled = false;
      if (no) no.disabled = false;
      if (!data || !data.ok) {
        if (code === 401) setHistAskError('PIN이 필요합니다. 새로고침 후 다시 입력하세요.');
        else setHistAskError((data && data.error) || '지우지 못했습니다');
        return;
      }
      histAskId = '';
      hideHistAsk();
      dropLocalHistory(id);
      if (currentFeed !== 'history') return;
      var y = listScrollY();
      var next = [];
      for (var i = 0; i < libRaw.length; i++) {
        if (libRaw[i] && libRaw[i].id !== id) next.push(libRaw[i]);
      }
      libRaw = next;
      setStatus('최근 재생 ' + libRaw.length + '개');
      applyLibView('최근 재생이 없습니다.');
      rememberFeedSnap('history');
      restoreListScroll(y);
    });
  }

  function loadFavMap(cb) {
    var account=prefGen, before103=Object.assign({},favWant), busy103=Object.assign({},favPending);
    tv.get('/api/favorites?map=1', function (code, data) {
      if(account!==prefGen)return;
      if (data && data.ok && Array.isArray(data.items)) {
        var fresh={};
        data.items.forEach(function(x){fresh[x.id]=x;});
        Object.keys(favWant).forEach(function(id){
          if(!busy103[id]&&!favPending[id]&&before103[id]===favWant[id]){
            favKnown[id]=favWant[id]=!!fresh[id];return;
          }
          if(favWant[id])fresh[id]=favIds[id]||itemById(id);
          else delete fresh[id];
        });
        favIds=fresh;
        var stars=document.querySelectorAll('[data-star]');
        for(var i=0;i<stars.length;i++){
          var id=stars[i].getAttribute('data-star');
          if(id){paintStarEl(stars[i],!!favIds[id]);if(tools100)tools100.syncFavorite(id);}
        }
      }
      paintWatchStar();
      if (cb) cb();
    });
  }

  function loadSubMap(cb) {
    tv.get('/api/subscriptions', function (code, data) {
      subsMapReady = true;
      subIds = {};
      var items = (data && data.ok && data.items) || [];
      for (var i = 0; i < items.length; i++) subIds[items[i].channel_id] = items[i];
      if (items.length) rememberAvatars(items);
      if (currentFeed !== 'subs') {
        subList = sortSubList(withKeptSubs(items));
        renderRail();
        if (subList.length) warmOtherChannels();
      }
      paintSubBtn();
      paintFeedSub();
      if (cb) cb();
    });
  }

  function itemById(id) {
    if (watchItem && watchItem.id === id) return watchItem;
    if (favIds[id]) return favIds[id];
    for (var i = 0; i < lastItems.length; i++) {
      if (lastItems[i].id === id) return lastItems[i];
    }
    return { id: id, title: id, url: 'https://www.youtube.com/watch?v=' + id, thumbnail: 'https://i.ytimg.com/vi/' + id + '/mqdefault.jpg' };
  }

  function paintStarEl(el, on) {
    if (!el) return;
    if(el.getAttribute('data-fav-title')==='1'){el.setAttribute('data-favorite',on?'1':'0');return;}
    if(el.getAttribute('data-fav-action')==='1'){el.textContent=on?'즐겨찾기 취소':'즐겨찾기 추가';return;}
    el.setAttribute('aria-pressed',on?'true':'false');
    el.setAttribute('aria-label',on?'즐겨찾기 취소':'즐겨찾기 추가');
    el.className = 'star-btn' + (el.id === 'btnFavWatch' ? ' watch-star' : '') + (on ? ' on' : '');
  }

  function paintWatchStar() {
    if (watchDetailLoading) return;
    var btn = $('btnFavWatch');
    if (!btn || !watchItem) return;
    btn.setAttribute('data-star', watchItem.id);
    paintStarEl(btn, !!favIds[watchItem.id]);
  }

  function rememberFavHeld(item) {
    if (!item || !item.id) return;
    var index = 0;
    if (currentFeed === 'favs') {
      for (var i = 0; i < libRaw.length; i++) {
        if (libRaw[i] && libRaw[i].id === item.id) { index = i; break; }
      }
    }
    favHeldOff[item.id] = { item: item, index: index };
  }

  function mergeHeldFavs(items) {
    var rows = (items || []).slice();
    var seen = {};
    var i;
    for (i = 0; i < rows.length; i++) {
      if (rows[i] && rows[i].id) seen[rows[i].id] = true;
    }
    var extra = [];
    for (var id in favHeldOff) {
      if (!Object.prototype.hasOwnProperty.call(favHeldOff, id)) continue;
      if (seen[id] || !favHeldOff[id] || !favHeldOff[id].item) continue;
      extra.push(favHeldOff[id]);
    }
    extra.sort(function (a, b) { return (a.index || 0) - (b.index || 0); });
    for (i = 0; i < extra.length; i++) {
      var at = extra[i].index || 0;
      if (at < 0) at = 0;
      if (at > rows.length) at = rows.length;
      rows.splice(at, 0, extra[i].item);
    }
    return rows;
  }

  function paintFavId(id) {
    var on = !!favIds[id];
    var stars = document.querySelectorAll('[data-star="' + id + '"]');
    var i;
    for (i = 0; i < stars.length; i++) paintStarEl(stars[i], on);
    if (watchItem && watchItem.id === id) paintWatchStar();
    if(tools100)tools100.syncFavorite(id);
  }

  function applyFavLocal(id, on) {
    if (on) {
      if (!favIds[id]) favIds[id] = itemById(id);
      delete favHeldOff[id];
      return;
    }
    if (!favHeldOff[id]) rememberFavHeld(favIds[id] || itemById(id));
    delete favIds[id];
  }

  // The star changes on the tap. Requests stay one at a time and keep flipping
  // until the saved state matches the last star the viewer sees.
  function sendFavState(id) {
    if (!id || favPending[id]) return;
    if (!!favWant[id] === !!favKnown[id]) return;
    favPending[id] = true;
    tv.post('/api/favorites/toggle', itemById(id), function (code, data) {
      favPending[id] = false;
      if (!data || !data.ok) {
        favFail[id] = (favFail[id] || 0) + 1;
        if (favFail[id] < 2 && !!favWant[id] !== !!favKnown[id]) {
          sendFavState(id);
          return;
        }
        favFail[id] = 0;
        favWant[id] = !!favKnown[id];
        applyFavLocal(id, !!favKnown[id]);
        paintFavId(id);
        return;
      }
      favFail[id] = 0;
      favKnown[id] = !!data.on;
      if (!!favWant[id] !== !!data.on) {
        sendFavState(id);
        return;
      }
      applyFavLocal(id, !!data.on);
      paintFavId(id);
    });
  }

  function toggleFav(id, row103) {
    if (!id) return;
    if (!Object.prototype.hasOwnProperty.call(favKnown, id)) favKnown[id] = !!favIds[id];
    favWant[id] = !favIds[id];
    favFail[id] = 0;
    if(favWant[id]&&row103&&row103.id===id){
      favIds[id]={id:id,title:row103.title||id,url:'https://www.youtube.com/watch?v='+id,
        thumbnail:row103.thumbnail||'',uploader:row103.uploader||'',channel_id:row103.channel_id||row103.ch||'',
        duration:row103.duration||0,views:row103.views||0,uploaded:row103.uploaded||0};
    }
    applyFavLocal(id, favWant[id]);
    paintFavId(id);
    sendFavState(id);
  }

  function paintSubBtn() {
    var btn = $('btnSub');
    var row = $('chRow');
    if (!btn) return;
    var id = watchChannel && watchChannel.channel_id;
    if (watchDetailLoading) return;
    btn.disabled = false;
    if ($('chAv')) $('chAv').disabled=!id;
    if ($('chName')) $('chName').disabled=!id;
    var on = !!(id && subIds[id]);
    btn.className = 'sub-btn' + (on ? ' on' : '');
    btn.textContent = on ? '구독중' : '구독';
    if (row) {
      row.style.display = (watchChannel && (watchChannel.name || watchChannel.channel_id)) ? 'table' : 'none';
    }
    if ($('chAv') && watchChannel) {
      $('chAv').setAttribute('data-chid', watchChannel.channel_id || '');
      $('chAv').setAttribute('data-chname', watchChannel.name || '');
      $('chAv').innerHTML = avatarInner(avatarFor(watchChannel) || watchChannel.avatar || watchChannel.thumbnail || '', watchChannel.name || '');
      hydrateAvatars();
    }
  }

  function paintSubEls(id, on) {
    var els = document.querySelectorAll('[data-sub="' + id + '"]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var btn = (el.className && el.className.indexOf('sub-btn') >= 0)
        ? el
        : (el.querySelector ? el.querySelector('.sub-btn') : null);
      if (!btn) btn = el;
      btn.className = 'sub-btn' + (on ? ' on' : '');
      btn.textContent = on ? '구독중' : '구독';
    }
    if (watchChannel && watchChannel.channel_id === id) paintSubBtn();
  }

  function channelById(id) {
    if (watchChannel && watchChannel.channel_id === id) return watchChannel;
    if (subIds[id]) return subIds[id];
    for (var i = 0; i < lastChannels.length; i++) {
      if (lastChannels[i].channel_id === id) return lastChannels[i];
    }
    for (var j = 0; j < subList.length; j++) {
      if (subList[j].channel_id === id) return subList[j];
    }
    return { channel_id: id, name: id };
  }

  function sendSubState(ch) {
    var id = ch.channel_id;
    if (!id) return;
    var want = !!subWant[id];
    subPending[id] = true;
    tv.post('/api/subscriptions/toggle', {
      channel_id: ch.channel_id,
      name: ch.name || ch.uploader || '',
      uploader: ch.uploader || ch.name || '',
      avatar: ch.avatar || '',
      thumbnail: ch.thumbnail || ch.avatar || '',
      on: want
    }, function (code, data) {
      subPending[id] = false;
      if (!data || !data.ok) {
        if (want) delete subIds[id];
        else subIds[id] = ch;
        paintSubEls(id, !want);
        syncSubListMembership(ch, !want, !!(want && !subRailWasIn[id]));
        paintFeedSub();
        setStatus((data && data.error) || '구독을 바꾸지 못했습니다');
        return;
      }
      if (!!subWant[id] !== want) {
        sendSubState(ch);
        return;
      }
      var nid = data.channel_id || id;
      if (watchChannel && (watchChannel.channel_id === nid || watchChannel.name === ch.name)) {
        watchChannel.channel_id = nid;
      }
      if (data.on) subIds[nid] = ch;
      else delete subIds[nid];
      paintSubEls(nid, data.on);
      syncSubListMembership(ch, !!data.on);
      paintFeedSub();
      setStatus(data.on ? ((ch.name || '채널') + ' 구독 중') : ((ch.name || '채널') + ' 구독 해제'));
    });
  }

  function toggleSubChannel(ch) {
    if (!ch || !ch.channel_id) return;
    var id = String(ch.channel_id);
    var now = Date.now();
    if (subTapAt[id] && now - subTapAt[id] < 400) return;
    subTapAt[id] = now;
    if (chAvatarMap[id] && !looksAv(ch.avatar || ch.thumbnail)) {
      ch.avatar = chAvatarMap[id];
      ch.thumbnail = chAvatarMap[id];
    }
    var want = !subIds[id];
    var wasInRail = false;
    for (var ri = 0; ri < subList.length; ri++) {
      if (subList[ri] && subList[ri].channel_id === id) { wasInRail = true; break; }
    }
    subRailWasIn[id] = wasInRail;
    subWant[id] = want;
    if (want) subIds[id] = ch;
    else delete subIds[id];
    paintSubEls(id, want);
    syncSubListMembership(ch, want);
    if (selectedCh === id) feedSubCh = ch;
    paintFeedSub();
    setStatus(want ? ((ch.name || '채널') + ' 구독 중') : ((ch.name || '채널') + ' 구독 해제'));
    if (subPending[id]) return;
    sendSubState(ch);
  }

  function toggleSub() {
    toggleSubChannel(watchChannel);
  }

  function openWatchChannel89() {
    if (!stage || watchDetailLoading || !watchChannel || !watchChannel.channel_id) return;
    if (pager.watchCard89 && pager.id===watchChannel.channel_id && currentFeed==='search' && list.querySelector('.yt-card')) {
      scrollChannel89(reqSeq,pager.id);
      return;
    }
    cancelWatchSourceOpen();
    prioritizeList88('');
    resetLib();
    openSearchChannel(watchChannel.channel_id,watchChannel.name,true);
  }

  function scrollChannel89(seq,id) {
    var run=function(){
      if (!stillReq(seq) || pager.mode!=='ytchannel' || pager.id!==id || !list) return;
      var target=list.querySelector('.ch-hits') || list;
      var smooth=window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto':'smooth';
      if (feedScroll && feedLayerMode!=='flow') {
        if (feedLayerMode==='park') setFeedOpen();
        var y=feedScroll.scrollTop+target.getBoundingClientRect().top-feedScroll.getBoundingClientRect().top-12;
        if (feedScroll.scrollTo) feedScroll.scrollTo({top:Math.max(0,y),behavior:smooth});
        else feedScroll.scrollTop=Math.max(0,y);
      } else target.scrollIntoView({block:'start',behavior:smooth});
    };
    if (window.requestAnimationFrame) window.requestAnimationFrame(run);
    else setTimeout(run,0);
  }

  function openSearchChannel(id, name, fromWatch89) {
    if (!id) return;
    if (!searchBack && lastQuery && (currentFeed === 'search' || pager.mode === 'search')) {
      var baseItems = (lastSearchItems && lastSearchItems.length) ? lastSearchItems : (libRaw || []);
      searchBack = {
        q: lastQuery,
        items: baseItems.slice(),
        channels: (lastSearchChannels || []).slice(),
        more: !!pager.more,
        offset: pager.offset || baseItems.length,
        scroll: listScrollY()
      };
    }
    if (fromWatch89) {
      setChip('search',true);
      showWatchFilters();
      showSubsRail(false);
      if ($('qWatchTab')) $('qWatchTab').value=name || id;
    }
    showSearchBack(!!searchBack);
    hideSearchHist();
    var seq = beginReq();
    var ch = channelById(id);
    if (name && (!ch.name || ch.name === ch.channel_id)) ch.name = name;
    var card=fromWatch89 ? [ch] : [];
    lastChannels = card;
    libRaw = [];
    lastItems = [];
    setFeedSpin(false);
    if ($('relH')) $('relH').textContent = (ch && ch.name) ? (ch.name + ' 영상') : '채널 영상';
    setStatus(((ch && ch.name) || '채널') + ' 영상을 불러오는 중...');
    resetPager('ytchannel', { id: id, name: (ch && ch.name) || '' });
    pager.watchCard89=!!fromWatch89;
    renderSkeleton();
    if (fromWatch89) {
      list.insertAdjacentHTML('afterbegin',renderChannelHits(card));
      scrollChannel89(seq,id);
    }
    showSearchBack(!!searchBack);
    fastList('/api/youtube/channel?id=' + encodeURIComponent(id) + '&name=' + encodeURIComponent((ch && ch.name) || '') + '&limit=' + VIDEO_PAGE, function (code, data) {
      if (!stillReq(seq) || pager.mode !== 'ytchannel' || pager.id !== id) return;
      if (!data || !data.ok) {
        setStatus((data && data.error) || '채널 영상을 불러오지 못했습니다');
        pager.more = false;
        renderItems([], '이 채널의 영상을 가져오지 못했습니다', card);
        return;
      }
      lastItems = data.items || [];
      pager.offset = lastItems.length;
      pager.more = data.more !== false && lastItems.length > 0;
      setStatus(((ch && ch.name) || '채널') + ' · ' + lastItems.length + '개');
      libRaw=lastItems.slice();
      renderItems(lastItems, '이 채널에 영상이 없습니다', card);
    });
  }

  function search(q, chip) {
    if (relatedTimer) { clearTimeout(relatedTimer); relatedTimer = null; }
    var seq = beginReq();
    lastQuery = q;
    hideSearchBack();
    var key = searchSnapKey(q, chip);
    var snap = key && feedSnap[key] ? feedSnap[key] : null;
    var userSearch = !chip || chip === 'search';
    setChip(chip || 'search');
    hideSearchHist();
    if (stage && userSearch) showWatchFilters();
    else if (!stage) {
      resetLib();
      showLibTools(true, 'list');
    } else showLibTools(false);
    showSubsRail(false);
    saveBrowseState();
    resetPager('search', { q: q });
    var remembered = !!(snap && paintRemembered(snap, '검색 결과 없음'));
    var keptY = remembered ? listScrollY() : 0;
    if (remembered) {
      if (userSearch) {
        lastSearchItems = libRaw.slice();
        lastSearchChannels = (lastChannels || []).slice();
      }
      setFeedSpin(true);
    } else {
      lastChannels = [];
      if (!stage) libRaw = [];
      setStatus('검색 중...');
      renderSkeleton();
      setFeedSpin(false);
      if (stage) scrollWatchResults();
    }
    var wantChannels = userSearch;
    fastList('/api/youtube/search?q=' + encodeURIComponent(q) + '&limit=' + VIDEO_PAGE + (wantChannels ? '' : '&channels=0'), function (code, data) {
      if (!stillReq(seq)) return;
      if (chip && currentFeed !== chip) return;
      if (!chip && currentFeed !== 'search') return;
      setFeedSpin(false);
      if (!data || !data.ok) {
        if (remembered) return;
        setStatus((data && data.error) || '검색 실패');
        pager.more = false;
        paintMoreBar();
        if (list) list.innerHTML = '<div class="notice">검색에 실패했습니다. 다른 단어로 다시 검색해 보세요.</div>';
        if (stage) scrollWatchResults();
        return;
      }
      lastItems = data.items || [];
      lastChannels = wantChannels ? (data.channels || []) : [];
      if (userSearch) {
        lastSearchItems = lastItems;
        lastSearchChannels = lastChannels;
      }
      pager.offset = lastItems.length;
      pager.more = data.more !== false && lastItems.length > 0;
      var extra = lastChannels.length ? (' · 채널 ' + lastChannels.length + '개') : '';
      var label = chip && chip !== 'search' ? (chip === 'news' ? '뉴스' : chip === 'music' ? '음악' : chip === 'game' ? '게임' : q) : ('"' + q + '" 검색 결과');
      setStatus(label + ' ' + lastItems.length + '개' + extra);
      libRaw = lastItems.slice();
      if ((stage && userSearch) || !stage) {
        applyLibView('검색 결과 없음');
      } else {
        renderItems(lastItems, '검색 결과 없음', lastChannels);
      }
      if (key) {
        if (lastItems.length) {
          if (!libRaw.length) libRaw = lastItems.slice();
          rememberFeedSnap(key);
        } else delete feedSnap[key];
      }
      if (remembered) restoreListScroll(keptY);
    });
  }

  function loadSubs() {
    var seq = beginReq();
    setChip('subs');
    hideSearchHist();
    hideSearchBack();
    setFeedSpin(false);
    lastChannels = [];
    resetLib();
    showLibTools(true, 'subs');
    showSubsRail(true);
    resetPager('');
    selectedCh = restoreCh || '';
    var want = restoreCh;
    restoreCh = '';
    libRaw = [];
    saveBrowseState();
    setStatus('구독 채널을 불러오는 중...');
    renderSkeleton();
    tv.get('/api/subscriptions', function (code, data) {
      if (!stillReq(seq) || currentFeed !== 'subs') return;
      if (!data || !data.ok) {
        setStatus((data && data.error) || '구독을 불러오지 못했습니다');
        if (list) list.innerHTML = '<div class="notice">재생 화면에서 채널명 옆 <b>구독</b>을 누르면 이 PIN 계정에 저장됩니다.</div>';
        return;
      }
      var serverSubs = data.items || [];
      subIds = {};
      for (var i = 0; i < serverSubs.length; i++) {
        if (serverSubs[i] && serverSubs[i].channel_id) subIds[serverSubs[i].channel_id] = serverSubs[i];
      }
      subList = sortSubList(withKeptSubs(serverSubs));
      if (!subList.length) {
        setStatus('구독한 채널 없음');
        renderRail();
        if (list) list.innerHTML = '<div class="notice">아직 구독한 채널이 없습니다. 영상을 연 다음 채널명 옆의 빨간 <b>구독</b> 버튼을 누르세요. PIN마다 따로 저장됩니다.</div>';
        return;
      }
      setStatus('구독 ' + subList.length + '개 채널');
      renderRail();
      var pick = want;
      if (pick) {
        var found = false;
        for (var k = 0; k < subList.length; k++) {
          if (subList[k].channel_id === pick) found = true;
        }
        if (!found) pick = '';
      }
      if (!pick) pick = subList[0].channel_id;
      rememberAvatars(subList);
      openChannel(pick);
      setTimeout(function () {
        if (currentFeed !== 'subs') return;
        tv.get('/api/subscriptions/check', function (c2, d2) {
          if (currentFeed !== 'subs') return;
          if (!(d2 && d2.ok && d2.items)) return;
          var checkedSubs = d2.items || [];
          subIds = {};
          for (var j = 0; j < checkedSubs.length; j++) {
            if (!checkedSubs[j] || !checkedSubs[j].channel_id) continue;
            if (selectedCh && checkedSubs[j].channel_id === selectedCh) {
              checkedSubs[j].unread = false;
              checkedSubs[j].last_seen = Date.now();
            }
            subIds[checkedSubs[j].channel_id] = checkedSubs[j];
          }
          subList = sortSubList(withKeptSubs(checkedSubs));
          rememberAvatars(subList);
          renderRail();
        });
      }, 2500);
    });
  }

  function parkedAudioSec(out) {
    var parked = out && out._parked;
    if (!parked || !parked.length) return 0;
    var sec = 0;
    var i;
    for (i = 0; i < parked.length; i++) sec += parked[i].left.length / parked[i].rate;
    return sec;
  }

  function queuedAudio(pl) {
    pl = pl || player;
    var device = 0;
    try {
      var out = pl && pl.audioOut;
      if (out && out.context) {
        if (out.getEnqueuedTime) {
          var t = out.getEnqueuedTime();
          if (t > 0) device = t;
        }
        if (!(device > 0) && out.startTime > 0) {
          var left = out.startTime - out.context.currentTime;
          if (left > 0) device = left;
        }
        if (!(device > 0) && out.enqueuedTime > 0) device = out.enqueuedTime;
      }
    } catch (e) {}
    if (!(device > 0)) device = 0;
    return device * (out && out._tvRate || 1) + parkedAudioSec(pl && pl.audioOut);
  }

  function rememberHeard(t) {
    if (t > 0) lastHeard = t;
    return t;
  }

  // Playhead of samples actually handed to the audio device.
  // Decoder time runs ahead while a rebuffer is only queued, and the wall
  // clock keeps moving through a stall. Neither matches what is audible.
  function speakerDelaySec() {
    try {
      var ctx = player && player.audioOut && player.audioOut.context;
      if (!ctx) return 0;
      var delay = 0;
      if (isFinite(ctx.outputLatency) && ctx.outputLatency > 0) delay = ctx.outputLatency;
      else if (isFinite(ctx.baseLatency) && ctx.baseLatency > 0) delay = ctx.baseLatency;
      if (delay > 0.25) delay = 0.25;
      return delay > 0 ? delay : 0;
    } catch (e) { return 0; }
  }

  function speakerHeard() {
    try {
      var out = player && player.audioOut;
      if (!out || !out.context || !(out._schedEndMedia > 0) || out._schedEndCtx == null) return 0;
      var ahead = out._schedEndCtx - out.context.currentTime;
      if (ahead < 0) ahead = 0;
      // currentTime is when the sample enters the output device. The picture
      // has to wait out the device delay or it leads the sound that is heard.
      var heard = out._schedEndMedia - (ahead + speakerDelaySec()) * (out._tvRate || 1);
      return heard > 0 && isFinite(heard) ? heard : 0;
    } catch (e) { return 0; }
  }

  function audioContextRunning(out) {
    try {
      var ctx = out && out.context;
      if (!ctx && player && player.audioOut) ctx = player.audioOut.context;
      return !!(ctx && ctx.state === 'running');
    } catch (e) { return false; }
  }

  function clearSilentClock() {
    silentClockFrom = 0;
    silentClockBase = 0;
  }

  function armSilentClock(base) {
    if (audioContextRunning()) return;
    if (!(base >= 0) || !isFinite(base)) base = 0;
    silentClockBase = base;
    silentClockFrom = Date.now();
    watchAudioContext(player && player.audioOut && player.audioOut.context);
    debugPlayback('silent-clock', { base: base });
  }

  function pauseSilentClock() {
    if (!(silentClockFrom > 0)) return;
    silentClockBase = silentClockBase + (Date.now() - silentClockFrom) * rate83() / 1000;
    silentClockFrom = -1;
  }

  function resumeSilentClock() {
    if (silentClockFrom < 0) silentClockFrom = Date.now();
  }

  function silentHeard() {
    if (!silentClockFrom || audioContextRunning()) return 0;
    var t = silentClockBase;
    if (silentClockFrom > 0 && !paused && !prerolling) t += (Date.now() - silentClockFrom) * rate83() / 1000;
    if (!isLive && duration > startAt) {
      var cap = duration - startAt;
      if (t > cap) t = cap;
    }
    return t > 0 && isFinite(t) ? t : 0;
  }

  function playingSoundTime(opts) {
    var allowFallback = !(opts && opts.fallback === false);
    var heard = speakerHeard();
    if (heard > 0) return rememberHeard(heard);
    if (!audioContextRunning()) {
      var coast = silentHeard();
      if (coast > 0) return coast;
    }
    if (!allowFallback) return 0;
    if (lastHeard > 0) return lastHeard;
    if (pauseHeard > 0) return pauseHeard;
    return 0;
  }

  function clearPauseClock() {
    resumeHeard = 0;
    pauseHeard = 0;
    resumePending = false;
  }

  function liveClockReady() {
    try {
      var ctx = player && player.audioOut && player.audioOut.context;
      if (!ctx || ctx.state !== 'running') return false;
      return playingSoundTime({ fallback: false }) > 0;
    } catch (e) { return false; }
  }

  function targetHeard() {
    var live = playingSoundTime({ fallback: false });
    if (resumePending || resumeHeard > 0) {
      if (liveClockReady() && live > 0) return live;
      if (resumeHeard > 0) return resumeHeard;
    }
    return live > 0 ? live : playingSoundTime();
  }

  function videoCaughtUp(vt, heard) {
    return heard > 0 && isFinite(vt) && vt >= heard - 0.008 && vt <= heard + 0.04;
  }

  function restartDeadVideoStream(reason, extra) {
    if (ended || streamEnded || paused || !playing || !player) return;
    if (Date.now() - lastDeadVideoRestart < 15000) return;
    if (prerolling && prerollRecoveryCount >= 1) {
      failPreroll();
      return;
    }
    var sec = Math.max(0, (currentPos() || 0) - 0.5);
    lastDeadVideoRestart = Date.now();
    if (prerolling) prerollRecoveryCount++;
    debugPlayback(reason || 'restart-dead-video', Object.assign({
      position: sec,
      videoTime: player && player.video ? player.video.currentTime : -1,
      heard: playingSoundTime({ fallback: false }),
      lastVideoDecodeMs: lastVideoDecodeAt ? Date.now() - lastVideoDecodeAt : -1,
      queuedAudio: queuedAudio(),
      packedAhead: packedAhead(),
      audioAhead: audioAheadSec(),
      videoAhead: videoAheadSec()
    }, extra || {}));
    playUrl(playing, sec, { skipInfo: true, recovery: true });
  }

  // Video bytes can sit unread while playback waits on the next audio packet.
  // That is a short gap, not a dead stream, as long as picture and sound
  // still agree.
  function waitingOnBufferedVideo() {
    if (videoAheadSec() < 1) return false;
    if (audioAheadSec() >= 0.2 || queuedAudio() >= 0.2) return false;
    var vt = player && player.video && isFinite(player.video.currentTime) ? player.video.currentTime : 0;
    var heard = playingSoundTime({ fallback: false });
    if (heard > 0 && Math.abs(vt - heard) > 0.5) return false;
    return true;
  }

  function markCaughtUp() {
    if (resumePending && !liveClockReady()) return;
    videoCatching = false;
    clearPauseClock();
  }

  function skipVideoToSound(pl) {
    if (ended || prerolling || paused || !pl || !pl.video) return;
    if (seekSettleUntil && Date.now() < seekSettleUntil) return;
    var heard = targetHeard();
    if (!(heard > 0)) return;
    var vt = pl.video.currentTime;
    if (!isFinite(vt)) return;
    var lead = vt - heard;
    if (lead > 1) {
      if (!videoLeadSince) videoLeadSince = Date.now();
      var leadFor = Date.now() - videoLeadSince;
      if (Date.now() - videoStartWall > 3000 && leadFor >= 1500 && Date.now() - lastSyncRestart >= 12000 && queuedAudio() < 0.35 && audioAheadSec() < 0.35) {
        restartFromSound(false);
        return;
      }
    } else {
      videoLeadSince = 0;
    }
    var drift = Math.abs(vt - heard);
    if (Date.now() - videoStartWall > 5000 && drift > 0.5) {
      if (!driftSince) driftSince = Date.now();
      if (!driftAlerted && Date.now() - driftSince >= 1200) {
        driftAlerted = true;
        if (playbackDebug) {
          try {
            console.warn('[tesla-video sync] A/V drift detected', {
              startAt: startAt,
              videoTime: vt,
              audioTime: heard,
              drift: vt - heard,
            });
          } catch (eWarn) {}
        }
      }
    } else if (drift < 0.25) {
      driftSince = 0;
    }
    if (vt > heard + 0.04) {
      if (videoCatching) videoCatching = false;
      return;
    }
    if (videoCaughtUp(vt, heard)) {
      markCaughtUp();
      return;
    }
    if (heard - vt > 0.08) videoCatching = true;
    var lag = Math.max(0, heard - vt);
    var cap = videoCatching
      ? Math.min(VIDEO_CATCH_MAX_FRAMES, Math.max(VIDEO_CATCH_FRAMES, Math.ceil(lag * fps * 1.5)))
      : 1;
    var i = 0;
    while (i < cap) {
      heard = targetHeard();
      vt = pl.video.currentTime;
      if (!(heard > 0) || !isFinite(vt)) break;
      if (vt >= heard - 0.004) {
        videoFail = 0;
        markCaughtUp();
        break;
      }
      if (!pl.video.decode()) {
        videoFail++;
        break;
      }
      videoFail = 0;
      i++;
    }
    if (shouldRestartFromSound(heard, vt)) needStreamRestart = true;
    if (videoCatching) {
      heard = targetHeard();
      vt = pl.video.currentTime;
      if (videoCaughtUp(vt, heard) || (heard > 0 && isFinite(vt) && vt > heard + 0.04)) {
        markCaughtUp();
      }
    }
  }

  function requestSoundSync() {
    if (ended || prerolling || paused || !player) return;
    videoCatching = true;
    skipVideoToSound(player);
  }

  function monitorOutputClocks() {
    if (ended || prerolling || paused || !player || !videoStartWall) return;
    var audioTime = playingSoundTime({ fallback: false });
    var videoTime = player.video && isFinite(player.video.currentTime) ? player.video.currentTime : 0;
    if (!(audioTime > 0) || !(videoTime >= 0)) return;
    var now = Date.now();
    var frameGap = lastVideoDecodeAt ? now - lastVideoDecodeAt : -1;
    var drift = videoTime - audioTime;
    if (frameGap > 900 && audioAheadSec() < 1.0) {
      if (!outputGapSince) outputGapSince = now;
      if (now - outputGapSince >= 1000) {
        if (playbackDebug) {
          try {
            console.warn('[tesla-video output] video frame gap while audio advances', {
              frameGapMs: frameGap,
              videoTime: videoTime,
              audioTime: audioTime,
              drift: drift,
              frameIntervalMs: lastFrameInterval,
              videoAhead: videoAheadSec(),
              audioAhead: audioAheadSec(),
            });
          } catch (eWarn) {}
        }
      }
    } else if (frameGap >= 0 && frameGap < 400) {
      outputGapSince = 0;
    }
    if (playbackDebug && now - lastOutputWatchAt >= 2000) {
      lastOutputWatchAt = now;
      debugPlayback('output-clock-watch', {
        videoTime: videoTime,
        audioTime: audioTime,
        drift: drift,
        frameGapMs: frameGap,
        frameIntervalMs: lastFrameInterval,
        videoAhead: videoAheadSec(),
        audioAhead: audioAheadSec(),
        queuedAudio: queuedAudio(),
        speakerDelayMs: Math.round(speakerDelaySec() * 1000),
      });
    }
  }

  function clearResumeSync() {
    if (resumeSyncTimer) {
      clearTimeout(resumeSyncTimer);
      resumeSyncTimer = null;
    }
  }

  function scheduleResumeSync(tries) {
    clearResumeSync();
    if (paused || !player) return;
    resumeSyncTimer = setTimeout(function () {
      resumeSyncTimer = null;
      if (paused || !player) return;
      skipVideoToSound(player);
      var ready = liveClockReady();
      var vt = player.video && player.video.currentTime;
      var heard = targetHeard();
      if (ready && heard > 0 && isFinite(vt) && heard - vt > 0.04) {
        videoCatching = true;
        skipVideoToSound(player);
      }
      if (ready && !videoCatching && videoCaughtUp(vt, heard)) {
        markCaughtUp();
        return;
      }
      if (tries < 50) scheduleResumeSync(tries + 1);
    }, 50);
  }

  function audiblePos() {
    var heard = playingSoundTime();
    if (heard > 0.02) return startAt + heard;
    if (pausePos >= 0) return pausePos;
    return lastPlaybackPos >= startAt ? lastPlaybackPos : startAt;
  }

  function currentPos() {
    if (paused && pausePos >= 0) {
      lastPlaybackPos = pausePos;
      return pausePos;
    }
    var pos = audiblePos();
    // The title length can be a little longer than the last audible sample.
    // Keep the seconds moving to that label before the repeat countdown,
    // and only after nothing is left to play.
    if (streamEnded && !isLive && duration > 0 && audioPendingSec() < 0.25) {
      var gap = duration - pos;
      if (gap > 0.05 && gap <= 2.5) {
        if (!endCoastFrom) {
          endCoastFrom = Date.now();
          endCoastPos = pos;
        }
        var coast = endCoastPos + (Date.now() - endCoastFrom) / 1000;
        if (coast > pos) pos = coast;
        if (pos > duration) pos = duration;
      } else if (gap <= 0.05) {
        endCoastFrom = 0;
      }
    } else {
      endCoastFrom = 0;
    }
    if (pos > 0.02) {
      // A seek replaces lastPlaybackPos before the new stream starts. Inside
      // one stream the audible clock only moves forward. Any backward step
      // would flip the displayed second.
      if (!(lastPlaybackPos > startAt + 0.25 && pos < lastPlaybackPos)) {
        pausePos = -1;
        lastPlaybackPos = pos;
      }
      return lastPlaybackPos;
    }
    if (pausePos >= 0) return pausePos;
    return lastPlaybackPos >= startAt ? lastPlaybackPos : startAt;
  }

  // A retry after the encode dies must continue from what was on screen.
  // startAt stays at the original request, which is 0 for a normal play.
  function streamResumeSec() {
    var played = currentPos();
    if (!(played > 0.5)) played = lastPlaybackPos > 0 ? lastPlaybackPos : startAt;
    if (played > startAt + 1) return Math.max(0, played - 0.5);
    return Math.max(0, startAt || 0);
  }

  function fmtPlayClock(sec) {
    sec = Math.max(0, Math.floor(Number(sec) || 0));
    return tv.fmtDur(sec) || '0:00';
  }

  function bitsUnread(dec) {
    try {
      if (!dec || !dec.bits) return 0;
      var bits = dec.bits;
      var left = (bits.byteLength || 0) - ((bits.index || 0) / 8);
      return left > 0 ? left : 0;
    } catch (e) { return 0; }
  }

  function bufferLeftSec(dec, bytesPerSec) {
    if (!bytesPerSec) return 0;
    return bitsUnread(dec) / bytesPerSec;
  }

  function packedAhead() {
    try {
      var vRate = videoByteRate();
      var audioSec = bufferLeftSec(player && player.audio, 24000) + queuedAudio();
      var videoSec = bufferLeftSec(player && player.video, vRate);
      var sec = Math.min(audioSec, videoSec);
      var cap = remainSec();
      if (sec > cap) sec = cap;
      return Math.max(0, sec);
    } catch (e) { return 0; }
  }

  function audioAheadSec() {
    return Math.max(0, bufferLeftSec(player && player.audio, 24000) + queuedAudio());
  }

  function videoAheadSec() {
    return Math.max(0, bufferLeftSec(player && player.video, videoByteRate()));
  }

  var measuredVideoBps = 0;

  function tuneVideoRate() {
    var vBytes = bitsUnread(player && player.video);
    var aSec = bufferLeftSec(player && player.audio, 24000) + queuedAudio();
    if (vBytes < 8000 || aSec < 2) return;
    var implied = vBytes / aSec;
    if (!(implied >= 8000 && implied <= 800000)) return;
    measuredVideoBps = measuredVideoBps ? (measuredVideoBps * 0.8 + implied * 0.2) : implied;
  }

  function videoByteRate() {
    tuneVideoRate();
    if (measuredVideoBps > 0) return measuredVideoBps;
    var kb = 600;
    if (quality >= 720) kb = vbrLow ? 1800 : 3000;
    else if (quality >= 480) kb = vbrLow ? 1100 : 1800;
    else kb = vbrLow ? 400 : 600;
    return (kb * 1000) / 8;
  }

  function outHeight() {
    if (quality >= 720) return 720;
    return quality >= 480 ? 480 : 360;
  }

  function remainSec() {
    if (isLive || !(duration > 0)) return 86400;
    var pos = (paused && pausePos >= 0) ? pausePos : currentPos();
    var left = duration - pos;
    return left > 0 ? left : 0;
  }

  function decoderFill() {
    function fill(dec) {
      try {
        if (!dec || !dec.bits || !dec.bits.bytes || !dec.bits.bytes.length) return 0;
        return bitsUnread(dec) / dec.bits.bytes.length;
      } catch (e) { return 0; }
    }
    var audioFill = fill(player && player.audio);
    var videoFill = fill(player && player.video);
    if (!player || !player.audio || !player.video) return Math.max(audioFill, videoFill);
    return Math.min(audioFill, videoFill);
  }

  function streamSocket() {
    try { return player && player.source && player.source.socket; } catch (e) { return null; }
  }

  // A long pause already uses the buffered reconnect path after 60s.
  // Release only a held VOD transport, never the decoded data or position.
  function releaseIdleVod() {
    if (!paused || !pauseWall || Date.now() - pauseWall < (packedAhead() >= 12 && audioAheadSec() >= 12 ? 61000 : 90000) ||
        !playing || !player || !streamHeld || !stageFrameReady || !(duration > 0) ||
        isLive || ended || streamEnded || prerolling || rebuffering || pipePending ||
        seamPlayer || nextVidBusy || nextNetHold || recoveringStream || !videoStartWall ||
        !(pausePos >= 0) || !(packedAhead() >= 1 && audioAheadSec() >= 1)) return;
    var src = player.source;
    var sock = streamSocket();
    if (!src || !sock || sock.readyState !== 1 || src.__hookGen !== streamGen ||
        !src.__onClose || src.__idleSocket === sock) return;
    disableReconnect();
    src.__idleSocket = sock;
    try { sock.close(1000, 'paused'); }
    catch (e) { src.__idleSocket = null; }
  }

  function sendStreamCtrl(hold, force) {
    hold = !!hold;
    if (nextNetHold && !hold) return;
    if (streamHeld === hold && !force) return;
    var sock = streamSocket();
    if (!sock || sock.readyState !== 1) return;
    try {
      sock.send(JSON.stringify({ type: hold ? 'hold' : 'go' }));
      streamHeld = hold;
    } catch (e) {}
  }

  function nearEnd() {
    if (isLive || !(duration > 0)) return false;
    // Use the heard position. A retained label from the previous play must
    // not make a repeat look finished for its whole running time.
    return audiblePos() >= Math.max(0, duration - 1.5);
  }

  function titleGapSec() {
    if (isLive || !(duration > 0)) return 0;
    var gap = duration - audiblePos();
    return gap > 0 ? gap : 0;
  }

  // The bytes already in hand reach the title, allowing the same slack the
  // clock uses when the label is a little longer than the last sample.
  function tailCoversTitle() {
    var gap = titleGapSec();
    if (!(gap > 2.5)) return true;
    return audioAheadSec() + 2.5 >= gap;
  }

  function titleStillAhead() {
    if (isLive || !(duration > 0)) return false;
    return titleGapSec() > 2.5 && !tailCoversTitle();
  }

  function audioPendingSec() {
    return Math.max(0, bufferLeftSec(player && player.audio, 24000) + queuedAudio());
  }

  function readyToFinish() {
    if (isLive || !streamEnded) return false;
    if (audioPendingSec() >= 0.25) return false;
    if (!(duration > 0)) return true;
    var gap = titleGapSec();
    // A large hole means the encode stopped early. Finishing here skips the
    // rest of the title and starts the repeat countdown.
    if (gap > 2.5 && !forceShortFinish) return false;
    if (gap > 2.5) return true;
    return currentPos() >= duration - 0.2;
  }

  function continueUnfinishedTitle(preferLegacy) {
    if (ended || !playing || isLive) return false;
    if (recoveringStream) return true;
    if (paused) {
      pendingEarlyContinue = true;
      return true;
    }
    var at = streamResumeSec();
    if (duration > 0 && at > duration - 1) at = Math.max(0, duration - 1);
    var same = earlyResumeAt >= 0 && Math.abs(at - earlyResumeAt) < 12;
    var useLegacy = false;
    if (same) {
      if (earlyResumeLegacy) return false;
      useLegacy = true;
      earlyResumeLegacy = true;
    } else if (preferLegacy) {
      useLegacy = true;
      earlyResumeLegacy = true;
    } else {
      earlyResumeLegacy = false;
    }
    earlyResumeAt = at;
    pendingEarlyContinue = false;
    debugPlayback('continue-unfinished', {
      at: at,
      gap: titleGapSec(),
      audioAhead: audioAheadSec(),
      legacy: useLegacy
    });
    recoveringStream = true;
    if (beginSeamlessReconnect(useLegacy, null, false, null, 'unfinished-title')) return true;
    var gen = streamGen;
    var resumeAtSec = at;
    setStatus(resumeAtSec > 1 ? '끊긴 위치부터 다시 받는 중...' : '불러오는 중');
    setTimeout(function () {
      recoveringStream = false;
      if (gen !== streamGen || !playing || ended) return;
      playUrl(playing, resumeAtSec, { skipInfo: true, legacy: useLegacy, keepEarlyResume: true });
    }, 40);
    return true;
  }

  function flushDemuxTail() {
    try {
      var demux = player && player.demuxer;
      var info = demux && demux.pesPacketInfo;
      if (!info || !demux.packetComplete) return;
      var ids = Object.keys(info);
      var i;
      for (i = 0; i < ids.length; i++) {
        var pkt = info[ids[i]];
        if (pkt && pkt.currentLength > 0 && pkt.buffers && pkt.buffers.length) demux.packetComplete(pkt);
      }
    } catch (e) {}
  }

  function disableReconnect() {
    try {
      if (!player || !player.source) return;
      player.source.shouldAttemptReconnect = false;
      player.source.reconnectInterval = 0;
      if (player.source.reconnectTimeoutId) {
        clearTimeout(player.source.reconnectTimeoutId);
        player.source.reconnectTimeoutId = 0;
      }
    } catch (e) {}
  }

  function markStreamEnded() {
    if (isLive || ended) return;
    streamEnded = true;
    disableReconnect();
  }

  function finishPlayback() {
    if (ended || !playing || isLive) return;
    ended = true;
    clear105();
    streamEnded = true;
    prerolling = false;
    rebuffering = false;
    needStreamRestart = false;
    driftSince = 0;
    driftAlerted = false;
    videoLeadSince = 0;
    videoCatching = false;
    paused = true;
    pausePos = duration > 0 ? duration : currentPos();
    disableReconnect();
    holdPlayback();
    paintPlayButton();
    applyChrome();
    showChromeOverlay();
    paintSeekBar();
    setStatus('종료');
    if (repeatEnabled) scheduleRepeatPlayback();
    else if (autoplayNext) scheduleNextPlayback();
  }

  function clearEndTimer() {
    if (repeatTimer) { clearTimeout(repeatTimer); repeatTimer = null; }
    repeatAt = 0;
    endMode = '';
    nextDue = false;
    nextItem = null;
    nextReady = false;
    nextToken += 1;
  }

  function beginRepeatRestart(src) {
    preservedStageFrame = '';
    if (stage) {
      try { stage.width = stage.width; } catch (eClear) {}
    }
    debugPlayback('repeat-restart', { requestedStart: 0, lastPosition: lastPlaybackPos });
    playUrl(src, 0, { skipInfo: false, repeat: true });
  }

  function scheduleRepeatPlayback() {
    if (!repeatEnabled || !playing || isLive) return;
    clearEndTimer();
    endMode = 'repeat';
    if (repeatRunCount >= REPEAT_PLAY_LIMIT) {
      showRepeatAsk();
      return;
    }
    var src = playing;
    repeatAt = Date.now() + 3000;
    setStatus('3초 뒤에 다시 재생합니다');
    repeatTimer = setTimeout(function () {
      repeatTimer = null;
      repeatAt = 0;
      if (!repeatEnabled || !src || playing !== src || !ended) return;
      repeatRunCount += 1;
      beginRepeatRestart(src);
    }, 3000);
  }

  function favsNewest(items) {
    var rows = [];
    for (var i = 0; i < (items || []).length; i++) {
      if (items[i] && items[i].id) rows.push(items[i]);
    }
    return sortFavsBySaved(rows, 'new');
  }

  function nextPlayableItem(rows, currentId) {
    var list = rows || [];
    if (!list.length) return null;
    var start = 0;
    var i;
    for (i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === currentId) { start = i + 1; break; }
    }
    for (i = 0; i < list.length; i++) {
      var it = list[(start + i) % list.length];
      if (!it || !it.id || it.id === currentId) continue;
      if (it.members === true) continue;
      return it;
    }
    return null;
  }

  function fetchNextSubscriptionItem(channelId, currentId, done, offset, currentUploaded) {
    offset = Number(offset) || 0;
    var pageSize = 16;
    currentUploaded = Number(currentUploaded) || 0;
    if (offset > 400 && !currentUploaded) { done(null); return; }
    if (!offset) {
      var cached = subVideoCache[channelId];
      var cachedItems = cached && cached.ok && cached.items ? cached.items : [];
      var cachedCurrentIndex = -1;
      for (var c = 0; c < cachedItems.length; c++) {
        if (cachedItems[c] && cachedItems[c].id === currentId) { cachedCurrentIndex = c; break; }
      }
      if (cachedCurrentIndex >= 0) {
        for (var n = cachedCurrentIndex + 1; n < cachedItems.length; n++) {
          if (cachedItems[n] && cachedItems[n].id && cachedItems[n].members !== true) {
            done(cachedItems[n]);
            return;
          }
        }
        offset = cachedItems.length;
      }
    }
    tv.get('/api/subscriptions/channel?id=' + encodeURIComponent(channelId)
      + '&limit=' + pageSize + '&offset=' + offset + '&quick=1', function (code, data) {
      if (!data || !data.ok || !data.items) { done(null); return; }
      var items = data.items;
      var currentIndex = -1;
      for (var i = 0; i < items.length; i++) {
        if (items[i] && items[i].id === currentId) { currentIndex = i; break; }
      }
      if (currentIndex >= 0) {
        for (var j = currentIndex + 1; j < items.length; j++) {
          if (items[j] && items[j].id && items[j].members !== true) {
            done(items[j]);
            return;
          }
        }
      }
      if (items.length >= pageSize) {
        var oldest = items[items.length - 1];
        var oldestUploaded = Number(oldest && (oldest.uploaded || oldest.ts)) || 0;
        if (currentUploaded && oldestUploaded && oldestUploaded < currentUploaded) {
          done(null);
          return;
        }
        fetchNextSubscriptionItem(channelId, currentId, done, offset + items.length, currentUploaded);
        return;
      }
      done(null);
    }, true);
  }

  // Only prepare a single likely successor near the end of uninterrupted autoplay.
  var preparedNext=null, preparingNext=false, preparedFor=-1;
  function prepareSuccessor() {
    if (!stage || !autoplayNext || repeatEnabled ||
        !playing || !videoStartWall || !stageFrameReady || paused || ended || isLive ||
        prerolling || rebuffering || document.hidden || nextVidBusy || preparingNext ||
        preparedFor===playReq || remainSec()>38 || remainSec()<6 || audioAheadSec()<1 ||
        Date.now()-videoStartWall<6000 || autoRunCount()>=AUTO_NEXT_LIMIT) return;
    var generation=playReq, src=playing, channel=watchSubChannel();
    preparedFor=generation;
    preparingNext=true;
    fetchNextPlaybackItem(function(item){
      preparingNext=false;
      if (!stillPlay(generation) || playing!==src || channel!==watchSubChannel() ||
          !autoplayNext || repeatEnabled || ended || paused || !item || item.members ||
          !/^[A-Za-z0-9_-]{11}$/.test(item.id||'')) return;
      preparedNext={seq:generation,channel:channel,item:item,until:Date.now()+90000};
      // Only remember playlist metadata. Resolve the stream on actual playback.
    });
  }

  function fetchNextPlaybackItem(done) {
    var queued100=typeof tools100!=='undefined'&&tools100&&tools100.next();
    if(queued100){done(queued100);return;}
    if (preparedNext && preparedNext.seq===playReq && preparedNext.channel===watchSubChannel() && preparedNext.until>Date.now()) {
      done(preparedNext.item);
      return;
    }
    var active = fetchNextPlaybackItem.pending;
    var channel83 = watchSubChannel();
    if (active && active.seq === playReq && active.ch === channel83 && Date.now()-active.at<5000) {
      active.callbacks.push(done);
      return;
    }
    active = fetchNextPlaybackItem.pending = {seq:playReq,ch:channel83,at:Date.now(),callbacks:[done]};
    done = function(item) {
      if (fetchNextPlaybackItem.pending === active) fetchNextPlaybackItem.pending = null;
      var callbacks = active.callbacks.splice(0);
      for (var j=0;j<callbacks.length;j++) callbacks[j](item);
    };
    var currentId = qsVal('v') || (watchItem && watchItem.id) || '';
    var sameItem = !!(watchItem && watchItem.id === currentId);
    var subChannelId = watchSubChannel();
    var videoChannelId = sameItem ? watchItem.channel_id : '';
    if (subChannelId && (!videoChannelId || videoChannelId === subChannelId)) {
      subPriority++;
      fetchNextSubscriptionItem(subChannelId, currentId, function (item) {
        if (subPriority > 0) subPriority--;
        done(item);
      }, 0, sameItem ? watchItem.uploaded : 0);
      return;
    }
    tv.get('/api/youtube/suggest?id=' + encodeURIComponent(currentId) + '&pick=next', function (code, data) {
      done(nextPlayableItem((data && data.ok && data.items) || [], currentId));
    }, true);
  }

  function nextItemKeepsSubscriptionOrigin(item) {
    var currentId = qsVal('v') || (watchItem && watchItem.id) || '';
    var subChannelId = watchSubChannel();
    var videoChannelId = (watchItem && watchItem.id === currentId) ? watchItem.channel_id : '';
    return !!(subChannelId && item && item.channel_id === subChannelId
      && (!videoChannelId || videoChannelId === subChannelId));
  }

  function nextFavItem(items, currentId) {
    var rows = favsNewest(items);
    if (rows.length < 2) return null;
    return nextPlayableItem(rows, currentId);
  }

  function paintFavResult(seq, data) {
    if (!stillReq(seq) || currentFeed !== 'favs') return;
    var ok = !!(data && data.ok);
    var items = (ok && data.items) || [];
    var i;
    for (i = 0; i < items.length; i++) {
      if (items[i] && items[i].id) favIds[items[i].id] = items[i];
    }
    paintWatchStar();
    libRaw = mergeHeldFavs(items);
    applyLibView(ok ? '즐겨찾기가 없습니다' : '즐겨찾기를 불러오지 못했습니다');
    if (ok && libRaw.length) rememberFeedSnap('favs');
    else if (ok) delete feedSnap.favs;
  }

  function refreshFavCache(seq, keptY) {
    fastList('/api/favorites', function (code, data) {
      if (!stillReq(seq) || currentFeed !== 'favs') return;
      setFeedSpin(false);
      if (!(data && data.ok)) return;
      favCacheItem = { data: data, at: Date.now() };
      paintFavResult(seq, data);
      if (keptY) restoreListScroll(keptY);
    });
  }

  function showWatchFavs(opts) {
    opts = opts || {};
    if (!list) return;
    var seq = opts.keepSeq ? reqSeq : beginReq();
    hideSearchHist();
    hideSearchBack();
    setChip('favs');
    showWatchFilters();
    showSubsRail(false);
    resetPager('favs');
    pager.more = false;
    paintMoreBar();
    if (opts.fresh) favHeldOff = {};
    var held = favSnap();
    var keptY = 0;
    if (held) {
      libRaw = mergeHeldFavs(held.items);
      lastItems = libRaw.slice();
      pager.offset = libRaw.length;
      pager.more = false;
      applyLibView('즐겨찾기가 없습니다');
      keptY = listScrollY();
      setFeedSpin(true);
      refreshFavCache(seq, keptY);
      return;
    }
    setFeedSpin(false);
    renderSkeleton();
    fastList('/api/favorites', function (code, data) {
      if (!stillReq(seq) || currentFeed !== 'favs') return;
      setFeedSpin(false);
      if (data && data.ok) favCacheItem = { data: data, at: Date.now() };
      paintFavResult(seq, data);
    });
  }

  function autoRunCount() {
    try { return parseInt(sessionStorage.getItem('tv_auto_run') || '0', 10) || 0; }
    catch (e) { return 0; }
  }

  function setAutoRunCount(n) {
    try { sessionStorage.setItem('tv_auto_run', String(Math.max(0, n || 0))); } catch (e) {}
  }

  function hideAutoAsk() {
    var el = $('autoAsk');
    if (el) el.className = 'auto-ask';
  }

  function showAutoAsk() {
    var el = $('autoAsk');
    if (!el) {
      el = document.createElement('div');
      el.id = 'autoAsk';
      el.className = 'auto-ask';
      el.innerHTML = '<div class="auto-ask-box"><h2>다음 영상을 재생할까요?</h2><p>자동으로 ' + AUTO_NEXT_LIMIT + '개 영상을 재생했습니다.</p><div class="auto-ask-actions"><button type="button" class="btn btn-gray" id="autoAskNo">그만</button><button type="button" class="btn btn-red" id="autoAskYes">재생</button></div></div>';
      document.body.appendChild(el);
      $('autoAskYes').onclick = function () {
        hideAutoAsk();
        if (!nextItem) { setStatus('종료'); return; }
        startNextVideo(true);
      };
      $('autoAskNo').onclick = function () {
        hideAutoAsk();
        nextItem = null;
        nextDue = false;
        setStatus('종료');
      };
    }
    el.className = 'auto-ask on';
    setStatus('다음 영상을 재생할까요?');
  }

  function hideRepeatAsk() {
    repeatAskOpen = false;
    var el = $('repeatAsk');
    if (el) el.className = 'auto-ask';
  }

  function showRepeatAsk() {
    repeatHeld = false;
    repeatAskOpen = true;
    var el = $('repeatAsk');
    if (!el) {
      el = document.createElement('div');
      el.id = 'repeatAsk';
      el.className = 'auto-ask';
      el.innerHTML = '<div class="auto-ask-box"><h2>계속 반복 재생할까요?</h2><p>이 영상을 ' + REPEAT_PLAY_LIMIT + '번 반복 재생했습니다.</p><div class="auto-ask-actions"><button type="button" class="btn btn-gray" id="repeatAskNo">취소</button><button type="button" class="btn btn-red" id="repeatAskYes">계속 재생</button></div></div>';
      document.body.appendChild(el);
      $('repeatAskYes').onclick = function () {
        var src = playing;
        hideRepeatAsk();
        repeatHeld = false;
        repeatRunCount = 1;
        if (!repeatEnabled || !src) { setStatus('일시정지'); return; }
        beginRepeatRestart(src);
        showChromeOverlay();
      };
      $('repeatAskNo').onclick = function () {
        hideRepeatAsk();
        repeatHeld = true;
        setStatus('일시정지');
        showChromeOverlay();
      };
    }
    el.className = 'auto-ask on';
    setStatus('계속 반복 재생할까요?');
    showChromeOverlay();
  }

  function startNextVideo(confirmed) {
    nextDue = false;
    if (repeatEnabled || !autoplayNext || !ended || !nextItem) {
      if (ended && !repeatEnabled) setStatus('종료');
      return;
    }
    var item = nextItem;
    nextItem = null;
    if (item.members === true) {
      setStatus('종료');
      return;
    }
    var keepSubscriptionOrigin = nextItemKeepsSubscriptionOrigin(item);
    goWatch(item.id, item.url, {
      keepFrom: true,
      clearOrigin: !keepSubscriptionOrigin,
      auto: true,
      resetRun: !!confirmed,
      members: !!item.members,
      channelId: item.channel_id || '',
      channelName: item.uploader || item.channel || '',
      title: item.title || '',
      uploaded: item.uploaded || item.ts || 0,
      thumbnail: item.thumbnail || '',
      duration: item.duration || 0,
      views: item.views || 0
    });
  }

  function scheduleNextPlayback() {
    if (repeatEnabled || !autoplayNext || !playing || isLive) return;
    clearEndTimer();
    endMode = 'next';
    var src = playing;
    var token = nextToken;
    var limited = autoRunCount() >= AUTO_NEXT_LIMIT;
    if (!limited) {
      repeatAt = Date.now() + 3000;
      setStatus('3초 뒤에 다음 영상을 재생합니다');
    } else {
      setStatus('다음 영상을 확인하는 중...');
    }
    function gotNext(item) {
      if (token !== nextToken) return;
      nextReady = true;
      nextItem = item || null;
      if (limited) {
        if (!nextItem) { setStatus('종료'); return; }
        showAutoAsk();
        return;
      }
      if (nextDue) startNextVideo(false);
    }
    fetchNextPlaybackItem(gotNext);
    if (limited) return;
    repeatTimer = setTimeout(function () {
      repeatTimer = null;
      repeatAt = 0;
      if (repeatEnabled || !autoplayNext || !src || playing !== src || !ended) return;
      if (!nextReady) {
        nextDue = true;
        setStatus('다음 영상을 불러오는 중...');
        return;
      }
      startNextVideo(false);
    }, 3000);
  }

  function applyStreamHold() {
    tune83();
    if (nextNetHold) {
      sendStreamCtrl(true);
      return;
    }
    if (ended || !player || isLive) {
      if (isLive) sendStreamCtrl(false);
      return;
    }
    if (seamPlayer) {
      sendStreamCtrl(true);
      return;
    }
    var fill = decoderFill();
    var ahead = packedAhead();
    var q = queuedAudio();
    var audioAhead = audioAheadSec();
    var videoAhead = videoAheadSec();
    var remain = remainSec();
    var audioUse = byteUse(player.audio);
    var videoUse = byteUse(player.video);
    var bytesTight = audioUse >= 0.45 || videoUse >= 0.45;
    var quiet = lastNetGrowthAt > 0 && Date.now() - lastNetGrowthAt > 800;
    // Start pulling again while most of the target is still left. A 5s floor
    // lets the speaker queue hit zero before the server is sending again.
    var refillBelow = Math.max(8, bufTarget - 4);
    if (!paused && (audioAhead < refillBelow || videoAhead < 1)) {
      sendStreamCtrl(false, quiet);
      return;
    }
    var wantHold = false;
    if (paused) {
      if (ahead >= bufTarget || ahead >= remain - 0.2 || bytesTight) wantHold = true;
    } else if (audioAhead >= bufTarget) {
      wantHold = true;
    } else if (ahead >= bufTarget && q > 0.6) {
      wantHold = true;
    }
    if (wantHold) {
      sendStreamCtrl(true);
      return;
    }
    if (paused) {
      if (fill <= 0.42 && ahead < bufTarget - 2 && ahead < remain - 0.8) sendStreamCtrl(false);
      return;
    }
    if (ahead < bufTarget - 2) sendStreamCtrl(false, quiet);
  }

  function shouldRestartFromSound(heard, vt) {
    if (ended || streamEnded || paused || prerolling || rebuffering || isLive || !videoStartWall) return false;
    if (Date.now() - videoStartWall < 4000) return false;
    if (Date.now() - lastSyncRestart < 12000) return false;
    if (!(heard > 0) || !isFinite(vt)) return false;
    var behind = heard - vt;
    if (Math.abs(behind) < 0.2) return false;
    var audioAhead = audioAheadSec();
    var videoAhead = videoAheadSec();
    var packed = packedAhead();
    var queued = queuedAudio();
    if (audioAhead > 0.7 || videoAhead > 0.7 || packed > 1.0 || queued > 0.5) return false;
    if (behind > 0.7 && videoFail >= 8 && packed > 0.25 && packed < 1.0) return true;
    if (behind > 1.5 && videoFail >= 4 && packed < 0.8) return true;
    return false;
  }

  function restartFromSound(force) {
    if (ended || streamEnded || paused || !playing || isLive || soundResyncing) return;
    if (Date.now() - lastSyncRestart < 12000) return;
    var src = playing;
    var sec = currentPos();
    if (!(sec >= 0) || !src) return;
    var audioAhead = audioAheadSec();
    var videoAhead = videoAheadSec();
    var packed = packedAhead();
    var queued = queuedAudio();
    if (!force && (audioAhead > 1.0 || videoAhead > 1.0 || packed > 2.0 || queued > 0.8)) {
      debugPlayback('restartFromSound-skip-buffer-present', {
        position: sec,
        heard: playingSoundTime({ fallback: false }),
        videoTime: player && player.video ? player.video.currentTime : -1,
        videoFail: videoFail,
        packedAhead: packed,
        audioAhead: audioAhead,
        videoAhead: videoAhead,
        queuedAudio: queued
      });
      return;
    }
    debugPlayback('restartFromSound', {
      position: sec,
      heard: playingSoundTime({ fallback: false }),
      videoTime: player && player.video ? player.video.currentTime : -1,
      videoFail: videoFail,
      packedAhead: packed,
      audioAhead: audioAhead,
      videoAhead: videoAhead,
      queuedAudio: queued
    });
    lastSyncRestart = Date.now();
    soundResyncing = true;
    needStreamRestart = false;
    videoFail = 0;
    playUrl(src, sec);
  }

  function bufferedAhead() {
    return packedAhead();
  }

  function byteUse(dec) {
    try {
      var bits = dec && dec.bits;
      if (!bits || !bits.bytes || !bits.bytes.length) return 0;
      var unread = bits.byteLength - ((bits.index || 0) >> 3);
      if (unread < 0) unread = 0;
      return unread / bits.bytes.length;
    } catch (e) { return 0; }
  }

  function hardenBits(dec, historyBytes) {
    if (!dec || !dec.bits || dec.bits.__keep) return;
    var bits = dec.bits;
    bits.__keep = true;
    bits.evict = function (incoming) {
      var consumed = this.index >> 3;
      if (historyBytes && !isLive) {
        if (incoming && this.byteLength + incoming <= this.bytes.length) return;
        var spare = Math.max(0, this.bytes.length - (this.byteLength-consumed) - (incoming || 0));
        consumed -= Math.min(consumed, historyBytes, spare);
        if (!consumed) return;
      }
      // A full buffer still holds audio or video we have not played.
      // Discarding it is what freezes the picture and forces a reload.
      if (consumed > 0 && this.byteLength > consumed) {
        if (this.bytes.copyWithin) this.bytes.copyWithin(0, consumed, this.byteLength);
        else this.bytes.set(this.bytes.subarray(consumed, this.byteLength), 0);
        this.byteLength -= consumed;
        this.index -= consumed << 3;
        return;
      }
      if (this.index === (this.byteLength << 3)) {
        this.byteLength = 0;
        this.index = 0;
      }
    };
    bits.appendSingleBuffer = function (buf) {
      buf = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
      this.evict(buf.length);
      var room = this.bytes.length - this.byteLength;
      if (room < buf.length && this.resize) {
        var need = this.byteLength + buf.length;
        this.resize(Math.max(need, this.bytes.length * 2));
        room = this.bytes.length - this.byteLength;
      }
      if (room < buf.length) {
        // Clearing this side only skips seconds of picture or sound while the
        // other side and both clocks keep going, so they drift apart by that gap.
        sendStreamCtrl(true);
        needStreamRestart = true;
        return;
      }
      overflowFails = 0;
      this.bytes.set(buf, this.byteLength);
      this.byteLength += buf.length;
    };
  }

  function showSeekBuf(fromSec, aheadSec) {
    var buf = $('seekBuf');
    if (!buf || !duration) return;
    fromSec = Number(fromSec) || 0;
    aheadSec = Number(aheadSec) || 0;
    if (fromSec < 0) fromSec = 0;
    if (aheadSec < 0) aheadSec = 0;
    if (fromSec > duration) fromSec = duration;
    if (fromSec + aheadSec > duration) aheadSec = duration - fromSec;
    buf.style.left = ((fromSec / duration) * 100) + '%';
    buf.style.width = ((aheadSec / duration) * 100) + '%';
  }

  function paintSeekBar() {
    if (seeking) return;
    var seek = $('seek');
    var wrap = $('seekWrap');
    if (!seek) return;
    if (isLive) {
      if (wrap) wrap.style.display = 'none';
      seek.style.display = 'none';
      seek.disabled = true;
      if ($('seekKnob')) $('seekKnob').style.display = 'none';
      bufEnd = 0;
      return;
    }
    if (wrap) wrap.style.display = 'block';
    seek.style.display = 'block';
    if (!duration) {
      seek.disabled = false;
      seek.min = '0';
      seek.max = '1000';
      var pendingRatio = pendingSeekRatio == null ? 0 : pendingSeekRatio;
      seek.value = String(Math.round(pendingRatio * 1000));
      if ($('seekPlay')) $('seekPlay').style.width = (pendingRatio * 100) + '%';
      if ($('seekBuf')) {
        $('seekBuf').style.left = (pendingRatio * 100) + '%';
        $('seekBuf').style.width = '0%';
      }
      if ($('seekKnob')) {
        $('seekKnob').style.display = '';
        $('seekKnob').style.left = (pendingRatio * 100) + '%';
      }
      return;
    }
    seek.disabled = false;
    if ($('seekKnob')) $('seekKnob').style.display = '';
    var pos = currentPos();
    if (pos < 0) pos = 0;
    if (pos > duration) pos = duration;
    seek.max = duration;
    seek.value = String(pos);
    var ahead = packedAhead();
    if (ahead > duration - pos) ahead = Math.max(0, duration - pos);
    var playPct = pos / duration;
    if ($('seekPlay')) $('seekPlay').style.width = (playPct * 100) + '%';
    showSeekBuf(pos, ahead);
    if ($('seekKnob')) $('seekKnob').style.left = (playPct * 100) + '%';
    var clock = fmtPlayClock(pos) + ' / ' + fmtPlayClock(duration);
    if (paused && ahead >= 0.5) clock += ' · +' + Math.round(ahead) + '초';
    if ($('npTime')) $('npTime').textContent = clock;
  }

  function stop(keepBox) {
    qualityNotice('');
    if (qualityPrep) cancelQualityPrep();
    cancelSeam();
    streamGen += 1;
    pipeTok += 1;
    pipePending = false;
    if (relatedTimer) { clearTimeout(relatedTimer); relatedTimer = null; }
    if (player) { try { player.destroy(); } catch (e) {} player = null; }
    if (na) {
      try { na.pause(); na.removeAttribute('src'); na.load(); } catch (e) {}
    }
    if (syncTimer) { clearInterval(syncTimer); syncTimer = null; }
    clearResumeSync();
    if (forceTimer) { clearTimeout(forceTimer); forceTimer = null; }
    if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
    if (audioTimer) { clearInterval(audioTimer); audioTimer = null; }
    if (seekDebounce) { clearTimeout(seekDebounce); seekDebounce = null; }
    clearEndTimer();
    endCoastFrom = 0;
    endCoastPos = 0;
    earlyResumeAt = -1;
    earlyResumeLegacy = false;
    pendingEarlyContinue = false;
    forceShortFinish = false;
    updateRepeatButton();
    playing = null;
    clear105();
    clearSilentClock();
    paused = false;
    pauseWall = 0;
    pausePos = -1;
    pauseHeard = 0;
    lastHeard = 0;
    resumeHeard = 0;
    resumePending = false;
    startupPauseHeld = false;
    pauseUnread = -1;
    pauseNet0 = -1;
    resumeAt = 0;
    streamHeld = false;
    needStreamRestart = false;
    overflowFails = 0;
    videoFail = 0;
    prerolling = false;
    prerollAt = 0;
    if (prerollTimer) { clearTimeout(prerollTimer); prerollTimer = null; }
    rebuffering = false;
    ended = false;
    streamEnded = false;
    stageFrameReady = false;
    stagePrerollReady = false;
    updateStageLoader('');
    if ($('loadingCurtain')) $('loadingCurtain').className = 'loading-curtain';
    bufEnd = 0;
    measuredVideoBps = 0;
    paintPlayButton();
    if (!keepBox) {
      fsOn = false;
      feedLayerMode = 'flow';
      feedLayerLayout = false;
      if (feedHost) {
        feedHost.className = 'feed-host feed-host-flow';
        feedHost.style.transition = '';
        feedHost.style.transform = '';
        feedHost.style.bottom = '';
      }
      document.body.className = '';
      if ($('playerBox')) $('playerBox').className = 'player-box';
      paintFsButton();
    } else {
      applyChrome();
    }
  }

  function captureStageFrame() {
    if (!stage || !stage.width || !stage.height || !videoStartWall) return '';
    try { return stage.toDataURL('image/png'); }
    catch (e) { return ''; }
  }

  function restoreStageFrame() {
    var frame = $('stageFrame');
    if (!frame || !preservedStageFrame) return;
    frame.src = preservedStageFrame;
    frame.className = 'stage-frame on';
  }

  function blankStage() {
    preservedStageFrame = '';
    var frame = $('stageFrame');
    if (frame) {
      frame.className = 'stage-frame';
      try { frame.removeAttribute('src'); } catch (e) {}
    }
    if (!stage) return;
    var w = stage.width || 640;
    var h = stage.height || 360;
    if (w < 2) w = 640;
    if (h < 2) h = 360;
    try {
      stage.width = w + 1;
      stage.width = w;
      stage.height = h;
      var ctx = stage.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, stage.width, stage.height);
      }
    } catch (e2) {}
  }

  function revealMembersStage() {
    blankStage();
    if ($('stageLoadingBg')) $('stageLoadingBg').className = 'stage-loading-bg on';
    if ($('loadingCurtain')) $('loadingCurtain').className = 'loading-curtain';
    document.body.classList.remove('watch-loading');
  }

  function sameWatch(src) {
    if (!src) return false;
    if (playing && playing === src) return true;
    if (watchItem && watchItem.url && watchItem.url === src) return true;
    if (watchItem && watchItem.id && src.indexOf(watchItem.id) >= 0) return true;
    return false;
  }

  function fmtCount(n) {
    n = parseInt(n, 10);
    if (!isFinite(n) || n < 0) return '';
    if (n >= 100000000) return (n / 100000000).toFixed(1).replace(/\.0$/, '') + '억';
    if (n >= 10000) return Math.round(n / 10000) + '만';
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + '천';
    return String(n);
  }

  function paintWatchMeta(info) {
    var el = $('watchMeta');
    if (!el) return;
    if (!info) {
      el.textContent = '';
      return;
    }
    var parts = [];
    var views = tv.fmtViews(info.views);
    if (views) parts.push('조회수 ' + views);
    var ago = tv.fmtAgo(info.uploaded);
    if (ago) parts.push(ago);
    if (info.comments != null && info.comments !== '') {
      var comments = fmtCount(info.comments);
      if (comments !== '') parts.push('댓글 ' + comments);
    }
    el.textContent = parts.join(' · ');
  }

  function showMembersList(seq) {
    if (currentFeed === 'search' || currentFeed === 'subs' || currentFeed === 'history' || (currentFeed === 'favs' && !watchFromFavs())) return;
    if (watchKeepsSubList()) return;
    if (watchFromFavs() && currentFeed !== 'related' && currentFeed !== 'suggest' && currentFeed !== 'history') {
      showWatchFavs({ keepSeq: true });
      return;
    }
    if (currentFeed === 'related') {
      if (watchChannel && watchChannel.channel_id && watchItem) {
        showRelatedLoading();
        loadRelated(watchItem.id, watchItem.title || '', seq);
        return;
      }
      setChip('related');
      showWatchFilters();
      showSubsRail(false);
      resetPager('related');
      if ($('relH')) $('relH').textContent = '이 채널의 다른 영상';
      if (list) list.innerHTML = '<div class="notice">채널 정보를 찾지 못해 목록을 불러오지 못했습니다</div>';
      return;
    }
    if (watchItem && watchItem.id) {
      showSuggestLoading();
      loadSuggest(watchItem.id, seq);
      return;
    }
    setChip('suggest');
    showWatchFilters();
    showSubsRail(false);
    ensureSuggestSort();
    if ($('relH')) $('relH').textContent = '추천 영상';
    if (list) list.innerHTML = '<div class="notice">추천 영상을 불러오지 못했습니다</div>';
  }

  // The list already knows this video is members-only. Do not ask /api/media/info or open a stream.
  function showMembersWatch(src, hint, opts) {
    hint = hint || {};
    opts = opts || {};
    clearStartupLoadWatch();
    discardReads('/api/media/info?');
    discardReads('/api/youtube/comments?');
    releaseNextNetHold();
    var id = hint.id || videoIdFromSrc(src) || '';
    if (membersShownId && membersShownId === id && watchItem && watchItem.id === id) {
      revealMembersStage();
      setStatus('회원전용 영상입니다');
      paintPlayButton();
      return;
    }
    membersShownId = id;
    watchDetailLoading = false;
    beginPlay();
    var listSeq = opts.keepSeq ? reqSeq : beginReq();
    hideRepeatAsk();
    hideAutoAsk();
    if (otherVideo(src || (id ? ('https://www.youtube.com/watch?v=' + id) : ''))) disarmRepeat();
    else {
      repeatRunCount = 0;
      repeatHeld = false;
    }
    stop(true);
    playing = src || (id ? ('https://www.youtube.com/watch?v=' + id) : '');
    paused = true;
    ended = false;
    isLive = false;
    duration = 0;
    durationSource = '';
    videoStartWall = 0;
    videoAr = 16 / 9;
    startAt = 0;
    var bootFs = false;
    if (keepFsOnBoot) {
      keepFsOnBoot = false;
      fsOn = true;
      bootFs = true;
    }
    applyChrome();
    revealMembersStage();
    if (bootFs) {
      setTimeout(fitStage, 0);
      setTimeout(fitStage, 80);
    }
    paintPlayButton();
    paintSeekBar();
    var title = hint.title || '회원전용 영상입니다';
    if ($('npTitle')) $('npTitle').textContent = title;
    if ($('watchH')) $('watchH').textContent = title;
    setStatus('회원전용 영상입니다');
    watchItem = {
      id: id,
      title: hint.title || '',
      url: playing,
      thumbnail: hint.thumbnail || (id ? ('https://i.ytimg.com/vi/' + id + '/mqdefault.jpg') : ''),
      duration: hint.duration || 0,
      uploader: hint.name || '',
      views: hint.views || 0,
      channel_id: hint.channel_id || '',
      avatar: '',
      uploaded: hint.uploaded || 0,
      members: true
    };
    watchChannel = {
      channel_id: hint.channel_id || '',
      name: hint.name || '',
      uploader: hint.name || '',
      thumbnail: '',
      avatar: ''
    };
    paintWatchMeta({ views: hint.views || 0, uploaded: hint.uploaded || 0 });
    invalidateCommentReads();
    commentsId = '';
    commentsLoading = false;
    if ($('commentsList')) $('commentsList').innerHTML = '';
    if ($('commentsPreviewText')) $('commentsPreviewText').textContent = '';
    if ($('commentsBox')) $('commentsBox').style.display = 'none';
    var membersPanel = $('commentsPanel');
    if (membersPanel) membersPanel.hidden = true;
    if ($('chName')) $('chName').textContent = watchChannel.name || '';
    rememberAvatars([watchChannel]);
    paintWatchStar();
    paintSubBtn();
    paintFeedSub();
    if (id) {
      historyAdd({
        id: id,
        channel_id: hint.channel_id || '',
        title: hint.title || '',
        url: playing,
        thumbnail: watchItem.thumbnail,
        duration: hint.duration || 0,
        uploader: hint.name || ''
      });
    }
    if (opts.keepList) markPlayingCards();
    else showMembersList(listSeq);
  }

  function showWatchDetailLoading(src) {
    discardReads('/api/media/info?');
    watchDetailLoading = true;
    var id = videoIdFromSrc(src) || '';
    if ($('npTitle')) $('npTitle').textContent = '불러오는 중...';
    if ($('watchH')) $('watchH').textContent = '불러오는 중...';
    paintWatchMeta(null);
    if ($('chName')) { $('chName').disabled=true; $('chName').textContent = '불러오는 중...'; }
    if ($('chAv')) $('chAv').disabled=true;
    if ($('chAv')) {
      $('chAv').innerHTML = '';
      $('chAv').setAttribute('data-chid', '');
      $('chAv').setAttribute('data-chname', '');
    }
    var row = $('chRow');
    if (row) row.style.display = 'table';
    var btn = $('btnSub');
    if (btn) {
      btn.className = 'sub-btn';
      btn.textContent = '구독';
      btn.disabled = true;
    }
    var star = $('btnFavWatch');
    if (star) {
      star.setAttribute('data-star', id);
      paintStarEl(star, !!(id && favIds[id]));
    }
    resetComments(id, 'youtube');
  }

  function resumeRelated88(src, info) {
    var pending = pendingRelated88;
    if (!pending || pending.src !== src) return;
    pendingRelated88 = null;
    if (!stillReq(pending.seq) || currentFeed !== 'related' || playing !== src) return;
    if (info && info.channel_id) loadRelated(info.id, info.title, pending.seq);
    else paintRelatedResult('', null, pending.seq);
  }

  function fillWatchDetail(src, info) {
    if(typeof tools100!=='undefined'&&tools100)tools100.detail(src,info);
    watchDetailLoading = false;
    $('npTitle').textContent = info.title || src;
    paintSeekBar();
    historyAdd({ id: info.id, channel_id: info.channel_id || '', title: info.title, url: info.pageUrl || src, thumbnail: info.thumbnail, duration: duration, uploader: info.uploader, views: info.views || 0 });
    if ($('watchH')) $('watchH').textContent = info.title || '재생';
    paintWatchMeta(info);
    if (info.id) rememberWatch(info.id, info.pageUrl || src);
    watchItem = {
      id: info.id,
      title: info.title,
      url: info.pageUrl || src,
      thumbnail: info.thumbnail,
      duration: info.duration,
      uploader: info.uploader,
      views: info.views || 0,
      channel_id: info.channel_id || '',
      avatar: info.avatar || '',
      uploaded: info.uploaded || 0,
      comments: info.comments == null ? null : info.comments
    };
    watchChannel = {
      channel_id: info.channel_id || '',
      name: info.channel || info.uploader || '',
      uploader: info.uploader || '',
      thumbnail: info.avatar || info.thumbnail || '',
      avatar: info.avatar || ''
    };
    resumeRelated88(src, info);
    resetComments(info.id || videoIdFromSrc(src), info.type);
    if ($('chName')) $('chName').textContent = watchChannel.name || watchChannel.channel_id || '';
    rememberAvatars([watchChannel]);
    paintWatchStar();
    paintSubBtn();
    paintFeedSub();
    updateStageLoader(st ? st.textContent : '');
  }

  function keepStreamOnInfoLoss(code, src, info) {
    return (code === 0 || code === 502 || code === 503 || code === 504) &&
      !(info && info.ok === false) && playing === src && !!player && !!player.source &&
      player.source.__hookGen === streamGen && !!player.source.__tvMetaSeen && !ended;
  }

  function pausePrefetch93() {
    // Keep any passive request now serving the visible channel or list.
    if (subsWarmXhr && !subsWarmPaint && subsWarmId !== selectedCh) {
      forgetLive(subsWarmXhr);
      subsWarmXhr = null;
      subsWarmId = '';
      subsWarmGen++;
    }
    if (watchPrefetchXhr && !listWaiting()) abortWatchListPrefetch();
  }

  var restore100=null;
  function playUrl(src, seek, opts) {
    opts = opts || {};
    attemptedPlaySrc = src || '';
    attemptedPlayAt = seek || 0;
    var keepList = !!opts.keepList;
    var firstSuggest = '', firstFavs = false;
    var sameSrc = playing === src;
    var skipInfo = !!opts.skipInfo && duration > 0 && durationSource === src && sameWatch(src);
    if (!sameSrc && !skipInfo) showWatchDetailLoading(src);
    if (!sameSrc && !skipInfo) {
      prioritizeList88(currentFeed === 'subs' ? selectedCh : '');
      abortWatchListPrefetch();
    }
    var membersKnown = membersHintFor(videoIdFromSrc(src));
    if (membersKnown) {
      pipePending = false;
      clearStartupLoadWatch();
      showMembersWatch(src, membersKnown, { keepList: keepList });
      warmOtherChannels();
      return;
    }
    if (!opts.recovery) armStartupLoadWatch();
    membersShownId = '';
    var useLegacy = !!opts.legacy;
    if (!opts.repeat) hideRepeatAsk();
    if (!opts.repeat && otherVideo(src)) disarmRepeat();
    else if (!sameSrc && !opts.repeat) {
      repeatRunCount = 0;
      repeatHeld = false;
    }
    pendingSeekRatio = null;
    if (!opts.recovery) prerollRecoveryCount = 0;
    if (!opts.recovery || !attempt83) begin83(opts.selected83);
    if (!sameSrc) {
      if(typeof tools100!=='undefined'&&tools100)tools100.detail(src,{});
      thumbs83 = []; thumbAt83 = -10;
      qualityMemo83 = {};
      if ($('thumbImg83')) $('thumbImg83').removeAttribute('src');
    }
    preview83(null);
    var playSeq = beginPlay();
    preparedNext=null;
    var isSeek93 = sameSrc && skipInfo && opts.manualSeek93;
    if(!opts.recovery){
      if(isSeek93 && !prerolling && stageFrameReady)restore100={src:src,at:currentPos(),paused:paused};
      else if(!isSeek93||!sameSrc)restore100=null;
      if(attempt83)attempt83.kind100=isSeek93?'시크':opts.quality100?'화질':'시작';
    }
    if (isSeek93) pausePrefetch93();
    var listSeq = isSeek93 ? reqSeq : beginReq();
    var keepPaused = !!opts.keepPaused;
    preservedStageFrame = '';
    var keepEarlyResume = !!opts.keepEarlyResume;
    var savedEarlyAt = earlyResumeAt;
    var savedEarlyLegacy = earlyResumeLegacy;
    wakeAudio();
    stop(true);
    pipePending = true;
    if (keepEarlyResume) {
      earlyResumeAt = savedEarlyAt;
      earlyResumeLegacy = savedEarlyLegacy;
    }
    playing = src;
    if (!sameSrc && !skipInfo) warmOtherChannels();
    startAt = seek || 0;
    lastPlaybackPos = startAt;
    bufEnd = startAt;
    if (durationSource !== src) {
      duration = 0;
      durationSource = '';
      isLive = false;
    }
    paintSeekBar();
    showSeekBuf(startAt, 0);
    if (keepPaused) {
      paused = true;
      pausePos = startAt;
      freezeStartupLoadWatch();
    } else {
      paused = false;
      pausePos = -1;
    }
    paintPlayButton();
    syncStageCover();
    if (!skipInfo) {
      if ($('stageLoadingBg')) $('stageLoadingBg').className = 'stage-loading-bg on';
      setStatus(startAt > 2 ? '지정한 위치로 이동 중...' : '불러오는 중');
      if (!sameSrc) {
        lastSavedWatchPos = -1;
        applyWatchPreview(src);
      }
    }
    var bootFs = false;
    if (keepFsOnBoot) {
      keepFsOnBoot = false;
      fsOn = true;
      bootFs = true;
    }
    applyChrome();
    if (bootFs) {
      setTimeout(fitStage, 0);
      setTimeout(fitStage, 80);
    }
    syncChromeAfterPlay();
    $('npFps').textContent = outHeight() + 'p · ' + fps + 'fps · 0 FPS';
    if (skipInfo) {
      watchDetailLoading = false;
      setStatus('불러오는 중');
      paintSeekBar();
      streamRetry = 0;
      var tok = ++pipeTok;
      var src0 = src;
      var at0 = startAt;
      setTimeout(function () {
        if (tok !== pipeTok || playing !== src0) return;
        startAt = at0;
        pipeLegacy = useLegacy;
        startPipes(src0);
        if (isSeek93) warmOtherChannels();
      }, 0);
      return;
    }
    stage.width = 640;
    stage.height = 360;
    videoAr = 16 / 9;
    streamRetry = 0;
    // Open the stream now. Title and comments still arrive on this request.
    // ffmpeg starts only after the shared resolve has URLs.
    tv.get('/api/media/info?url=' + encodeURIComponent(src) + '&quality=' + quality, function (code, info) {
      if (!stillPlay(playSeq)) {
        if (playing === src && info && info.ok) fillWatchDetail(src, info);
        return;
      }
      if (code === 401) {
        var pinAt = startAt;
        stop(true);
        soundResyncing = false;
        clearStartupLoadWatch();
        releaseNextNetHold();
        setStatus('PIN이 필요합니다');
        tv.ensurePin(function () { if (stillPlay(playSeq) || playing === src) playUrl(src, pinAt, keepPaused ? { keepPaused: true } : null); });
        return;
      }
      if (!info || !info.ok) {
        resumeRelated88(src, null);
        // A transport failure on the parallel metadata request should not
        // tear down a confirmed stream. Keep access errors authoritative.
        if (keepStreamOnInfoLoss(code, src, info)) {
          watchDetailLoading = false;
          updateStageLoader('');
          return;
        }
        stop(true);
        soundResyncing = false;
        clearStartupLoadWatch();
        releaseNextNetHold();
        if ($('stageLoadingBg')) $('stageLoadingBg').className = 'stage-loading-bg';
        if ($('loadingCurtain')) $('loadingCurtain').className = 'loading-curtain';
        if (info && /회원\s*전용|회원전용/.test(String(info.error || ''))) {
          var mid = videoIdFromSrc(src);
          var known = membersHintFor(mid) || { id: mid };
          if (info.channel_id) known.channel_id = info.channel_id;
          if (info.channel || info.uploader) known.name = known.name || info.channel || info.uploader;
          if (info.title) known.title = known.title || info.title;
          if (mid) rememberMembersHint(known);
          var keepUserList = reqSeq !== listSeq;
          showMembersWatch(src, membersHintFor(mid) || known, keepUserList ? { keepList: true, keepSeq: true } : { keepList: keepList });
          return;
        }
        watchDetailLoading = false;
        if (attempt83 && (code===403 || /\b403\b/.test(String(info && info.error)))) attempt83.info++;
        end83(false);
        clearFailed83();
        setStatus('영상을 재생할 수 없습니다. ' + streamFailureReason(info && info.error) + ' [영상 정보]');
        if ($('npTitle')) $('npTitle').textContent = '재생할 수 없음';
        if ($('watchH')) $('watchH').textContent = '재생할 수 없음';
        if ($('chRow')) $('chRow').style.display = 'none';
        if ($('commentsBox')) $('commentsBox').style.display = 'none';
        if ($('btnSub')) $('btnSub').disabled = false;
        if (!firstFavs && stillReq(listSeq) && watchFromFavs() && currentFeed === 'favs') showWatchFavs({ keepSeq: true });
        return;
      }
      durationSource = src;
      duration = info.duration || 0;
      isLive = !!info.isLive;
      if (pendingSeekRatio != null) {
        var ratioAt = startAt;
        if (!isLive && duration > 0) ratioAt = Math.min(Math.max(0, duration - 2), duration * pendingSeekRatio);
        pendingSeekRatio = null;
        if (Math.abs(ratioAt - startAt) > 0.4) {
          fillWatchDetail(src, info);
          playUrl(src, ratioAt, { skipInfo: true, keepPaused: keepPaused, keepList: true });
          return;
        }
        startAt = ratioAt;
        lastPlaybackPos = startAt;
        bufEnd = startAt;
      }
      videoAr = (info.aspect > 0.1) ? info.aspect : ((info.width && info.height) ? (info.width / info.height) : (16 / 9));
      if (!stageFrameReady) {
        if (info.width && info.height) {
          stage.width = info.width;
          stage.height = info.height;
        } else {
          var hh = quality >= 480 ? 480 : 360;
          stage.height = hh;
          stage.width = Math.round(hh * videoAr);
          if (stage.width % 2) stage.width += 1;
        }
        fitStage();
      }
      fillWatchDetail(src, info);
      if (!player && playing === src) {
        pipeLegacy = useLegacy;
        startPipes(src);
      }
      if (relatedTimer) clearTimeout(relatedTimer);
      markPlayingCards();
      if (stillReq(listSeq) && ((firstSuggest && firstSuggest === info.id && currentFeed === 'suggest') || (firstFavs && currentFeed === 'favs'))) {
        paintPrevButton();
        return;
      }
      if (keepList || reqSeq !== listSeq) {
        paintPrevButton();
        return;
      }
      var keepOther = currentFeed === 'search' || currentFeed === 'subs' || currentFeed === 'history' || (currentFeed === 'favs' && !watchFromFavs());
      if (watchFromFavs() && currentFeed !== 'search' && currentFeed !== 'subs' && currentFeed !== 'related' && currentFeed !== 'suggest' && currentFeed !== 'history') {
        showWatchFavs({ keepSeq: true });
      } else if (currentFeed === 'related') {
        showRelatedLoading();
        queuePlaybackFeedRequest('related', info.id, info.title, listSeq);
      } else if (watchKeepsSubList()) {
        // The subscribed channel list is opened once the rail is ready.
      } else if (!keepOther) {
        showSuggestLoading();
        queuePlaybackFeedRequest('suggest', info.id, '', listSeq);
      }
    }, nextNetHold);
    pipeLegacy = useLegacy;
    var bootTok = ++pipeTok;
    var bootSrc = src;
    var bootAt = startAt;
    setTimeout(function () {
      if (bootTok !== pipeTok || playing !== bootSrc || player) return;
      startAt = bootAt;
      pipeLegacy = useLegacy;
      startPipes(bootSrc);
      // Only the visible first page. Stats and other tabs stay deferred.
      if (!keepList && list && currentFeed === 'suggest' && stillReq(listSeq) &&
          !nextNetHold && !nextVidBusy && stillPlay(playSeq) && playing === bootSrc) {
        firstSuggest = videoIdFromSrc(bootSrc);
        if (firstSuggest) loadSuggest(firstSuggest, listSeq);
      } else if (!keepList && list && currentFeed === 'favs' && stillReq(listSeq) &&
                 !nextNetHold && !nextVidBusy && stillPlay(playSeq) && playing === bootSrc && watchFromFavs()) {
        firstFavs = true;
        showWatchFavs({ keepSeq: true });
      }
    }, 0);
  }

  function showRelatedLoading() {
    if (!list || !stage) return;
    hideSearchHist();
    hideSearchBack();
    setChip('related');
    showWatchFilters();
    showSubsRail(false);
    if ($('relH')) $('relH').textContent = ((watchChannel && watchChannel.name) ? watchChannel.name + ' · ' : '') + '다른 영상 불러오는 중...';
    setFeedSpin(false);
    renderSkeleton();
  }

  // Title and channel name stay off this query. Apache rejects titles that contain two parentheses.
  function relatedRequestExtra() {
    var extra = '';
    if (watchChannel && watchChannel.channel_id) extra += '&channel_id=' + encodeURIComponent(watchChannel.channel_id);
    if (watchItem && watchItem.uploaded) extra += '&uploaded=' + encodeURIComponent(String(watchItem.uploaded));
    return extra;
  }

  function paintRelatedResult(id, data, seq) {
    if (!stillReq(seq) || currentFeed !== 'related') return;
    if (id && watchItem && watchItem.id && watchItem.id !== id) return;
    if ($('relH')) $('relH').textContent = (watchChannel && watchChannel.name) ? (watchChannel.name + '의 다른 영상') : '이 채널의 다른 영상';
    if (data && data.ok) {
      libRaw = (data.items || []).slice();
      pager.offset = libRaw.length;
      pager.more = !!libRaw.length && data.more !== false;
      applyLibView('채널 영상이 없습니다');
      if (id) {
        if (libRaw.length) rememberFeedSnap('related:' + id);
        else delete feedSnap['related:' + id];
      }
      return;
    }
    libRaw = [];
    pager.more = false;
    paintMoreBar();
    applyLibView('채널 영상을 불러오지 못했습니다');
  }

  function refreshRelatedCache(vid, seq, keptY, onDone) {
    fastList('/api/youtube/related?id=' + encodeURIComponent(vid) + relatedRequestExtra() + '&limit=' + VIDEO_PAGE, function (code, data) {
      if (!stillReq(seq) || currentFeed !== 'related') {
        if (onDone) onDone();
        return;
      }
      if (watchItem && watchItem.id && vid && watchItem.id !== vid) {
        if (onDone) onDone();
        return;
      }
      setFeedSpin(false);
      if (!(data && data.ok)) {
        if (onDone) onDone();
        return;
      }
      relatedCacheItem = { id: vid, data: data, at: Date.now() };
      paintRelatedResult(vid, data, seq);
      if (keptY) restoreListScroll(keptY);
      if (onDone) onDone();
    });
  }

  function loadRelated(id, title, seq, onDone, opts) {
    opts = opts || {};
    if (!list) return;
    if (seq == null) seq = reqSeq;
    lastChannels = [];
    hideSearchHist();
    hideSearchBack();
    setChip('related');
    showWatchFilters();
    showSubsRail(false);
    resetPager('related');
    var vid = id || (watchItem && watchItem.id) || '';
    var shareId = !opts.fresh ? watchSharedSubId() : '';
    if (shareId && !(subVideoCache[shareId] && subVideoCache[shareId].failed)) {
      relatedShareId = shareId;
      relatedShareSeq = seq;
      if (subVideoCache[shareId] && subVideoCache[shareId].ok) {
        paintSharedRelated(shareId);
        setFeedSpin(false);
        if (onDone) onDone();
        return null;
      }
      resetPager('subchannel', { id: shareId, name: subChannelName(shareId) });
      pager.more = false;
      paintMoreBar();
      showRelatedLoading();
      if (!channelListInFlight(shareId)) startSharedSubLoad(shareId, seq);
      if (onDone) onDone();
      return null;
    }
    if (!shareId) {
      relatedShareId = '';
      relatedShareSeq = 0;
    }
    if (watchDetailLoading && !shareId) {
      pendingRelated88 = {seq:seq, src:playing};
      showRelatedLoading();
      if (onDone) onDone();
      return null;
    }
    var held = heldRelated(vid);
    if (held) {
      paintRemembered(held, '채널 영상이 없습니다', { quietStatus: true });
      var keptY = listScrollY();
      setFeedSpin(true);
      refreshRelatedCache(vid, seq, keptY, onDone);
      return null;
    }
    setFeedSpin(false);
    if ($('relH')) $('relH').textContent = ((watchChannel && watchChannel.name) ? watchChannel.name + ' · ' : '') + '다른 영상 불러오는 중...';
    showRelatedLoading();
    return fastList('/api/youtube/related?id=' + encodeURIComponent(vid) + relatedRequestExtra() + '&limit=' + VIDEO_PAGE, function (code, data) {
      if (!stillReq(seq) || currentFeed !== 'related') {
        if (onDone) onDone();
        return;
      }
      setFeedSpin(false);
      if (data && data.ok) relatedCacheItem = { id: vid, data: data, at: Date.now() };
      paintRelatedResult(vid, data, seq);
      if (onDone) onDone();
    });
  }

  function showSuggestLoading() {
    if (!list || !stage) return;
    hideSearchHist();
    hideSearchBack();
    setChip('suggest');
    showWatchFilters();
    showSubsRail(false);
    ensureSuggestSort();
    if ($('relH')) $('relH').textContent = '추천 영상 불러오는 중...';
    setFeedSpin(false);
    renderSkeleton();
  }

  function renderSuggestResult(vid, code, data, seq, onDone) {
    if (!stillReq(seq) || currentFeed !== 'suggest') {
      if (onDone) onDone();
      return;
    }
    if ($('relH')) $('relH').textContent = '추천 영상';
    if (data && data.ok) {
      libRaw = (data.items || []).slice();
      pager.offset = libRaw.length;
      pager.more = !!(data.more && libRaw.length);
      applyLibView('추천 영상이 없습니다');
      if (vid) {
        if (libRaw.length) rememberFeedSnap('suggest:' + vid);
        else delete feedSnap['suggest:' + vid];
      }
    } else {
      libRaw = [];
      pager.more = false;
      paintMoreBar();
      applyLibView('추천 영상을 불러오지 못했습니다');
    }
    if (onDone) onDone();
  }

  function refreshSuggestCache(vid, seq, keptY, onDone) {
    fastList('/api/youtube/suggest?id=' + encodeURIComponent(vid) + '&limit=' + VIDEO_PAGE, function (code, data) {
      if (!stillReq(seq) || currentFeed !== 'suggest') {
        if (onDone) onDone();
        return;
      }
      if (suggestTargetId() && suggestTargetId() !== vid) {
        if (onDone) onDone();
        return;
      }
      setFeedSpin(false);
      if (!(data && data.ok)) {
        if (onDone) onDone();
        return;
      }
      suggestCacheItem = { id: vid, data: data, at: Date.now() };
      renderSuggestResult(vid, code, data, seq);
      if (keptY) restoreListScroll(keptY);
      if (onDone) onDone();
    });
  }

  function loadSuggest(id, seq, onDone, opts) {
    opts = opts || {};
    if (!list) return;
    if (seq == null) seq = reqSeq;
    lastChannels = [];
    hideSearchHist();
    hideSearchBack();
    setChip('suggest');
    showWatchFilters();
    showSubsRail(false);
    ensureSuggestSort();
    resetPager('suggest', { id: id || suggestTargetId() });
    pager.more = false;
    paintMoreBar();
    var vid = id || '';
    if (!vid && suggestTargetId()) vid = suggestTargetId();
    var held = heldSuggest(vid);
    if (held) {
      paintRemembered(held, '추천 영상이 없습니다', { quietStatus: true });
      if (!opts.refresh && cacheFresh(suggestCacheItem, vid)) {
        setFeedSpin(false);
        if (onDone) onDone();
        return null;
      }
      var keptY = listScrollY();
      setFeedSpin(true);
      refreshSuggestCache(vid, seq, keptY, onDone);
      return null;
    }
    setFeedSpin(false);
    if ($('relH')) $('relH').textContent = '추천 영상 불러오는 중...';
    showSuggestLoading();
    if (!vid) {
      if (onDone) onDone();
      return null;
    }
    return fastList('/api/youtube/suggest?id=' + encodeURIComponent(vid) + '&limit=' + VIDEO_PAGE, function (code, data) {
      if (!stillReq(seq) || currentFeed !== 'suggest') {
        if (onDone) onDone();
        return;
      }
      if (suggestTargetId() && suggestTargetId() !== vid) {
        if (onDone) onDone();
        return;
      }
      setFeedSpin(false);
      if (data && data.ok) suggestCacheItem = { id: vid, data: data, at: Date.now() };
      renderSuggestResult(vid, code, data, seq, onDone);
    });
  }

  function wsUrlFor(src, start, refresh, legacy, requestedQuality, parallel) {
    var streamQuality = parseInt(requestedQuality, 10) || quality;
    return tv.ws('/ws/mpeg1?url=' + encodeURIComponent(src) + '&quality=' + streamQuality + '&fps=' + fps + '&vbr=' + (vbrLow ? 'low' : 'norm') + '&vscale=' + adaptiveVideoScale.toFixed(2) + '&format=' + encodeURIComponent(streamFormat) + '&start=' + encodeURIComponent(String(start || 0)) + (refresh ? '&refresh=1' : '') + (legacy ? '&legacy=1' : '') + (parallel ? '&parallel=1' : ''));
  }

  var SILENT_WAV = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

  function isAudioLive() {
    try {
      var out = player && player.audioOut;
      if (!out || !out.context) return false;
      if (out.context.state !== 'running') return false;
      if (out.speakerTime && out.speakerTime() > 0.15) return true;
      if (out.enqueuedTime > 0.15) return true;
      return false;
    } catch (e) { return false; }
  }

  function wakeAudio() {
    try {
      var WA = window.JSMpeg && JSMpeg.AudioOutput && JSMpeg.AudioOutput.WebAudio;
      var C = window.AudioContext || window.webkitAudioContext;
      if (!WA || !C) return;
      if (!WA.CachedContext || WA.CachedContext.state === 'closed') {
        WA.CachedContext = new C();
      }
      // CachedContext is the playback context. Resuming it while paused
      // plays the queued buffers out in silence and leaves the picture behind.
      if (paused) return;
      var ctx = WA.CachedContext;
      if (ctx.resume) ctx.resume();
      watchAudioContext(ctx);
      var buf = ctx.createBuffer(1, 1, 22050);
      var src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      if (src.start) src.start(0);
    } catch (e) {}
  }

  function primeHtmlAudio() {
    var el = $('na');
    if (!el) return;
    try {
      if (el.getAttribute('data-prime') !== '1') {
        el.setAttribute('data-prime', '1');
        el.preload = 'auto';
        el.loop = false;
        el.muted = false;
        el.volume = 0.05;
        el.src = SILENT_WAV;
      }
      var p = el.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }

  function unlockPlaybackAudio() {
    primeHtmlAudio();
    if (paused) return;
    wakeAudio();
    try {
      var out = player && player.audioOut;
      if (out && out.context && out.context.resume) out.context.resume();
      if (out && out.unlock) out.unlock(function () {});
      if (out) {
        out.unlocked = true;
        out.enabled = true;
      }
    } catch (e2) {}
    applyPlayerVol();
    releaseSilentAudio();
  }

  function bindSoundUnlock() {
    if (soundUnlockBound) return;
    soundUnlockBound = true;
    function kick() { unlockPlaybackAudio(); }
    document.addEventListener('touchstart', kick, true);
    document.addEventListener('click', kick, true);
    document.addEventListener('pageshow', kick, false);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) {
        kick();
        videoCatching = true;
        requestSoundSync();
        scheduleResumeSync(0);
      }
    }, false);
    document.addEventListener('pageshow', function () { requestSoundSync(); }, false);
  }

  function unlockAudio() {
    unlockPlaybackAudio();
    bindSoundUnlock();
  }

  function startPipes(src) {
    pipePending = false;
    // Audio and video must come from the same MPEG-TS timeline.  A separate
    // HTML audio request races the canvas decoder at startup and drifts after
    // a seek or reconnect, especially on the in-car browser.
    videoStartWall = 0;
    driftSince = 0;
    driftAlerted = false;
    videoLeadSince = 0;
    unlockAudio();
    if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
    var legacy = pipeLegacy;
    pipeLegacy = false;
    try { launchPlayer(wsUrlFor(src, startAt, legacy, legacy)); } //refresh=1 비활성화
    finally { releaseNextNetHold(); }
    if (paused) {
      startupPauseHeld = true;
      holdPlayback();
      pauseNet0 = netBytes;
      applyChrome();
      paintSeekBar();
      setStatus('일시정지 · 미리 받는 중');
    } else {
      unlockPlaybackAudio();
    }
    applyPlayerVol();
    fitStage();
    if (audioTimer) { clearInterval(audioTimer); audioTimer = null; }
    var kicks = 0;
    audioTimer = setInterval(function () {
      kicks++;
      unlockPlaybackAudio();
      if (isAudioLive() || kicks > 40 || !playing || paused) {
        clearInterval(audioTimer);
        audioTimer = null;
      }
    }, 250);
    if (forceTimer) clearTimeout(forceTimer);
    var failWait = 45000;
    if (startAt > 2) failWait += Math.min(120000, Math.floor(startAt) * 500);
    forceTimer = setTimeout(function () {
      forceTimer = null;
      if (!playing || paused || ended) return;
      if (!(prerolling || !videoStartWall)) return;
      if (stageFrameReady && lastVideoDecodeAt && videoStartWall) return;
      if (prerollTimer && firstPacketAt && Date.now() - firstPacketAt < 8000) return;
      if (netBytes > 4000) restartDeadVideoStream('restart-force-no-frame');
      else failPreroll();
    }, failWait);

    tickTimer = setInterval(function () {
      if (!playing) return;
      prepareSuccessor();
      if (ended) {
        if (repeatAskOpen) {
          paintSeekBar();
          return;
        }
        if (repeatHeld) {
          setStatus('일시정지');
          paintSeekBar();
          return;
        }
        if (repeatAt > Date.now()) {
          setStatus(Math.ceil((repeatAt - Date.now()) / 1000) + '초 뒤에 ' + (endMode === 'next' ? '다음 영상을 재생합니다' : '다시 재생합니다'));
        } else {
          setStatus('종료');
        }
        paintSeekBar();
        return;
      }
      if (prerolling && !paused && !lastStreamErr) {
        var cur = st ? st.textContent : '';
        if (!cur || cur === '불러오는 중' || cur === '재생' || /MPEG1|이동 중|위치부터 받는/.test(cur)) {
          setStatus(startAt > 2 ? '지정한 위치로 이동 중...' : '불러오는 중');
        }
      }
      if (paused) {
        hookNetBytes();
        applyStreamHold();
        releaseIdleVod();
        paintSeekBar();
        var ahead = packedAhead();
        var remain = remainSec();
        var full = remain <= 0.5 || ahead >= bufTarget || ahead >= remain - 0.2 || decoderFill() >= 0.75;
        if (player && player.video && isFinite(player.video.currentTime) && player.video.currentTime > 0.001) {
          stageFrameReady = true;
        }
        if (full && ahead >= 0.5) {
          stagePrerollReady = true;
          updateStageLoader('');
        }
        if (full && ahead >= 0.5) {
          setStatus('일시정지 · 미리 받기 ' + Math.round(ahead) + '초 · 대기');
        } else if (ahead >= 0.5) {
          setStatus('일시정지 · 미리 받기 ' + Math.round(ahead) + '초');
        } else {
          setStatus('일시정지 · 미리 받는 중');
        }
      }
      if (isLive || !duration) {
        if ($('npTime')) $('npTime').textContent = isLive ? 'LIVE' : tv.fmtDur(currentPos());
        if ($('seekWrap') && !paused) $('seekWrap').style.display = 'none';
        if (!isLive) paintSeekBar();
        return;
      }
      paintSeekBar();
    }, 250);

    if (syncTimer) { clearInterval(syncTimer); syncTimer = null; }
    syncTimer = setInterval(function () {
      if (!playing || paused) return;
      monitorOutputClocks();
      requestSoundSync();
    }, SYNC_INTERVAL_MS);

    setStatus(paused ? '일시정지 · 미리 받는 중' : '불러오는 중');
  }

  function rampAudioOutput(out, now, restore) {
    if (!out || !out.gain || !out.gain.gain) return now;
    var param = out.gain.gain;
    var level = Number(param.value);
    if (!isFinite(level)) level = 1;
    var end = now + AUDIO_CUT_FADE_SEC;
    try {
      param.cancelScheduledValues(now);
      param.setValueAtTime(level, now);
      param.linearRampToValueAtTime(0, end);
      if (restore) {
        var target = Number(out.volume);
        if (!isFinite(target)) target = level;
        param.setValueAtTime(0, end);
        param.linearRampToValueAtTime(target, end + AUDIO_CUT_FADE_SEC);
      }
    } catch (e) {}
    return end;
  }

  function patchAudioClicks() {
    var WA = window.JSMpeg && JSMpeg.AudioOutput && JSMpeg.AudioOutput.WebAudio;
    if (!WA || WA.prototype.__noclick) return;
    WA.prototype.__noclick = true;
    WA.prototype.destroy = function () {
      var ctx = this.context;
      var now = ctx ? ctx.currentTime : 0;
      var stopAt = rampAudioOutput(this, now, false);
      var sources = (this._srcs || []).slice();
      this._srcs = [];
      for (var i = 0; i < sources.length; i++) {
        try { sources[i].onended = null; } catch (e0) {}
        try { if (sources[i].stop) sources[i].stop(stopAt); } catch (e1) {}
      }
      this.startTime = 0;
      this.mediaOrigin = null;
      setTimeout(function () {
        for (var j = 0; j < sources.length; j++) {
          try { sources[j].disconnect(); } catch (e2) {}
        }
        try { if (this.gain) this.gain.disconnect(); } catch (e3) {}
        if (ctx) ctx._connections = Math.max(0, (ctx._connections || 1) - 1);
      }.bind(this), AUDIO_CUT_FADE_SEC * 2000);
    };
    WA.prototype.getEnqueuedTime = function () {
      if (!this.context) return 0;
      return Math.max(0, this.startTime - this.context.currentTime);
    };
    WA.prototype.speakerTime = function () {
      if (!(this._schedEndMedia > 0) || this._schedEndCtx == null || !this.context) return 0;
      var ahead = this._schedEndCtx - this.context.currentTime;
      if (ahead < 0) ahead = 0;
      var heard = this._schedEndMedia - ahead * (this._tvRate || 1);
      return heard > 0 && isFinite(heard) ? heard : 0;
    };
    WA.prototype.play = function (rate, left, right) {
      if (this._capture) {
        var capDur = left.length / rate;
        this._capture.push({
          rate: rate,
          left: left.slice ? left.slice() : new Float32Array(left),
          right: right.slice ? right.slice() : new Float32Array(right),
          mediaAt: audioMediaCursor
        });
        audioMediaCursor += capDur;
        return;
      }
      // Keep the PCM. Dropping it advances the decoder without anything to
      // play, so the next sound after resume belongs to a later frame.
      if (armingSeam || this._seamHold) {
        if (!this._pending) this._pending = [];
        this._pending.push({
          rate: rate,
          left: left.slice ? left.slice() : new Float32Array(left),
          right: right.slice ? right.slice() : new Float32Array(right)
        });
        return;
      }
      if (prerolling || paused) {
        if (!this._pending) this._pending = [];
        this._pending.push({
          rate: rate,
          left: left.slice ? left.slice() : new Float32Array(left),
          right: right.slice ? right.slice() : new Float32Array(right)
        });
        return;
      }
      if (!this.enabled) return;
      // start() throws while the context is suspended and must not move the
      // speaker clock. Keep the PCM until the context is actually running.
      if (this.context && this.context.state !== 'running') {
        if (!this._pending) this._pending = [];
        var heldLeft = left.slice ? left.slice() : new Float32Array(left);
        var heldRight = right.slice ? right.slice() : new Float32Array(right);
        this._pending.push({ rate: rate, left: heldLeft, right: heldRight });
        audioMediaCursor += heldLeft.length / rate;
        watchAudioContext(this.context);
        return;
      }
      this.unlocked = true;
      var ctx = this.context;
      var now = ctx.currentTime;
      if (!(this.startTime > now - 0.004)) this.startTime = now;
      var nSamp = left.length;
      var dur = nSamp / rate;
      var buf = ctx.createBuffer(2, nSamp, rate);
      var ch0 = buf.getChannelData(0);
      var ch1 = buf.getChannelData(1);
      ch0.set(left);
      ch1.set(right);
      if (this.startTime <= now + 0.003) {
        var fadeN = Math.min(96, nSamp);
        var f = 0;
        for (; f < fadeN; f++) {
          var g = f / fadeN;
          ch0[f] *= g;
          ch1[f] *= g;
        }
      }
      var src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(this.destination);
      var when = this.startTime;
      if (Math.abs(this.gain.gain.value - this.volume) > 0.01) this.gain.gain.value = this.volume;
      src._mediaAt = audioMediaCursor;
      src._ctxAt = when;
      src._tvRate = this._tvRate = rate83();
      src.playbackRate.value = src._tvRate;
      src._dur = dur;
      var out = this;
      src.onended = function () {
        try { src.disconnect(); } catch (e2) {}
        if (!out._srcs) return;
        var k = 0;
        while (k < out._srcs.length) {
          if (out._srcs[k] === src) out._srcs.splice(k, 1);
          else k++;
        }
      };
      try { src.start(when); } catch (e3) { try { src.start(now); } catch (e4) {} }
      this.startTime += dur / src._tvRate;
      audioMediaCursor += dur;
      // Anchors describe audio that has been started on the device, not
      // audio still sitting in the preroll queue.
      this._schedEndCtx = this.startTime;
      this._schedEndMedia = audioMediaCursor;
      this.enqueuedTime = Math.max(0, this.startTime - ctx.currentTime);
      if (!this._srcs) this._srcs = [];
      this._srcs.push(src);
    };
  }

  function pendingAudioSec(out) {
    var p = out && out._pending;
    if (!p || !p.length) return 0;
    var s = 0, i;
    for (i = 0; i < p.length; i++) s += p[i].left.length / p[i].rate;
    return s;
  }

  function trimPendingAudio(pending, seconds) {
    var left = Math.max(0, Number(seconds) || 0);
    while (pending.length && left > 0.0005) {
      var part = pending[0];
      var duration = part.left.length / part.rate;
      if (duration <= left + 0.0005) {
        pending.shift();
        left -= duration;
        continue;
      }
      var samples = Math.min(part.left.length, Math.floor(left * part.rate));
      if (samples > 0) {
        part.left = part.left.subarray(samples);
        part.right = part.right.subarray(samples);
      }
      left = 0;
    }
    return pending;
  }

  function watchAudioContext(ctx) {
    if (!ctx || ctx.__tvState) return;
    try {
      ctx.__tvState = true;
      ctx.addEventListener('statechange', function () {
        if (ctx.state === 'running') releaseSilentAudio();
      });
    } catch (e) {}
  }

  function holdSilentAudio(out) {
    if (!out || !(silentClockFrom > 0) || paused || prerolling || audioContextRunning(out)) return;
    var heard = silentHeard();
    if (!(heard > 0.2)) return;
    var pend = out._pending || [];
    var dur = pendingAudioSec(out);
    if (!pend.length || !(dur > 0)) return;
    var behind = heard - (audioMediaCursor - dur);
    var drop = behind - 0.12;
    if (drop > 0.05) trimPendingAudio(pend, drop);
  }

  function releaseSilentAudio() {
    if (releasingSilent) return;
    if (!(silentClockFrom > 0) || paused || prerolling || !player || !player.audioOut) return;
    var out = player.audioOut;
    var ctx = out.context;
    if (!ctx || ctx.state !== 'running') return;
    var vt = 0;
    try {
      if (player.video && isFinite(player.video.currentTime)) vt = Math.max(0, player.video.currentTime);
    } catch (eVt) { vt = 0; }
    var heard = silentHeard();
    var align = vt > 0.02 ? vt : heard;
    var pend = out._pending || [];
    var dur = 0;
    var i;
    for (i = 0; i < pend.length; i++) {
      if (pend[i] && pend[i].left && pend[i].rate) dur += pend[i].left.length / pend[i].rate;
    }
    var drop = align - (audioMediaCursor - dur);
    if (drop > 0.02) trimPendingAudio(pend, drop);
    out._pending = [];
    audioMediaCursor = align > 0 ? align : Math.max(0, audioMediaCursor - dur);
    clearSilentClock();
    releasingSilent = true;
    try {
      var soon = ctx.currentTime + 0.035;
      if (!(out.startTime > soon)) out.startTime = soon;
      for (i = 0; i < pend.length; i++) out.play(pend[i].rate, pend[i].left, pend[i].right);
      videoCatching = true;
      debugPlayback('silent-clock-release', {
        align: align,
        pending: pend.length,
        videoTime: vt
      });
    } catch (eRel) {}
    releasingSilent = false;
  }

  function clearStartupLoadWatch() {
    startupLoadToken++;
    startupLoadActive = false;
    startupLoadLeft = 0;
    startupLoadTick = 0;
    if (startupLoadTimer) { clearTimeout(startupLoadTimer); startupLoadTimer = null; }
  }

  function scheduleStartupLoadWatch() {
    if (startupLoadTimer) { clearTimeout(startupLoadTimer); startupLoadTimer = null; }
    var token = startupLoadToken;
    if (!(startupLoadLeft > 0)) {
      startupLoadTick = 0;
      finishStartupLoadWatch(token);
      return;
    }
    startupLoadTick = Date.now();
    startupLoadTimer = setTimeout(function () { finishStartupLoadWatch(token); }, startupLoadLeft);
  }

  function armStartupLoadWatch() {
    clearStartupLoadWatch();
    startupLoadActive = true;
    startupLoadLeft = STARTUP_LOAD_LIMIT_MS;
    scheduleStartupLoadWatch();
  }

  function freezeStartupLoadWatch() {
    if (!startupLoadActive || !startupLoadTimer) return;
    var spent = Date.now() - startupLoadTick;
    startupLoadLeft -= spent;
    if (startupLoadLeft < 0) startupLoadLeft = 0;
    clearTimeout(startupLoadTimer);
    startupLoadTimer = null;
    startupLoadTick = 0;
  }

  function thawStartupLoadWatch() {
    if (!startupLoadActive || startupLoadTimer) return;
    if (!playing || ended || videoStartWall) {
      clearStartupLoadWatch();
      return;
    }
    scheduleStartupLoadWatch();
  }

  function finishStartupLoadWatch(token) {
    startupLoadTimer = null;
    startupLoadTick = 0;
    if (token !== startupLoadToken || !startupLoadActive) return;
    if(playing&&!paused&&!ended&&!videoStartWall&&!stageFrameReady&&!netBytes&&prerolling&&player&&!(player.source&&player.source.__firstRetry)){
      failPreroll('영상을 재생할 수 없습니다. 첫 데이터 대기 시간이 초과됐습니다.');return;
    }
    if (!playing || ended || videoStartWall || stageFrameReady || netBytes > 0 || (prerolling && player)) {
      clearStartupLoadWatch();
      return;
    }
    if (paused) {
      startupLoadLeft = 0;
      return;
    }
    failStartupLoad();
  }

  function clearFailed83() {
    if (qualityPrep) cancelQualityPrep();
    if (seekDebounce) clearTimeout(seekDebounce);
    seekDebounce = pendingSeekSec = pendingSeekOpts = pendingSeekRatio = null;
    preparedNext = null;
    qualityMemo83 = {};
    seeking = false;
    preview83(null);
    if (quality > 360 && !autoQuality) { quality = 360; paintQualityButtons(); }
  }

  function failStartupLoad() {
    clearStartupLoadWatch();
    if (!playing || ended || videoStartWall || stageFrameReady || netBytes > 0 || (prerolling && player)) return;
    end83(false);
    clearFailed83();
    attemptedPlaySrc = playing;
    attemptedPlayAt = startAt || 0;
    beginPlay();
    watchDetailLoading = false;
    pipePending = false;
    stop(true);
    blankStage();
    if ($('loadingCurtain')) $('loadingCurtain').className = 'loading-curtain';
    if (document.body && document.body.classList) document.body.classList.remove('watch-loading');
    if ($('npTitle') && $('npTitle').textContent === '불러오는 중...') $('npTitle').textContent = '영상을 재생할 수 없습니다';
    if ($('watchH') && $('watchH').textContent === '불러오는 중...') $('watchH').textContent = '영상을 재생할 수 없습니다';
    setStatus('영상을 재생할 수 없습니다. [시작 대기 시간 초과]');
  }

  function streamFailureReason(message) {
    if (/403|Forbidden|401|로그인|인증|봇이 아님/i.test(message)) return '영상 제공처에서 요청을 거절했습니다.';
    if (/timeout|timed out/i.test(message)) return '영상 응답 시간이 초과됐습니다.';
    if (/한도/.test(message)) return '동시 재생 한도에 도달했습니다.';
    if (/format|형식/i.test(message)) return '재생 가능한 형식을 찾지 못했습니다.';
    return '영상 스트림을 시작하지 못했습니다.';
  }

  function playbackStage() {
    if (rebuffering) return '재버퍼링';
    if (stageFrameReady) return '첫 화면 수신 후';
    if (netBytes > 0) return '영상 데이터 수신 후';
    if (player && player.source && player.source.__tvMetaSeen) return '첫 데이터 대기';
    return '연결 또는 주소 확인';
  }

  function failPreroll(msg) {
    if (!prerolling) return;
    clearStartupLoadWatch();
    if ($('loadingCurtain')) $('loadingCurtain').className = 'loading-curtain';
    // A late info response must not reopen playback after a terminal error.
    ++playReq;
    discardReads('/api/media/info?');
    var failedMessage = msg || lastStreamErr;
    end83(false);
    clearFailed83();
    attemptedPlaySrc = playing;
    attemptedPlayAt = startAt || 0;
    watchDetailLoading = false;
    if (failedMessage && !/재생할 수 없|받지 못했습니다/.test(failedMessage)) {
      failedMessage = '영상을 재생할 수 없습니다. ' + streamFailureReason(failedMessage);
    }
    prerolling = false;
    if (prerollTimer) { clearTimeout(prerollTimer); prerollTimer = null; }
    if(typeof restore100!=='undefined'&&restore100&&restore100.src===playing&&!/403|401|거절|회원|로그인|인증/.test(failedMessage||'')){
      var back=restore100;restore100=null;
      playUrl(back.src,back.at,{skipInfo:true,keepList:true,keepPaused:back.paused,recovery:true});return;
    }
    var failedStage = playbackStage();
    var m = failedMessage;
    if (!m) {
      m = startAt > 2
        ? '지정한 위치의 영상을 아직 받지 못했습니다. 시크가 실패한 것이지, 유튜브 차단과는 다를 수 있습니다.'
        : '영상을 시작하지 못했습니다. 스트림이 오지 않았습니다.';
    }
    stop(true);
    blankStage();
    if ($('stageLoadingBg')) $('stageLoadingBg').className = 'stage-loading-bg';
    if (document.body && document.body.classList) document.body.classList.remove('watch-loading');
    setStatus(m + ' [' + failedStage + ']');
  }

  function flushPrerollAudio(out) {
    if (!out) return;
    // Pausing during the first preroll must not dump PCM or clear that
    // preroll until the context can schedule it. A start that was never
    // paused still flushes here and coasts on the silent clock.
    if (startupPauseHeld && !rebuffering) {
      if (paused) return;
      var heldCtx = out.context;
      if (heldCtx && heldCtx.state !== 'running') {
        try { if (heldCtx.resume) heldCtx.resume(); } catch (eHeld) {}
        watchAudioContext(heldCtx);
        return;
      }
    }
    if (prerollTimer) { clearTimeout(prerollTimer); prerollTimer = null; }
    var pend = out._pending || [];
    out._pending = [];
    var fromRebuffer = rebuffering;
    prerolling = false;
    rebuffering = false;
    stagePrerollReady = true;
    updateStageLoader('');
    streamRetry = 0;
    seekSettleUntil = 0;
    if (!fromRebuffer) {
      adaptiveWarmupUntil = Date.now() + AUTO_VIDEO_USER_IGNORE_MS;
      adaptivePressureSince = 0;
      adaptivePressureSampleAt = 0;
      adaptiveEmergencyWaitLogged = false;
    }
    try {
      var ctx = out.context;
      var now = ctx ? ctx.currentTime : 0;
      if (!(out.startTime > now + 0.05)) out.startTime = now;
      if (ctx && ctx.state !== 'running' && ctx.resume) ctx.resume();
    } catch (e0) {}
    if (paused) {
      out._pending = pend;
      return;
    }
    // MPEG-TS can begin a seek on the next video keyframe while decoded audio
    // still starts at timestamp zero. Drop that unavailable audio lead so the
    // first audible sample belongs to the frame currently on the canvas.
    // A rebuffer continues the same timeline; trimming it would discard the
    // audio just buffered and jump the clock back to the video decoder head.
    if (!fromRebuffer && player && player.video && isFinite(player.video.currentTime)) {
      var firstVideoTime = Math.max(0, player.video.currentTime);
      if (firstVideoTime > 0.04) {
        trimPendingAudio(pend, firstVideoTime);
        audioMediaCursor = firstVideoTime;
      }
    }
    if (!fromRebuffer && startAt > 0 && pend.length) {
      fadeHead(pend[0].left, pend[0].right);
    }
    // Leave one paint interval for the decoded first frame before the first
    // WebAudio buffer is scheduled. This makes the canvas visible when sound
    // begins without introducing perceptible A/V offset.
    try {
      if (out.context) out.startTime = Math.max(out.startTime || 0, out.context.currentTime + 0.035);
    } catch (eStart) {}
    var i;
    for (i = 0; i < pend.length; i++) {
      out.play(pend[i].rate, pend[i].left, pend[i].right);
    }
    if (!audioContextRunning(out)) {
      var coastBase = 0;
      if (player && player.video && isFinite(player.video.currentTime)) coastBase = Math.max(0, player.video.currentTime);
      armSilentClock(coastBase);
    }
    if (!fromRebuffer) markPlaybackStarted();
    debugPlayback('playback-start', {
      start: startAt,
      videoTime: player && player.video ? player.video.currentTime : 0,
      queuedAudio: queuedAudio(),
      audioQueueTargetSec: AUDIO_QUEUE_SEC,
      audioAhead: audioAheadSec(),
      videoAhead: videoAheadSec(),
      prerollMs: prerollAt ? Date.now() - prerollAt : 0,
      quality: quality,
      bitrateMode: vbrLow ? 'low' : 'normal'
    });
    if (adaptiveManualRestart) {
      adaptiveManualRestart = false;
      adaptiveIgnoreUntil = Date.now() + AUTO_VIDEO_USER_IGNORE_MS;
    }

  }

  function beginRebuffer() {
    if (ended || streamEnded || paused || prerolling || !player) return;
    var audioAhead = audioAheadSec();
    var videoAhead = videoAheadSec();
    var packed = packedAhead();
    var queued = queuedAudio();
    if (audioAhead > 1.0 || videoAhead > 1.0 || packed > 1.5 || queued > 0.8) {
      if (!lastRebufferSkipLog || Date.now() - lastRebufferSkipLog > 2000) {
        lastRebufferSkipLog = Date.now();
        debugPlayback('beginRebuffer-skip-buffer-present', {
          audioAhead: audioAhead,
          videoAhead: videoAhead,
          packedAhead: packed,
          queuedAudio: queued,
          videoFail: videoFail,
          lastVideoDecodeMs: lastVideoDecodeAt ? Date.now() - lastVideoDecodeAt : -1
        });
      }
      return;
    }
    debugPlayback('beginRebuffer', {
      audioAhead: audioAhead,
      videoAhead: videoAhead,
      packedAhead: packed,
      queuedAudio: queued,
      videoFail: videoFail,
      lastVideoDecodeMs: lastVideoDecodeAt ? Date.now() - lastVideoDecodeAt : -1,
      audioState: player.audioOut && player.audioOut.context ? player.audioOut.context.state : 'none'
    });
    if (recordAdaptiveRebuffer()) return;
    prerolling = true;
    rebuffering = true;
    rebufferVideoDecodeAt = 0;
    prerollAt = Date.now();
    sendStreamCtrl(false);
    setStatus('불러오는 중');
  }

  function noteManualPlaybackAction() {
    adaptiveRebufferTimes = [];
    adaptiveStableSince = 0;
    adaptiveRestoreAttemptAt = 0;
    adaptivePressureSince = 0;
    adaptivePressureSampleAt = 0;
    adaptiveEmergencyWaitLogged = false;
    adaptiveWarmupUntil = Date.now() + AUTO_VIDEO_USER_IGNORE_MS;
    autoQualityUpSince = 0;
    autoQualityDownSince = 0;
    autoQualityDownStartBuffer = 0;
    adaptiveIgnoreUntil = Date.now() + AUTO_VIDEO_USER_IGNORE_MS;
  }

  function markManualPlaybackRestart(resetRate) {
    noteManualPlaybackAction();
    if (resetRate) {
      adaptiveVideoScale = 1;
      adaptiveLastScaleChangeAt = 0;
    }
    adaptiveIgnoreUntil = 0;
    adaptiveManualRestart = true;
  }

  function recordAdaptiveRebuffer() {
    var now = Date.now();
    if (adaptiveManualRestart || now < adaptiveIgnoreUntil || now < adaptiveWarmupUntil) {
      debugPlayback('adaptive-bitrate-rebuffer-ignored', {
        until: Math.max(adaptiveIgnoreUntil, adaptiveWarmupUntil),
        manualRestart: adaptiveManualRestart
      });
      return false;
    }
    adaptiveLastRebufferAt = now;
    adaptiveStableSince = 0;
    adaptiveRebufferTimes = adaptiveRebufferTimes.filter(function (at) {
      return now - at <= AUTO_REBUFFER_WINDOW_MS;
    });
    adaptiveRebufferTimes.push(now);
    debugPlayback('adaptive-bitrate-rebuffer', {
      count: adaptiveRebufferTimes.length,
      windowMs: AUTO_REBUFFER_WINDOW_MS,
      scale: adaptiveVideoScale
    });
    if (adaptiveRebufferTimes.length < AUTO_REBUFFER_TRIGGER_COUNT) return false;
    adaptiveRebufferTimes = [];
    if (autoQuality && autoQualityLoaded && quality === 480) {
      var resumePosition = currentPos();
      quality = 360;
      adaptiveVideoScale = Math.min(adaptiveVideoScale, AUTO_VIDEO_SCALE_STEPS[1]);
      adaptiveLastScaleChangeAt = now;
      adaptivePressureSince = 0;
      adaptivePressureSampleAt = 0;
      autoQualityLastSwitchAt = now;
      autoQualityDownSince = 0;
      autoQualityDownStartBuffer = 0;
      paintQualityButtons();
      debugPlayback('auto-quality-rebuffer-fallback', {
        from: 480,
        to: 360,
        position: resumePosition
      });
      playUrl(playing, resumePosition, { skipInfo: true, recovery: true });
      return true;
    }
    var scaleIndex = AUTO_VIDEO_SCALE_STEPS.indexOf(adaptiveVideoScale);
    if (scaleIndex < 0) scaleIndex = 0;
    if (scaleIndex >= AUTO_VIDEO_SCALE_STEPS.length - 1) {
      debugPlayback('adaptive-video-floor', { scale: adaptiveVideoScale });
      return false;
    }
    var previousScale = adaptiveVideoScale;
    adaptiveVideoScale = AUTO_VIDEO_SCALE_STEPS[scaleIndex + 1];
    adaptiveLastScaleChangeAt = now;
    adaptivePressureSince = 0;
    adaptivePressureSampleAt = 0;
    debugPlayback('adaptive-video-downshift', {
      quality: quality,
      fromScale: previousScale,
      toScale: adaptiveVideoScale,
      position: currentPos()
    });
    playUrl(playing, currentPos(), { skipInfo: true, recovery: true });
    return true;
  }

  function maybeDownshiftAdaptiveVideoScale() {
    var now = Date.now();
    if (isLive || !playing || paused || ended || nearEnd() || prerolling || rebuffering || recoveringStream || seamPlayer
      || now < adaptiveWarmupUntil || now < adaptiveIgnoreUntil || (seekSettleUntil && now < seekSettleUntil)) {
      adaptivePressureSince = 0;
      adaptivePressureSampleAt = 0;
      adaptiveEmergencyWaitLogged = false;
      return;
    }
    var ahead = packedAhead();
    var audioAhead = audioAheadSec();
    var critical = ahead <= AUTO_VIDEO_PRESSURE_CRITICAL_SEC;
    if (!critical && now - adaptiveLastScaleChangeAt < AUTO_VIDEO_DOWNSHIFT_COOLDOWN_MS) return;
    if (!adaptivePressureSampleAt) {
      adaptivePressureSampleAt = now;
      adaptivePressureSampleBuffer = ahead;
      adaptivePressureSampleAudioBuffer = audioAhead;
      adaptiveEmergencyWaitLogged = false;
      return;
    }
    var elapsed = now - adaptivePressureSampleAt;
    if (elapsed < AUTO_VIDEO_PRESSURE_SAMPLE_MS) return;
    var drainRate = (adaptivePressureSampleBuffer - ahead) * 1000 / elapsed;
    var audioDrainRate = (adaptivePressureSampleAudioBuffer - audioAhead) * 1000 / elapsed;
    adaptivePressureSampleAt = now;
    adaptivePressureSampleBuffer = ahead;
    adaptivePressureSampleAudioBuffer = audioAhead;
    var pressure = critical || (ahead <= AUTO_VIDEO_PRESSURE_EARLY_SEC && drainRate >= AUTO_VIDEO_PRESSURE_TREND_SEC_PER_SEC);
    if (!pressure) {
      adaptivePressureSince = 0;
      adaptiveEmergencyWaitLogged = false;
      return;
    }
    if (!adaptivePressureSince) adaptivePressureSince = now;
    var holdMs = critical ? AUTO_VIDEO_PRESSURE_CRITICAL_HOLD_MS : AUTO_VIDEO_PRESSURE_HOLD_MS;
    if (now - adaptivePressureSince < holdMs) return;
    var audioReserve = audioAheadSec();
    var scaleIndex = AUTO_VIDEO_SCALE_STEPS.indexOf(adaptiveVideoScale);
    if (scaleIndex < 0) scaleIndex = 0;
    if (scaleIndex >= AUTO_VIDEO_SCALE_STEPS.length - 1) {
      adaptivePressureSince = 0;
      return;
    }
    var previousScale = adaptiveVideoScale;
    if (critical && audioReserve < 3) {
      var timeToAudioEmpty = audioDrainRate > 0 ? audioReserve / audioDrainRate : Infinity;
      var audioAtRisk = audioReserve <= AUTO_VIDEO_PRESSURE_EMERGENCY_AUDIO_SEC
        || timeToAudioEmpty <= AUTO_VIDEO_PRESSURE_EMERGENCY_TIME_TO_EMPTY_SEC;
      if (!audioAtRisk) {
        if (!adaptiveEmergencyWaitLogged) {
          adaptiveEmergencyWaitLogged = true;
          debugPlayback('adaptive-bitrate-emergency-waiting', {
            quality: quality,
            scale: adaptiveVideoScale,
            packedBufferSec: ahead,
            audioBufferSec: audioReserve,
            audioDrainRate: Math.round(audioDrainRate * 10) / 10,
            estimatedAudioTimeToEmptySec: isFinite(timeToAudioEmpty) ? Math.round(timeToAudioEmpty * 10) / 10 : null,
            emergencyThresholdSec: AUTO_VIDEO_PRESSURE_EMERGENCY_AUDIO_SEC
          });
        }
        return;
      }
      adaptiveVideoScale = AUTO_VIDEO_SCALE_STEPS[AUTO_VIDEO_SCALE_STEPS.length - 1];
      adaptiveLastScaleChangeAt = now;
      adaptivePressureSince = 0;
      adaptivePressureSampleAt = 0;
      adaptiveEmergencyWaitLogged = false;
      adaptiveStableSince = 0;
      adaptiveRebufferTimes = [];
      var resumePosition = currentPos();
      debugPlayback('adaptive-bitrate-emergency-restart', {
        quality: quality,
        fromScale: previousScale,
        toScale: adaptiveVideoScale,
        packedBufferSec: ahead,
        audioBufferSec: audioReserve,
        audioDrainRate: Math.round(audioDrainRate * 10) / 10,
        estimatedAudioTimeToEmptySec: isFinite(timeToAudioEmpty) ? Math.round(timeToAudioEmpty * 10) / 10 : null,
        position: resumePosition
      });
      playUrl(playing, resumePosition, { skipInfo: true, recovery: true });
      return;
    }
    adaptiveVideoScale = AUTO_VIDEO_SCALE_STEPS[scaleIndex + 1];
    if (!beginSeamlessReconnect(false, quality, false, 3, 'adaptive-bitrate-downshift')) {
      adaptiveVideoScale = previousScale;
      adaptivePressureSince = 0;
      return;
    }
    adaptiveLastScaleChangeAt = now;
    adaptivePressureSince = 0;
    adaptivePressureSampleAt = 0;
    adaptiveEmergencyWaitLogged = false;
    adaptiveStableSince = 0;
    adaptiveRebufferTimes = [];
    debugPlayback('adaptive-bitrate-downshift-request', {
      quality: quality,
      fromScale: previousScale,
      toScale: adaptiveVideoScale,
      packedBufferSec: ahead,
      audioBufferSec: audioAheadSec(),
      drainRate: Math.round(drainRate * 10) / 10
    });
  }

  function maybeRestoreAdaptiveVideoScale() {
    if (adaptiveVideoScale >= 1 || !playing || paused || ended || isLive || prerolling || rebuffering || recoveringStream || seamPlayer) {
      adaptiveStableSince = 0;
      return;
    }
    var now = Date.now();
    if (now < adaptiveIgnoreUntil || now < adaptiveWarmupUntil || nearEnd()) {
      adaptiveStableSince = 0;
      return;
    }
    var restoreBufferSec = Math.max(AUTO_VIDEO_RESTORE_BUFFER_SEC, Math.min(15, bufTarget * 0.6));
    if (packedAhead() < restoreBufferSec) {
      adaptiveStableSince = 0;
      return;
    }
    if (!adaptiveStableSince) adaptiveStableSince = now;
    if (now - adaptiveLastRebufferAt < AUTO_VIDEO_RESTORE_QUIET_MS
      || now - adaptiveStableSince < AUTO_VIDEO_RESTORE_STABLE_MS
      || now - adaptiveRestoreAttemptAt < 5000) return;
    adaptiveRestoreAttemptAt = now;
    var scaleIndex = AUTO_VIDEO_SCALE_STEPS.indexOf(adaptiveVideoScale);
    if (scaleIndex <= 0) return;
    var previousScale = adaptiveVideoScale;
    adaptiveVideoScale = AUTO_VIDEO_SCALE_STEPS[scaleIndex - 1];
    if (!beginSeamlessReconnect(false, null, false, null, 'adaptive-bitrate-restore')) {
      adaptiveVideoScale = previousScale;
      return;
    }
    adaptiveLastScaleChangeAt = now;
    adaptiveStableSince = 0;
    adaptiveRebufferTimes = [];
    debugPlayback('adaptive-video-upshift', {
      quality: quality,
      fromScale: previousScale,
      toScale: adaptiveVideoScale,
      bufferSec: packedAhead()
    });
  }

  function maybeAutoQualitySwitch() {
    if (paused) {
      autoQualityUpSince = 0;
      autoQualityDownSince = 0;
      autoQualityDownStartBuffer = 0;
      return;
    }
    var now = Date.now();
    // Do not start a quality transition if its splice would land in the title tail.
    var candidateStartAt = currentPos() + audioAheadSec();
    if (nearEnd() || (!isLive && duration > 0 && candidateStartAt > duration - 1.5)) {
      autoQualityUpSince = 0;
      autoQualityDownSince = 0;
      autoQualityDownStartBuffer = 0;
      return;
    }
    var reason = '';
    if (!autoQuality) reason = 'disabled';
    else if (!autoQualityLoaded) reason = 'preference-not-loaded';
    else if (!playing) reason = 'no-video';
    else if (paused) reason = 'paused';
    else if (ended) reason = 'ended';
    else if (isLive) reason = 'live-stream';
    else if (prerolling) reason = 'initial-buffering';
    else if (rebuffering) reason = 'rebuffering';
    else if (recoveringStream) reason = 'stream-recovery';
    else if (seamPlayer) reason = 'quality-candidate-running';
    else if (quality >= 720) reason = 'manual-quality-720-or-higher';
    else if (now < adaptiveIgnoreUntil) reason = 'manual-action-cooldown';
    else if (now < autoQualityCooldownUntil) reason = 'candidate-failure-cooldown';
    else if (nearEnd()) reason = 'near-video-end';
    if (reason) {
      autoQualityUpSince = 0;
      autoQualityDownSince = 0;
      autoQualityDownStartBuffer = 0;
      debugAutoQuality('auto-quality-idle', { reason: reason, quality: quality }, 5000);
      return;
    }
    var ahead = packedAhead();
    debugAutoQuality('auto-quality-monitor', {
      quality: quality,
      bufferSec: Math.round(ahead * 10) / 10,
      direction: quality <= 360 ? 'waiting-to-upshift' : 'waiting-to-downshift',
      adaptiveVideoScale: adaptiveVideoScale,
      upStableMs: autoQualityUpSince ? now - autoQualityUpSince : 0,
      downTrendMs: autoQualityDownSince ? now - autoQualityDownSince : 0,
      downBufferDropSec: autoQualityDownSince ? Math.round((autoQualityDownStartBuffer - ahead) * 10) / 10 : 0,
      lastRebufferAgoMs: adaptiveLastRebufferAt ? now - adaptiveLastRebufferAt : null,
      lastSwitchAgoMs: autoQualityLastSwitchAt ? now - autoQualityLastSwitchAt : null,
      upBufferThresholdSec: AUTO_QUALITY_UP_BUFFER_SEC,
      downBufferThresholdSec: AUTO_QUALITY_DOWN_BUFFER_SEC,
      emergencyBufferThresholdSec: AUTO_QUALITY_DOWN_EMERGENCY_SEC
    }, 5000);
    if (quality <= 360) {
      autoQualityDownSince = 0;
      autoQualityDownStartBuffer = 0;
      if (adaptiveVideoScale < 1) {
        autoQualityUpSince = 0;
        debugAutoQuality('auto-quality-upshift-deferred-for-bitrate-recovery', {
          quality: quality,
          adaptiveVideoScale: adaptiveVideoScale,
          bufferSec: Math.round(ahead * 10) / 10
        }, 5000);
        return;
      }
      var expectedFrameIntervalMs = 1000 / (fps || 24);
      var frameCadenceStable = lastFrameInterval > 0 && lastFrameInterval <= expectedFrameIntervalMs * 1.5;
      if (!frameCadenceStable) {
        autoQualityUpSince = 0;
        debugAutoQuality('auto-quality-upshift-deferred-frame-instability', {
          quality: quality,
          frameIntervalMs: lastFrameInterval,
          maxFrameIntervalMs: Math.round(expectedFrameIntervalMs * 1.5),
          bufferSec: Math.round(ahead * 10) / 10
        }, 5000);
        return;
      }
      if (ahead < AUTO_QUALITY_UP_BUFFER_SEC
        || now - adaptiveLastRebufferAt < AUTO_QUALITY_RECOVERY_QUIET_MS
        || now - autoQualityLastSwitchAt < AUTO_QUALITY_RECOVERY_QUIET_MS) {
        autoQualityUpSince = 0;
        return;
      }
      if (!autoQualityUpSince) autoQualityUpSince = now;
      if (now - autoQualityUpSince < AUTO_QUALITY_UP_STABLE_MS) return;
      if (beginSeamlessReconnect(false, 480, true, null, 'auto-quality-upshift')) {
        autoQualityUpSince = 0;
        debugPlayback('auto-quality-upshift-request', { from: 360, to: 480, bufferSec: ahead });
      }
      return;
    }
    autoQualityUpSince = 0;
    if (ahead <= AUTO_QUALITY_DOWN_EMERGENCY_SEC) {
      autoQualityDownSince = now - AUTO_QUALITY_DOWN_TREND_SEC;
      autoQualityDownStartBuffer = ahead + AUTO_QUALITY_HYSTERESIS_SEC;
    } else if (ahead <= AUTO_QUALITY_DOWN_BUFFER_SEC) {
      if (!autoQualityDownSince) {
        autoQualityDownSince = now;
        autoQualityDownStartBuffer = ahead;
      }
    } else {
      autoQualityDownSince = 0;
      autoQualityDownStartBuffer = 0;
      return;
    }
    if (now - autoQualityDownSince < AUTO_QUALITY_DOWN_TREND_SEC
      || autoQualityDownStartBuffer - ahead < 1) return;
    if (adaptiveVideoScale > AUTO_VIDEO_SCALE_STEPS[AUTO_VIDEO_SCALE_STEPS.length - 1]) {
      debugAutoQuality('auto-quality-downshift-deferred-for-bitrate-recovery', {
        quality: quality,
        adaptiveVideoScale: adaptiveVideoScale,
        bufferSec: Math.round(ahead * 10) / 10
      }, 5000);
      return;
    }
    var resumePosition = currentPos();
    var candidateAudioAhead = audioAheadSec();
    quality = 360;
    paintQualityButtons();
    autoQualityLastSwitchAt = now;
    autoQualityDownSince = 0;
    autoQualityDownStartBuffer = 0;
    adaptiveLastScaleChangeAt = now;
    adaptivePressureSince = 0;
    adaptivePressureSampleAt = 0;
    adaptiveRebufferTimes = [];
    debugPlayback('auto-quality-downshift-restart', {
      from: 480,
      to: 360,
      position: resumePosition,
      packedBufferSec: ahead,
      audioBufferSec: candidateAudioAhead,
      adaptiveVideoScale: adaptiveVideoScale
    });
    playUrl(playing, resumePosition, { skipInfo: true, recovery: true });
  }

  function shouldRebuffer() {
    if (ended || streamEnded || paused || prerolling || !player) return false;
    if (videoStartWall && Date.now() - videoStartWall < 2500) return false;
    var audioAhead = audioAheadSec();
    var packed = packedAhead();
    var queued = queuedAudio();
    var decodeStalled = lastVideoDecodeAt > 0 && Date.now() - lastVideoDecodeAt > 1800;
    var heard = playingSoundTime({ fallback: false });
    var videoTime = player && player.video && isFinite(player.video.currentTime) ? player.video.currentTime : 0;
    // A short MP2 packet gap is normal on the car browser. Do not flash the
    // loading state for it; only rebuffer after a sustained empty audio clock.
    var audioEmpty = audioAhead < 0.08 && queued < 0.08 && packed < 0.08;
    if (audioEmpty) {
      if (!audioStarvedSince) audioStarvedSince = Date.now();
    } else {
      audioStarvedSince = 0;
    }
    var audioStarved = audioEmpty && Date.now() - audioStarvedSince > 1200;
    var decodeStarved = decodeStalled && audioEmpty && Date.now() - audioStarvedSince > 700;
    // Sound is the master clock. If the canvas has no near-term frame while
    // the audible clock is moving ahead, enter one coordinated rebuffer
    // before the mismatch becomes visible.
    var videoCannotFollow = heard > videoTime + 0.22 && videoAheadSec() < 0.35;
    if (audioAhead > 1.0 || packed > 1.5 || queued > 0.8) return false;
    return audioStarved || decodeStarved || videoCannotFollow;
  }

  function primeVideoDecodeIfNeeded(playerObj) {
    if (!playerObj || !playerObj.video || !playerObj.video.decode) return false;
    var dec = playerObj.video;
    var tries = 0;
    while (tries < 12) {
      var vt = dec.currentTime;
      if (isFinite(vt) && vt > 0.001) return true;
      if (!dec.decode()) break;
      tries++;
    }
    return false;
  }

  function patchMpegPacing() {
    if (!window.JSMpeg || !JSMpeg.Player || JSMpeg.Player.prototype.__pace) return;
    JSMpeg.Player.prototype.__pace = true;
    JSMpeg.Player.prototype.updateForStreaming = function () {
      if (this._seam || (armingSeam && this !== player)) {
        this._seam = true;
        pumpSeam(this);
        return;
      }
      applyStreamHold();
      if (ended) return;
      if (streamEnded && titleStillAhead()) {
        if (continueUnfinishedTitle()) return;
        if (audioPendingSec() < 0.25) forceShortFinish = true;
      }
      if (readyToFinish()) {
        finishPlayback();
        return;
      }
      if (this.audioOut) {
        this.audioOut.unlocked = true;
        try {
          if (!paused && !prerolling && this.audioOut.context && this.audioOut.context.state !== 'running' && this.audioOut.context.resume) {
            this.audioOut.context.resume();
          }
        } catch (e) {}
      }
      if (!prerolling && shouldRebuffer()) {
        beginRebuffer();
      }
      var firstFrameWait = startAt > 2 ? 30000 : 8000;
      if (!lastVideoDecodeAt && firstPacketAt && Date.now() - firstPacketAt > firstFrameWait && netBytes > 4000) {
        restartDeadVideoStream('restart-no-video-first-frame');
        return;
      }
      var stalledMs = lastVideoDecodeAt ? Date.now() - lastVideoDecodeAt : 0;
      var recentResume = resumeAt && Date.now() - resumeAt < 4000;
      var naturalEnd = streamEnded && audioPendingSec() < 0.25;
      var socketQuiet = lastNetGrowthAt > 0 && Date.now() - lastNetGrowthAt > 12000;
      if (!paused && stalledMs > 4000 && socketQuiet && !recentResume && !naturalEnd) {
        restartDeadVideoStream('restart-video-stalled', {
          stalledMs: stalledMs
        });
        return;
      }
      if (prerolling) {
        var startupHold = paused && !rebuffering;
        var need = isLive ? 0.8 : (startAt > 2 || rebuffering ? SEEK_AUDIO_PREROLL_SEC : PREROLL_SEC);
        if (!startupHold) {
          var n = 0;
          // Only shorten the initial buffer when data is arriving well above playback speed.
          if (!isLive && !rebuffering && startAt <= 2 && firstPacketAt &&
              Date.now() - firstPacketAt < 1200 && netBytes >= 384 * 1024) need = 1.5;
          while (this.audio && pendingAudioSec(this.audioOut) < need && n < 24) {
            n++;
            if (!this.audio.decode()) break;
          }
        }
        if (this.video) {
          var vt0 = this.video.currentTime;
          if (rebuffering || !isFinite(vt0) || vt0 <= 0.001) {
            var vd = 0;
            while (vd < 12 && (rebuffering ? !rebufferVideoDecodeAt : (!isFinite(this.video.currentTime) || this.video.currentTime <= 0.001))) {
              vd++;
              if (!this.video.decode()) break;
            }
          }
        }
        if (startupHold) {
          applyStreamHold();
          return;
        }
        var readyA = pendingAudioSec(this.audioOut);
        // The connection budget belongs to launchPlayer. Decoder time begins with TS data.
        var decodeAt = rebuffering ? prerollAt : firstPacketAt;
        var waited = decodeAt ? (Date.now() - decodeAt) : 0;
        var readyV = this.video && (rebuffering
          ? rebufferVideoDecodeAt >= prerollAt
          : (stageFrameReady && lastVideoDecodeAt >= prerollAt));
        // Use actual decoded audio after accounting for the lead cut in flushPrerollAudio.
        if (readyV && !isLive && !rebuffering && firstPacketAt && waited >= 0 &&
            waited <= 1050 && netBytes >= 96 * 1024) {
          var usable92 = readyA - Math.max(0, this.video.currentTime);
          if (waited <= 400 && usable92 >= 1 && usable92 + bufferLeftSec(this.audio,24000) >= 1.6) {
            need = 1;
          } else if (waited <= 650 && (usable92 >= 1.25 || (startAt <= 2 && readyA >= 1.25))) {
            need = 1.25;
          } else if (usable92 >= 1.8) {
            need = Math.min(need, 1.8);
          }
        }
        var fallbackWait = rebuffering ? 8000 : 6000;
        var ready = (readyA >= need && readyV) || (waited > fallbackWait && readyV && readyA >= 1);
        if (ready && paused) {
          stagePrerollReady = true;
          updateStageLoader('');
          applyStreamHold();
          return;
        }
        if (ready) {
          flushPrerollAudio(this.audioOut);
          if (!prerolling) setStatus('재생');
        } else {
          if (!rebuffering && startAt <= 2 && waited > 15000 && readyA < 0.05) {
            failPreroll();
            return;
          }
          if (rebuffering && waited > 8000 && audioPendingSec() < 0.25 && nearEnd()) {
            markStreamEnded();
          }
          if (rebuffering && waited > 8000 && !readyV) {
            restartDeadVideoStream('restart-rebuffer-video-stalled', {
              stalledMs: lastVideoDecodeAt ? Date.now() - lastVideoDecodeAt : -1,
              readyAudioSec: readyA,
              rebufferWaitMs: waited
            });
            return;
          }
          applyStreamHold();
          return;
        }
      }
      if (this === player) releaseSilentAudio();
      if (!paused && this.audio && this.audioOut && this.audioOut.enabled) {
        if (this === player) holdSilentAudio(this.audioOut);
        var queued = queuedAudio(this);
        if (this === player && !audioContextRunning(this.audioOut)) queued += pendingAudioSec(this.audioOut);
        var queueTarget = (resumePending ? 0.15 : AUDIO_QUEUE_SEC) * rate83();
        var n2 = 0;
        while (queued < queueTarget && n2 < 24) {
          n2++;
          if (!this.audio.decode()) break;
          queued = queuedAudio(this);
          if (this === player && !audioContextRunning(this.audioOut)) queued += pendingAudioSec(this.audioOut);
        }
      }
      if (this.video && (!isFinite(this.video.currentTime) || this.video.currentTime <= 0.001)) {
        primeVideoDecodeIfNeeded(this);
      }
      if (!this.video) return;
      skipVideoToSound(this);
      applyStreamHold();
      if (this === player) maybeDownshiftAdaptiveVideoScale();
      if (this === player) maybeRestoreAdaptiveVideoScale();
      if (this === player) maybeAutoQualitySwitch();
      if (needStreamRestart) restartFromSound();
    };
  }

  function launchPlayer(wsUrl) {
    if(tvClock)tvClock.launch();
    var gen = ++streamGen;
    if (player) { try { player.destroy(); } catch (e) {} player = null; }
    fpsCount = 0;
    lastFps = Date.now();
    videoStartWall = 0;
    netBytes = 0;
    firstPacketAt = 0;
    lastNetGrowthAt = Date.now();
    pauseNet0 = -1;
    audioMediaCursor = 0;
    clearSilentClock();
    videoShownAt = 0;
    videoFrames = 0;
    lastVideoDecodeAt = 0;
    rebufferVideoDecodeAt = 0;
    lastFrameInterval = 0;
    lastOutputWatchAt = 0;
    outputGapSince = 0;
    videoCatching = false;
    audioStarvedSince = 0;
    lastSocketRestart = 0;
    seekSettleUntil = 0;
    lastHeard = 0;
    endCoastFrom = 0;
    endCoastPos = 0;
    resumeHeard = 0;
    resumePending = false;
    startupPauseHeld = false;
    streamHeld = false;
    needStreamRestart = false;
    overflowFails = 0;
    videoFail = 0;
    soundResyncing = false;
    prerolling = true;
    stageFrameReady = false;
    stagePrerollReady = false;
    updateStageLoader('불러오는 중');
    prerollAt = Date.now();
    lastStreamErr = '';
    lastDeadVideoRestart = 0;
    adaptivePressureSince = 0;
    adaptivePressureSampleAt = 0;
    if (prerollTimer) clearTimeout(prerollTimer);
    var waitMs = startAt>2 ? 18000 : 22000;
    prerollTimer = setTimeout(function checkPrerollDeadline() {
      prerollTimer = null;
      if (gen !== streamGen || !prerolling || !playing || ended) return;
      if(paused){prerollTimer=setTimeout(checkPrerollDeadline,1500);return;}
      var grace = firstPacketAt ? 8000 - (Date.now() - firstPacketAt) : 0;
      if (grace > 0) {
        prerollTimer = setTimeout(checkPrerollDeadline, grace);
        return;
      }
      if (stageFrameReady && lastVideoDecodeAt) {
        failPreroll('재생할 수 없습니다. 오디오 준비 시간이 초과됐습니다.');
        return;
      }
      if (netBytes > 4000) restartDeadVideoStream('restart-preroll-no-frame');
      else failPreroll();
    }, waitMs);
    rebuffering = false;
    ended = false;
    streamEnded = false;
    forceShortFinish = false;
    if (!paused) lastPlaybackPos = startAt;
    try {
      patchMpegPacing();
      patchAudioClicks();
      player = new JSMpeg.Player(wsUrl, {
        canvas: stage,
        audio: true,
        streaming: true,
        reconnectInterval: 0,
        maxBufferSize: 8 * 1024 * 1024,
        audioBufferSize: PLAY_AUDIO_BUFFER_BYTES,
        videoBufferSize: PLAY_VIDEO_BUFFER_BYTES,
        maxAudioLag: 4.5,
        disableWebAssembly: true,
        decodeFirstFrame: true,
        pauseWhenHidden: false,
        preserveDrawingBuffer: true,
        disableWebAudio: false,
        onSourceCompleted: function () {
          if (isLive || nearEnd() || streamEnded) markStreamEnded();
        },
        onVideoDecode: function () { if (gen === streamGen) noteVideoFrame(); }
      });
      hardenBits(player.audio, 393216);
      hardenBits(player.video, 16777216);
      restoreStageFrame();
      if (player.audioOut) {
        player.audioOut.startTime = 0;
        player.audioOut.mediaOrigin = null;
        player.audioOut._srcs = [];
        player.audioOut._schedEndCtx = 0;
        player.audioOut._schedEndMedia = 0;
        player.audioOut._pending = [];
        player.audioOut.enabled = true;
        player.audioOut.unlocked = true;
      }
      applyPlayerVol();
      fitStage();
      disableReconnect();
      hookNetBytes(gen);
      try {
        player.wantsToPlay = true;
        player.paused = false;
        if (player.play) player.play();
      } catch (ePlay) {}
      setTimeout(function () { if (gen === streamGen) hookNetBytes(gen); }, 200);
      setTimeout(function () { if (gen === streamGen) hookNetBytes(gen); }, 1000);
    } catch (e) {
      setStatus('플레이어 오류: ' + e.message);
    }
  }

  function markPlaybackStarted() {
    clearStartupLoadWatch();
    startupPauseHeld = false;
    if (videoStartWall) return;
    restore100=null;
    if(typeof tools100!=='undefined'&&tools100)tools100.started();
    end83(true);
    if ($('speed83')) {
      $('speed83').disabled = !!isLive;
      $('speed83').textContent = rate83()+'×';
    }
    videoStartWall = Date.now();
    confirm105();
    if(tvClock)tvClock.mark('start');
    fitStage();
    if (overlayOpen()) armChromeTimer();
    debugPlayback('first-video-frame', {
      start: startAt,
      videoTime: player && player.video ? player.video.currentTime : 0,
      audioTime: playingSoundTime({ fallback: false }),
      quality: quality,
      bitrateMode: vbrLow ? 'low' : 'normal'
    });
  }

  function noteVideoFrame() {
    if(tvClock && !stageFrameReady)tvClock.mark('frame');
    if (player && player.video) syncVideoAspect(player.video.width, player.video.height);
    var decodeNow = Date.now();
    if (lastVideoDecodeAt) lastFrameInterval = decodeNow - lastVideoDecodeAt;
    if (rebuffering) rebufferVideoDecodeAt = decodeNow;
    var frame = $('stageFrame');
    if (frame) frame.className = 'stage-frame';
    if ($('loadingCurtain')) $('loadingCurtain').className = 'loading-curtain';
    preservedStageFrame = '';
    lastVideoDecodeAt = decodeNow;
    if (!videoStartWall && !paused && !(prerolling && !rebuffering)) markPlaybackStarted();
    fpsCount++;
    stageFrameReady = true;
    if(confirmed105!==playing)confirm105();
    updateStageLoader('');
    var now = Date.now();
    if (now - lastFps >= 1000) {
      capture83();
      $('npFps').textContent = outHeight() + 'p · ' + fps + 'fps · ' + fpsCount + ' FPS';
      fpsCount = 0;
      lastFps = now;
    }
  }

  function pumpSeam(pl) {
    if (!pl) return;
    if (seamPlayer && pl !== seamPlayer) return;
    var out = pl.audioOut;
    var pending = pendingAudioSec(out);
    var n = 0;
    while (out && pl.audio && pending < 2.5 && n < 6) {
      if (!pl.audio.decode()) break;
      pending = pendingAudioSec(out);
      n++;
    }
    if (!seamHasFrame && pl.video && pl.video.decode && pl.video.decode()) seamHasFrame = true;
    var ready = !!(seamHasFrame && pending >= SEAM_JOIN_AUDIO_READY_SEC);
    if (ready && !seamReady) {
      debugPlayback('seamless-candidate-ready', {
        trigger: seamTriggerReason || 'unspecified',
        targetQuality: seamQuality,
        queuedAudioSec: pending,
        spliceAt: seamSpliceAt,
        waitMs: seamStarted ? Date.now() - seamStarted : 0,
        currentFrameIntervalMs: lastFrameInterval,
        currentFrameAgeMs: lastVideoDecodeAt ? Date.now() - lastVideoDecodeAt : null
      });
      if (seamAutoQuality) {
        debugPlayback('auto-quality-candidate-ready', {
          targetQuality: seamQuality,
          queuedAudioSec: pending,
          spliceAt: seamSpliceAt
        });
      }
    }
    seamReady = ready;
  }

  function cancelSeam(reason) {
    var hadCandidate = !!seamPlayer;
    var manual100=seamTriggerReason==='manual100';
    var cancelledAutoQuality = seamAutoQuality;
    var cancelledQuality = seamQuality;
    if (hadCandidate) {
      debugPlayback('seamless-candidate-cancelled', {
        trigger: seamTriggerReason || 'unspecified',
        targetQuality: cancelledQuality || quality,
        reason: reason || 'cancelled',
        waitMs: seamStarted ? Date.now() - seamStarted : 0,
        ready: seamReady,
        audioBufferSec: audioAheadSec()
      });
    }
    if (cancelledAutoQuality) {
      debugPlayback('auto-quality-candidate-cancelled', {
        targetQuality: cancelledQuality,
        reason: reason || 'cancelled'
      });
    }
    if (seamTimer) { clearInterval(seamTimer); seamTimer = null; }
    var extra = seamPlayer;
    seamPlayer = null;
    seamReady = false;
    seamHasFrame = false;
    seamSpliceAt = 0;
    seamQuality = 0;
    seamAutoQuality = false;
    seamAutoDeadline = 0;
    seamStarted = 0;
    seamTriggerReason = '';
    if(manual100){paintQualityButtons();if(reason==='manual-deadline'||reason==='candidate-timeout')qualityNotice(quality+'p 유지',true);}
    seamLegacy = false;
    recoveringStream = false;
    if (extra) {
      try { extra._seam = false; } catch (e0) {}
      try { if (extra.audioOut) extra.audioOut._seamHold = false; } catch (e1) {}
      try { extra.destroy(); } catch (e2) {}
    }
    if (seamCanvas && seamCanvas.parentNode) {
      try { seamCanvas.parentNode.removeChild(seamCanvas); } catch (e3) {}
    }
    seamCanvas = null;
    if (player && !paused) applyStreamHold();
  }

  function showSeamCanvas(canvas) {
    if (!canvas || !stage || !stage.parentNode) return;
    canvas.id = 'stage';
    canvas.className = stage.className;
    canvas.style.cssText = stage.style.cssText;
    stage.parentNode.insertBefore(canvas, stage);
    stage.id = 'stage-old';
    stage.style.display = 'none';
    stage.parentNode.removeChild(stage);
    stage = canvas;
  }

  function stopLiveSources(out) {
    if (!out || !out._srcs) return;
    while (out._srcs.length) {
      var src = out._srcs.shift();
      try { src.onended = null; } catch (e0) {}
      try { if (src.stop) src.stop(0); } catch (e1) {}
      try { src.disconnect(); } catch (e2) {}
    }
  }

  function commitSeam() {
    if (!seamPlayer || !player || player === seamPlayer) return;
    var next = seamPlayer;
    var canvas = seamCanvas;
    var at = seamSpliceAt;
    var previousQuality = quality;
    var nextQuality = seamQuality || quality;
    var autoQualitySwitch = seamAutoQuality;
    var triggerReason = seamTriggerReason || 'unspecified';
    var previousPosition = currentPos();
    var previousVideoTime = player.video && isFinite(player.video.currentTime) ? player.video.currentTime : -1;
    var previousAudioTime = playingSoundTime({ fallback: false });
    var previousAudioBufferSec = audioAheadSec();
    var previousVideoBufferSec = videoAheadSec();
    var previousPackedBufferSec = packedAhead();
    var previousFrameIntervalMs = lastFrameInterval;
    var previousFrameAgeMs = lastVideoDecodeAt ? Date.now() - lastVideoDecodeAt : null;
    var candidateVideoTime = next.video && isFinite(next.video.currentTime) ? next.video.currentTime : -1;
    var candidateAudioBufferSec = pendingAudioSec(next.audioOut);
    var transitionWaitMs = seamStarted ? Date.now() - seamStarted : 0;
    debugPlayback('seamless-prejoin-state', {
      trigger: triggerReason,
      fromQuality: previousQuality,
      toQuality: nextQuality,
      spliceAt: at,
      transitionWaitMs: transitionWaitMs,
      currentPosition: previousPosition,
      currentVideoTime: previousVideoTime,
      currentAudioTime: previousAudioTime,
      currentDriftSec: previousVideoTime >= 0 && previousAudioTime > 0 ? previousVideoTime - previousAudioTime : null,
      audioBufferSec: previousAudioBufferSec,
      videoBufferSec: previousVideoBufferSec,
      packedBufferSec: previousPackedBufferSec,
      frameIntervalMs: previousFrameIntervalMs,
      frameAgeMs: previousFrameAgeMs,
      candidateVideoTime: candidateVideoTime,
      candidateAudioBufferSec: candidateAudioBufferSec,
      candidateReady: seamReady
    });
    if (seamTimer) { clearInterval(seamTimer); seamTimer = null; }
    seamPlayer = null;
    seamCanvas = null;
    seamReady = false;
    seamHasFrame = false;
    seamSpliceAt = 0;
    seamQuality = 0;
    seamAutoQuality = false;
    seamAutoDeadline = 0;
    seamStarted = 0;
    seamTriggerReason = '';
    seamLegacy = false;
    recoveringStream = false;
    next._seam = false;
    if (next.audioOut) {
      next.audioOut._seamHold = false;
      next.audioOut.enabled = true;
      next.audioOut.unlocked = true;
    }
    stopLiveSources(player.audioOut);
    var old = player;
    player = next;
    streamHeld = false;
    quality = nextQuality;
    if(triggerReason==='manual100') rememberQuality107(nextQuality);
    if(triggerReason==='manual100'&&next.selected100){
      begin83(next.selected100);attempt83.kind100='화질';end83(true);
    }
    if (autoQualitySwitch) autoQualityLastSwitchAt = Date.now();
    if (autoQualitySwitch) {
      debugPlayback('auto-quality-switch-applied', {
        from: previousQuality,
        to: nextQuality,
        position: at
      });
    }
    paintQualityButtons();
    startAt = at;
    lastPlaybackPos = at;
    bufEnd = at;
    audioMediaCursor = 0;
    lastHeard = 0;
    pauseHeard = 0;
    resumeHeard = 0;
    resumePending = false;
    if (next.audioOut) {
      next.audioOut.startTime = 0;
      next.audioOut._schedEndCtx = 0;
      next.audioOut._schedEndMedia = 0;
      next.audioOut._srcs = next.audioOut._srcs || [];
      var ctx = next.audioOut.context;
      var pending = next.audioOut._pending || [];
      next.audioOut._pending = [];
      if (ctx) next.audioOut.startTime = ctx.currentTime + 0.02;
      var overlap = previousPosition - at;
      if (overlap > 0.03) {
        if (overlap > 0.75) overlap = 0.75;
        trimPendingAudio(pending, overlap);
        audioMediaCursor = overlap;
      }
      if (pending.length) fadeHead(pending[0].left, pending[0].right);
      var i;
      for (i = 0; i < pending.length; i++) {
        next.audioOut.play(pending[i].rate, pending[i].left, pending[i].right);
      }
    }
    showSeamCanvas(canvas);
    applyPlayerVol();
    lastVideoDecodeAt = Date.now();
    hookNetBytes(streamGen);
    setTimeout(function () { if (player === next) hookNetBytes(streamGen); }, 200);
    setTimeout(function () { if (player === next) hookNetBytes(streamGen); }, 1000);
    try { old.destroy(); } catch (eOld) {}
    fitStage();
    debugPlayback('seamless-join', {
      at: at,
      trigger: triggerReason,
      fromQuality: previousQuality,
      toQuality: nextQuality,
      fromPosition: previousPosition,
      fromVideoTime: previousVideoTime,
      fromAudioTime: previousAudioTime,
      fromAudioBufferSec: previousAudioBufferSec,
      candidateVideoTime: candidateVideoTime,
      candidateAudioBufferSec: candidateAudioBufferSec,
      transitionWaitMs: transitionWaitMs,
      queuedAudio: queuedAudio(),
      audioAheadSec: audioAheadSec()
    });
  }

  function watchSeam() {
    if (!seamPlayer || !playing || ended) {
      cancelSeam('playback-ended');
      return;
    }
    if(paused&&seamTriggerReason==='manual100'){cancelSeam('paused');return;}
    if (paused) return;
    if(seamTriggerReason==='manual100'&&Date.now()-seamStarted>8000){cancelSeam('manual-deadline');return;}
    if (seamAutoQuality && !seamReady && Date.now() > seamAutoDeadline) {
      autoQualityCooldownUntil = Date.now() + AUTO_QUALITY_RECOVERY_QUIET_MS;
      debugPlayback('auto-quality-candidate-timeout', {
        targetQuality: seamQuality,
        bufferSec: audioAheadSec()
      });
      cancelSeam('candidate-timeout');
      return;
    }
    var left = audioAheadSec();
    if(seamTriggerReason==='manual100'){
      left=seamSpliceAt-currentPos();
      if(left<-.25||(!seamReady&&left<.12)){cancelSeam('manual-deadline');return;}
    }
    if (seamReady && left < 0.12) {
      commitSeam();
      return;
    }
    if (left < 0.08 && !seamReady) {
      if (seamAutoQuality) {
        autoQualityCooldownUntil = Date.now() + AUTO_QUALITY_RECOVERY_QUIET_MS;
        debugPlayback('auto-quality-candidate-missed-tail', { targetQuality: seamQuality });
        cancelSeam('candidate-missed-tail');
        return;
      }
      var resumeSec = currentPos();
      if (!(resumeSec >= 0)) resumeSec = 0;
      var legacy = seamLegacy;
      cancelSeam();
      playUrl(playing, resumeSec, { skipInfo: true, legacy: legacy });
    }
  }

  function beginSeamlessReconnect(legacy, targetQuality, autoQualityCandidate, minimumBufferSec, triggerReason) {
    if (seamPlayer) return true;
    if (!playing || !player || paused || ended || isLive) {
      if (autoQualityCandidate) debugAutoQuality('auto-quality-candidate-waiting', { reason: 'playback-state-changed', targetQuality: targetQuality || quality }, 5000);
      return false;
    }
    var remain = audioAheadSec();
    var requiredBufferSec = Number(minimumBufferSec);
    if (!(requiredBufferSec > 0)) requiredBufferSec = 4;
    if (!(remain >= requiredBufferSec)) {
      if (autoQualityCandidate) debugAutoQuality('auto-quality-candidate-waiting', {
        reason: 'insufficient-audio-buffer',
        targetQuality: targetQuality || quality,
        bufferSec: remain,
        requiredBufferSec: requiredBufferSec
      }, 5000);
      return false;
    }
    if(triggerReason==='manual100')remain=Math.min(remain,5);
    var at = currentPos() + remain;
    if (duration > 0 && at > duration - 1.5) {
      if (autoQualityCandidate) debugAutoQuality('auto-quality-candidate-waiting', {
        reason: 'near-video-end',
        targetQuality: targetQuality || quality,
        spliceAt: at
      }, 5000);
      return false;
    }
    seamSpliceAt = at;
    seamQuality = parseInt(targetQuality, 10) || quality;
    seamAutoQuality = !!autoQualityCandidate;
    seamAutoDeadline = seamAutoQuality
      ? Date.now() + Math.min(AUTO_QUALITY_CANDIDATE_TIMEOUT_MS, Math.max(3000, (remain - 0.1) * 1000))
      : 0;
    seamLegacy = !!legacy;
    seamTriggerReason = triggerReason || 'unspecified';
    seamReady = false;
    seamHasFrame = false;
    seamStarted = Date.now();
    seamCanvas = document.createElement('canvas');
    seamCanvas.width = stage.width || 640;
    seamCanvas.height = stage.height || 360;
    seamCanvas.setAttribute('aria-hidden', 'true');
    seamCanvas.style.display = 'none';
    if (stage && stage.parentNode) stage.parentNode.appendChild(seamCanvas);
    armingSeam = true;
    try {
      var prefetch = null;
      prefetch = new JSMpeg.Player(wsUrlFor(playing, at, !autoQualityCandidate, !!legacy, seamQuality, true), {
        canvas: seamCanvas,
        audio: true,
        streaming: true,
        reconnectInterval: 0,
        maxBufferSize: 8 * 1024 * 1024,
        audioBufferSize: PLAY_AUDIO_BUFFER_BYTES,
        videoBufferSize: PLAY_VIDEO_BUFFER_BYTES,
        maxAudioLag: 4.5,
        disableWebAssembly: true,
        decodeFirstFrame: true,
        pauseWhenHidden: false,
        preserveDrawingBuffer: true,
        disableWebAudio: false,
        onVideoDecode: function () {
          seamHasFrame = true;
          if (player === prefetch) noteVideoFrame();
        }
      });
      seamPlayer = prefetch;
    } catch (eSeam) {
      armingSeam = false;
      if (autoQualityCandidate) {
        debugPlayback('auto-quality-candidate-start-failed', {
          targetQuality: seamQuality,
          error: eSeam && eSeam.message ? eSeam.message : String(eSeam)
        });
      }
      cancelSeam('player-construction-failed');
      return false;
    }
    armingSeam = false;
    seamPlayer._seam = true;
    sendStreamCtrl(true, true);
    if (seamPlayer.audioOut) {
      seamPlayer.audioOut._seamHold = true;
      seamPlayer.audioOut.volume = 0;
      try { if (seamPlayer.audioOut.gain) seamPlayer.audioOut.gain.gain.value = 0; } catch (eGain) {}
    }
    hardenBits(seamPlayer.audio, 393216);
    hardenBits(seamPlayer.video, 16777216);
    try {
      seamPlayer.wantsToPlay = true;
      seamPlayer.paused = false;
      if (seamPlayer.play) seamPlayer.play();
    } catch (ePlay) {}
    if (seamTimer) clearInterval(seamTimer);
    seamTimer = setInterval(watchSeam, 50);
    debugPlayback('seamless-candidate-started', {
      trigger: seamTriggerReason,
      automaticQuality: seamAutoQuality,
      fromQuality: quality,
      toQuality: seamQuality,
      videoScale: adaptiveVideoScale,
      spliceAt: at,
      audioBufferSec: remain,
      timeoutMs: seamAutoDeadline ? seamAutoDeadline - Date.now() : null
    });
    if (seamAutoQuality) {
      debugPlayback('auto-quality-candidate-started', {
        from: quality,
        to: seamQuality,
        spliceAt: at,
        bufferSec: remain,
        timeoutMs: seamAutoDeadline - Date.now(),
        trigger: triggerReason || 'unspecified'
      });
    }
    debugPlayback('seamless-prefetch', {
      at: at,
      remain: remain,
      quality: seamQuality,
      videoScale: adaptiveVideoScale,
      trigger: triggerReason || 'unspecified'
    });
    return true;
  }

  function hookNetBytes(gen) {
    if (gen == null) gen = streamGen;
    if (!player || !player.source) return;
    var src = player.source;
    if (src.__byteHook && src.__hookGen === gen) {
      if (src.socket && src.__onMsg) src.socket.onmessage = src.__onMsg;
      if (src.socket && src.__onClose) src.socket.onclose = src.__onClose;
      return;
    }
    if (!src.onMessage) return;
    var orig = src.onMessage.bind(src);
    src.__hookGen = gen;
    // A terminal first-byte refusal invalidates the server's URL. A new
    // socket asks for a fresh lookup, without reloading the page or title.
    function retryInitialSource(message) {
      if (message !== '영상을 재생할 수 없습니다. 영상 제공처가 요청을 거절했습니다 (403).' ||
          !src.__tvMetaSeen || src.__serverRetried || (streamRetry && !src.__firstRetry) || !playing ||
          paused || isLive || ended || rebuffering || stageFrameReady || netBytes ||
          startAt > 2 || nextNetHold || !prerolling) return false;
      var selected = playing, seq = playReq;
      var delays = [650, 1300, 2600];
      var budget = src.__firstRetry || { count: 0, until: Date.now() + 12000 };
      var delay = delays[budget.count];
      if (budget.count >= delays.length || Date.now() + delay >= budget.until) return false;
      if (!src.__firstRetry) {
        src.__firstRetry = budget;
        setTimeout(function () {
          if (playing === selected && seq === playReq && player && player.source &&
              player.source.__firstRetry === budget && prerolling && !netBytes &&
              !stageFrameReady && !paused && !ended)
            failPreroll('영상을 재생할 수 없습니다. 재시도 응답 시간이 초과됐습니다.');
        }, 12000);
      }
      src.__retryPending = true;
      streamRetry = 1;
      budget.count++;
      setStatus('영상 주소를 다시 확인하는 중 (' + budget.count + '/3)');
      if (tvClock) tvClock.reconnect();
      setTimeout(function () {
        if (gen !== streamGen || !player || player.source !== src || playing !== selected ||
            seq !== playReq || !prerolling || ended || netBytes || stageFrameReady) return;
        if (paused || nextNetHold || Date.now() >= budget.until) { failPreroll(message); return; }
        launchPlayer(wsUrlFor(selected, startAt, false));
        if (player && player.source && playing === selected && seq === playReq)
          player.source.__firstRetry = budget;
      }, delay);
      return true;
    }
    src.__onMsg = function (ev) {
      if (gen !== streamGen || !player || player.source !== src) return;
      if (ev && typeof ev.data === 'string') {
        try {
          var msg = JSON.parse(ev.data);
          if (src.__retryPending) return;
          if (msg && msg.type === 'meta') {src.__tvMetaSeen=true;
            if (!durationSource || durationSource !== playing || !duration) {
              if (Number(msg.duration) > 0) { duration = Number(msg.duration); durationSource = playing; }
              isLive = !!msg.isLive;
            }
            if (watchDetailLoading && msg.title && $('npTitle')) $('npTitle').textContent = msg.title;
            updateStageLoader('');
            if(tvClock){tvClock.source(msg.lookup);tvClock.mark('meta');}}
          if (msg && msg.type === 'stream-debug' && playbackDebug) {
            debugPlayback('stream-source', msg);
          }
          if (msg && msg.type === 'seek-debug' && playbackDebug) {
            debugPlayback('seek-stream-closed', msg);
          }
          if (msg && msg.type === 'seek-retry') {
            if (!titleStillAhead()) {
              markStreamEnded();
              return;
            }
            if (continueUnfinishedTitle(msg.mode === 'legacy')) return;
            forceShortFinish = true;
            markStreamEnded();
            return;
          }
          if (msg && msg.type === 'ended') {
            flushDemuxTail();
            debugPlayback('encoder-ended', {
              gap: titleGapSec(),
              audioAhead: audioAheadSec(),
              covers: tailCoversTitle(),
              encoded: msg.encoded,
              expected: msg.expected,
              position: audiblePos()
            });
            if (titleStillAhead()) {
              if (continueUnfinishedTitle()) return;
              forceShortFinish = true;
            }
            markStreamEnded();
          }
          if (msg && (msg.type === 'error' || msg.type === 'status') && msg.message) {
            var sm = String(msg.message).replace(/\s+/g, ' ').trim();
            if (msg.type === 'status' && /저장된 재생 주소를 갱신|다시 연결|다시 받는/.test(sm)) src.__serverRetried = true;
            if (tvClock && msg.type === 'status' && /다시 연결|다시 받는|다시 준비/.test(sm)) tvClock.reconnect();
            if (/회원\s*전용|회원전용/.test(sm)) {
              lastStreamErr = sm.slice(0, 240);
              var memberId = videoIdFromSrc(playing);
              showMembersWatch(playing, membersHintFor(memberId) || { id: memberId }, { keepList: true, keepSeq: true });
              return;
            }
            if (msg.type === 'error' && prerolling && !/지정한 위치의 영상/.test(sm)) {
              if (attempt83 && /\b403\b/.test(sm)) attempt83.stream++;
              if (retryInitialSource(sm)) return;
              failPreroll(sm);
              return;
            }
            if (/ERROR:|Forbidden|403|unable to|format is not available|페이지를 새로고침|봇이 아님|지정한 위치의 영상/i.test(sm)) {
              lastStreamErr = sm.slice(0, 240);
              if (prerolling && /지정한 위치의 영상/i.test(sm)) {
                setStatus(startAt > 2 ? '지정한 위치부터 다시 받는 중...' : '불러오는 중');
              } else {
                setStatus(lastStreamErr);
                if (prerolling) failPreroll(lastStreamErr);
              }
            } else if (/동시 재생 한도/.test(sm)) {
              setTimeout(function () {
                if (gen !== streamGen) return;
                if (playing && prerolling) startPipes(playing);
              }, 500);
            } else if (/시크 구간을 다시 준비/.test(sm) && audioAheadSec() >= 4) {
              return;
            } else if (/MPEG1|위치부터 받는/.test(sm) && !lastStreamErr) {
              setStatus(startAt > 2 ? '지정한 위치로 이동 중...' : '불러오는 중');
            } else if (!lastStreamErr && sm && !/MPEG1|확인하는|위치부터 받는/.test(sm)) {
              setStatus(sm.slice(0, 180));
            }
          }
        } catch (e0) {}
        return;
      }
      try {
        if (ev && ev.data && ev.data.byteLength) {
          if (!netBytes) {firstPacketAt = Date.now(); if(tvClock)tvClock.mark('data');}
          var firstChunk = !netBytes;
          netBytes += ev.data.byteLength;
          if (firstChunk) updateStageLoader('');
          lastNetGrowthAt = Date.now();
        }
      } catch (e) {}
      orig(ev);
    };
    src.__byteHook = true;
    src.onMessage = src.__onMsg;
    if (src.socket) src.socket.onmessage = src.__onMsg;
    var origClose = src.__origClose || (src.onClose ? src.onClose.bind(src) : null);
    src.__origClose = origClose;
    src.__onClose = function (event) {
      if (src.__closedOnce) return;
      src.__closedOnce = true;
      if (gen !== streamGen) return;
      if (!player || player.source !== src) {
        debugPlayback('stale-stream-close-ignored', {
          generation: gen,
          currentGeneration: streamGen
        });
        return;
      }
      disableReconnect();
      if (origClose) {
        try { origClose(); } catch (eC) {}
      }
      if (src.__idleSocket && src.__idleSocket === src.socket) return;
      if (event && event.code === 4001 && event.reason === 'replaced') {
        attemptedPlaySrc = playing;
        attemptedPlayAt = videoStartWall ? currentPos() : startAt;
        beginPlay();
        clearStartupLoadWatch();
        watchDetailLoading = false;
        stop(true);
        blankStage();
        setStatus('다른 영상 재생으로 중지되었습니다. 다시 재생하려면 눌러 주세요.');
        return;
      }
      if (src.__retryPending) return;
      if (prerolling && playing && !ended && !paused) {
        if (netBytes >= 4000) {
          if (!recoveringStream && !isLive && duration > 0 && tailCoversTitle()) {
            markStreamEnded();
            return;
          }
          if (titleStillAhead() && !continueUnfinishedTitle(false)) {
            forceShortFinish = true;
            markStreamEnded();
          }
          return;
        }
        if (streamRetry < 1) {
          streamRetry += 1;
          setTimeout(function () {
            if (gen !== streamGen) return;
            if (playing && prerolling && !ended) {
              // No meta means the socket never confirmed a source. Preserve
              // the parallel lookup's cache on this one transport retry.
              launchPlayer(wsUrlFor(playing, startAt, startAt > 2 && !!src.__tvMetaSeen));
            }
          }, 350);
          return;
        }
        failPreroll(lastStreamErr || '지정한 위치로 이동하지 못했습니다. 다시 눌러 보세요.');
        return;
      }
      if (!ended && playing && !paused && !streamEnded && !nearEnd() && !recoveringStream) {
        if (Date.now() - lastSocketRestart < 12000) return;
        lastSocketRestart = Date.now();
        if (beginSeamlessReconnect(false, null, false, null, 'socket-recovery')) return;
        if (!isLive && duration > 0 && tailCoversTitle()) {
          markStreamEnded();
          return;
        }
        var resumeSec = Math.max(0, currentPos() - 0.5);
        if (resumeSec < 5 && lastPlaybackPos >= 5) resumeSec = Math.max(0, lastPlaybackPos - 0.5);
        setStatus('네트워크가 끊겨 재연결하는 중...');
        setTimeout(function () {
          if (gen !== streamGen || !playing || paused || ended || streamEnded) return;
          playUrl(playing, resumeSec, { skipInfo: true });
        }, 350);
        return;
      }
      if (!ended && playing && (streamEnded || nearEnd())) markStreamEnded();
    };
    src.onClose = src.__onClose;
    if (src.socket) src.socket.onclose = src.__onClose;
  }

  function chunkDur(ch) {
    if (!ch || !ch.left || !ch.rate) return 0;
    return ch.left.length / ch.rate;
  }

  function streamHeardRel() {
    var heard = playingSoundTime({ fallback: false });
    if (heard > 0) return heard;
    if (paused && pauseHeard > 0) return pauseHeard;
    if (paused && pausePos >= startAt) return Math.max(0, pausePos - startAt);
    return 0;
  }

  function bufferCoversSeek(target) {
    if (!player || !player.video || !player.audio || !player.audioOut) return false;
    if (!playing || isLive || ended || (streamEnded && !tailCoversTitle())) return false;
    if (prerolling || rebuffering || recoveringStream || soundResyncing || needStreamRestart) return false;
    if (!videoStartWall && !stageFrameReady) return false;
    if (videoFail >= 4) return false;
    var nowPos = currentPos();
    var delta = target - nowPos;
    if (!(delta > 0.2) || delta > BUFFER_SEEK_MAX_SEC) return false;
    if (!(audioAheadSec() > delta + BUFFER_SEEK_MARGIN_SEC)) return false;
    // At variable bit rates byte estimates can understate playable time.
    // Confirm the target plus the reserve with actual MPEG picture boundaries.
    if (!(videoAheadSec() > delta + BUFFER_SEEK_MARGIN_SEC) &&
        !bufferedIntra(player.video, target - startAt + BUFFER_SEEK_MARGIN_SEC + 0.05)) return false;
    var vt = player.video.currentTime;
    var heard = streamHeardRel();
    if (!isFinite(vt)) return false;
    if (Math.abs(vt - heard) > 0.55) return false;
    var decoded = (isFinite(player.audio.decodedTime) ? player.audio.decodedTime : player.audio.currentTime);
    if (!isFinite(decoded)) return false;
    if (!paused && Math.abs(decoded - audioMediaCursor) > 1.5) return false;
    var targetRel = target - startAt;
    if (!(targetRel > vt + 0.05)) return false;
    if ((targetRel - vt) * (fps || 24) > 360 && !player.video.bits) return false;
    return true;
  }

  function harvestScheduledAudio(out, fadeTransition) {
    var chunks = [];
    var srcs = (out._srcs || []).slice();
    out._srcs = [];
    var now = 0;
    try { if (out.context) now = out.context.currentTime; } catch (eNow) { now = 0; }
    var hasTransition = !!(fadeTransition && srcs.length);
    var stopAt = hasTransition ? rampAudioOutput(out, now, true) : now;
    var i;
    for (i = 0; i < srcs.length; i++) {
      var src = srcs[i];
      try {
        var buf = src.buffer;
        var rate = buf ? buf.sampleRate : 0;
        var when = src._ctxAt;
        if (buf && rate > 0 && isFinite(src._mediaAt) && when != null && isFinite(when)) {
          var skip = (now - when) * (src._tvRate || 1);
          var from = skip > 0 ? Math.floor(skip * rate) : 0;
          if (from < 0) from = 0;
          if (from < buf.length) {
            var left = copyChannel(buf, 0, from);
            var right = buf.numberOfChannels > 1 ? copyChannel(buf, 1, from) : new Float32Array(left);
            chunks.push({ rate: rate, left: left, right: right, mediaAt: src._mediaAt + (from / rate) });
          }
        }
      } catch (eCopy) {}
      if (hasTransition) {
        try { src.stop(stopAt); } catch (eStop) {}
      } else {
        try { src.onended = null; } catch (eEnded) {}
        try { src.stop(0); } catch (eStopNow) {}
        try { src.disconnect(); } catch (eDisconnect) {}
      }
    }
    var parked = out._parked || [];
    out._parked = [];
    for (i = 0; i < parked.length; i++) {
      if (parked[i] && parked[i].left && parked[i].rate) {
        chunks.push({
          rate: parked[i].rate,
          left: parked[i].left,
          right: parked[i].right || parked[i].left,
          mediaAt: isFinite(parked[i].mediaAt) ? parked[i].mediaAt : audioMediaCursor
        });
      }
    }
    var pending = out._pending || [];
    out._pending = [];
    var pendAt = audioMediaCursor;
    if (chunks.length) {
      var last = chunks[chunks.length - 1];
      pendAt = last.mediaAt + chunkDur(last);
    }
    for (i = 0; i < pending.length; i++) {
      if (!pending[i] || !pending[i].left || !pending[i].rate) continue;
      chunks.push({
        rate: pending[i].rate,
        left: pending[i].left,
        right: pending[i].right || pending[i].left,
        mediaAt: pendAt
      });
      pendAt += pending[i].left.length / pending[i].rate;
    }
    out._seekStartTime = hasTransition ? stopAt : now;
    out.startTime = out._seekStartTime;
    return chunks;
  }

  function trimChunks(chunks, targetRel) {
    var kept = [];
    var i;
    for (i = 0; i < chunks.length; i++) {
      var ch = chunks[i];
      var dur = chunkDur(ch);
      var start = ch.mediaAt;
      var end = start + dur;
      if (!(dur > 0) || !(end > targetRel + 0.001)) continue;
      if (start >= targetRel - 0.001) {
        kept.push(ch);
        continue;
      }
      var n = Math.floor((targetRel - start) * ch.rate);
      if (n < 0) n = 0;
      if (n >= ch.left.length) continue;
      kept.push({
        rate: ch.rate,
        left: ch.left.subarray(n),
        right: (ch.right || ch.left).subarray(n),
        mediaAt: targetRel
      });
    }
    return kept;
  }

  function chunksContinuous(chunks, from) {
    var at = from;
    var i;
    for (i = 0; i < chunks.length; i++) {
      if (Math.abs(chunks[i].mediaAt - at) > 0.08) return false;
      at += chunkDur(chunks[i]);
    }
    return true;
  }

  function chunksSpan(chunks) {
    var sum = 0;
    var i;
    for (i = 0; i < chunks.length; i++) sum += chunkDur(chunks[i]);
    return sum;
  }

  function commitBufferSeek(target, kept, wasPaused) {
    var out = player.audioOut;
    var targetRel = target - startAt;
    var now = 0;
    try { if (out.context) now = out.context.currentTime; } catch (eNow) { now = 0; }
    audioMediaCursor = targetRel;
    out._schedEndMedia = targetRel;
    out._schedEndCtx = now;
    out.startTime = out._seekStartTime > now ? out._seekStartTime : now;
    out._seekStartTime = 0;
    out._capture = null;
    lastHeard = targetRel;
    endCoastFrom = 0;
    seekSettleUntil = Date.now() + 700;
    videoCatching = false;
    driftSince = 0;
    driftAlerted = false;
    videoLeadSince = 0;
    videoFail = 0;
    if (wasPaused) {
      out._parked = kept;
      out._pending = [];
      out._held = true;
      out.enabled = false;
      pausePos = target;
      pauseHeard = targetRel;
      lastPlaybackPos = target;
      paused = true;
    } else {
      out._parked = [];
      out._pending = [];
      out._held = false;
      out.enabled = true;
      paused = false;
      pausePos = -1;
      if (kept.length) fadeHead(kept[0].left, kept[0].right);
      var i;
      for (i = 0; i < kept.length; i++) out.play(kept[i].rate, kept[i].left, kept[i].right);
      lastPlaybackPos = target;
    }
    paintSeekBar();
    paintPlayButton();
  }

  // MPEG-1 with no B frames. Count complete picture headers and restart at
  // the nearest preceding intra frame, retaining the same decoder clocks.
  function bufferedIntra(v, target) {
    var bits = v.bits, rate = v.frameRate;
    if (!bits || !bits.bytes || v.collectTimestamps || !v.advanceDecodedTime ||
        !v.hasSequenceHeader || !(rate >= 20 && rate <= 31)) return null;
    var count = Math.ceil((target - 0.04 - v.currentTime) * rate - 1e-7);
    if (count < 3) return null;
    var bytes = bits.bytes, end = bits.byteLength, best = null, frames = 0;
    for (var i = Math.ceil(bits.index / 8); i + 6 <= end; i++) {
      if (bytes[i] || bytes[i+1] || bytes[i+2] !== 1 || bytes[i+3] !== 0) continue;
      var type = (bytes[i+5] >> 3) & 7;
      if (type !== 1 && type !== 2) return null;
      if (frames >= count) return best;
      if (type === 1 && frames) best = { index: i * 8, seconds: frames / rate };
      frames++;
      i += 5;
    }
    return null;
  }

  // The server encodes MPEG-1 Layer II at 192 kbit/s and 44.1 kHz.
  // Validate frame boundaries and keep two preceding frames for synthesis.
  function bufferedAudioSkip(a, target) {
    var b = a.bits, dt = 1152 / 44100;
    if (!b || !b.bytes || b.index % 8 || !a.advanceDecodedTime ||
        a.collectTimestamps || a.sampleRate !== 44100 || !isFinite(a.decodedTime)) return;
    var count = Math.floor((target - a.decodedTime) / dt) - 2;
    if (count <= 0 || count > 2400) return;
    var pos = b.index / 8, data = b.bytes;
    for (var n = 0; n <= count; n++) {
      if (pos + 4 > b.byteLength || data[pos] !== 255 || data[pos+1] !== 253 ||
          (data[pos+2] & 252) !== 160) return;
      if (n < count) pos += 626 + ((data[pos+2] >> 1) & 1);
    }
    b.index = pos * 8;
    a.advanceDecodedTime(count * dt);
    audioMediaCursor += count * dt;
  }

  // Only reposition after validating both tracks, including padding and GOP type.
  function rewindPoint(target) {
    if (!player || !player.video || !player.audio || !player.audioOut || !playing ||
        isLive || ended || (streamEnded && !tailCoversTitle()) || prerolling || rebuffering ||
        recoveringStream || soundResyncing || needStreamRestart || !stageFrameReady || videoFail >= 4) return null;
    var rel = target - startAt, delta = currentPos() - target;
    if (!(delta > 0.2 && delta <= 12 && rel > 0.1)) return null;
    var v = player.video, a = player.audio, vb = v.bits, ab = a.bits;
    if (!vb || !ab || !vb.bytes || !ab.bytes || ab.index % 8 || v.collectTimestamps ||
        a.collectTimestamps || !v.hasSequenceHeader || a.sampleRate !== 44100 ||
        !(v.frameRate >= 20 && v.frameRate <= 31) || !isFinite(a.decodedTime) || !isFinite(v.decodedTime)) return null;
    var dt = 1152 / 44100, n = Math.ceil((a.decodedTime - rel) / dt) + 2;
    if (n < 2 || n > 1100) return null;
    var ap = ab.index / 8, d = ab.bytes;
    for (var k = 0; k < n; k++) {
      var p = ap - 626;
      if (p < 0) return null;
      if (d[p] !== 255 || d[p+1] !== 253 || (d[p+2] & 254) !== 160) {
        p--;
        if (p < 0 || d[p] !== 255 || d[p+1] !== 253 || (d[p+2] & 254) !== 162) return null;
      }
      ap = p;
    }
    d = vb.bytes;
    var frames = 0, end = Math.floor(vb.index / 8);
    for (var i = end - 6; i >= Math.max(0,end-16777216); i--) {
      if (d[i] || d[i+1] || d[i+2] !== 1 || d[i+3]) continue;
      var type = (d[i+5] >> 3) & 7;
      if (type !== 1 && type !== 2) return null;
      var vt = v.decodedTime - (++frames / v.frameRate);
      if (vt < rel - 1.5) return null;
      if (type === 1 && vt < rel - 0.04)
        return { vi:i*8, ai:ap*8, vt:vt, at:a.decodedTime-n*dt };
    }
    return null;
  }

  function seekInsideBuffer(target) {
    var back = rewindPoint(target);
    if (!back && !bufferCoversSeek(target)) {
      debugPlayback('buffer-seek-skip', {
        target: target,
        pos: currentPos(),
        audioAhead: audioAheadSec(),
        videoAhead: videoAheadSec(),
        prerolling: prerolling,
        videoFail: videoFail
      });
      return false;
    }
    var out = player.audioOut;
    var targetRel = target - startAt;
    var decoded = (isFinite(player.audio.decodedTime) ? player.audio.decodedTime : player.audio.currentTime);
    var wasPaused = !!paused;
    var intra = back ? null : bufferedIntra(player.video, targetRel);
    if (!intra && (targetRel - player.video.currentTime) * (fps || 24) > 360) return false;
    var harvested = harvestScheduledAudio(out, !wasPaused);
    if (back) {
      player.video.bits.index = back.vi;
      player.video.decodedTime = back.vt;
      player.audio.bits.index = back.ai;
      decoded = player.audio.decodedTime = audioMediaCursor = back.at;
      harvested = [];
    }
    var kept = trimChunks(harvested, targetRel);
    if (targetRel > decoded - 0.02) {
      bufferedAudioSkip(player.audio, targetRel);
      out._capture = [];
      var guard = 0;
      var t0 = Date.now();
      var audioOk = false;
      while (guard < 500 && Date.now() - t0 < 90) {
        var at = (isFinite(player.audio.decodedTime) ? player.audio.decodedTime : player.audio.currentTime);
        if (isFinite(at) && at >= targetRel) { audioOk = true; break; }
        if (!player.audio.decode()) break;
        guard++;
      }
      var captured = out._capture || [];
      out._capture = null;
      if (!audioOk) return false;
      var more = trimChunks(captured, targetRel);
      var i;
      for (i = 0; i < more.length; i++) kept.push(more[i]);
    } else {
      var expect = decoded - targetRel;
      if (expect > 0.45 && chunksSpan(kept) + 0.35 < expect) return false;
    }
    if (kept.length && !chunksContinuous(kept, targetRel)) return false;
    if (intra) {
      player.video.bits.index = intra.index;
      player.video.advanceDecodedTime(intra.seconds);
    }
    var v0 = Date.now();
    var videoOk = false;
    var vg = 0;
    while (vg < 400 && Date.now() - v0 < 140) {
      var vt = player.video.currentTime;
      if (isFinite(vt) && vt >= targetRel - 0.04) { videoOk = true; break; }
      var bits = player.video.bits;
      var before = bits && bits.index;
      if (!player.video.decode()) {
        // The bundled decoder returns false after consuming a GOP or sequence header.
        if (!bits || bits.index <= before || bits.index >= bits.byteLength * 8) break;
      }
      vg++;
    }
    if (!videoOk) return false;
    commitBufferSeek(target, kept, wasPaused);
    debugPlayback('buffer-seek', { target: target, keptSec: chunksSpan(kept), paused: wasPaused });
    if (!wasPaused) setStatus('재생');
    return true;
  }

  function seekTo(sec) {
    if(typeof seamTriggerReason!=='undefined'&&seamTriggerReason==='manual100')cancelSeam('seek');
    if (qualityPrep) cancelQualityPrep();
    if (!playing) return;
    if (durationSource !== playing || !(duration > 0)) {
      debugPlayback('seek-ignored-metadata-pending', {
        playing: playing,
        durationSource: durationSource,
        duration: duration
      });
      return;
    }
    if (membersShownId && membersShownId === videoIdFromSrc(playing)) {
      setStatus('회원전용 영상입니다');
      return;
    }
    if (isLive) return;
    noteManualPlaybackAction();
    if (sec < 0) sec = 0;
    if (duration && sec > duration - 2) sec = Math.max(0, duration - 2);
    seeking = false;
    seekSent = Date.now();
    seekTarget94 = sec;
    pendingSeekSec = sec;
    pendingSeekOpts = paused ? { keepPaused: true, skipInfo: true } : { skipInfo: true };
    if ($('npTime') && duration) $('npTime').textContent = fmtPlayClock(sec) + ' / ' + fmtPlayClock(duration);
    if (seekDebounce) clearTimeout(seekDebounce);
    var timer94 = seekDebounce = setTimeout(function () {
      if (timer94 !== seekDebounce) return;
      seekDebounce = null;
      var t = pendingSeekSec;
      var o = pendingSeekOpts || { skipInfo: true };
      pendingSeekSec = null;
      pendingSeekOpts = null;
      if (t == null || !playing) return;
      var jumped = false;
      try { jumped = seekInsideBuffer(t); } catch (eSeek) { jumped = false; }
      if (jumped) {
        if(typeof stats83==='function'&&typeof localStorage!=='undefined'){
          var stats100=stats83(),bins100=stats100.phases100||(stats100.phases100={});
          var local100=bins100['버퍼 시크']||(bins100['버퍼 시크']=[]);
          local100.push(Math.max(0,Date.now()-seekSent));if(local100.length>50)local100.shift();
          try{localStorage.setItem('tv83Stats',JSON.stringify(stats100));show83();}catch(_){}
        }
        adaptiveIgnoreUntil = Date.now() + AUTO_VIDEO_USER_IGNORE_MS;
        var seekSocket = streamSocket();
        var seekAudioAhead = audioAheadSec();
        var seekPackedAhead = packedAhead();
        if (!paused && (!seekSocket || seekSocket.readyState !== 1) && !tailCoversTitle()) {
          var continuationMinimum = Math.max(0.8, Math.min(3, seekAudioAhead - 0.5));
          var continuationStarted = beginSeamlessReconnect(
            false,
            quality,
            false,
            continuationMinimum,
            'buffer-seek-continuation'
          );
          debugPlayback('buffer-seek-continuation-request', {
            target: t,
            currentPosition: currentPos(),
            audioBufferSec: seekAudioAhead,
            packedBufferSec: seekPackedAhead,
            socketState: seekSocket ? seekSocket.readyState : 'missing',
            minimumBufferSec: continuationMinimum,
            candidateStarted: continuationStarted
          });
        }
        return;
      }
      if (!o.keepPaused) pausePos = -1;
      setStatus(t > 1 ? '지정한 위치로 이동 중...' : '불러오는 중');
      markManualPlaybackRestart(false);
      o.manualSeek93 = true;
      playUrl(playing, t, o);
    }, (bufferCoversSeek(sec) || (currentPos() > sec && currentPos()-sec <= 12)) ? 16 : 80);
  }

  function skipSeconds(delta) {
    var base = pendingSeekSec != null ? pendingSeekSec : currentPos();
    seekTo(base + delta);
  }

  function seekPctFromEvent(e) {
    var wrap = $('seekWrap');
    if (!wrap) return 0;
    var x = e.clientX;
    if (e.changedTouches && e.changedTouches[0]) x = e.changedTouches[0].clientX;
    else if (e.touches && e.touches[0]) x = e.touches[0].clientX;
    var r = wrap.getBoundingClientRect();
    var w = r.width || 1;
    var pct = (x - r.left) / w;
    if (pct < 0) pct = 0;
    if (pct > 1) pct = 1;
    return pct;
  }

  function previewSeek(pct) {
    pct = Math.max(0, Math.min(1, pct));
    if (!(duration > 0)) {
      pendingSeekRatio = pct;
      if ($('seekPlay')) $('seekPlay').style.width = (pct * 100) + '%';
      if ($('seekBuf')) {
        $('seekBuf').style.left = '0%';
        $('seekBuf').style.width = '0%';
      }
      if ($('seekKnob')) $('seekKnob').style.left = (pct * 100) + '%';
      if ($('seek')) $('seek').value = String(Math.round(pct * 1000));
      return;
    }
    seekPick = pct * duration;
    preview83(seekPick);
    if ($('seekPlay')) $('seekPlay').style.width = (pct * 100) + '%';
    if ($('seekKnob')) $('seekKnob').style.left = (pct * 100) + '%';
    showSeekBuf(seekPick, 0);
    if ($('seek')) $('seek').value = String(seekPick);
    if ($('npTime')) $('npTime').textContent = fmtPlayClock(seekPick) + ' / ' + fmtPlayClock(duration);
  }

  function finishSeek() {
    preview83(null);
    if (duration > 0) {
      seekTo(seekPick);
      return;
    }
    seeking = false;
    seekSent = Date.now();
    if (pendingSeekRatio != null) {
      debugPlayback('seek-queued-for-media-info', { ratio: pendingSeekRatio, source: playing });
    }
  }

  function overlayOpen() {
    var box = $('playerBox');
    return !!(box && box.classList.contains('overlay-on'));
  }

  function hideChromeOverlay() {
    var box = $('playerBox');
    if (chromeTimer) { clearTimeout(chromeTimer); chromeTimer = null; }
    if (box) box.classList.remove('overlay-on');
    setFeedLayerInset();
  }

  function armChromeTimer() {
    if (chromeTimer) { clearTimeout(chromeTimer); chromeTimer = null; }
    if (paused || ended || !playing || !videoStartWall) return;
    chromeTimer = setTimeout(function () {
      chromeTimer = null;
      if (paused || ended || !playing || !videoStartWall) return;
      hideChromeOverlay();
    }, 5000);
  }

  function showChromeOverlay() {
    var box = $('playerBox');
    if (box) box.classList.add('overlay-on');
    armChromeTimer();
    setFeedLayerInset();
  }

  function syncChromeAfterPlay() {
    if (paused || ended || !playing || !videoStartWall) {
      if (chromeTimer) { clearTimeout(chromeTimer); chromeTimer = null; }
      return;
    }
    if (overlayOpen()) armChromeTimer();
  }

  function bumpChrome() {
    if (overlayOpen()) armChromeTimer();
    else showChromeOverlay();
  }

  function onEmptyTap() {
    unlockPlaybackAudio();
    if (overlayOpen()) hideChromeOverlay();
    else showChromeOverlay();
  }

  function copyChannel(buf, channel, from) {
    var data = buf.getChannelData(channel);
    return new Float32Array(data.subarray(from));
  }

  function fadeHead(left, right) {
    var n = Math.min(220, left.length);
    var f;
    for (f = 0; f < n; f++) {
      var g = f / n;
      left[f] *= g;
      right[f] *= g;
    }
  }

  // The shared AudioContext keeps running if anything calls resume(), and the
  // samples already handed to it then play out at zero gain. Stop those
  // buffers and keep the unplayed tail so resume continues the same sound.
  function parkScheduledAudio(out) {
    if (!out || out._held) return;
    out._held = true;
    var ctx = out.context;
    var srcs = (out._srcs || []).slice();
    out._srcs = [];
    var kept = [];
    var now = 0;
    try { if (ctx) now = ctx.currentTime; } catch (eNow) { now = 0; }
    var i;
    for (i = 0; i < srcs.length; i++) {
      var src = srcs[i];
      try { src.onended = null; } catch (e0) {}
      try {
        var buf = src.buffer;
        var when = src._ctxAt;
        var rate = buf ? buf.sampleRate : 0;
        if (buf && rate > 0 && isFinite(src._mediaAt) && when != null && isFinite(when)) {
          var skip = (now - when) * (src._tvRate || 1);
          var from = skip > 0 ? Math.floor(skip * rate) : 0;
          if (from < 0) from = 0;
          if (from < buf.length) {
            var left = copyChannel(buf, 0, from);
            var right = buf.numberOfChannels > 1 ? copyChannel(buf, 1, from) : new Float32Array(left);
            if (from > 0 && kept.length === 0) fadeHead(left, right);
            kept.push({
              rate: rate,
              left: left,
              right: right,
              mediaAt: src._mediaAt + (from / rate)
            });
          }
        }
      } catch (eCopy) {}
      try { src.stop(0); } catch (e1) {}
      try { src.disconnect(); } catch (e2) {}
    }
    if (kept.length) {
      audioMediaCursor = kept[0].mediaAt;
      out._schedEndMedia = audioMediaCursor;
      out._schedEndCtx = now;
      out.startTime = now;
    }
    out._parked = kept;
  }

  function scheduleHeldAudio(out) {
    if (!out) return;
    if (out.context && out.context.state !== 'running') {
      out._held = false;
      return;
    }
    var parked = out._parked || [];
    var pending = out._pending || [];
    out._parked = [];
    out._pending = [];
    out._held = false;
    var ctx = out.context;
    if (ctx) {
      var soon = ctx.currentTime + 0.02;
      var endCtx = out._schedEndCtx || 0;
      out.startTime = endCtx > soon ? endCtx : soon;
    }
    var i;
    for (i = 0; i < parked.length; i++) out.play(parked[i].rate, parked[i].left, parked[i].right);
    for (i = 0; i < pending.length; i++) out.play(pending[i].rate, pending[i].left, pending[i].right);
  }

  function holdPlayback() {
    if (!player) return;
    hookNetBytes();
    pauseUnread = bitsUnread(player.audio) + bitsUnread(player.video);
    pauseNet0 = netBytes;
    if (player.audioOut) {
      parkScheduledAudio(player.audioOut);
      player.audioOut.enabled = false;
      try { if (player.audioOut.gain) player.audioOut.gain.gain.value = 0; } catch (e5) {}
      var ctx = player.audioOut.context;
      if (ctx && ctx.state === 'running' && ctx.suspend) {
        try { ctx.suspend(); } catch (e6) {}
      }
    }
  }

  function resumeStartupPlayback() {
    pauseHeard = 0;
    resumeHeard = 0;
    resumePending = false;
    videoCatching = false;
    pauseWall = 0;
    lastHeard = 0;
    var out = player && player.audioOut;
    if (out) {
      out.enabled = true;
      out.unlocked = true;
      out._parked = [];
      out._held = false;
    }
    sendStreamCtrl(false);
    if (player) {
      player.wantsToPlay = true;
      player.paused = false;
      if (!player.animationId && player.play) player.play();
    }
    paintSeekBar();
    setStatus(startAt > 2 ? '지정한 위치로 이동 중...' : '불러오는 중');
    showChromeOverlay();
    debugPlayback('startup-resume', {
      pendingAudioSec: pendingAudioSec(out),
      videoTime: player && player.video && isFinite(player.video.currentTime) ? player.video.currentTime : -1
    });
    function afterRun() {
      if (paused || !player) return;
      applyPlayerVol();
      unlockPlaybackAudio();
    }
    var ctx = out && out.context;
    try {
      if (ctx && ctx.state !== 'running' && ctx.resume) {
        var resumed = ctx.resume();
        if (resumed && resumed.then) resumed.then(afterRun, function () {});
        else afterRun();
      } else afterRun();
    } catch (eRun) {}
  }

  function resumePlayback() {
    if (!player) return;
    if (prerolling && !rebuffering && !videoStartWall) {
      resumeStartupPlayback();
      return;
    }
    var resumePlayer = player;
    resumeAt = Date.now();
    resumePending = true;
    videoCatching = true;
    sendStreamCtrl(false);
    resumeHeard = pauseHeard > 0 ? pauseHeard : lastHeard;
    var resumeAudioOut = resumePlayer.audioOut;
    if (resumeAudioOut) {
      resumeAudioOut.enabled = true;
      resumeAudioOut.unlocked = true;
      if (prerolling) flushPrerollAudio(resumeAudioOut);
      var ctx = resumeAudioOut.context;
      var live = playingSoundTime({ fallback: false });
      debugPlayback('resume-after-paused-seek', {
        videoTime: player.video && isFinite(player.video.currentTime) ? player.video.currentTime : -1,
        audioCursor: audioMediaCursor,
        decodedTime: player.audio && isFinite(player.audio.decodedTime) ? player.audio.decodedTime : -1,
        pendingAudioSec: pendingAudioSec(resumeAudioOut),
        parkedAudioSec: parkedAudioSec(resumeAudioOut),
        contextTime: ctx ? ctx.currentTime : -1,
        liveSoundTime: live,
        speakerHeard: speakerHeard()
      });
      // The last frame is from before the pause. Leaving its timestamp in
      // place makes a pause longer than 4s look like a stalled decoder.
      lastVideoDecodeAt = Date.now();
      seekSettleUntil = 0;
      var resumeHeldAudio = function () {
        if (paused || player !== resumePlayer) return;
        // Restore the queued tail only after the suspended context can schedule it.
        scheduleHeldAudio(resumeAudioOut);
        applyPlayerVol();
        skipVideoToSound(resumePlayer);
        scheduleResumeSync(0);
      };
      try {
        if (ctx && ctx.state !== 'running' && ctx.resume) {
          var p = ctx.resume();
          if (p && p.then) {
            p.then(resumeHeldAudio, function (error) {
              debugPlayback('resume-audio-context-failed', {
                state: ctx.state,
                error: error && error.message ? error.message : String(error)
              });
            });
          } else resumeHeldAudio();
        } else {
          resumeHeldAudio();
        }
      } catch (e) {}
    }
    player.wantsToPlay = true;
    player.paused = false;
    unlockPlaybackAudio();
    if (pendingEarlyContinue && titleStillAhead()) {
      pendingEarlyContinue = false;
      continueUnfinishedTitle();
    }
    if (!player.animationId && player.play) player.play();
    skipVideoToSound(player);
    scheduleResumeSync(0);
  }

  function togglePause(fromNextLookup) {
    if (nextVidBusy && !fromNextLookup) nextLookupPauseOverridden = true;
    if (!playing) return;
    if (membersShownId && membersShownId === videoIdFromSrc(playing)) {
      setStatus('회원전용 영상입니다');
      showChromeOverlay();
      return;
    }
    if (ended) {
      markManualPlaybackRestart(false);
      ended = false;
      hideRepeatAsk();
      playUrl(playing, 0);
      showChromeOverlay();
      return;
    }
    noteManualPlaybackAction();
    if (!paused) {
      if (!player) {
        pausePos = startAt || 0;
        paused = true;
        pauseWall = Date.now();
        freezeStartupLoadWatch();
        paintPlayButton();
        applyChrome();
        showChromeOverlay();
        paintSeekBar();
        setStatus('일시정지');
        return;
      }
      if (prerolling && !rebuffering && !videoStartWall) {
        pausePos = startAt || 0;
        pauseHeard = 0;
        lastHeard = 0;
        startupPauseHeld = true;
      } else {
        pausePos = currentPos();
        pauseHeard = playingSoundTime();
        if (!(pauseHeard > 0)) {
          try {
            pauseHeard = (player.video && player.video.currentTime) || 0;
          } catch (e0) { pauseHeard = 0; }
        }
        if (pauseHeard > 0) lastHeard = pauseHeard;
        pauseSilentClock();
      }
      paused = true;
      pauseWall = Date.now();
      freezeStartupLoadWatch();
      holdPlayback();
      applyStreamHold();
      if (na) { try { na.pause(); } catch (e) {} }
      paintPlayButton();
      applyChrome();
      showChromeOverlay();
      paintSeekBar();
      setStatus('일시정지 · 미리 받는 중');
    } else {
      paused = false;
      thawStartupLoadWatch();
      paintPlayButton();
      applyChrome();
      if ((pipePending || watchDetailLoading) && !player) {
        pauseWall = 0;
        paintSeekBar();
        setStatus(startAt > 2 ? '지정한 위치로 이동 중...' : '불러오는 중');
        showChromeOverlay();
        return;
      }
      if (player && prerolling && !rebuffering && !videoStartWall) {
        resumeStartupPlayback();
        return;
      }
      var socket = streamSocket();
      var pauseDurationMs = pauseWall ? Date.now() - pauseWall : 0;
      var reconnectReason = pauseDurationMs > 60000
        ? 'long-pause'
        : (!socket || socket.readyState !== 1 ? 'socket-unavailable' : '');
      if (reconnectReason) {
        var reconnectSec = pausePos >= 0 ? pausePos : startAt;
        var bufferedAudioSec = audioAheadSec();
        var bufferedPackedSec = packedAhead();
        pauseWall = 0;
        if (player && bufferedPackedSec >= 1 && bufferedAudioSec >= 1) {
          debugPlayback('pause-resume-buffer-preserved', {
            reason: reconnectReason,
            pauseDurationMs: pauseDurationMs,
            position: reconnectSec,
            packedBufferSec: bufferedPackedSec,
            audioBufferSec: bufferedAudioSec,
            socketState: socket ? socket.readyState : 'missing'
          });
          resumeSilentClock();
          videoCatching = true;
          resumePlayback();
          releaseSilentAudio();
          var candidateSpliceAt = currentPos() + audioAheadSec();
          var bufferedTailCoversTitle = !isLive && duration > 0 && candidateSpliceAt > duration - 1.5;
          var candidateStarted = false;
          if (!bufferedTailCoversTitle) {
            var minimumBufferSec = Math.min(3, Math.max(0.8, bufferedAudioSec - 0.5));
            candidateStarted = beginSeamlessReconnect(false, quality, false, minimumBufferSec, 'pause-buffer-resume:' + reconnectReason);
          }
          if (!candidateStarted && !bufferedTailCoversTitle) {
            var fallbackPosition = Math.max(reconnectSec, currentPos() - 0.3);
            debugPlayback('pause-resume-buffer-fallback', {
              reason: 'continuation-candidate-not-started',
              position: fallbackPosition,
              packedBufferSec: packedAhead(),
              audioBufferSec: audioAheadSec()
            });
            pausePos = -1;
            markManualPlaybackRestart(false);
            playUrl(playing, fallbackPosition, { skipInfo: true });
            paintSeekBar();
            showChromeOverlay();
            return;
          }
          if (bufferedTailCoversTitle) {
            debugPlayback('pause-resume-buffer-tail-sufficient', {
              position: currentPos(),
              candidateSpliceAt: candidateSpliceAt,
              duration: duration,
              audioBufferSec: audioAheadSec(),
              packedBufferSec: packedAhead()
            });
          }
          paintSeekBar();
          setStatus('재생');
          showChromeOverlay();
          return;
        }
        debugPlayback('pause-resume-buffer-unavailable', {
          reason: reconnectReason,
          pauseDurationMs: pauseDurationMs,
          position: reconnectSec,
          packedBufferSec: bufferedPackedSec,
          audioBufferSec: bufferedAudioSec,
          socketState: socket ? socket.readyState : 'missing'
        });
        pausePos = -1;
        markManualPlaybackRestart(false);
        playUrl(playing, reconnectSec, { skipInfo: true });
        paintSeekBar();
        showChromeOverlay();
        return;
      }
      pauseWall = 0;
      if (!player) {
        var resumeSec2 = pausePos >= 0 ? pausePos : startAt;
        pausePos = -1;
        markManualPlaybackRestart(false);
        playUrl(playing, resumeSec2);
      } else {
        resumeSilentClock();
        videoCatching = true;
        resumePlayback();
        releaseSilentAudio();
      }
      paintSeekBar();
      setStatus('재생');
      showChromeOverlay();
    }
  }

  function paintPlayButton() {
    var pausedNow = !!paused;
    var btn = $('btnPause');
    if (btn) {
      btn.classList.toggle('is-paused', pausedNow);
      btn.setAttribute('aria-label', pausedNow ? '재생' : '일시정지');
    }
    var icon = $('tapIcon');
    if (icon) {
      icon.classList.toggle('is-paused', pausedNow);
      icon.setAttribute('aria-label', pausedNow ? '재생' : '일시정지');
    }
  }

  function paintFsButton() {
    var btn = $('btnFs');
    if (btn) btn.setAttribute('aria-label', fsOn ? '전체화면 종료' : '전체화면');
    var back = $('btnWatchBack');
    if (back) back.setAttribute('aria-label', fsOn ? '전체화면 종료' : '뒤로');
  }

  function applyChrome() {
    var box = $('playerBox');
    if (!box) return;
    var overlay = box.classList.contains('overlay-on');
    var cls = 'player-box on';
    if (fsOn) cls += ' fs';
    if (fsOn && fsAlign === 'center') cls += ' fs-center';
    if (fsOn && fsAlign === 'bottom') cls += ' fs-bottom';
    if (paused) cls += ' paused';
    if (overlay) cls += ' overlay-on';
    box.className = cls;
    settleFeedLayer();
    var touchLayer = $('tapLayer');
    if (touchLayer) touchLayer.style.touchAction = fsOn ? 'none' : 'pan-y';
    paintFsButton();
    paintPrevButton();
    fitStage();
    if (stickWatchTop) {
      stickWatchTop = false;
      scrollWatchTop();
      setTimeout(scrollWatchTop, 0);
      setTimeout(scrollWatchTop, 80);
      setTimeout(scrollWatchTop, 320);
    }
  }

  function syncVideoAspect(w, h) {
    var dw = parseFloat(w) || 0;
    var dh = parseFloat(h) || 0;
    if (dw < 16 || dh < 16) return;
    var ar = dw / dh;
    if (ar < 0.2 || ar > 4) return;
    if (Math.abs(ar - videoAr) < 0.02) return;
    videoAr = ar;
    fitStage();
  }

  // Keep the same poster rectangle through metadata and first-frame decode.
  function stageAspect() {
    var poster = $('stageLoadingBg');
    if (poster && poster.getAttribute('data-poster') === '1') return 16 / 9;
    return videoAr > 0.1 ? videoAr : (16 / 9);
  }

  function applyInlineAr() {
    if (fsOn) return;
    if (!stage || !stage.parentNode) return;
    var wrap = stage.parentNode;
    wrap.style.position = 'relative';
    wrap.style.left = '';
    wrap.style.top = '';
    wrap.style.right = '';
    wrap.style.bottom = '';
    wrap.style.height = '0';
    wrap.style.transform = '';
    var ar = stageAspect();
    var bleed = document.documentElement && document.documentElement.classList.contains('watch-doc');
    if (bleed) {
      wrap.style.width = '100vw';
      wrap.style.maxWidth = '100vw';
      wrap.style.marginLeft = 'calc(50% - 50vw)';
      wrap.style.marginRight = 'calc(50% - 50vw)';
      wrap.style.paddingBottom = (100 / ar) + 'vw';
    } else {
      wrap.style.width = '100%';
      wrap.style.margin = '';
      wrap.style.paddingBottom = (100 / ar) + '%';
    }
  }

  function fitStage() {
    if (!stage || !stage.parentNode) return;
    var wrap = stage.parentNode;
    if (!fsOn) {
      applyInlineAr();
      return;
    }
    var vw = window.innerWidth || 1280;
    var vh = window.innerHeight || 720;
    var ar = stageAspect();
    var w, h;
    if (vw / vh > ar) {
      h = vh;
      w = Math.round(h * ar);
    } else {
      w = vw;
      h = Math.round(w / ar);
    }
    wrap.style.paddingBottom = '0';
    wrap.style.position = 'absolute';
    wrap.style.left = '50%';
    wrap.style.right = 'auto';
    wrap.style.width = w + 'px';
    wrap.style.height = h + 'px';
    wrap.style.margin = '0';
    if (fsAlign === 'bottom') {
      wrap.style.top = 'auto';
      wrap.style.bottom = '0';
      wrap.style.transform = 'translate(-50%, 0)';
    } else if (fsAlign === 'center') {
      wrap.style.top = '50%';
      wrap.style.bottom = 'auto';
      wrap.style.transform = 'translate(-50%, -50%)';
    } else {
      wrap.style.top = '0';
      wrap.style.bottom = 'auto';
      wrap.style.transform = 'translate(-50%, 0)';
    }
  }

  function setFs(on) {
    var box = $('playerBox');
    if (!box) return;
    fsOn = !!on;
    if (!fsOn) {
      try { sessionStorage.removeItem('tv_fs_keep'); } catch (eFsOff) {}
    }
    applyChrome();
    if (fsOn) hideChromeOverlay();
    else showChromeOverlay();
    setTimeout(fitStage, 0);
    setTimeout(fitStage, 80);
    setTimeout(function () {
      if (!playing || ended) return;
      unlockPlaybackAudio();
      requestSoundSync();
      scheduleResumeSync(0);
    }, 120);
  }

  function applyPlayerVol() {
    var pct = parseInt(($('vol') && $('vol').value) || '100', 10);
    var v = Math.max(0, Math.min(100, pct)) / 100;
    if (player) {
      try { player.volume = v; } catch (e) {}
      try {
        if (!paused && player.audioOut && player.audioOut.gain) player.audioOut.gain.gain.value = v;
      } catch (e2) {}
    }
    if (na) { na.volume = v; na.muted = pct <= 0; }
  }

  function snapVideoToAudio() {
    requestSoundSync();
  }

  function prevWatchItem() {
    var curId = (watchItem && watchItem.id) || qsVal('v') || '';
    var stack = readWatchBack();
    var i;
    for (i = stack.length - 1; i >= 0; i--) {
      var prev = stack[i];
      if (prev && ((prev.id && prev.id !== curId) || (!prev.id && prev.url))) return prev;
    }
    return null;
  }

  function paintPrevButton() {
    var btn = $('btnPrevVid');
    if (!btn) return;
    var on = !!prevWatchItem();
    btn.classList.toggle('is-off', !on);
    btn.setAttribute('aria-disabled', on ? 'false' : 'true');
  }

  function playPrevVideo() {
    if (!prevWatchItem()) {
      paintPrevButton();
      return;
    }
    cancelPassivePlaybackLoads();
    backWatch();
  }

  function playNextVideo() {
    if(!nextVidBusy&&typeof tools100!=='undefined'&&tools100&&tools100.next()){
      var entry100=tools100.next();goWatch(entry100.id,entry100.url,{duration:entry100.duration});return;
    }
    var btn = $('btnNextVid');
    if (btn && btn.getAttribute('aria-disabled') === 'true') return;
    if (nextVidBusy) return;
    var id = qsVal('v') || (watchItem && watchItem.id) || '';
    if (!id) {
      setStatus('다음 영상이 없습니다');
      return;
    }
    var forward = readWatchForward();
    while (forward.length) {
      var ahead = forward.pop();
      if (ahead && ((ahead.id && ahead.id !== id) || (!ahead.id && ahead.url))) {
        writeWatchForward(forward);
        suspendForNextVideo();
        goWatch(ahead.id, ahead.url || (ahead.id ? ('https://www.youtube.com/watch?v=' + ahead.id) : ''), {
          viaForward: true,
          holdRun: true,
          keepFs: true,
          restoreFrom: ahead.from || '',
          restoreSub: ahead.sub || '',
          members: !!ahead.members,
          channelId: ahead.ch || ''
        });
        return;
      }
    }
    writeWatchForward(forward);
    var restorePlayback = !paused && !!player;
    nextVidBusy = true;
    nextLookupRestorePlayback = restorePlayback;
    nextLookupPauseOverridden = false;
    suspendForNextVideo();
    if (restorePlayback) togglePause(true);
    setStatus('다음 영상을 불러오는 중...');
    fetchNextPlaybackItem(function (item) {
      nextVidBusy = false;
      var nowId = (watchItem && watchItem.id) || qsVal('v') || '';
      if (nowId && nowId !== id) {
        nextLookupRestorePlayback = false;
        nextLookupPauseOverridden = false;
        releaseNextNetHold();
        resumePassivePlaybackLoads();
        return;
      }
      if (!item) {
        if ($('btnNextVid')) {
          $('btnNextVid').classList.add('is-off');
          $('btnNextVid').setAttribute('aria-disabled', 'true');
        }
        var shouldResume = nextLookupRestorePlayback && !nextLookupPauseOverridden;
        nextLookupRestorePlayback = false;
        nextLookupPauseOverridden = false;
        releaseNextNetHold();
        if (shouldResume && paused && player && !ended) togglePause();
        resumePassivePlaybackLoads();
        setStatus('다음 영상이 없습니다');
        return;
      }
      nextLookupRestorePlayback = false;
      nextLookupPauseOverridden = false;
      var keepSubscriptionOrigin = nextItemKeepsSubscriptionOrigin(item);
      goWatch(item.id, item.url || ('https://www.youtube.com/watch?v=' + item.id), {
        holdRun: true,
        keepFs: true,
        keepFrom: true,
        clearOrigin: !keepSubscriptionOrigin,
        members: item.members === true,
        channelId: item.channel_id || '',
        channelName: item.uploader || item.channel || '',
        title: item.title || '',
        uploaded: item.uploaded || item.ts || 0,
        thumbnail: item.thumbnail || '',
        duration: item.duration || 0,
        views: item.views || 0
      });
    });
  }

  function readWatchBack() {
    try { return JSON.parse(sessionStorage.getItem('tv_watch_back') || '[]'); } catch (e) { return []; }
  }

  function writeWatchBack(list) {
    try { sessionStorage.setItem('tv_watch_back', JSON.stringify((list || []).slice(-20))); } catch (e) {}
  }

  function readWatchForward() {
    try { return JSON.parse(sessionStorage.getItem('tv_watch_forward') || '[]'); } catch (e) { return []; }
  }

  function writeWatchForward(list) {
    try { sessionStorage.setItem('tv_watch_forward', JSON.stringify((list || []).slice(-20))); } catch (e) {}
  }

  function currentWatchNav() {
    var id = (watchItem && watchItem.id) || qsVal('v') || '';
    var url = (watchItem && watchItem.url) || qsVal('url') || '';
    var leavingMembers = (membersShownId && id && membersShownId === id) || qsVal('m') === '1';
    return {
      id: id,
      url: url,
      from: watchFromFavs() ? 'favs' : '',
      sub: watchFromFavs() ? '' : (watchSubChannel() || ''),
      members: leavingMembers ? 1 : 0,
      ch: leavingMembers ? ((watchChannel && watchChannel.channel_id) || qsVal('ch') || '') : ''
    };
  }

  function rememberWatchForward(entry) {
    if (!entry || (!entry.id && !entry.url)) return;
    var stack = readWatchForward();
    var top = stack.length ? stack[stack.length - 1] : null;
    if (top && ((entry.id && top.id === entry.id) || (!entry.id && top.url === entry.url))) return;
    stack.push(entry);
    writeWatchForward(stack);
  }

  function takeWatchForward(id, url) {
    var stack = readWatchForward();
    var top = stack.length ? stack[stack.length - 1] : null;
    if (!top) return null;
    if (!((id && top.id === id) || (!id && url && top.url === url))) return null;
    stack.pop();
    writeWatchForward(stack);
    return top;
  }

  var openingTimer = 0;
  function clearOpening() {
    clearTimeout(openingTimer);
    document.documentElement.classList.remove('tv-opening');
  }
  if (!stage) {
    window.addEventListener('pagehide', clearOpening);
    window.addEventListener('pageshow', clearOpening);
  }
  function showOpening() {
    clearTimeout(openingTimer);
    document.documentElement.classList.add('tv-opening');
    openingTimer = setTimeout(clearOpening, 10000);
  }

  function goWatch(id, url, opts) {
    if (!stage && (id || url)) showOpening();
    if(tvClock)tvClock.select();
    opts = opts || {};
    if (!stage) dropPageLoads();
    if (!(opts.start > 2) && id) {
      var resumed = resumeFor(id, opts.duration || 0);
      if (resumed.at) opts.start = resumed.at;
    }
    if (stage) saveWatchPosition(true);
    saveBrowseState();
    rememberWatch(id, url);
    var leavingFrom = watchFromFavs() ? 'favs' : '';
    var leavingSub = watchSubChannel();
    var destFavs = false;
    var destSub = '';
    if (opts.viaForward) {
      destFavs = opts.restoreFrom === 'favs';
      destSub = destFavs ? '' : (opts.restoreSub || '');
    } else {
      if (stage) writeWatchForward([]);
      destFavs = opts.clearOrigin ? false : (opts.keepFrom ? leavingFrom === 'favs' : currentFeed === 'favs');
      if (!opts.clearOrigin && !destFavs) {
        if (opts.keepFrom) destSub = leavingSub;
        else if (currentFeed === 'subs' && selectedCh) destSub = selectedCh;
      }
    }
    if (destFavs) {
      setWatchFrom('favs');
      setWatchSub('');
    } else {
      setWatchFrom('');
      setWatchSub(destSub);
    }
    if (stage) {
      var curId = (watchItem && watchItem.id) || qsVal('v') || '';
      var curUrl = (watchItem && watchItem.url) || qsVal('url') || '';
      if ((curId && curId !== id) || (!curId && curUrl && curUrl !== url)) {
        var stack = readWatchBack();
        var top = stack.length ? stack[stack.length - 1] : null;
        var leavingMembers = (membersShownId && curId && membersShownId === curId) || qsVal('m') === '1';
        var leavingCh = leavingMembers ? ((watchChannel && watchChannel.channel_id) || qsVal('ch') || '') : '';
        if (!top || top.id !== curId || (!curId && top.url !== curUrl)) stack.push({ id: curId, url: curUrl, suggestY:currentFeed === 'suggest' ? listScrollY() : 0, from: leavingFrom, sub: leavingSub, members: leavingMembers ? 1 : 0, ch: leavingCh });
        writeWatchBack(stack);
      }
    } else {
      writeWatchBack([]);
      writeWatchForward([]);
    }
    if (opts.auto) setAutoRunCount(opts.resetRun ? 1 : autoRunCount() + 1);
    else if (!opts.holdRun) setAutoRunCount(0);
    hideAutoAsk();
    hideRepeatAsk();
    if (opts.members && id) {
      rememberMembersHint({
        id: id,
        channel_id: opts.channelId || '',
        name: opts.channelName || '',
        title: opts.title || '',
        uploaded: opts.uploaded || 0,
        thumbnail: opts.thumbnail || '',
        duration: opts.duration || 0,
        views: opts.views || 0,
        url: url || ''
      });
    }
    var fromQ = watchOriginQuery(destFavs, destSub);
    var membersQ = (opts.members && id) ? membersLinkQuery(opts.channelId || '') : '';
    var nextUrl = '';
    if (id) nextUrl = tv.url('/watch/?v=' + encodeURIComponent(id) + fromQ + membersQ);
    else if (url) nextUrl = tv.url('/watch/?url=' + encodeURIComponent(url) + fromQ);
    if (!nextUrl) return;
    if (!stage) {
      try {
        if ((opts.auto || opts.keepFs) && fsOn) sessionStorage.setItem('tv_fs_keep', '1');
        else sessionStorage.removeItem('tv_fs_keep');
      } catch (eFsKeep) {}
      try {
        if (feedLayerMode === 'open') sessionStorage.setItem('tv_feed_layer', '1');
        else sessionStorage.removeItem('tv_feed_layer');
      } catch (eLayerKeep) {}
      stashWatchStart(id, opts.start || 0);
      // Start only on an explicit selection. The watch page shares the same in-flight lookup.
      if (window.fetch && !opts.members && /^[A-Za-z0-9_-]{11}$/.test(id || '') && !opts.auto) {
        try {
          var infoUrl = tv.url('/api/media/info?url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id) + '&quality=' + saved83());
          window.fetch(infoUrl,{credentials:'same-origin',keepalive:true}).catch(function () {});
        } catch (_) {}
      }
      location.href = nextUrl;
      return;
    }
    var keepList = watchListReady() || (destFavs && currentFeed === 'favs') || (!destFavs && destSub && currentFeed === 'subs' && selectedCh === destSub);
    prepareInplaceFeed(destFavs, destSub, keepList);
    try { history.pushState({ tvWatch: 1 }, '', nextUrl); }
    catch (eHist) {
      stashWatchStart(id, opts.start || 0);
      location.href = nextUrl;
      return;
    }
    clear105();
    openWatchAt(id, url, keepList, destSub, opts.start || 0, opts.duration);
  }

  function cancelWatchSourceOpen() {
    pendingWatchSourceOpen = false;
  }

  // Cards already on screen stay there. A fresh list still loads, and the
  // list refresh button fetches again when the viewer asks.
  function watchListReady() {
    if (!list) return false;
    if (list.querySelector('.yt-card[data-id], .yt-card[data-url]')) return true;
    if (list.querySelector('.notice')) return true;
    return false;
  }

  function prepareInplaceFeed(destFavs, destSub, keepList) {
    cancelWatchSourceOpen();
    if (keepList) {
      paintFeedSub();
      return;
    }
    if (destFavs) {
      renderSkeleton();
      setChip('favs');
      showWatchFilters();
      showSubsRail(false);
      paintFeedSub();
      return;
    }
    if (destSub) {
      clearFeedChips();
      currentFeed = 'home';
      showWatchFilters();
      showSubsRail(true);
      feedSubListPending = true;
      paintFeedSub();
      renderSkeleton();
      return;
    }
    if (list) list.innerHTML = '';
    showSuggestLoading();
    paintFeedSub();
  }

  function pinWatchTop() {
    if (!stage || fsOn) return;
    scrollWatchTop();
    setTimeout(function () { if (!fsOn) scrollWatchTop(); }, 0);
    setTimeout(function () { if (!fsOn) scrollWatchTop(); }, 80);
  }

  function openWatchAt(id, url, keepList, destSub, start, knownDuration) {
    pinWatchTop();
    if (!(start > 2) && id) {
      var opened = resumeFor(id, knownDuration || 0);
      if (opened.at) start = opened.at;
    }
    playUrl(id ? ('https://www.youtube.com/watch?v=' + id) : url, start || 0, { keepList: !!keepList });
    if (destSub && !keepList) openWatchSourceChannel();
    paintPrevButton();
    // Fade from the new picture. The previous video's clock would hide the
    // controls before this one has a frame.
    videoStartWall = 0;
    showChromeOverlay();
  }

  function sameWatchList(destFavs, destSub) {
    if (destFavs) return currentFeed === 'favs';
    if (destSub) return currentFeed === 'subs' && selectedCh === destSub;
    return false;
  }

  function backWatch() {
    if (stage) saveWatchPosition(true);
    var curId = (watchItem && watchItem.id) || qsVal('v') || '';
    var stack = readWatchBack();
    var prev = null;
    while (stack.length) {
      prev = stack.pop();
      if (prev && ((prev.id && prev.id !== curId) || (!prev.id && prev.url))) break;
      prev = null;
    }
    writeWatchBack(stack);
    rememberWatchForward(currentWatchNav());
    var stayFs = !!fsOn;
    setAutoRunCount(0);
    hideRepeatAsk();
    if (prev && prev.from === 'favs') {
      setWatchFrom('favs');
      setWatchSub('');
    } else {
      setWatchFrom('');
      setWatchSub((prev && prev.sub) || '');
    }
    var fromQ = watchOriginQuery(!!(prev && prev.from === 'favs'), (prev && prev.from !== 'favs' && prev.sub) || '');
    var membersQ = (prev && prev.members && prev.id) ? membersLinkQuery(prev.ch || '') : '';
    var previousUrl = '';
    if (prev && prev.id) {
      previousUrl = tv.url('/watch/?v=' + encodeURIComponent(prev.id) + fromQ + membersQ);
    } else if (prev && prev.url) {
      previousUrl = tv.url('/watch/?url=' + encodeURIComponent(prev.url) + fromQ);
    }
    if (previousUrl) {
      if (!stage) {
        try {
          if (stayFs) sessionStorage.setItem('tv_fs_keep', '1');
          else sessionStorage.removeItem('tv_fs_keep');
        } catch (eFsBack) {}
        try {
          if (feedLayerMode === 'open') sessionStorage.setItem('tv_feed_layer', '1');
          else sessionStorage.removeItem('tv_feed_layer');
        } catch (eLayerBack) {}
        location.replace(previousUrl);
        return;
      }
      var backFavs = !!(prev && prev.from === 'favs');
      var backSub = (!backFavs && prev && prev.sub) || '';
      var backKeep = watchListReady() || sameWatchList(backFavs, backSub);
      prepareInplaceFeed(backFavs, backSub, backKeep);
      try { history.replaceState({ tvWatch: 1 }, '', previousUrl); }
      catch (eBack) { location.replace(previousUrl); return; }
      clear105();
      openWatchAt((prev && prev.id) || '', (prev && prev.url) || '', backKeep, backSub);
      if (prev.suggestY > 0 && prev.id && !fsOn) {
        var owner83 = playReq, until83 = Date.now()+4000;
        setTimeout(function restore83(){
          if (owner83 !== playReq || fsOn || qsVal('v') !== prev.id || currentFeed !== 'suggest' || listScrollY()>2) return;
          if (list && list.querySelector('.yt-card')) restoreListScroll(prev.suggestY);
          else if (Date.now()<until83) setTimeout(restore83,150);
        },380);
      }
      return;
    }
    stop(stayFs);
    location.href = tv.url('/player/');
  }

  window.addEventListener('popstate', function () {
    if (!stage) return;
    saveWatchPosition(true);
    var id = qsVal('v');
    var u = qsVal('url');
    if (!id && !u) return;
    var curId = (watchItem && watchItem.id) || '';
    if (id && curId === id && playing) return;
    if (!takeWatchForward(id, u)) rememberWatchForward(currentWatchNav());
    var destFavs = qsVal('from') === 'favs';
    var destSub = destFavs ? '' : (qsVal('sub') || '');
    if (destFavs) {
      setWatchFrom('favs');
      setWatchSub('');
    } else {
      setWatchFrom('');
      setWatchSub(destSub);
    }
    var keepList = watchListReady() || sameWatchList(destFavs, destSub);
    prepareInplaceFeed(destFavs, destSub, keepList);
    clear105();
    openWatchAt(id, u, keepList, destSub);
  });

  function clearWatchSearchResults() {
    beginReq();
    lastQuery = '';
    lastSearchItems = [];
    lastSearchChannels = [];
    lastItems = [];
    lastChannels = [];
    if ($('qWatch')) $('qWatch').value = '';
    if ($('qWatchTab')) $('qWatchTab').value = '';
    showLibTools(false);
    showSubsRail(false);
    setChip('search');
    resetPager('search', { q: '' });
    pager.more = false;
    paintMoreBar();
    if ($('relH')) $('relH').textContent = '검색 결과';
    setStatus('검색');
    if (list) list.innerHTML = '<div class="notice">다른 동영상을 검색해 보세요.</div><div class="watch-fill"></div>';
  }

  function armSearchGuard(el, q) {
    if (!el) return;
    el._guardQ = q;
    el._guardUntil = Date.now() + 500;
    if (el.value !== q) el.value = q;
    if (el._paintClear) el._paintClear();
  }

  function keepSearchText(el) {
    if (!el || !el._guardQ || Date.now() > el._guardUntil) return;
    var q = el._guardQ;
    var last = q.charAt(q.length - 1);
    if (last && el.value === q + last) el.value = q;
  }

  function bindSearchEnter(el, submit) {
    if (!el) return;
    var lastAt = 0;
    var lastQ = '';
    function run(q) {
      var now = Date.now();
      if (q === lastQ && now - lastAt < 400) return;
      lastAt = now;
      lastQ = q;
      submit(q);
    }
    el._composing = false;
    el._enterPending = false;
    el.addEventListener('compositionstart', function () { el._composing = true; });
    el.addEventListener('compositionend', function () {
      el._composing = false;
      if (!el._enterPending) return;
      el._enterPending = false;
      var q = el.value;
      rememberSearchQuery(q);
      hideSearchHist();
      setTimeout(function () { run(q); }, 0);
    });
    el.addEventListener('keydown', function (e) {
      var enter = e.key === 'Enter' || e.keyCode === 13;
      if (!enter) return;
      if (e.isComposing || e.keyCode === 229 || el._composing) {
        el._enterPending = true;
        return;
      }
      if (e.preventDefault) e.preventDefault();
      var q = el.value;
      if (suggest91 && suggest91.input === el && suggest91.index >= 0) {
        q = el.value = suggest91.rows[suggest91.index];
      }
      rememberSearchQuery(q);
      hideSearchHist();
      setTimeout(function () { run(q); }, 0);
    });
    el.addEventListener('input', function () { keepSearchText(el); });
  }

  function doWatchSearch(raw) {
    var q = String(raw || '').trim();
    if (q) rememberSearchQuery(q);
    hideSearchHist();
    armSearchGuard($('qWatch'), q);
    armSearchGuard($('qWatchTab'), q);
    if (!q) {
      clearWatchSearchResults();
      return;
    }
    if (looksLikeUrl(q)) {
      var wm = q.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([a-zA-Z0-9_-]{11})/) || (/^[a-zA-Z0-9_-]{11}$/.test(q) ? [0, q] : null);
      goWatch(wm && wm[1], q);
      return;
    }
    if ($('relH')) $('relH').textContent = '검색 결과';
    search(q);
  }
  if ($('btnWatchSearch')) $('btnWatchSearch').onclick = function () {
    doWatchSearch(($('qWatch') && $('qWatch').value) || '');
  };
  bindSearchEnter($('qWatch'), doWatchSearch);
  bindSearchClear($('qWatch'));
  bindSearchHist($('qWatch'));
  if ($('btnWatchTabSearch')) $('btnWatchTabSearch').onclick = function () {
    doWatchSearch(($('qWatchTab') && $('qWatchTab').value) || '');
  };
  bindSearchEnter($('qWatchTab'), doWatchSearch);
  bindSearchClear($('qWatchTab'));
  bindSearchHist($('qWatchTab'));

  function submitHomeSearch(raw) {
    var q = String(raw || '').trim();
    if (q) rememberSearchQuery(q);
    hideSearchHist();
    armSearchGuard($('q'), q);
    if (!q) {
      lastQuery = '';
      lastSearchItems = [];
      lastSearchChannels = [];
      loadHome();
      return;
    }
    if (looksLikeUrl(q)) {
      var m = q.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([a-zA-Z0-9_-]{11})/) || (/^[a-zA-Z0-9_-]{11}$/.test(q) ? [0, q] : null);
      goWatch(m && m[1], q);
      return;
    }
    search(q);
  }
  if ($('btnGo')) $('btnGo').onclick = function () {
    submitHomeSearch(($('q') && $('q').value) || '');
  };
  bindSearchEnter($('q'), submitHomeSearch);
  bindSearchClear($('q'));
  bindSearchHist($('q'));
  if ($('btnYtHome')) $('btnYtHome').onclick = function (e) {
    if (e && e.preventDefault) e.preventDefault();
    goYtHome();
  };
  // Manual recovery gets a new document. Never navigate from a socket callback.
  function retryStageLoad() {
    if (!qsVal('v') && !qsVal('url') && attemptedPlaySrc) {
      var id = videoIdFromSrc(attemptedPlaySrc);
      rememberWatch(id, attemptedPlaySrc);
    }
    try { sessionStorage.removeItem('tv_watch_at'); } catch (e) {}
    location.reload();
  }

  function reloadWatch() {
    var id = qsVal('v') || (watchItem && watchItem.id) || (readWatch() && readWatch().v) || '';
    var url = qsVal('url') || playing || (watchItem && watchItem.url) || '';
    rememberWatch(id, url);
    try { sessionStorage.removeItem('tv_watch_at'); } catch (eAt) {}
    unlockPlaybackAudio();
    try { sessionStorage.removeItem('tv_fs_keep'); } catch (eFsReload) {}
    try { sessionStorage.removeItem('tv_feed_layer'); } catch (eLayerReload) {}
    var fromQ = watchOriginQuery(watchFromFavs(), watchFromFavs() ? '' : watchSubChannel());
    var membersOn = (membersShownId && id && membersShownId === id) || qsVal('m') === '1' || !!membersHintFor(id);
    var membersQ = membersOn ? membersLinkQuery((watchChannel && watchChannel.channel_id) || qsVal('ch') || '') : '';
    if (id) {
      location.replace(tv.url('/watch/?v=' + encodeURIComponent(id) + fromQ + membersQ + '&r=' + Date.now()));
      return;
    }
    if (url) {
      location.replace(tv.url('/watch/?url=' + encodeURIComponent(url) + fromQ + '&r=' + Date.now()));
      return;
    }
    location.reload();
  }
  if ($('btnWatchReload')) $('btnWatchReload').onclick = function () { reloadWatch(); };
  if ($('stageRetry')) $('stageRetry').onclick = function (e) {
    if (e && e.preventDefault) e.preventDefault();
    if (e && e.stopPropagation) e.stopPropagation();
    retryStageLoad();
  };
  if ($('btnWatchBack')) $('btnWatchBack').onclick = function (e) {
    if (e && e.stopPropagation) e.stopPropagation();
    if (fsOn) { setFs(false); return; }
    backWatch();
  };
  if ($('btnBotHelp')) $('btnBotHelp').onclick = function () {
    location.href = tv.url('/help/youtube/');
  };
  if ($('btnStop')) $('btnStop').onclick = function () { stop(false); setStatus('정지'); };
  if ($('btnPause')) $('btnPause').onclick = togglePause;
  if ($('commentsPreview')) $('commentsPreview').onclick = toggleComments;
  if ($('commentsList')) $('commentsList').onclick = replyClick89;
  if ($('chAv')) $('chAv').onclick = openWatchChannel89;
  if ($('chName')) $('chName').onclick = openWatchChannel89;
  if ($('commentsAction')) $('commentsAction').onclick = loadComments;
  if ($('commentsClose')) $('commentsClose').onclick = closeComments;
  var commentSortButtons = document.querySelectorAll('[data-comment-sort]');
  for (var csi = 0; csi < commentSortButtons.length; csi++) {
    commentSortButtons[csi].onclick = function () { setCommentSort(this.getAttribute('data-comment-sort')); };
  }
  if ($('commentsList')) $('commentsList').onscroll = autoComments90;
  window.addEventListener('resize',fillComments90,false);
  if ($('btnRepeat')) $('btnRepeat').onclick = function () {
    repeatEnabled = !repeatEnabled;
    updateRepeatButton();
    if (repeatEnabled && ended) scheduleRepeatPlayback();
    if (!repeatEnabled && endMode === 'repeat') {
      clearEndTimer();
      hideRepeatAsk();
      repeatHeld = false;
      if (autoplayNext && ended) scheduleNextPlayback();
      else if (ended) setStatus('종료');
    }
  };
  if ($('btnAutoplay')) $('btnAutoplay').onclick = function () {
    autoplayNext = !autoplayNext;
    autoplayLoaded = true;
    paintAutoplayButton();
    tv.post('/api/prefs', { autoplayNext: autoplayNext }, function (code, data) {
      if (data && data.ok) {
        autoplayNext = !!data.autoplayNext;
        paintAutoplayButton();
        return;
      }
      autoplayNext = !autoplayNext;
      paintAutoplayButton();
    });
    if (!ended || repeatEnabled) return;
    if (autoplayNext) scheduleNextPlayback();
    else {
      clearEndTimer();
      setStatus('종료');
    }
  };
  if ($('btnAutoQuality')) $('btnAutoQuality').onclick = function () {
    setAutoQualityPreference(!autoQuality);
  };
  updateRepeatButton();
  paintAutoplayButton();
  paintAutoQualityButton();
  if ($('btnFromStart')) $('btnFromStart').onclick = function () {
    if (!playing) return;
    lastSavedWatchPos = 0;
    postWatchPosition(0, false);
    markManualPlaybackRestart(false);
    playUrl(playing, 0, { skipInfo: true });
  };
  if ($('playerBox')) $('playerBox').onclick = function (e) {
    if (e.target !== this) return;
    onEmptyTap();
  };
  function bindTap(el, fn) {
    if (!el) return;
    var last = 0;
    function go(e) {
      if (e) {
        if (e.preventDefault) e.preventDefault();
        if (e.stopPropagation) e.stopPropagation();
      }
      var now = Date.now();
      if (now - last < 600) return;
      last = now;
      fn();
    }
    el.ontouchend = go;
    el.onclick = function (e) {
      if (Date.now() - last < 600) {
        if (e && e.preventDefault) e.preventDefault();
        return;
      }
      go(e);
    };
  }
  (function bindCenterPress() {
    var icon = $('tapIcon');
    if (!icon) return;
    var start = null;
    var last = 0;
    var touchAt = 0;
    function run(e) {
      if (e && e.preventDefault) e.preventDefault();
      if (e && e.stopPropagation) e.stopPropagation();
      var now = Date.now();
      if (now - last < 600) return;
      last = now;
      if (!overlayOpen()) return;
      togglePause();
    }
    icon.addEventListener('touchstart', function (e) {
      touchAt = Date.now();
      var t = e.touches && e.touches[0];
      if (!t) return;
      start = { x: t.clientX, y: t.clientY, touch: true };
    }, false);
    icon.addEventListener('touchend', function (e) {
      touchAt = Date.now();
      var t = (e.changedTouches && e.changedTouches[0]) || null;
      var x = t ? t.clientX : (start ? start.x : 0);
      var y = t ? t.clientY : (start ? start.y : 0);
      var s = start;
      start = null;
      if (!s || !t) return;
      var dx = x - s.x;
      var dy = y - s.y;
      if (dx < 0) dx = -dx;
      if (dy < 0) dy = -dy;
      if (dx >= 10 || dy >= 10) {
        if (e.preventDefault) e.preventDefault();
        return;
      }
      run(e);
    }, false);
    icon.onmousedown = function (e) {
      if (Date.now() - touchAt < 700) return;
      if (e.button != null && e.button !== 0) return;
      start = { x: e.clientX, y: e.clientY, touch: false };
    };
    icon.onmouseup = function (e) {
      if (Date.now() - touchAt < 700) return;
      var s = start;
      start = null;
      if (!s || s.touch) return;
      var dx = e.clientX - s.x;
      var dy = e.clientY - s.y;
      if (dx < 0) dx = -dx;
      if (dy < 0) dy = -dy;
      if (dx >= 10 || dy >= 10) return;
      run(e);
    };
  })();
  function playerBoxOn() {
    var box = $('playerBox');
    return !!(box && box.classList && box.classList.contains('on'));
  }
  function writeBodyClass() {
    var cls = '';
    if (fsOn) cls = 'player-fs';
    if (feedLayerLayout) cls += (cls ? ' ' : '') + 'fs-feed-layer';
    document.body.className = cls;
    revealSelectedChannel(0);
  }
  function feedLayerCapPx() {
    return 560;
  }
  function feedLayerLimitPx() {
    var cap = feedLayerCapPx();
    var vw = (document.documentElement && document.documentElement.clientWidth) || window.innerWidth || cap;
    if (!(vw > 0)) return cap;
    if (vw < cap) return Math.floor(vw);
    return cap;
  }
  function setFeedLayerInset() {
    if (!feedHost) return;
    feedHost.style.bottom = '';
    if (feedLayerMode === 'flow') {
      feedHost.style.width = '';
      return;
    }
    feedHost.style.width = feedLayerLimitPx() + 'px';
  }
  function runFeedChange(nextMode, apply) {
    var y = -1;
    if (feedLayerMode === 'flow' || nextMode === 'flow') {
      y = window.pageYOffset || (document.documentElement && document.documentElement.scrollTop) || (document.body && document.body.scrollTop) || 0;
    }
    apply();
    if (y >= 0) {
      try { window.scrollTo(0, y); } catch (eScroll) {}
    }
  }
  function setFeedOpen() {
    if (!feedHost) return;
    runFeedChange('open', function () {
      feedLayerMode = 'open';
      feedLayerLayout = true;
      feedHost.style.transition = '';
      feedHost.style.transform = '';
      setFeedLayerInset();
      writeBodyClass();
    });
  }
  function setFeedPark() {
    if (!feedHost) return;
    runFeedChange('park', function () {
      feedLayerMode = 'park';
      feedLayerLayout = false;
      feedHost.className = 'feed-host feed-host-park';
      feedHost.style.transition = '';
      feedHost.style.transform = '';
      setFeedLayerInset();
      writeBodyClass();
    });
  }
  function setFeedFlow() {
    if (!feedHost) {
      feedLayerMode = 'flow';
      feedLayerLayout = false;
      return;
    }
    runFeedChange('flow', function () {
      feedLayerMode = 'flow';
      feedLayerLayout = false;
      feedHost.className = 'feed-host feed-host-flow';
      feedHost.style.transition = '';
      feedHost.style.transform = '';
      feedHost.style.bottom = '';
      feedHost.style.width = '';
      writeBodyClass();
    });
  }
  function settleFeedLayer() {
    if (!feedHost || !playerBoxOn()) {
      if (feedLayerMode !== 'drag') setFeedFlow();
      else writeBodyClass();
      return;
    }
    if (feedLayerMode === 'drag') {
      setFeedLayerInset();
      writeBodyClass();
      return;
    }
    if (feedLayerMode === 'open' || keepLayerOnBoot) {
      keepLayerOnBoot = false;
      setFeedOpen();
      return;
    }
    if (fsOn) setFeedPark();
    else setFeedFlow();
  }
  function animateFeedLayer(open) {
    if (!feedHost) return;
    var token = ++feedAnimToken;
    feedLayerMode = 'drag';
    feedLayerLayout = true;
    feedHost.className = 'feed-host feed-host-drag';
    writeBodyClass();
    setFeedLayerInset();
    feedHost.style.transition = 'transform 180ms ease-out';
    feedHost.style.transform = open ? 'translateX(0px)' : 'translateX(100%)';
    var done = false;
    function finish() {
      if (token !== feedAnimToken || done) return;
      done = true;
      feedHost.removeEventListener('transitionend', onEnd);
      if (open) setFeedOpen();
      else if (fsOn) setFeedPark();
      else setFeedFlow();
    }
    function onEnd(ev) {
      if (ev && ev.propertyName && ev.propertyName !== 'transform') return;
      finish();
    }
    feedHost.addEventListener('transitionend', onEnd);
    setTimeout(finish, 260);
  }
  function feedLayerShown() {
    return feedLayerMode === 'open' || feedLayerMode === 'drag';
  }

  function closeFeedLayer() {
    if (!feedHost || feedLayerMode === 'flow') return;
    if (feedLayerMode === 'park') {
      if (!fsOn) setFeedFlow();
      return;
    }
    animateFeedLayer(false);
  }
  function releaseFeedLayer() {
    if (!feedHost) return;
    if (feedLayerMode !== 'open' && feedLayerMode !== 'drag') return;
    if (fsOn) setFeedPark();
    else setFeedFlow();
  }
  function setupSubsStick() {
    var td = $('subsTd');
    if (!td || td.getElementsByClassName('subs-stick').length) return;
    var box = document.createElement('div');
    box.className = 'subs-stick';
    while (td.firstChild) box.appendChild(td.firstChild);
    td.appendChild(box);
  }
  function setupFeedHost() {
    var box = $('playerBox');
    var chips = $('chips');
    var tables = document.getElementsByClassName('feed-split');
    var table = tables && tables.length ? tables[0] : null;
    if (!box || !chips || !table || !chips.parentNode || $('feedHost')) return;
    var host = document.createElement('div');
    host.id = 'feedHost';
    host.className = 'feed-host feed-host-flow';
    var head = document.createElement('div');
    head.className = 'feed-layer-head';
    var title = document.createElement('div');
    title.className = 'feed-layer-title';
    title.textContent = '영상 리스트';
    var closeBtn = document.createElement('button');
    closeBtn.id = 'feedLayerClose';
    closeBtn.type = 'button';
    closeBtn.className = 'feed-layer-close';
    closeBtn.setAttribute('aria-label', '목록 닫기');
    closeBtn.innerHTML = '<svg class="feed-layer-x" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6 L18 18 M18 6 L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    var headRow = document.createElement('div');
    headRow.className = 'feed-layer-head-row';
    headRow.appendChild(title);
    headRow.appendChild(closeBtn);
    head.appendChild(headRow);
    if ($('watchTabSearch')) head.appendChild($('watchTabSearch'));
    var scroll = document.createElement('div');
    scroll.id = 'feedLayerScroll';
    scroll.className = 'feed-layer-scroll';
    chips.parentNode.insertBefore(host, chips);
    host.appendChild(head);
    host.appendChild(scroll);
    var order = [];
    order.push(chips);
    if ($('relH')) order.push($('relH'));
    if ($('libTools')) order.push($('libTools'));
    order.push(table);
    var i;
    for (i = 0; i < order.length; i++) {
      if (order[i] && order[i].parentNode) scroll.appendChild(order[i]);
    }
    var stick = document.getElementsByClassName('subs-stick');
    if (stick && stick.length && !document.getElementById('subsLayerLabel')) {
      var lab = document.createElement('div');
      lab.id = 'subsLayerLabel';
      lab.className = 'subs-layer-label';
      lab.textContent = '구독리스트';
      stick[0].insertBefore(lab, stick[0].firstChild);
    }
    closeBtn.onclick = function (e) {
      if (e && e.stopPropagation) e.stopPropagation();
      closeFeedLayer();
    };
    scroll.addEventListener('scroll', onScrollMore, false);
    feedHost = host;
    feedScroll = scroll;
  }
  (function bindStageGesture() {
    setupSubsStick();
    setupFeedHost();
    var layer = $('tapLayer');
    if (!layer) return;
    var gesture = null;
    var mouseGesture = null;
    var pageGesture = null;
    var pageMouse = null;
    var suppressLayerClick = false;
    var lastTouchAt = 0;
    function pointOf(e) {
      var t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]) || e;
      return { x: t.clientX, y: t.clientY };
    }
    var pendingTap = null;
    var skipFlashTimer = 0;
    function clearPendingTap() {
      if (!pendingTap) return;
      clearTimeout(pendingTap.timer);
      pendingTap = null;
    }
    function zoneAt(x) {
      var r = layer.getBoundingClientRect();
      var w = r.width || 1;
      var p = (x - r.left) / w;
      return p < 0.5 ? -1 : 1;
    }
    function showSkipFlash(dir) {
      var back = $('skipBack');
      var fwd = $('skipFwd');
      if (back) back.className = dir < 0 ? 'skip-flash skip-back on' : 'skip-flash skip-back';
      if (fwd) fwd.className = dir > 0 ? 'skip-flash skip-fwd on' : 'skip-flash skip-fwd';
      if (skipFlashTimer) clearTimeout(skipFlashTimer);
      skipFlashTimer = setTimeout(function () {
        skipFlashTimer = 0;
        if (back) back.className = 'skip-flash skip-back';
        if (fwd) fwd.className = 'skip-flash skip-fwd';
      }, 800);
    }
    function onStageTap(x) {
      unlockPlaybackAudio();
      var now = Date.now();
      var zone = zoneAt(x);
      if (pendingTap && (now - pendingTap.at) <= 450 && pendingTap.zone === zone) {
        pendingTap.at = now;
        pendingTap.count += 1;
        clearTimeout(pendingTap.timer);
        if (pendingTap.count >= 3) {
          var z = pendingTap.zone;
          pendingTap = null;
          if (!playing || isLive) return;
          skipSeconds(z < 0 ? -10 : 10);
          showSkipFlash(z);
          return;
        }
        pendingTap.timer = setTimeout(function () {
          pendingTap = null;
          setFs(!fsOn);
        }, 200);
        return;
      }
      clearPendingTap();
      pendingTap = {
        at: now,
        zone: zone,
        count: 1,
        timer: setTimeout(function () {
          pendingTap = null;
          onEmptyTap();
        }, 450)
      };
    }
    function layerBlockedTarget(node) {
      var t = node;
      while (t && t !== document) {
        if (t.id === 'seekWrap' || t.id === 'seek') return true;
        if (t.classList && t.classList.contains('bar-bottom')) return true;
        t = t.parentNode;
      }
      return false;
    }
    function feedLayerWidth() {
      var limit = feedLayerLimitPx();
      if (!feedHost) return limit;
      var w = feedHost.offsetWidth || 0;
      if (w > 20) return w < limit ? w : limit;
      return limit;
    }
    function moveFeedDrag(g) {
      if (!g.drag || !feedHost) return;
      var dx = g.x1 - g.x0;
      var w = g.width || 1;
      var offset = g.base + dx;
      if (offset < 0) offset = 0;
      if (offset > w) offset = w;
      g.offset = offset;
      feedHost.style.transform = 'translateX(' + offset + 'px)';
    }
    function beginFeedDrag(g) {
      if (!feedHost || !playerBoxOn()) return false;
      feedAnimToken += 1;
      var fromOpen = feedLayerMode === 'open';
      runFeedChange('drag', function () {
        feedLayerMode = 'drag';
        feedLayerLayout = true;
        feedHost.className = 'feed-host feed-host-drag';
        writeBodyClass();
        setFeedLayerInset();
        feedHost.style.transition = 'none';
        feedHost.style.transform = fromOpen ? 'translateX(0px)' : 'translateX(100%)';
      });
      var w = feedLayerWidth();
      g.base = fromOpen ? 0 : w;
      g.width = w;
      g.drag = true;
      moveFeedDrag(g);
      return true;
    }
    function flickVelocity(g) {
      var s = g.samples || [];
      if (s.length < 2) return 0;
      var last = s[s.length - 1];
      var prev = s[0];
      var i;
      for (i = s.length - 1; i >= 0; i--) {
        if (last.t - s[i].t >= 40) { prev = s[i]; break; }
      }
      var dt = last.t - prev.t;
      if (dt < 16) return 0;
      return (last.x - prev.x) / dt;
    }
    function endFeedDrag(g) {
      if (!g || !g.drag) return;
      var w = g.width || feedLayerWidth() || 1;
      var offset = g.offset != null ? g.offset : g.base;
      var vx = flickVelocity(g);
      var openAmt = w - offset;
      var open = false;
      if (vx <= -0.4) open = true;
      else if (vx >= 0.4) open = false;
      else if (openAmt >= w * 0.4) open = true;
      animateFeedLayer(!!open);
    }
    function trackMove(g, x, y) {
      g.x1 = x;
      g.y1 = y;
      if (!g.samples) g.samples = [];
      g.samples.push({ t: Date.now(), x: x });
      if (g.samples.length > 8) g.samples.shift();
      if (g.mode === 'v') return;
      var dx = x - g.x0;
      var dy = y - g.y0;
      var adx = dx < 0 ? -dx : dx;
      var ady = dy < 0 ? -dy : dy;
      if (g.mode !== 'h') {
        if (adx < 10 && ady < 10) return;
        if (ady >= adx || !feedHost || !playerBoxOn() || layerBlockedTarget(g.target)) {
          g.mode = 'v';
          return;
        }
        if (!beginFeedDrag(g)) { g.mode = 'v'; return; }
        g.mode = 'h';
        return;
      }
      moveFeedDrag(g);
    }
    function finishGesture(g) {
      if (!g) return;
      if (g.mode === 'h') {
        endFeedDrag(g);
        return;
      }
      var dx = g.x1 - g.x0;
      var dy = g.y1 - g.y0;
      var adx = dx < 0 ? -dx : dx;
      var ady = dy < 0 ? -dy : dy;
      if (adx < 10 && ady < 10) {
        onStageTap(g.x1);
        return;
      }
      clearPendingTap();
      unlockPlaybackAudio();
    }
    function newGesture(x, y, target) {
      return { x0: x, y0: y, x1: x, y1: y, target: target, mode: '', samples: [{ t: Date.now(), x: x }] };
    }
    layer.addEventListener('touchstart', function (e) {
      lastTouchAt = Date.now();
      if (!e.touches || e.touches.length !== 1) { gesture = null; return; }
      var p = pointOf(e);
      gesture = newGesture(p.x, p.y, e.target);
    }, { passive: true });
    function endTouch(e) {
      lastTouchAt = Date.now();
      if (!gesture) return;
      var g = gesture;
      gesture = null;
      var p = pointOf(e);
      if (p && isFinite(p.x)) trackMove(g, p.x, p.y);
      finishGesture(g);
    }
    layer.addEventListener('touchmove', function (e) {
      if (!gesture) return;
      if (!e.touches || e.touches.length !== 1) return;
      var p = pointOf(e);
      trackMove(gesture, p.x, p.y);
      if (gesture.mode === 'h' && e.cancelable && e.preventDefault) e.preventDefault();
    }, { passive: false });
    layer.addEventListener('touchend', function (e) { endTouch(e); }, false);
    layer.addEventListener('touchcancel', function () {
      lastTouchAt = Date.now();
      var g = gesture;
      gesture = null;
      if (g && g.mode === 'h') endFeedDrag(g);
      else clearPendingTap();
    }, false);
    layer.onmousedown = function (e) {
      if (Date.now() - lastTouchAt < 700) return;
      if (e.button != null && e.button !== 0) return;
      mouseGesture = newGesture(e.clientX, e.clientY, e.target);
    };
    document.addEventListener('mousemove', function (e) {
      if (mouseGesture) trackMove(mouseGesture, e.clientX, e.clientY);
      else if (pageMouse) trackMove(pageMouse, e.clientX, e.clientY);
    });
    document.addEventListener('mouseup', function (e) {
      if (mouseGesture) {
        var g = mouseGesture;
        mouseGesture = null;
        var x = e && typeof e.clientX === 'number' ? e.clientX : g.x1;
        var y = e && typeof e.clientY === 'number' ? e.clientY : g.y1;
        trackMove(g, x, y);
        finishGesture(g);
        return;
      }
      if (!pageMouse) return;
      var pg = pageMouse;
      pageMouse = null;
      var px = e && typeof e.clientX === 'number' ? e.clientX : pg.x1;
      var py = e && typeof e.clientY === 'number' ? e.clientY : pg.y1;
      trackMove(pg, px, py);
      if (pg.mode === 'h') {
        suppressLayerClick = true;
        setTimeout(function () { suppressLayerClick = false; }, 400);
      }
      finishPageGesture(pg);
    });
    function insideTapLayer(node) {
      return !!(layer && node && layer.contains(node));
    }
    function pageSwipeSurface(node) {
      if (!node) return false;
      var box = $('playerBox');
      if (box && (node === box || box.contains(node))) return true;
      if (feedHost && (node === feedHost || feedHost.contains(node))) return true;
      return false;
    }
    function pageSwipeBlocked(node) {
      var t = node;
      while (t && t !== document) {
        if (t.id === 'seekWrap' || t.id === 'seek') return true;
        if (t.classList && (t.classList.contains('bar-bottom') || t.classList.contains('subs-rail') || t.classList.contains('vol-wrap'))) return true;
        var tag = t.tagName ? t.tagName.toLowerCase() : '';
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
        t = t.parentNode;
      }
      return false;
    }
    function finishPageGesture(g) {
      if (!g || g.mode !== 'h') return;
      endFeedDrag(g);
    }
    function startPageGesture(x, y, target) {
      if (!fsOn || !playerBoxOn() || !feedHost) return null;
      if (insideTapLayer(target)) return null;
      if (!pageSwipeSurface(target)) return null;
      if (pageSwipeBlocked(target)) return null;
      var g = newGesture(x, y, target);
      g.page = true;
      return g;
    }
    document.addEventListener('click', function (e) {
      if (!suppressLayerClick) return;
      suppressLayerClick = false;
      if (e.preventDefault) e.preventDefault();
      if (e.stopPropagation) e.stopPropagation();
    }, true);
    document.addEventListener('touchstart', function (e) {
      suppressLayerClick = false;
      if (!fsOn || !playerBoxOn()) return;
      if (!e.touches || e.touches.length !== 1) { pageGesture = null; return; }
      var p = pointOf(e);
      var g = startPageGesture(p.x, p.y, e.target);
      if (!g) return;
      lastTouchAt = Date.now();
      pageGesture = g;
    }, { capture: true, passive: true });
    document.addEventListener('touchmove', function (e) {
      if (!pageGesture) return;
      if (!e.touches || e.touches.length !== 1) return;
      var p = pointOf(e);
      trackMove(pageGesture, p.x, p.y);
      if (pageGesture.mode === 'h' && e.cancelable && e.preventDefault) e.preventDefault();
    }, { capture: true, passive: false });
    document.addEventListener('touchend', function (e) {
      if (!pageGesture) return;
      lastTouchAt = Date.now();
      var g = pageGesture;
      pageGesture = null;
      var p = pointOf(e);
      if (p && isFinite(p.x)) trackMove(g, p.x, p.y);
      if (g.mode === 'h') {
        suppressLayerClick = true;
        if (e.cancelable && e.preventDefault) e.preventDefault();
        setTimeout(function () { suppressLayerClick = false; }, 400);
      }
      finishPageGesture(g);
    }, true);
    document.addEventListener('touchcancel', function () {
      var g = pageGesture;
      pageGesture = null;
      if (g && g.mode === 'h') endFeedDrag(g);
    }, true);
    document.addEventListener('mousedown', function (e) {
      if (Date.now() - lastTouchAt < 700) return;
      if (e.button != null && e.button !== 0) return;
      if (pageMouse || mouseGesture) return;
      var g = startPageGesture(e.clientX, e.clientY, e.target);
      if (!g) return;
      pageMouse = g;
    }, true);
  })();
  function chromeControlTarget(node) {
    var box = $('playerBox');
    if (!box || !node || !box.contains(node)) return false;
    var t = node;
    while (t && t !== box) {
      if (t.id === 'tapLayer' || t.id === 'tapIcon') return false;
      if (t.id === 'btnFs') return false;
      if (t.id === 'seekWrap' || t.id === 'btnWatchBack') return true;
      if (t.classList && (t.classList.contains('bar-bottom') || t.classList.contains('ctrl') || t.classList.contains('autoplay-toggle') || t.classList.contains('vol-wrap') || t.classList.contains('hud-back'))) return true;
      var tag = t.tagName ? t.tagName.toLowerCase() : '';
      if (tag === 'button' || tag === 'input') return true;
      t = t.parentNode;
    }
    return false;
  }
  document.addEventListener('touchstart', function (e) {
    if (chromeControlTarget(e.target)) bumpChrome();
  }, { capture: true, passive: true });
  document.addEventListener('mousedown', function (e) {
    if (chromeControlTarget(e.target)) bumpChrome();
  }, true);
  bindTap($('btnBack'), function () { skipSeconds(-10); });
  bindTap($('btnFwd'), function () { skipSeconds(10); });
  bindTap($('btnPrevVid'), function () { playPrevVideo(); });
  bindTap($('btnNextVid'), function () { playNextVideo(); });
  if ($('btnFs')) $('btnFs').onclick = function (e) { if (e) e.stopPropagation(); setFs(!fsOn); };
  var lastVol = 100;
  var volTouched = false;
  var volSaveTimer = 0;
  function saveVolumePref(pct) {
    if (!signedIn) return;
    if (volSaveTimer) clearTimeout(volSaveTimer);
    volSaveTimer = setTimeout(function () {
      volSaveTimer = 0;
      tv.post('/api/prefs', { volume: pct }, function () {});
    }, 300);
  }
  function setVol(pct, opts) {
    pct = Math.max(0, Math.min(100, pct));
    if ($('vol')) $('vol').value = String(pct);
    var v = pct / 100;
    applyPlayerVol();
    if (na) { na.volume = v; na.muted = pct <= 0; }
    if ($('btnMute')) $('btnMute').textContent = pct <= 0 ? '✕' : '♪';
    if (!opts || !opts.quiet) saveVolumePref(pct);
  }
  if ($('vol')) $('vol').oninput = function () {
    volTouched = true;
    lastVol = parseInt(this.value, 10) || 0;
    setVol(lastVol);
    bumpChrome();
  };
  if ($('btnMute')) $('btnMute').onclick = function () {
    volTouched = true;
    var cur = parseInt(($('vol') && $('vol').value) || '100', 10);
    if (cur > 0) { lastVol = cur; setVol(0); }
    else setVol(lastVol || 100);
  };
  if ($('seekWrap')) {
    var wrap = $('seekWrap');
    wrap.ontouchstart = function (e) {
      seekTouch = true;
      seeking = true;
      previewSeek(seekPctFromEvent(e));
      if (e.preventDefault) e.preventDefault();
    };
    wrap.ontouchmove = function (e) {
      if (!seeking) return;
      bumpChrome();
      previewSeek(seekPctFromEvent(e));
      if (e.preventDefault) e.preventDefault();
    };
    wrap.ontouchend = function (e) {
      if (!seeking) return;
      previewSeek(seekPctFromEvent(e));
      finishSeek();
      seekTouch = false;
    };
    wrap.onmousedown = function (e) {
      if (seekTouch) return;
      seeking = true;
      previewSeek(seekPctFromEvent(e));
    };
    wrap.onmousemove = function (e) {
      if (seekTouch || !seeking) return;
      bumpChrome();
      previewSeek(seekPctFromEvent(e));
    };
    wrap.onmouseup = function (e) {
      if (seekTouch) { seekTouch = false; return; }
      if (!seeking) return;
      previewSeek(seekPctFromEvent(e));
      finishSeek();
    };
    wrap.onmouseleave = function () {
      preview83(null);
      if (seekTouch || !seeking) return;
      seeking = false;
    };
    wrap.onclick = function (e) {
      if (seekTouch) { seekTouch = false; return; }
      if (Date.now() - seekSent < 1200) return;
      previewSeek(seekPctFromEvent(e));
      finishSeek();
      if (e.stopPropagation) e.stopPropagation();
    };
  }
  if ($('seek')) {
    $('seek').oninput = function () {
      bumpChrome();
      seeking = true;
      var v = parseFloat(this.value) || 0;
      var max = parseFloat(this.max) || 1000;
      previewSeek(Math.max(0, Math.min(1, v / (duration > 0 ? duration : max))));
    };
    $('seek').onchange = function () {
      // Suppress a duplicate change event, never a new target.
      if (Date.now() - seekSent < 400 && Math.abs(Number(this.value)-seekTarget94) < 0.5) return;
      if (duration > 0) seekTo(parseFloat(this.value) || 0);
      else finishSeek();
    };
  }

  function bindToggleBtns(sel, cls, apply, restart) {
    var btns = document.querySelectorAll(sel);
    for (var i = 0; i < btns.length; i++) {
      btns[i].onclick = function () {
        apply(this);
        for (var j = 0; j < btns.length; j++) btns[j].className = 'ctrl ' + cls;
        this.className = 'ctrl ' + cls + ' on';
        if (restart !== false && playing) {
          markManualPlaybackRestart(true);
          playUrl(playing, currentPos());
        }
      };
    }
  }
  var qualityPrep = null, qualityNoticeTimer = null, qualityMemo83 = {};
  function qualityNotice(text, dismiss) {
    var notice = $('qualityNotice');
    if (!notice) return;
    clearTimeout(qualityNoticeTimer);
    notice.textContent = text;
    notice.hidden = !text;
    if (dismiss) qualityNoticeTimer = setTimeout(function () { qualityNotice(''); }, 4200);
  }
  function cancelQualityPrep() {
    var job = qualityPrep;
    if (!job) return;
    qualityPrep = null;
    clearTimeout(job.timer);
    qualityNotice('');
    paintQualityButtons();
    job.button.removeAttribute('aria-busy');
    forgetLive(job.x);
  }

  function chooseQuality(button) {
    var target = parseInt(button.getAttribute('data-q'), 10) || 360;
    if (target !== 360 && target !== 480 && target !== 720) return;
    if (autoQuality || (!autoQualityLoaded && !autoQualityTouched)) setAutoQualityPreference(false, 'manual-quality');
    if(typeof seamTriggerReason!=='undefined'&&seamTriggerReason==='manual100')cancelSeam('new-choice');
    if (qualityPrep && qualityPrep.target === target) return;
    cancelQualityPrep();
    if (target === quality) { rememberQuality107(target); paintQualityButtons(); return; }
    var src = playing, selected83 = Date.now();
    function commit(info) {
      if(info&&info.parallel100&&!paused&&!seamPlayer&&!prerolling&&!rebuffering&&rate83()===1&&packedAhead()>=4&&beginSeamlessReconnect(false,target,true,4,'manual100')){
        seamPlayer.selected100=selected83;paintQualityButtons();return;
      }
      var at = src ? currentPos() : 0;
      rememberQuality107(target);
      quality = target;
      paintQualityButtons();
      if (!src) return;
      markManualPlaybackRestart(true);
      playUrl(src, at, { keepPaused: paused, keepList: true, selected83:selected83, quality100:true, skipInfo: !!info });
      if (info && info.width > 0 && info.height > 0) {
        videoAr = info.aspect > 0.1 ? info.aspect : info.width / info.height;
        stage.width = info.width;
        stage.height = info.height;
        fitStage();
      }
    }
    if (!src || !player || !stageFrameReady || ended || isLive ||
        durationSource !== src || !(duration > 0) || nextNetHold) {
      commit(null);
      return;
    }
    // Keep the current decoder running while the server resolves the selected quality.
    var job = qualityPrep = { target: target, button: button };
    var owner = player, seq = playReq, gen = streamGen;
    paintQualityButtons();
    qualityNotice('');
    button.setAttribute('aria-busy', 'true');
    function finish(code, info) {
      if (qualityPrep !== job) return;
      cancelQualityPrep();
      if (owner !== player || seq !== playReq || gen !== streamGen || playing !== src ||
          ended || nextNetHold || autoQuality || isLive) return;
      if (code !== 200 || !info || !info.ok || info.isLive) {
        var why = code === 0 ? '응답 지연 또는 연결 오류' :
          (code === 403 || /\b403\b/.test(String(info && info.error))) ? '요청 거절 (403)' : '주소 조회 실패';
        qualityNotice(target + 'p ' + why + ' · ' + quality + 'p 유지', true);
        return;
      }
      qualityMemo83[target] = {src:src, until:Date.now()+15000, info:{ok:true,width:info.width,height:info.height,aspect:info.aspect}};
      commit(info);
    }
    var prior = qualityMemo83[target];
    if (prior && prior.src === src && prior.until > Date.now()) {
      cancelQualityPrep();
      commit(prior.info);
      return;
    }
    job.timer = setTimeout(function () { finish(0); }, 25000);
    job.x = tv.get('/api/media/info?url=' + encodeURIComponent(src) + '&quality=' + target, finish, true);
  }
  function bindManualQuality() {
    var buttons = document.querySelectorAll('.qbtn');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].onclick = function () { chooseQuality(this); };
    }
  }
  bindManualQuality();
  paintQualityButtons();
  bindToggleBtns('.fbtn', 'fbtn', function (el) {
    fps = parseInt(el.getAttribute('data-fps'), 10) === 30 ? 30 : 24;
  });
  bindToggleBtns('.rbtn', 'rbtn', function (el) {
    vbrLow = el.getAttribute('data-vbr') === 'low';
  });
  bindToggleBtns('.fmtbtn', 'fmtbtn', function (el) {
    streamFormat = el.getAttribute('data-format') || '134+140';
  });
  bindToggleBtns('.bbtn', 'bbtn', function (el) {
    var n = parseInt(el.getAttribute('data-buf'), 10);
    manualBuffer83 = true;
    bufTarget = (n === 10 || n === 20 || n === 30 || n === 60) ? n : 60;
    applyStreamHold();
  }, false);
  bindToggleBtns('.abtn', 'abtn', function (el) {
    var align = el.getAttribute('data-align');
    fsAlign = (align === 'center' || align === 'bottom') ? align : 'top';
    if (fsOn) applyChrome();
  }, false);

  function eventSubEl(from) {
    var t = from;
    while (t && t !== document && !(t.getAttribute && t.getAttribute('data-sub'))) t = t.parentNode;
    if (!t || t === document) return null;
    return t.getAttribute('data-sub') ? t : null;
  }

  function fireSubFromEl(t) {
    if (!t) return;
    var id = t.getAttribute('data-sub');
    if (!id) return;
    var name = t.getAttribute('data-subname') || '';
    var ch = channelById(id);
    if (name && (!ch.name || ch.name === ch.channel_id)) ch.name = name;
    if (lastChannels && lastChannels.length) {
      for (var i = 0; i < lastChannels.length; i++) {
        if (lastChannels[i].channel_id === id) {
          ch = lastChannels[i];
          break;
        }
      }
    }
    toggleSubChannel(ch);
  }

  if (list) {
    list.ontouchend = function (e) {
      var subEl = eventSubEl(e.target);
      if (!subEl) return;
      fireSubFromEl(subEl);
    };
    list.onclick = function (e) {
    var el = e.target;
    var subEl = eventSubEl(e.target);
    if (subEl && list.contains(subEl)) {
      if (e.stopPropagation) e.stopPropagation();
      fireSubFromEl(subEl);
      return;
    }
    var chEl = e.target;
    while (chEl && chEl !== list && !(chEl.getAttribute && chEl.getAttribute('data-ch'))) chEl = chEl.parentNode;
    if (chEl && chEl !== list && chEl.getAttribute('data-ch')) {
      if (pager.watchCard89 && pager.id===chEl.getAttribute('data-ch')) return;
      openSearchChannel(chEl.getAttribute('data-ch'));
      return;
    }
    var openCh = e.target;
    while (openCh && openCh !== list && !(openCh.getAttribute && openCh.getAttribute('data-open-ch'))) openCh = openCh.parentNode;
    if (openCh && openCh !== list && openCh.getAttribute('data-open-ch')) {
      if (e.preventDefault) e.preventDefault();
      if (e.stopPropagation) e.stopPropagation();
      openSearchChannel(openCh.getAttribute('data-open-ch'), openCh.getAttribute('data-open-chname') || '');
      return;
    }
    while (el && el !== list && !el.getAttribute('data-url') && !el.getAttribute('data-id')) el = el.parentNode;
    if (!el || el === list) return;
    if (current105()&&el.getAttribute('data-id')===current105()) return;
    var stayFs = !!fsOn;
    releaseFeedLayer();
    rememberWatchPreview(el);
    var watchOpts = { duration: parseFloat(el.getAttribute('data-dur')) || 0 };
    if (el.getAttribute('data-members') === '1') {
      var av = el.querySelector('.yt-card-av');
      watchOpts = {
        members: true,
        channelId: (av && av.getAttribute('data-chid')) || '',
        channelName: (av && av.getAttribute('data-chname')) || '',
        title: el.getAttribute('data-title') || '',
        uploaded: parseInt(el.getAttribute('data-uploaded') || '0', 10) || 0,
        thumbnail: el.getAttribute('data-thumb') || '',
        duration: parseFloat(el.getAttribute('data-dur') || '0') || 0,
        views: parseInt(el.getAttribute('data-views') || '0', 10) || 0
      };
    }
    if (stayFs) {
      watchOpts.keepFs = true;
    }
    var resumeAt = resumeFor(el.getAttribute('data-id'), el.getAttribute('data-dur'), el.getAttribute('data-pos')).at;
    if (resumeAt) {
      watchOpts.start = resumeAt;
    }
    if (currentFeed !== 'search') clearSearchBox();
    goWatch(el.getAttribute('data-id'), el.getAttribute('data-url'), watchOpts);
  };
  }
  if ($('btnFavWatch')) $('btnFavWatch').onclick = function () {
    var id = this.getAttribute('data-star') || (watchItem && watchItem.id);
    toggleFav(id);
  };
  if ($('btnSub')) $('btnSub').onclick = function () { toggleSub(); };
  if ($('btnFeedSub')) $('btnFeedSub').onclick = function () {
    if (this.disabled || !selectedCh) return;
    toggleSubChannel(feedSubCh || channelById(selectedCh));
  };
  if ($('subsFind')) {
    bindSearchClear($('subsFind'));
    $('subsFind').oninput = function () {
      subsFindQ = this.value.trim();
      var vis = filteredSubList();
      renderRail();
      if (currentFeed !== 'subs') return;
      if (!vis.length) {
        if (list) list.innerHTML = '<div class="notice">해당하는 채널이 없습니다</div>';
        return;
      }
      if (!selectedCh || !vis.some(function (ch) { return ch.channel_id === selectedCh; })) {
        openChannel(vis[0].channel_id);
      }
    };
  }
  if ($('libSorts')) $('libSorts').onclick = function (e) {
    var s = e.target.getAttribute('data-sort');
    if (!s) return;
    libSort = s;
    suggestSortSet = true;
    paintSortChips();
    if (feedUsesLibView(currentFeed)) applyLibView();
  };
  function paintLogoutLabel() {
    var els = document.querySelectorAll('.js-logout');
    for (var i = 0; i < els.length; i++) els[i].textContent = '로그아웃';
  }

  function doLogout() {
    tools100.reset();startSuggest91.memo100=null;
    signedIn = false;
    prefGen++;
    searchHistGen++;
    try { if (fsOn) setFs(false); } catch (e) {}
    try { stop(false); } catch (e) {}
    try { localStorage.removeItem('tv_browse'); } catch (e) {}
    clearSearchBox();
    tv.logout(function () {
      favIds = {};
      favHeldOff = {};
      favWant = {};
      favKnown = {};
      favPending = {};
      favFail = {};
      favCacheItem = null;
      relatedCacheItem = null;
      suggestCacheItem = null;
      feedSnap = {};
      recentSearches = [];
      searchHistoryOn = true;
      hideSearchHist();
      hideSearchBack();
      relatedShareId = '';
      relatedShareSeq = 0;
      sharedSubLoadId = '';
      watchPrefetchMask = {};
      abortWatchListPrefetch();
      subIds = {};
      subKept = {};
      subRailWasIn = {};
      subList = [];
      subVideoCache = {};
      subsWarmGen++;
      subsWarmId = '';
      subsWarmPaint = null;
      subsOpen = null;
      libRaw = [];
      lastItems = [];
      selectedCh = '';
      signedIn = false;
      autoplayNext = false;
      autoplayLoaded = false;
      paintAutoplayButton();
      paintLogoutLabel();
      loadFavMap();
      loadSubMap();
      tv.get('/api/auth/status', function (c, d) {
        signedIn = !!(d && d.authed);
        paintLogoutLabel();
        if (signedIn) {loadAutoplayPref();tools100.init();}
      });
      if (stage) {
        var vid = qsVal('v');
        var u = qsVal('url');
        if (vid) playUrl('https://www.youtube.com/watch?v=' + vid);
        else if (u) playUrl(u);
      } else {
        loadHome();
      }
    });
  }

  var logoutEls = document.querySelectorAll('.js-logout');
  for (var li = 0; li < logoutEls.length; li++) {
    logoutEls[li].onclick = function (e) {
      if (e && e.stopPropagation) e.stopPropagation();
      doLogout();
    };
  }
  if ($('subsRail')) $('subsRail').onclick = function (e) {
    var el = e.target;
    while (el && el !== this && !(el.getAttribute && el.getAttribute('data-ch'))) el = el.parentNode;
    if (!el || el === this) return;
    openChannel(el.getAttribute('data-ch'), { scrollListTop: true });
  };

  if ($('moreBar')) $('moreBar').onclick = function () { loadMore(); };
  window.addEventListener('scroll', onScrollMore, false);
  window.addEventListener('resize', scheduleFill, false);
  document.addEventListener('touchend', onScrollMore, false);

  function openWatchSearchTab() {
    hideSearchBack();
    setFeedSpin(false);
    setChip('search');
    showWatchFilters();
    showSubsRail(false);
    resetPager('search', { q: lastQuery || '' });
    if (!lastQuery) {
      lastItems = [];
      lastChannels = [];
      if (list) list.innerHTML = '<div class="notice">다른 동영상을 검색해 보세요.</div><div class="watch-fill"></div>';
      paintMoreBar();
      setStatus('검색');
      return;
    }
    if (lastSearchItems && lastSearchItems.length) {
      lastChannels = lastSearchChannels;
      libRaw = lastSearchItems.slice();
      var snap = feedSnap[searchSnapKey(lastQuery, 'search')];
      pager.offset = snap && snap.offset || libRaw.length;
      pager.more = snap ? !!snap.more : libRaw.length >= VIDEO_PAGE;
      applyLibView('검색 결과 없음');
      setStatus('"' + lastQuery + '" 검색 결과 ' + lastItems.length + '개');
      return;
    }
    search(lastQuery, 'search');
  }

  var revealRailTimer = 0;
  function revealSelectedChannel(attempt) {
    if (revealRailTimer) {
      clearTimeout(revealRailTimer);
      revealRailTimer = 0;
    }
    var rail = $('subsRail');
    if (!rail || !rail.getBoundingClientRect) return;
    var on = rail.querySelector('.sub-ch.on');
    if (!on || !on.getBoundingClientRect) return;
    var railRect = rail.getBoundingClientRect();
    var onRect = on.getBoundingClientRect();
    var ready = railRect.width > 1 && railRect.height > 1 && onRect.width > 1 && onRect.height > 1;
    var hidden = !ready;
    if (ready) {
      if (onRect.top < railRect.top - 1) rail.scrollTop -= railRect.top - onRect.top;
      else if (onRect.bottom > railRect.bottom + 1) rail.scrollTop += onRect.bottom - railRect.bottom;
      if (onRect.left < railRect.left - 1) rail.scrollLeft -= railRect.left - onRect.left;
      else if (onRect.right > railRect.right + 1) rail.scrollLeft += onRect.right - railRect.right;
      railRect = rail.getBoundingClientRect();
      onRect = on.getBoundingClientRect();
      hidden = onRect.top < railRect.top - 1 || onRect.bottom > railRect.bottom + 1
        || onRect.left < railRect.left - 1 || onRect.right > railRect.right + 1;
    }
    attempt = Number(attempt) || 0;
    if (!hidden || attempt >= 4) return;
    revealRailTimer = setTimeout(function () {
      revealRailTimer = 0;
      revealSelectedChannel(attempt + 1);
    }, attempt === 0 ? 50 : 160);
  }

  function openWatchSourceChannel() {
    if (!stage) return;
    var id = watchSubChannel();
    if (!id || !watchKeepsSubList() || currentFeed === 'subs') return;
    if (!subsMapReady) { pendingWatchSourceOpen = true; return; }
    pendingWatchSourceOpen = false;
    var videoId = videoIdFromSrc(playing) || qsVal('v') || '';
    if (!subChannelById(id)) {
      feedSubListPending = false;
      if (selectedCh === id) {
        selectedCh = '';
        feedSubCh = null;
        renderRail();
      }
      paintFeedSub();
      setChip('suggest');
      if (videoId) loadSuggest(videoId, reqSeq);
      return;
    }
    openChannel(id, { keepSeq: true });
  }

  function suggestTargetId() {
    var id = videoIdFromSrc(playing);
    if (id) return id;
    if (watchDetailLoading || pipePending || !watchItem || !watchItem.id) return '';
    if (watchItem.members || (playing && player && sameWatch(playing) && watchItem.url === playing)) return watchItem.id;
    return '';
  }

  function pumpSuggestHold() {
    suggestHoldTimer = 0;
    if (!suggestHoldSeq || !stillReq(suggestHoldSeq) || currentFeed !== 'suggest') {
      suggestHoldSeq = 0;
      suggestHoldForce = false;
      return;
    }
    if ($('watchH') && $('watchH').textContent === '재생할 수 없음') {
      suggestHoldSeq = 0;
      suggestHoldForce = false;
      if ($('relH')) $('relH').textContent = '추천 영상';
      if (list) list.innerHTML = '<div class="notice">추천 영상을 불러오지 못했습니다</div>';
      return;
    }
    var id = suggestTargetId();
    if (!id) {
      suggestHoldTimer = setTimeout(pumpSuggestHold, 200);
      return;
    }
    var seq = suggestHoldSeq;
    suggestHoldSeq = 0;
    suggestHoldForce = false;
    loadSuggest(id, seq, null, { refresh: true });
  }

  function requestWatchSuggest(opts) {
    opts = opts || {};
    hideSearchHist();
    hideSearchBack();
    setChip('suggest');
    showWatchFilters();
    showSubsRail(false);
    ensureSuggestSort();
    if (suggestHoldTimer) { clearTimeout(suggestHoldTimer); suggestHoldTimer = 0; }
    var seq = beginReq();
    var id = suggestTargetId();
    if (!id) {
      setFeedSpin(false);
      showSuggestLoading();
      suggestHoldSeq = seq;
      suggestHoldForce = !!opts.fresh;
      suggestHoldTimer = setTimeout(pumpSuggestHold, 200);
      return;
    }
    suggestHoldSeq = 0;
    suggestHoldForce = false;
    loadSuggest(id, seq, null, { refresh: !!opts.fresh });
  }

  function openWatchSuggestTab() {
    requestWatchSuggest();
  }

  // A video opened from a subscription channel already loads that channel's
  // uploads. The 채널 영상 tab shows those same rows instead of asking again.
  function watchSharedSubId() {
    var id = watchSubChannel();
    if (!id) return '';
    if (subVideoCache[id] && subVideoCache[id].ok) return id;
    if (subChannelById(id) || subIds[id]) return id;
    if ((subsOpen && subsOpen.id === id) || subsWarmId === id || sharedSubLoadId === id) return id;
    return '';
  }

  function channelListInFlight(id) {
    if (!id) return false;
    if (subsOpen && subsOpen.id === id) return true;
    if (subsWarmId === id || sharedSubLoadId === id) return true;
    return false;
  }

  function sharedRelatedTitle(id) {
    var name = '';
    if (watchChannel && watchChannel.channel_id === id) name = watchChannel.name || watchChannel.uploader || '';
    if (!name) {
      var ch = subChannelById(id) || subIds[id];
      name = (ch && (ch.name || ch.uploader)) || '';
    }
    return name ? (name + '의 다른 영상') : '이 채널의 다른 영상';
  }

  function paintSharedRelated(id) {
    var cached = subVideoCache[id];
    if (!cached || !cached.ok || currentFeed !== 'related') return false;
    relatedShareId = id;
    setChip('related');
    showWatchFilters();
    showSubsRail(false);
    resetPager('subchannel', { id: id, name: subChannelName(id) });
    if ($('relH')) $('relH').textContent = sharedRelatedTitle(id);
    libRaw = (cached.items || []).slice();
    pager.offset = libRaw.length;
    pager.more = cached.more !== false && libRaw.length > 0;
    logSubs('채널 영상 · 구독 목록 사용 · ' + subChannelName(id) + ' · 영상 ' + libRaw.length + '개');
    applyLibView('채널 영상이 없습니다');
    paintMoreBar();
    ensureSharedStats(id);
    return true;
  }

  // The channel view already asks once for view counts and member labels.
  // Showing that same list on 채널 영상 keeps that one pass and does not start another.
  function ensureSharedStats(id) {
    var cached = subVideoCache[id];
    if (!cached || !cached.ok || cached.detailed) return;
    if (currentFeed !== 'related' || relatedShareId !== id) return;
    if (subStatsInflightId === id || (subVideoCache[id] && subVideoCache[id].detailed)) return;
    if (pendingSubStats && pendingSubStats.id === id && stillReq(pendingSubStats.seq)) return;
    var seq = (relatedShareSeq && stillReq(relatedShareSeq)) ? relatedShareSeq : reqSeq;
    refreshSubStats(id, seq);
  }

  function startSharedSubLoad(id, seq) {
    if (!id || channelListInFlight(id)) return;
    if (subVideoCache[id] && subVideoCache[id].ok) {
      paintSharedRelated(id);
      return;
    }
    sharedSubLoadId = id;
    relatedShareId = id;
    relatedShareSeq = seq;
    subPriority++;
    var owner88 = subsOpen = { id: id, seq: seq };
    tv.get('/api/subscriptions/channel?id=' + encodeURIComponent(id) + '&limit=' + VIDEO_PAGE + '&quick=1', function (code, data) {
      if (subPriority > 0) subPriority--;
      if (sharedSubLoadId === id) sharedSubLoadId = '';
      var paint = subsWarmPaint && subsWarmPaint.id === id ? subsWarmPaint : null;
      if (subsOpen === owner88) subsOpen = null;
      if (!(data && data.ok)) {
        markSubFailed(id, (data && data.error) || '응답 없음');
        return;
      }
      rememberSubCache(id, data);
      if (data.channel) mergeOpenChannel(id, data.channel);
      if (paint && stillReq(paint.seq) && currentFeed === 'subs' && selectedCh === id) {
        subsWarmPaint = null;
        finishFeedSubLoad(id);
        paintSubItems(id, (subVideoCache[id] && subVideoCache[id].items) || [], data.more);
        if (data.quick) refreshSubStats(id, paint.seq);
        return;
      }
      if (currentFeed === 'related' && relatedShareId === id && stillReq(seq) && data.quick) {
        refreshSubStats(id, seq);
      }
    });
  }

  function reloadSharedRelated(id) {
    var seq = beginReq();
    relatedShareId = id;
    relatedShareSeq = seq;
    if (subVideoCache[id] && subVideoCache[id].ok) {
      paintSharedRelated(id);
      setFeedSpin(true);
    } else {
      setFeedSpin(false);
      showRelatedLoading();
    }
    subPriority++;
    fastList('/api/subscriptions/channel?id=' + encodeURIComponent(id) + '&limit=' + VIDEO_PAGE, function (code, data) {
      if (subPriority > 0) subPriority--;
      if (!stillReq(seq) || currentFeed !== 'related' || relatedShareId !== id) return;
      setFeedSpin(false);
      if (data && data.ok && data.items) {
        subVideoCache[id] = {
          ok: true,
          failed: false,
          items: data.items.slice(),
          more: data.more !== false && data.items.length > 0,
          channel: data.channel || (subVideoCache[id] && subVideoCache[id].channel) || null,
          detailed: true
        };
        if (data.channel) mergeOpenChannel(id, data.channel);
        paintSharedRelated(id);
        return;
      }
      if (subVideoCache[id] && subVideoCache[id].ok) paintSharedRelated(id);
    });
  }

  function openWatchRelatedTab() {
    hideSearchHist();
    hideSearchBack();
    var shareId = watchSharedSubId();
    if (shareId && !(subVideoCache[shareId] && subVideoCache[shareId].failed)) {
      var shareSeq = beginReq();
      relatedShareId = shareId;
      relatedShareSeq = shareSeq;
      if (subVideoCache[shareId] && subVideoCache[shareId].ok) {
        setChip('related');
        showWatchFilters();
        paintSharedRelated(shareId);
        setFeedSpin(false);
        return;
      }
      setChip('related');
      showWatchFilters();
      showSubsRail(false);
      resetPager('subchannel', { id: shareId, name: subChannelName(shareId) });
      pager.more = false;
      paintMoreBar();
      showRelatedLoading();
      if (!channelListInFlight(shareId)) startSharedSubLoad(shareId, shareSeq);
      return;
    }
    relatedShareId = '';
    relatedShareSeq = 0;
    var id = (watchItem && watchItem.id) || qsVal('v') || (readWatch() && readWatch().v) || '';
    var title = (watchItem && watchItem.title) || (($('watchH') && $('watchH').textContent) || '');
    var seq = beginReq();
    loadRelated(id, title, seq, null, { refresh: true });
  }

  function keepWatchScroll(fn) {
    if (!stage) { fn(); return; }
    var y = window.pageYOffset || (document.documentElement && document.documentElement.scrollTop) || 0;
    fn();
    setTimeout(function () {
      try { window.scrollTo(0, y); } catch (e) {}
    }, 0);
  }

  function refreshWatchList() {
    if (!list) return;
    if (!stage) {
      if (currentFeed === 'subs' && selectedCh) {
        delete subVideoCache[selectedCh];
        openChannel(selectedCh);
        return;
      }
      if (currentFeed === 'favs') { loadFavs(); return; }
      if (currentFeed === 'history') { loadHistory(); return; }
      if (currentFeed === 'music') { search('음악 공식 뮤직비디오', 'music'); return; }
      if (currentFeed === 'game') { search('게임 실황', 'game'); return; }
      if (currentFeed === 'news') { search('뉴스 헤드라인', 'news'); return; }
      if (currentFeed === 'search') {
        var homeQuery = lastQuery || (($('q') && $('q').value) || '');
        if (homeQuery) search(homeQuery);
        else loadHome();
        return;
      }
      loadHome();
      return;
    }
    var id = (watchItem && watchItem.id) || qsVal('v') || '';
    var title = (watchItem && watchItem.title) || '';
    if (currentFeed === 'subs' && selectedCh) {
      delete subVideoCache[selectedCh];
      openChannel(selectedCh);
      return;
    }
    if (currentFeed === 'favs') {
      showWatchFavs({ fresh: true });
      return;
    }
    if (currentFeed === 'history') {
      loadHistory();
      return;
    }
    if (pager.mode==='ytchannel' && pager.watchCard89) {
      openSearchChannel(pager.id,pager.name,true);
      return;
    }
    if (currentFeed === 'search') {
      var q = lastQuery || (($('qWatchTab') && $('qWatchTab').value) || (($('qWatch') && $('qWatch').value) || ''));
      if (q) search(q, 'search');
      return;
    }
    if (currentFeed === 'related') {
      var shareId = watchSharedSubId();
      if (shareId && !(subVideoCache[shareId] && subVideoCache[shareId].failed)) {
        reloadSharedRelated(shareId);
        return;
      }
      var relatedSeq = beginReq();
      loadRelated(id, title, relatedSeq, null, { refresh: true });
      return;
    }
    requestWatchSuggest({ fresh: true });
  }
  if ($('btnListRefresh')) $('btnListRefresh').onclick = function (e) {
    if (e && e.stopPropagation) e.stopPropagation();
    refreshWatchList();
  };
  if ($('btnLibFilter')) $('btnLibFilter').onclick = function (e) {
    if (e && e.stopPropagation) e.stopPropagation();
    libFiltersOpen = !libFiltersOpen;
    if (libFiltersOpen) libToolsOn = true;
    paintLibFilter();
  };
  if ($('chips')) $('chips').onclick = function (e) {
    var node = e.target;
    while (node && node !== this) {
      if (node.id === 'library100' || node.id === 'btnLibFilter' || node.id === 'btnListRefresh') return;
      node = node.parentNode;
    }
    var feed = e.target.getAttribute('data-feed');
    if (!feed) return;
    restoreCh = '';
    pendingScroll = 0;
    if (stage) {
      cancelWatchSourceOpen();
      prioritizeList88(feed === 'related' ? watchSharedSubId() : '');
      if (feed !== currentFeed) resetLib();
      keepWatchScroll(function () {
        if (feed === 'suggest') openWatchSuggestTab();
        else if (feed === 'related') openWatchRelatedTab();
        else if (feed === 'search') openWatchSearchTab();
        else if (feed === 'subs') loadSubs();
        else if (feed === 'favs') showWatchFavs();
        else if (feed === 'history') loadHistory();
      });
      return;
    }
    if (feed === 'home') loadHome();
    else if (feed === 'subs') loadSubs();
    else if (feed === 'favs') loadFavs();
    else if (feed === 'history') loadHistory();
    else if (feed === 'music') search('음악 공식 뮤직비디오', 'music');
    else if (feed === 'game') search('게임 실황', 'game');
    else if (feed === 'news') search('뉴스 헤드라인', 'news');
  };

  window.addEventListener('resize', function () {
    if (fsOn) fitStage();
    setFeedLayerInset();
    revealSelectedChannel(0);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var histAsk = $('histAsk');
      if (histAsk && histAsk.className.indexOf('on') >= 0) {
        hideHistAsk();
        return;
      }
      if (fsOn) setFs(false);
    }
    var el = e.target;
    var tag = el && el.tagName ? el.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || (el && el.isContentEditable)) return;
    if (e.key === ' ' && playing) { e.preventDefault(); togglePause(); }
    if ((e.key === 'f' || e.key === 'F') && playing) setFs(!fsOn);
  });

  if (stage) {
    showChromeOverlay();
    setInterval(function () { saveWatchPosition(false); }, 10000);
    window.addEventListener('pagehide', function () { saveWatchPosition(true, true); });
  }
  var tools100=(function(){
    var session100=0,scope='',state={queue:[],later:[],hidden:[]},panel,view,chosen,revision=0,library102=null,subNotice102='';
    var chapters=[],langs=[],captions=[],language='',owner='',ccSeq=0,cc,loopA=null,loopB=null,loopAt=0,sleep=0;
    var subs=[],offset=0,more=true,loading=false,notice='',lastSync=0;
    var draft102=null;
    var tabs=['대기열','나중에 보기','구독 최신','시청 기록','추천 제외','재생 도구'];
    function el(tag,parent,text,cls){
      var n=document.createElement(tag);
      if(cls)n.className=cls;
      if(text!=null)n.textContent=text;
      parent.appendChild(n);return n;
    }
    function btn(parent,title,fn,cls){
      var b=el('button',parent,title,cls);b.type='button';
      b.onclick=function(e){e.stopPropagation();fn();};return b;
    }
    function icon106(button,key,undo){
      var paths={
        favorite:'M12 2l3 6.5 7 .9-5.1 5 1.3 7L12 18l-6.2 3.4 1.3-7-5.1-5 7-.9Z',
        queue:'M3 5h16M3 10h10M3 15h7M14 17h8'+(undo?'':'M18 13v8'),
        later:'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2M12 6v6l4 2',
        hidden:'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2M5 5l14 14',
        history:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7'
      };
      if(undo&&key==='later')paths.later='M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2M7 12h10';
      if(undo&&key==='hidden')paths.hidden='M4 4v7h7M4 11a9 9 0 1 1 2 7';
      var ns='http://www.w3.org/2000/svg';
      var svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
      svg.setAttribute('viewBox','0 0 24 24');
      svg.setAttribute('aria-hidden','true');
      path.setAttribute('d',paths[key]);
      path.setAttribute('fill',key==='favorite'&&undo?'currentColor':'none');
      svg.appendChild(path);button.appendChild(svg);
    }
    function valid(x){return x&&/^[\w-]{11}$/.test(x.id||'');}
    function url(x){return 'https://www.youtube.com/watch?v='+x.id;}
    function load(){
      if(!scope)return;
      try{
        var obj=JSON.parse(localStorage.getItem(scope)||'{}');
        Object.keys(state).forEach(function(k){state[k]=Array.isArray(obj[k])?obj[k].filter(valid).slice(0,100):[];});
      }catch(_){}
    }
    function init(){
      var token=++session100;
      tv.get('/api/tools100/profile',function(c,d){
        if(token!==session100)return;
        if(c!==200||!d||!d.scope){notice='개인 목록 연결 실패';return;}
        scope='tv100.'+d.scope;load();
        if(currentFeed==='home'&&state.hidden.length)hideCards();
        if(panel&&view!=='재생 도구')open(view);
      });
    }
    function hideCards(){
      document.querySelectorAll('.yt-card').forEach(function(n){
        if(n.dataset.ch100&&state.hidden.some(function(h){return h.ch===n.dataset.ch100;}))n.hidden=true;
      });
    }
    function save(){
      preparedNext=null;
      if(scope)try{localStorage.setItem(scope,JSON.stringify(state));}catch(_){notice='이 기기에 저장할 공간이 부족합니다';}
    }
    function add(k,x){
      if(!valid(x))return;
      var id=k==='hidden'?'ch':'id';
      state[k]=state[k].filter(function(y){return y[id]!==x[id];});
      state[k].push(x);if(state[k].length>100)state[k].shift();save();
      if(k==='hidden'&&currentFeed==='home')hideCards();
      if(k==='queue'&&$('btnNextVid')){$('btnNextVid').classList.remove('is-off');$('btnNextVid').setAttribute('aria-disabled','false');}
      close();
    }
    function next(){
      var id=videoIdFromSrc(playing||'')||qsVal('v');
      return state.queue.filter(function(x){return x.id!==id;})[0];
    }
    function started(){
      var id=videoIdFromSrc(playing||'');
      if(state.queue.some(function(x){return x.id===id;})){
        state.queue=state.queue.filter(function(x){return x.id!==id;});save();
      }
    }
    function close(){
      var draft=draft102;draft102=null;
      if(panel){panel.remove();panel=null;}
      if(draft&&draft.want!==draft.initial&&draft.want!==!!favIds[draft.id])toggleFav(draft.id);
      library102=null;revision++;
    }
    function open(name,item){
      if(view==='영상 메뉴'&&panel&&name===view&&!item&&draft102){
        var pending=draft102;draft102=null;
      }
      if(item)chosen=item;
      var library=name!=='영상 메뉴',body;
      if(!library||!library102){
        close();
        panel=el('div',document.fullscreenElement||document.body,null,'sheet100');
        panel.setAttribute('role','dialog');
        var sheet=el('section',panel),bar=el('div',sheet,null,'bar100');
        el('strong',bar,library?'내 설정':name);
        panel.setAttribute('aria-label',library?'내 설정':name);
        var dismiss=btn(bar,'닫기',close);
        panel.onclick=function(e){if(e.target===panel)close();};
        panel.onkeydown=function(e){e.stopPropagation();if(e.key==='Escape')close();};
        if(library){
          sheet.className='library102';
          var nav=el('nav',sheet);
          nav.setAttribute('aria-label','내 설정');
          var buttons=[];
          tabs.forEach(function(t){
            if(t!=='재생 도구'||stage)buttons.push(btn(nav,t,function(){
              if(view!==t)open(t);
            }));
          });
          body=el('div',sheet,null,'rows100');
          library102={buttons:buttons,body:body};
        }else{
          sheet.className='actions101';
          body=el('div',sheet,null,'rows100');
        }
        dismiss.focus();
      }
      if(library){
        body=library102.body;
        var scroll=view===name?body.scrollTop:0;
        body.textContent='';
        library102.buttons.forEach(function(button){
          var active=button.textContent===name;
          button.className=active?'on':'';
          button.setAttribute('aria-pressed',String(active));
        });
      }
      view=name;
      panel.setAttribute('aria-label',name);
      if(name===tabs[2]&&subNotice102)el('p',body,subNotice102);
      if(notice&&name!=='영상 메뉴')el('p',body,notice);
      if(!scope&&name!==tabs[5])el('p',body,'개인 목록 연결 중입니다. 연결 후 다시 열어 주세요.');
      if(name==='영상 메뉴'){
        el('p',body,chosen.title);
        if(valid(chosen)||chosen.fav102){
          var active=!!favIds[chosen.id];
          draft102=pending||{id:chosen.id,initial:active,want:active};
          var favBtn=btn(body,'',function(){
            draft102.touched=true;draft102.want=!draft102.want;
            paintDraft();
          });
          draft102.repaint=paintDraft;
          function paintDraft(){
            favBtn.textContent=draft102.want?'즐겨찾기 취소':'즐겨찾기 추가';
            icon106(favBtn,'favorite',draft102.want);
            favBtn.className=draft102.want?'delete102':'';
          }
          paintDraft();
        }
        if(scope&&!chosen.restricted102){
          function action101(k,label,undo){
            var key=k==='hidden'?'ch':'id';
            var found=state[k].some(function(x){return x[key]===chosen[key];});
            icon106(btn(body,found?undo:label,function(){
              if(!found){add(k,chosen);return;}
              state[k]=state[k].filter(function(x){return x[key]!==chosen[key];});
              save();
              if(k==='hidden')document.querySelectorAll('.yt-card[data-ch100]').forEach(function(n){
                if(n.dataset.ch100===chosen.ch)n.hidden=false;
              });
              close();
            }),k,found);
          }
          action101('queue','대기열에 추가','대기열에서 삭제');
          action101('later','나중에 보기 저장','나중에 보기에서 삭제');
          if(chosen.ch)action101('hidden','이 채널 추천 제외','이 채널 추천 제외 해제');
        }
        if(chosen.history102)icon106(btn(body,'최근 재생에서 삭제',function(){
          var id=chosen.id;close();showHistAsk(id);
        },'delete102'),'history');
      }else if(name===tabs[5])controls(body);
      else if(name===tabs[3]){
        var search=el('input',body);search.placeholder='제목 또는 채널 검색';search.type='search';
        var results=el('div',body);
        search.oninput=function(){
          results.textContent='';
          var q=search.value.trim().toLowerCase();
          rows(results,historyGet().filter(function(x){return x&&((x.title||'')+' '+(x.uploader||'')).toLowerCase().indexOf(q)>=0;}));
        };search.oninput();
      }else if(name===tabs[2]){
        el('p',body,'불러온 구독 채널의 최신순 · 채널당 최대 6개');
        if(!offset&&!loading&&more)fetchSubs();
        rows(body,subs);
        if(loading)el('p',body,'불러오는 중…');
        else if(more)btn(body,'다음 채널 불러오기',function(){fetchSubs();open(name);});
        if(!loading)btn(body,'새로고침',function(){offset=0;more=true;subs=[];open(name);});
      }else{
        var k=name===tabs[0]?'queue':name===tabs[1]?'later':'hidden';
        rows(body,state[k],k);
      }
      if(library)body.scrollTop=scroll||0;
    }
    function rows(box,list,k){
      if(!list.length&&(view!==tabs[2]||!loading))el('p',box,'표시할 항목이 없습니다');
      list.forEach(function(x,i){
        if(!valid(x))return;
        var row=el('div',box,null,'row100');
        var link=k==='hidden'?el('div',row,null,'excluded102'):btn(row,null,function(){
          close();goWatch(x.id,url(x),{duration:x.duration||0});
        },'play100');
        var frame=el('span',link,null,'frame102');
        var img=el('img',frame);
        img.alt='';img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';
        img.onerror=function(){fallback105(img,x.id,frame);};
        img.src=thumb105(x);
        var copy=el('span',link,null,'copy102');
        var title105=el('strong',copy,k==='hidden'?(x.uploader||x.ch):(x.title||x.id));
        if(k!=='hidden'&&x.uploader)el('small',copy,x.uploader);
        if(k!=='hidden'){
          title105.setAttribute('data-star',x.id);
          title105.setAttribute('data-fav-title','1');
          title105.setAttribute('data-playing105',x.id);
          title105.setAttribute('data-now',current105()===x.id?'1':'0');
          paintStarEl(title105,!!favIds[x.id]);
          var more105=btn(row,'⋮',function(){
            var active=box.querySelector('.favorite105');
            var same=active&&active.previousElementSibling===row;
            if(active)active.remove();
            if(same)return;
            var action=btn(box,favIds[x.id]?'즐겨찾기 취소':'즐겨찾기 추가',function(){
              toggleFav(x.id,x);
            },'favorite105');
            action.setAttribute('data-star',x.id);
            action.setAttribute('data-fav-action','1');
            row.after(action);
          },'more105');
          more105.setAttribute('aria-label','영상 메뉴');
        }
        if(k==='queue'&&i)btn(row,'↑',function(){list.splice(i,1);list.splice(i-1,0,x);save();open(view);}).setAttribute('aria-label','위로 이동');
        if(k)btn(row,k==='hidden'?'해제':'삭제',function(){
          list.splice(i,1);save();
          if(k==='hidden'){document.querySelectorAll('.yt-card[data-ch100]').forEach(function(n){if(n.dataset.ch100===x.ch)n.hidden=false;});}
          open(view);
        });
      });
    }
    function fetchSubs(){
      var token=session100;loading=true;subNotice102='';
      tv.get('/api/tools100/subs?offset='+offset,function(c,d){
        if(token!==session100)return;
        loading=false;
        if(c===200&&d&&d.ok){
          offset+=6;more=d.more;
          d.items.forEach(function(x){if(valid(x)&&!subs.some(function(y){return y.id===x.id;}))subs.push(x);});
          subs.sort(function(a,b){return (b.uploaded||0)-(a.uploaded||0);});
          if(d.unavailable)subNotice102='일부 채널에 표시할 영상이 없습니다';
        }else{more=false;subNotice102='구독 목록을 가져오지 못했습니다';}
        if(panel&&view===tabs[2])open(view);
      });
    }
    function clearCC(){
      ccSeq++;captions=[];language='';
      if(cc)cc.textContent='';
    }
    var story=null,sprite=null,pending=null,prevPage='',image=null,position=null,failedPage='';
    function preview(at,best){
      clearTimeout(pending);position=null;
      if(sprite)sprite.hidden=true;
      if(at==null||best||!story||!owner||prerolling||rebuffering)return;
      var cells=story.rows*story.cols;
      if(!(cells>0&&story.step>0))return;
      var page=Math.floor(at/(cells*story.step));
      if(page<0||page>=story.count)return;
      var key=owner+'_'+page;
      if(failedPage===key)return;
      position={key:key,index:Math.floor(at/story.step)%cells};
      function draw(){
        if(!image||!image.naturalWidth||!position||position.key!==key||prevPage!==key)return;
        if(!sprite){
          sprite=document.createElement('canvas');sprite.width=128;
          $('thumb83').insertBefore(sprite,$('thumbTime83'));
        }
        var w=image.naturalWidth/story.cols,h=image.naturalHeight/story.rows;
        sprite.height=Math.max(1,Math.min(100,Math.round(128*h/w)));
        sprite.getContext('2d').drawImage(image,(position.index%story.cols)*w,Math.floor(position.index/story.cols)*h,w,h,0,0,128,sprite.height);
        sprite.hidden=false;
      }
      if(key===prevPage){draw();return;}
      pending=setTimeout(function(){
        if(!position||position.key!==key)return;
        prevPage=key;image=new Image();image.onload=draw;
        image.onerror=function(){if(prevPage===key)failedPage=key;};
        image.src=tv.url('/api/tools100/story?id='+encodeURIComponent(owner)+'&page='+page);
      },160);
    }
    function detail(src,info){
      var id=info.id||videoIdFromSrc(src);
      if(owner!==id){loopA=loopB=null;clearCC();preview(null);prevPage=failedPage="";image=story=null;owner=id;langs=[];chapters=[];}
      if(info.story)story=info.story;
      if(Array.isArray(info.chapters))chapters=info.chapters;
      if(Array.isArray(info.languages))langs=info.languages;
    }
    function chapter(at){
      for(var i=chapters.length-1;i>=0;i--)if(chapters[i].at<=at)return chapters[i].title;
      return '';
    }
    function controls(box){
      if(!playing){el('p',box,'재생을 시작한 뒤 사용할 수 있습니다');return;}
      function redraw(){open(tabs[5]);}
      el('p',box,'자동 정지'+(sleep?' · '+Math.max(0,Math.ceil((sleep-Date.now())/60000))+'분 남음':''));
      [15,30,60,0].forEach(function(m){btn(box,m?m+'분':'해제',function(){sleep=m?Date.now()+m*60000:0;redraw();});});
      if(isLive)return;
      el('p',box,'구간 반복 · '+(loopA==null?'시작점 미지정':fmtPlayClock(loopA))+' – '+(loopB==null?'끝점 미지정':fmtPlayClock(loopB)));
      btn(box,'A 설정',function(){loopA=currentPos();loopB=null;redraw();});
      var message=el('span',box,'');
      btn(box,'B 설정',function(){
        var b=currentPos();
        if(b<loopA+2){message.textContent='A에서 2초 이상 지난 뒤 설정해 주세요';return;}
        loopB=b;redraw();
      }).disabled=loopA==null;
      btn(box,'반복 해제',function(){loopA=loopB=null;redraw();});
      el('p',box,langs.length?'자막':'제공된 한국어·영어 자막 없음');
      langs.forEach(function(l){btn(box,l==='ko'?'한국어':'English',function(){
        clearCC();var seq=ccSeq;
        var label=el('p',box,'자막 불러오는 중…');
        tv.get('/api/tools100/captions?id='+encodeURIComponent(owner)+'&lang='+l,function(c,d){
          if(seq!==ccSeq)return;
          if(c!==200||!d||!d.items||!d.items.length){label.textContent='자막을 불러오지 못했습니다';return;}
          language=l;captions=d.items;label.textContent='자막 켜짐';
        });
      },language===l?'on':'');});
      if(langs.length)btn(box,'자막 끄기',function(){clearCC();redraw();});
      if(chapters.length)el('p',box,'챕터');
      chapters.forEach(function(x){btn(box,fmtPlayClock(x.at)+'  '+x.title,function(){close();seekTo(x.at);},'chapter100');});
    }
    function tick(){
      if(sleep&&Date.now()>=sleep){sleep=0;if(playing&&!paused&&!ended)togglePause();}
      if(!captions.length&&loopB==null)return;
      if(!playing||ended||owner!==videoIdFromSrc(playing)){if(cc)cc.textContent='';return;}
      var t=currentPos();
      if(loopB!=null&&!paused&&!prerolling&&!seeking&&t>=loopB&&Date.now()-loopAt>1200){loopAt=Date.now();seekTo(loopA);}
      if(!captions.length)return;
      var a=0,b=captions.length;
      while(a<b){var mid=(a+b)>>1;if(captions[mid].at<=t)a=mid+1;else b=mid;}
      var cue=captions[a-1],text=cue&&t<cue.end?cue.text:'';
      if(!cc)cc=el('div',stage.parentNode,'','cc100');
      if(cc.textContent!==text)cc.textContent=text;
    }
    if(stage)setInterval(tick,200);
    document.addEventListener('click',function(e){
      var n=e.target.closest&&e.target.closest('.add100,#library100,#tools100');if(!n)return;
      e.preventDefault();e.stopPropagation();
      if(n.id)return open(n.id==='library100'?tabs[0]:tabs[5]);
      var d=n.closest('.yt-card').dataset;
      open('영상 메뉴',{fav102:currentFeed==='favs',history102:currentFeed==='history',restricted102:d.members==='1'||!valid(d),id:d.id,title:d.title,ch:d.ch100,uploader:d.by100,duration:Number(d.dur)||0,url:'https://www.youtube.com/watch?v='+d.id});
    },true);
    window.addEventListener('storage',function(e){if(scope&&e.key===scope){load();preparedNext=null;}});
    document.addEventListener('visibilitychange',function(){
      if(document.hidden||!signedIn||Date.now()-lastSync<30000||prerolling)return;
      lastSync=Date.now();loadServerHistory();
    });
    function syncFavorite(id){
      if(!draft102||draft102.id!==id||draft102.touched)return;
      draft102.initial=draft102.want=!!favIds[id];
      draft102.repaint();
    }
    return {syncFavorite:syncFavorite,init:init,preview:preview,reset:function(){
      draft102=null;close();clearCC();scope='';state={queue:[],later:[],hidden:[]};sleep=0;loopA=loopB=null;
      subs=[];offset=0;more=true;notice=subNotice102='';loading=false;session100++;
    },started:started,next:next,detail:detail,chapter:chapter,blocked:function(x){
      return x&&state.hidden.some(function(h){return h.ch===(x.channel_id||x.channelId);});
    }};
  })();

  tv.ensurePin(function (authenticated) {
    loadWatchPosCache();
    function ready(ok) {
      signedIn = ok;
      paintLogoutLabel();
      if (signedIn) {loadAutoplayPref();tools100.init();}
    }
    if (authenticated === true) ready(true);
    else tv.get('/api/auth/status', function (c,d) { ready(!!(d && d.authed)); });
    function loadMaps88() {
      function secondary() {
        loadServerHistory();
        loadFavMap();
      }
      var sourceFirst = stage && watchKeepsSubList();
      if (sourceFirst) pendingWatchSourceOpen = true;
      loadSubMap(function () {
        var open = pendingWatchSourceOpen;
        pendingWatchSourceOpen = false;
        if (open && watchKeepsSubList()) openWatchSourceChannel();
        if (sourceFirst) secondary();
      });
      if (!sourceFirst) secondary();
    }
    if (stage) {
      if (qsVal('from') === 'favs') {
        setWatchFrom('favs');
        setWatchSub('');
      } else if (qsVal('sub')) {
        setWatchFrom('');
        setWatchSub(qsVal('sub'));
      } else if (qsVal('v') || qsVal('url')) {
        setWatchFrom('');
        setWatchSub('');
      }
      unlockAudio();
      if (watchFromFavs()) {
        setChip('favs');
        showWatchFilters();
        if (list && !list.querySelector('.yt-card:not(.yt-skel)')) renderSkeleton();
      } else if (watchSubChannel()) {
        clearFeedChips();
        showWatchFilters();
        feedSubListPending = true;
        paintFeedSub();
        if (currentFeed !== 'subs' && list && !list.querySelector('.yt-card')) renderSkeleton();
      } else {
        setChip('suggest');
        showWatchFilters();
        if (list && !list.querySelector('.yt-card:not(.yt-skel)')) renderSkeleton();
      }
      paintPrevButton();
      var w = readWatch();
      var resumeAt = 0;
      if (pageWasReloaded()) {
        try { sessionStorage.removeItem('tv_watch_at'); } catch (eReloadAt) {}
      } else {
        resumeAt = takeWatchStart(w.v || '');
      }
      if (w.v) playUrl('https://www.youtube.com/watch?v=' + w.v, resumeAt);
      else if (w.url) playUrl(w.url, resumeAt);
      else setStatus('재생할 영상이 없습니다');
      // Start the player and visible page before auxiliary maps.
      setTimeout(loadMaps88, 0);
    } else {
      loadMaps88();
      restoreBrowse();
    }
  });
})();
