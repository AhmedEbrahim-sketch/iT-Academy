/*
 * progress-sync.js — مزامنة التقدم مع Supabase (جدول academy_data)
 * النتيجة: الطالب يفتح من أي جهاز / أي مكان في العالم، يلاقي تقدمه.
 *
 * خطأ شائع بيوقع المزامنة في المشاريع اللي زي مشروعك:
 * 1) الحفظ بـ insert() كل مرة -> خطأ Duplicate Key على user_id.
 *    الحل: upsert مع onConflict='user_id' (الموجود هنا).
 * 2) التحميل بـ .single() -> خطأ لو الصف لسه مش موجود (أول مرة).
 *    الحل: maybeSingle().
 * 3) الحفظ قبل ما الجلسة (session) تجهز -> user_id=null وبيترفض.
 *    الحل: نادِ init() بعد التأكد من تسجيل الدخول فقط.
 *
 * الاستخدام (داخل كود الموقع بعد نجاح تسجيل الدخول):
 *   await window.AcademySync.init(window.sb, user.id);
 * وبعد أي تغيير في التقدم (نفس المكان اللي بتحفظ فيه في localStorage):
 *   window.AcademySync.scheduleSave(currentProgressObject);
 * وعند وصول تقدم أحدث من جهاز تاني بيتم إطلاق إيفنت:
 *   window.addEventListener('academy:progress-changed', function (e) { ... });
 *   (البيانات الجديدة بتكون في e.detail.data ومتخزنة في localStorage كمان،
 *    فأسهل حل في النسخة الأولى: location.reload() عند الإيفنت ده.)
 */
