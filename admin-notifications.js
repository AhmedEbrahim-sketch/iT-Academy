/*
 * admin-notifications.js — منظومة الاعتماد (قبول / رفض) والإشعارات
 *
 * اللي بيعمله:
 * 1) للمستخدم العادي: فحص الحالة بعد تسجيل الدخول.
 *    - pending  -> شاشة "حسابك قيد المراجعة" (مافيش دخول للمحتوى).
 *    - rejected -> شاشة "تم رفض التسجيل" + خروج.
 *    - approved -> دخول عادي.
 *    واشتراك Realtime: أول ما الأدمن يقبل/يرفض، المستخدم يشوف النتيجة فورا من غير ما يقفل ويفتح.
 * 2) للأدمن: دوال اعتماد/رفض (RPC) + إشعار فوري عند أي تسجيل جديد
 *    (Realtime + فحص دوري احتياطي كل 30 ثانية لو الـ Realtime نايم).
 *
 * الاستخدام بعد نجاح تسجيل الدخول في الموقع:
 *   window.AcademyGuard.checkAccess(window.sb);
 * ولوحة الاعتماد (admin.html) بتستخدم AcademyAdmin من نفس الملف.
 */
(function () {
  'use strict';

  var guardedUserId = null;
  var myChannel = null;
  var adminChannel = null;
  var adminPollTimer = null;
  var knownPendingIds = {};

  function toast(messageText, type) {
    var box = document.getElementById('academy-toast');
    if (!box) {
      box = document.createElement('div');
      box.id = 'academy-toast';
      box.style.cssText = 'position:fixed;top:16px;right:16px;z-index:9999;display:flex;flex-direction:column;gap:8px;max-width:min(92vw,360px);font-family:Tahoma,sans-serif';
      document.body.appendChild(box);
    }
    var el = document.createElement('div');
    var colors = { success: '#0f7a55', error: '#b3261e', info: '#0f5a4a' };
    el.style.cssText =
      'background:' + (colors[type] || colors.info) + ';color:#fff;padding:12px 14px;border-radius:10px;' +
      'box-shadow:0 8px 24px rgba(0,0,0,.25);font-size:14px;line-height:1.6';
    el.textContent = messageText;
    box.appendChild(el);
    setTimeout(function () { el.remove(); }, 6000);
  }

  function showStatusOverlay(sb, status) {
    var old = document.getElementById('academy-status-overlay');
    if (old) old.remove();

    var wrap = document.createElement('div');
    wrap.id = 'academy-status-overlay';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(10,30,25,.92);' +
      'display:flex;align-items:center;justify-content:center;padding:20px;font-family:Tahoma,sans-serif';

    var card = document.createElement('div');
    card.style.cssText = 'background:#fff;border-radius:16px;padding:28px 24px;max-width:440px;width:100%;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.35)';

    var title = document.createElement('h2');
    title.style.cssText = 'margin:0 0 10px;font-size:22px;color:#0f3d32';
    var text = document.createElement('p');
    text.style.cssText = 'margin:0 0 20px;font-size:15px;line-height:1.9;color:#444';

    if (status === 'rejected') {
      title.textContent = 'تم رفض طلب التسجيل';
      text.textContent = 'للأسف تم رفض حسابك هذه المرة. لو تعتقد أن هذا خطأ، تواصل مع إدارة الأكاديمية.';
    } else {
      title.textContent = 'حسابك قيد المراجعة';
      text.textContent = 'تم استلام طلب التسجيل بنجاح. هيتم مراجعته من الإدارة، وبمجرد القبول هتقدر تدخل على طول من غير أي خطوات إضافية.';
    }

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'تسجيل الخروج';
    btn.style.cssText = 'background:#0f5a4a;color:#fff;border:0;border-radius:10px;padding:10px 22px;font-size:15px;cursor:pointer;font-family:Tahoma,sans-serif';
    btn.addEventListener('click', async function () {
      try { await sb.auth.signOut(); } catch (e) { /* تجاهل */ }
      window.location.reload();
    });

    card.appendChild(title);
    card.appendChild(text);
    card.appendChild(btn);
    wrap.appendChild(card);
    document.body.appendChild(wrap);
  }

  function hideStatusOverlay() {
    var el = document.getElementById('academy-status-overlay');
    if (el) el.remove();
  }

  async function fetchMyProfile(sb, uid) {
    var res = await sb.from('profiles').select('*').eq('id', uid).maybeSingle();
    if (res.error) throw res.error;
    return res.data;
  }

  // اشتراك: أي تغيير في حالة حسابي يوصلني فورا (قبول/رفض)
  function subscribeMyStatus(sb, uid) {
    if (myChannel || !sb) return;
    myChannel = sb
      .channel('my-profile-' + uid)
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'profiles',
        filter: 'id=eq.' + uid
      }, function (payload) {
        var s = payload.new && payload.new.status;
        if (s === 'approved') {
          hideStatusOverlay();
          toast('تم قبول حسابك! أهلا بيك في الأكاديمية.', 'success');
          setTimeout(function () { window.location.reload(); }, 1200);
        } else if (s === 'rejected') {
          toast('تم رفض طلب التسجيل.', 'error');
          showStatusOverlay(sb, 'rejected');
        } else if (s === 'pending') {
          showStatusOverlay(sb, 'pending');
        }
      })
      .subscribe();
  }

  async function checkAccess(sb) {
    sb = sb || window.sb;
    if (!sb) return { state: 'no-client' };

    var userRes = await sb.auth.getUser();
    var user = userRes.data && userRes.data.user;
    if (!user) return { state: 'guest' };

    if (guardedUserId === user.id) return { state: 'already-checked' };
    guardedUserId = user.id;

    var profile = null;
    try { profile = await fetchMyProfile(sb, user.id); }
    catch (e) { console.error('[AcademyGuard] فشل قراءة البروفايل:', e); }

    if (!profile) {
      // الـ Trigger المفروض ينشئ البروفايل فور التسجيل. لو لسه موصلش، اعرض الانتظار.
      showStatusOverlay(sb, 'pending');
      subscribeMyStatus(sb, user.id);
      return { state: 'pending', profile: null };
    }

    subscribeMyStatus(sb, user.id);

    if (profile.status === 'pending') {
      showStatusOverlay(sb, 'pending');
      return { state: 'pending', profile: profile };
    }
    if (profile.status === 'rejected') {
      showStatusOverlay(sb, 'rejected');
      return { state: 'rejected', profile: profile };
    }

    hideStatusOverlay();
    return { state: 'approved', profile: profile, user: user };
  }

  // ================= الأدمن =================

  async function listPending(sb) {
    sb = sb || window.sb;
    var res = await sb.from('profiles')
      .select('*')
      .eq('status', 'pending')
      .order('created_at', { ascending: true });
    if (res.error) throw res.error;
    return res.data || [];
  }

  async function listAll(sb) {
    sb = sb || window.sb;
    var res = await sb.from('profiles')
      .select('*')
      .order('created_at', { ascending: false });
    if (res.error) throw res.error;
    return res.data || [];
  }

  async function setStatus(sb, userId, status) {
    sb = sb || window.sb;
    var res = await sb.rpc('admin_set_user_status', { p_user_id: userId, p_status: status });
    if (res.error) throw res.error;
    return true;
  }

  function browserNotify(titleText, bodyText) {
    try {
      if (!('Notification' in window) || Notification.permission !== 'granted') return;
      new Notification(titleText, { body: bodyText, icon: '/favicon.ico' });
    } catch (e) { /* تجاهل */ }
  }

  async function requestBrowserNotifications() {
    if (!('Notification' in window)) return 'unsupported';
    return await Notification.requestPermission();
  }

  // إشعار فوري للأدمن عند أي تسجيل جديد (Realtime + Polling احتياطي)
  function watchNewRegistrations(sb, onNew) {
    sb = sb || window.sb;
    if (!sb) return;

    listPending(sb).then(function (rows) {
      rows.forEach(function (r) { knownPendingIds[r.id] = true; });
    }).catch(function () {});

    if (!adminChannel) {
      adminChannel = sb
        .channel('admin-new-registrations')
        .on('postgres_changes', {
          event: 'INSERT',
          schema: 'public',
          table: 'profiles'
        }, function (payload) {
          var rec = payload.new || {};
          if (rec.status !== 'pending') return;
          var name = rec.full_name || rec.email || 'طالب جديد';
          toast('تسجيل جديد بانتظار الاعتماد: ' + name, 'info');
          browserNotify('تسجيل جديد في الأكاديمية', 'الطالب ' + name + ' بانتظار القبول أو الرفض.');
          if (typeof onNew === 'function') onNew(rec);
        })
        .subscribe();
    }

    if (!adminPollTimer) {
      adminPollTimer = setInterval(async function () {
        try {
          var rows = await listPending(sb);
          var fresh = rows.filter(function (r) { return !knownPendingIds[r.id]; });
          rows.forEach(function (r) { knownPendingIds[r.id] = true; });
          // تنظيف المعرفات اللي اتعالجت
          Object.keys(knownPendingIds).forEach(function (id) {
            if (!rows.some(function (r) { return r.id === id; })) delete knownPendingIds[id];
          });
          fresh.forEach(function (rec) {
            var name = rec.full_name || rec.email || 'طالب جديد';
            toast('تسجيل جديد بانتظار الاعتماد: ' + name, 'info');
            browserNotify('تسجيل جديد في الأكاديمية', 'الطالب ' + name + ' بانتظار القبول أو الرفض.');
            if (typeof onNew === 'function') onNew(rec);
          });
        } catch (e) { /* السيرفر ممكن يكون نايم مؤقتا في الخطة المجانية */ }
      }, 30000);
    }
  }

  window.AcademyGuard = {
    checkAccess: checkAccess,
    showStatusOverlay: showStatusOverlay,
    hideStatusOverlay: hideStatusOverlay,
    toast: toast
  };

  window.AcademyAdmin = {
    listPending: listPending,
    listAll: listAll,
    approve: function (sb, id) { return setStatus(sb, id, 'approved'); },
    reject: function (sb, id) { return setStatus(sb, id, 'rejected'); },
    setStatus: setStatus,
    watchNewRegistrations: watchNewRegistrations,
    requestBrowserNotifications: requestBrowserNotifications
  };
})();
