/*
 * supabase-config.js — بيانات مشروع Supabase
 * ده الملف النهائي الجاهز للرفع على GitHub
 *
 * ⚠️ أمني:
 * - اللي هنا هو الـ Publishable / Anon Key فقط، وده آمن للفرونت طالما الـ RLS شغال.
 * - ممنوع تحط الـ Secret / service_role key هنا أبداً.
 */
(function () {
  'use strict';

  window.SUPABASE_URL = 'https://zwrqlwvlqklcqiroomjv.supabase.co';
  window.SUPABASE_ANON_KEY = 'sb_publishable_s2JyEAvw5RmGuQqRHRlpKQ_VrW9Z32e';

  var keyLooksSecret = window.SUPABASE_ANON_KEY.indexOf('sb_secret_') === 0;

  if (keyLooksSecret) {
    console.error('[Academy] خطأ خطير: ده مفتاح سري Secret، ما ينفعش يتحط في الفرونت. حط Publishable / Anon Key بس.');
    window.sb = null;
    return;
  }

  if (!window.supabase || !window.supabase.createClient) {
    console.error('[Academy] مكتبة Supabase مش محملة. تأكد من وسم CDN قبل الملف ده.');
    window.sb = null;
    return;
  }

  var safeStorage = (function () {
    var mem = {};
    var testKey = '__academy_storage_test__';
    try {
      window.localStorage.setItem(testKey, '1');
      window.localStorage.removeItem(testKey);
      return window.localStorage;
    } catch (e) {
      console.warn('[Academy] localStorage غير متاح، هيتم استخدام تخزين مؤقت بالذاكرة:', e);
      return {
        getItem: function (k) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; },
        setItem: function (k, v) { mem[k] = String(v); },
        removeItem: function (k) { delete mem[k]; }
      };
    }
  })();

  window.sb = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY, {
    auth: {
      storage: safeStorage,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  });
})();