(function () {
  'use strict';

  var CONFIG = {
    /*
     * ⚠️ غيّر السطر ده لمفتاح localStorage الحقيقي بتاع التقدم في موقعك.
     * هتلاقيه إزاي؟ افتح موقعك > F12 > Application > Local Storage،
     * أو في VS Code اعمل بحث (Ctrl+Shift+F) عن: localStorage
     * وهتلاقي المفتاح المستخدم في حفظ التقدم، حطه هنا بالظبط.
     */
    localKey: 'CHANGE_ME_PROGRESS_KEY',
    debounceMs: 800
  };

  var metaKey = CONFIG.localKey + '__sync_meta_v1';

  // --- تخزين آمن (بيقع بذاكرة لو localStorage محجوب) ---
  var mem = {};
  function safeGet(k) {
    try { return window.localStorage.getItem(k); }
    catch (e) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; }
  }
  function safeSet(k, v) {
    try { window.localStorage.setItem(k, v); }
    catch (e) { mem[k] = v; }
  }

  function parseLocal() {
    var raw = safeGet(CONFIG.localKey);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (e) { return null; }
  }

  function getLocalMetaTime() {
    try {
      var m = JSON.parse(safeGet(metaKey) || '{"updatedAtMs":0}');
      return typeof m.updatedAtMs === 'number' ? m.updatedAtMs : 0;
    } catch (e) { return 0; }
  }

  function setLocal(data, updatedAtMs) {
    safeSet(CONFIG.localKey, JSON.stringify(data));
    safeSet(metaKey, JSON.stringify({ updatedAtMs: updatedAtMs || Date.now() }));
  }

  function isEmptyObject(v) {
    return !!v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 0;
  }

  var client = null;
  var userId = null;
  var channel = null;
  var saveTimer = null;
  var lastSyncedUpdatedAt = null; // ISO string آخر نسخة متزامنة مع السيرفر

  function emitChanged(data, source) {
    try {
      window.dispatchEvent(new CustomEvent('academy:progress-changed', {
        detail: { data: data, source: source }
      }));
    } catch (e) { /* متصفحات قديمة */ }
  }

  // --- تحميل صف التقدم من السيرفر (maybeSingle علشان أول مرة ميقعش) ---
  async function loadRemote() {
    var res = await client
      .from('academy_data')
      .select('data, updated_at')
      .eq('user_id', userId)
      .maybeSingle();
    if (res.error) throw res.error;
    return res.data; // null لو لسه مافيش صف
  }

  // --- حفظ مع upsert (تكرار آمن بدون خطأ Duplicate Key) ---
  async function saveNow(data) {
    if (!client || !userId) return { ok: false, reason: 'no-session' };
    if (data == null) return { ok: false, reason: 'empty' };

    var payload = { user_id: userId, data: data, updated_at: new Date().toISOString() };
    var res = await client
      .from('academy_data')
      .upsert(payload, { onConflict: 'user_id' })
      .select('data, updated_at')
      .single();

    if (res.error) {
      console.error('[AcademySync] فشل حفظ التقدم في السيرفر:', res.error);
      return { ok: false, error: res.error };
    }
    lastSyncedUpdatedAt = res.data.updated_at;
    setLocal(data, new Date(res.data.updated_at).getTime());
    return { ok: true };
  }

  // حفظ مؤجل (Debounce): الطالب بيكمل دروس بسرعة فمنبعتش طلب مع كل ضغطة
  function scheduleSave(data) {
    if (data != null) setLocal(data); // نسخة محلية فورية — لو النت قطع التقدم ميضيعش
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      saveTimer = null;
      saveNow(data).then(function (r) {
        if (!r.ok) console.warn('[AcademySync] لسه متخزن محليا وهيتبعت أول ما النت يرجع:', r);
      });
    }, CONFIG.debounceMs);
  }

  function saveFromLocalStorage() {
    var d = parseLocal();
    if (d != null) return saveNow(d);
    return Promise.resolve({ ok: false, reason: 'no-local' });
  }

  // --- التهيئة بعد تسجيل الدخول: مقارنة الأحدث (Last Write Wins) ---
  async function init(supabaseClient, uid) {
    client = supabaseClient || window.sb;
    userId = uid || null;
    if (!client || !userId) {
      console.warn('[AcademySync] مافيش جلسة — التقدم هيتخزن محليا فقط لحد تسجيل الدخول.');
      return parseLocal();
    }

    var local = parseLocal();
    var remote = null;
    try { remote = await loadRemote(); }
    catch (e) { console.error('[AcademySync] فشل تحميل التقدم من السيرفر:', e); }

    if (remote && remote.data && !isEmptyObject(remote.data)) {
      lastSyncedUpdatedAt = remote.updated_at;
      var remoteTime = new Date(remote.updated_at).getTime();
      if (!local || remoteTime >= getLocalMetaTime()) {
        // السيرفر أحدث (جهاز تاني) -> حدّث النسخة المحلية ونبّه التطبيق
        setLocal(remote.data, remoteTime);
        emitChanged(remote.data, 'remote');
        subscribe();
        return remote.data;
      }
      // المحلي أحدث (كان أوفلاين أو قبل الاعتماد) -> ارفعه للسيرفر
      await saveNow(local);
      subscribe();
      return local;
    }

    // مافيش بيانات على السيرفر لسه -> ارفع المحلي إن وجد (أول تسجيل / قبل الاعتماد)
    if (local != null) await saveNow(local);
    subscribe();
    return local;
  }

  // --- مزامنة لحظية: جهاز تاني حدّث التقدم -> يوصلك فورا ---
  function subscribe() {
    if (!client || !userId || channel) return;
    channel = client
      .channel('academy-progress-' + userId)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'academy_data',
        filter: 'user_id=eq.' + userId
      }, function (payload) {
        var row = payload.new || {};
        if (!row.data || !row.updated_at) return;
        if (lastSyncedUpdatedAt && row.updated_at <= lastSyncedUpdatedAt) return; // صدى حفظنا إحنا
        lastSyncedUpdatedAt = row.updated_at;
        setLocal(row.data, new Date(row.updated_at).getTime());
        emitChanged(row.data, 'remote');
      })
      .subscribe();
  }

  // النت رجع بعد انقطاع -> ابعت أي تقدم محلي لسه ما اتبعتش
  window.addEventListener('online', function () { saveFromLocalStorage(); });

  window.AcademySync = {
    init: init,
    loadRemote: loadRemote,
    saveNow: saveNow,
    scheduleSave: scheduleSave,
    saveFromLocalStorage: saveFromLocalStorage,
    subscribe: subscribe,
    _config: CONFIG,
    _setSession: function (c, u) { client = c || window.sb; userId = u || null; }
  };
})();
