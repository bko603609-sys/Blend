/* Blend v2 CMS helper. Global window.BlendCMS (+ window.blendTheme alias).
   Load order on a page: supabase-js (CDN) -> config.js -> cms.js.
   Every getter takes a fallback, so pages render fine with no Supabase at all. */
(function (w) {
  'use strict';
  var EMPTY = { settings: {}, blocks: {}, faq: [], plans: [], interests: [], prompts: [], announcements: [], flags: {}, legal: {} };
  var data = clone(EMPTY);
  var loaded = false;
  var THEME_KEYS = ['bg', 'bg2', 'card', 'line', 'tx', 'mu', 'a', 'b', 'c', 'amber'];
  var HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function isObj(v) { return v && typeof v === 'object' && !Array.isArray(v); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // True when config.js still holds the placeholder (or is missing) -> skip all network.
  function configured() {
    var c = w.BLEND_CONFIG;
    return !!(c && c.url && c.key && String(c.url).indexOf('YOUR-PROJECT') === -1 && String(c.key).indexOf('YOUR-') !== 0);
  }

  // Returns a supabase client or null (placeholder config, CDN blocked, etc.).
  function client() {
    if (w.__blendSb) return w.__blendSb;
    if (!configured() || !w.supabase || typeof w.supabase.createClient !== 'function') return null;
    try { w.__blendSb = w.supabase.createClient(w.BLEND_CONFIG.url, w.BLEND_CONFIG.key); } catch (e) { w.__blendSb = null; }
    return w.__blendSb;
  }

  function withTimeout(p, ms) {
    return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, ms); })]);
  }

  function merge(raw) {
    var out = clone(EMPTY);
    if (!isObj(raw)) return out;
    Object.keys(out).forEach(function (k) {
      var v = raw[k];
      if (Array.isArray(out[k])) out[k] = Array.isArray(v) ? v : [];
      else out[k] = isObj(v) ? v : {};
    });
    return out;
  }

  /* BlendCMS.init(sb): sb optional; defaults to client(). Resolves with the data
     (fallback empty structure on any failure). Never throws. */
  function init(sb) {
    if (sb === undefined) sb = client();
    if (!sb || !configured() || typeof sb.rpc !== 'function') { loaded = true; return Promise.resolve(data); }
    return withTimeout(Promise.resolve().then(function () { return sb.rpc('public_site_config'); }), 8000)
      .then(function (r) {
        if (r && !r.error && r.data) data = merge(r.data);
      })
      .catch(function () { /* keep fallbacks */ })
      .then(function () { loaded = true; applyTheme(); return data; });
  }

  function t(slug, field, fallback) {
    var b = data.blocks && data.blocks[slug];
    if (!b) return fallback;
    var v;
    if (field === 'title' || field === 'body') v = b[field];
    else if (isObj(b.data)) v = b.data[field];
    if (v === undefined || v === null || v === '') return fallback;
    return v;
  }

  function flag(key, def) {
    var f = data.flags || {};
    if (!(key in f) || f[key] === null || f[key] === undefined) return def;
    return f[key] === true || f[key] === 'true';
  }

  function setting(key, fallback) {
    var s = data.settings || {};
    var v = s[key];
    return (v === undefined || v === null || v === '') ? fallback : v;
  }

  // Sets CSS vars from app_settings theme_* keys (hex colours only; anything else ignored).
  function applyTheme() {
    var root = document.documentElement;
    THEME_KEYS.forEach(function (k) {
      var v = setting('theme_' + k, null);
      if (v && HEX.test(String(v).trim())) root.style.setProperty('--' + k, String(v).trim());
    });
    var bg = setting('theme_bg', null), m = document.querySelector('meta[name="theme-color"]');
    if (m && bg && HEX.test(bg)) m.setAttribute('content', bg);
  }

  function activeAnnouncements(audience) {
    var now = Date.now();
    return (data.announcements || []).filter(function (a) {
      if (!a || a.active === false) return false;
      if (a.starts_at && Date.parse(a.starts_at) > now) return false;
      if (a.ends_at && Date.parse(a.ends_at) < now) return false;
      if (audience && a.audience && a.audience !== 'all' && a.audience !== audience) return false;
      return true;
    });
  }

  /* BlendCMS.banner(el, audience?): renders active announcements into el (escaped).
     audience defaults to el.dataset.audience or 'all'-only filtering. Dismissals stored per id. */
  function banner(el, audience) {
    if (!el) return;
    audience = audience || (el.dataset && el.dataset.audience) || null;
    var dismissed = {};
    try { dismissed = JSON.parse(localStorage.getItem('blend_dismissed_ann') || '{}'); } catch (e) {}
    el.classList.add('bl-banner');
    el.setAttribute('role', 'status');
    el.innerHTML = '';
    activeAnnouncements(audience).forEach(function (a) {
      var id = String(a.id == null ? (a.title || '') : a.id);
      if (dismissed[id]) return;
      var lvl = ['info', 'warn', 'promo'].indexOf(a.level) >= 0 ? a.level : 'info';
      var d = document.createElement('div');
      d.className = 'bl-banner-item ' + lvl;
      d.innerHTML = '<div>' + (a.title ? '<b>' + esc(a.title) + '</b> ' : '') + esc(a.body || '') + '</div>' +
        '<button type="button" aria-label="Dismiss announcement">×</button>';
      d.querySelector('button').onclick = function () {
        dismissed[id] = 1;
        try { localStorage.setItem('blend_dismissed_ann', JSON.stringify(dismissed)); } catch (e) {}
        d.remove();
      };
      el.appendChild(d);
    });
  }

  /* Tiny safe markdown -> HTML. HTML is escaped first; supports #/##/### headings,
     paragraphs, - / * / 1. lists, **bold**, *italic*, `code`, [text](url) with
     http(s)/mailto/relative links only. */
  function md(src) {
    var lines = String(src == null ? '' : src).replace(/\r\n?/g, '\n').split('\n');
    var html = [], para = [], list = null;
    function inline(s) {
      s = esc(s);
      s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
      s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      s = s.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
      s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, txt, url) {
        var u = url.replace(/&amp;/g, '&');
        if (!/^(https?:\/\/|mailto:|\/|#|[a-z0-9_-]+\.html)/i.test(u) || /^\s*javascript:/i.test(u)) return txt;
        var ext = /^https?:/i.test(u) ? ' target="_blank" rel="noopener noreferrer"' : '';
        return '<a href="' + esc(u) + '"' + ext + '>' + txt + '</a>';
      });
      return s;
    }
    function flushP() { if (para.length) { html.push('<p>' + inline(para.join(' ')) + '</p>'); para = []; } }
    function flushL() { if (list) { html.push('<' + list.t + '>' + list.items.map(function (i) { return '<li>' + inline(i) + '</li>'; }).join('') + '</' + list.t + '>'); list = null; } }
    lines.forEach(function (raw) {
      var line = raw.replace(/\s+$/, ''), m;
      if (!line.trim()) { flushP(); flushL(); return; }
      if ((m = line.match(/^(#{1,3})\s+(.*)$/))) { flushP(); flushL(); var n = m[1].length === 3 ? 3 : 2; html.push('<h' + n + '>' + inline(m[2]) + '</h' + n + '>'); return; }
      if ((m = line.match(/^\s*[-*]\s+(.*)$/))) { flushP(); if (!list || list.t !== 'ul') { flushL(); list = { t: 'ul', items: [] }; } list.items.push(m[1]); return; }
      if ((m = line.match(/^\s*\d+[.)]\s+(.*)$/))) { flushP(); if (!list || list.t !== 'ol') { flushL(); list = { t: 'ol', items: [] }; } list.items.push(m[1]); return; }
      flushL(); para.push(line.trim());
    });
    flushP(); flushL();
    return html.join('\n');
  }

  function legal(slug) { var l = data.legal && data.legal[slug]; return isObj(l) ? l : null; }

  w.BlendCMS = {
    init: init, t: t, flag: flag, setting: setting, applyTheme: applyTheme, banner: banner,
    // extras (used by THEME-owned pages; safe for others)
    client: client, configured: configured, esc: esc, md: md, legal: legal,
    plans: function () { return data.plans || []; },
    faq: function () { return data.faq || []; },
    announcements: activeAnnouncements,
    data: function () { return data; },
    get loaded() { return loaded; }
  };
  // Contract alias: blendTheme(sb) loads config (if not yet) and applies theme vars.
  w.blendTheme = function (sb) { return (loaded ? Promise.resolve(data) : init(sb)).then(function () { applyTheme(); return data; }); };
})(window);
