// ==UserScript==
// @name               Bahamut Anime to AniList Sync
// @name:zh-TW         巴哈姆特動畫瘋同步到 AniList
// @name:zh-CN         巴哈姆特动画疯同步到 AniList
// @namespace          https://github.com/downwarjers/WebTweaks
// @version            8.0.0
// @author             downwarjers
// @description        巴哈姆特動畫瘋同步到 AniList。支援系列設定、自動計算集數、自動日期匹配、深色模式UI、Mapping DB 對照表
// @description:zh-TW  巴哈姆特動畫瘋同步到 AniList。支援系列設定、自動計算集數、自動日期匹配、深色模式UI、Mapping DB 對照表
// @description:zh-CN  巴哈姆特动画疯同步到 AniList。支持系列设置、自动计算集数、自动日期匹配、深色模式UI、Mapping DB 对照表
// @license            MIT
// @icon               https://ani.gamer.com.tw/apple-touch-icon-144.jpg
// @downloadURL        https://update.greasyfork.org/scripts/563959/Bahamut%20Anime%20to%20AniList%20Sync.user.js
// @updateURL          https://update.greasyfork.org/scripts/563959/Bahamut%20Anime%20to%20AniList%20Sync.meta.js
// @match              https://ani.gamer.com.tw/*
// @connect            acg.gamer.com.tw
// @connect            graphql.anilist.co
// @connect            myanimelist.net
// @connect            cal.syoboi.jp
// @connect            ja.wikipedia.org
// @connect            raw.githubusercontent.com
// @connect            *
// @grant              GM_addStyle
// @grant              GM_deleteValue
// @grant              GM_getValue
// @grant              GM_setClipboard
// @grant              GM_setValue
// @grant              GM_xmlhttpRequest
// @run-at             document-idle
// @noframes
// ==/UserScript==

(a=>{if(typeof GM_addStyle=="function"){GM_addStyle(a);return}const r=document.createElement("style");r.textContent=a,document.head.append(r)})(" :root{--al-bg: #ffffff;--al-bg-sec: #f8fafc;--al-bg-elevated: #ffffff;--al-bg-hover: #f1f5f9;--al-text: #0f172a;--al-text-sub: #64748b;--al-border: #e2e8f0;--al-border-strong: #cbd5e1;--al-primary: #3db4f2;--al-primary-h: #0284c7;--al-primary-soft: rgba(61, 180, 242, .12);--al-danger: #ef4444;--al-danger-h: #dc2626;--al-success: #10b981;--al-success-soft: rgba(16, 185, 129, .12);--al-warn: #f59e0b;--al-warn-soft: rgba(245, 158, 11, .12);--al-nav-border: rgba(255, 255, 255, .2);--al-radius: 8px;--al-radius-sm: 6px;--al-shadow: 0 20px 25px -5px rgba(0, 0, 0, .15), 0 8px 10px -6px rgba(0, 0, 0, .1)}.al-theme-dark{--al-bg: #18191c;--al-bg-sec: #202226;--al-bg-elevated: #26292e;--al-bg-hover: #2d3138;--al-text: #f1f5f9;--al-text-sub: #94a3b8;--al-border: #2e323a;--al-border-strong: #3f4550;--al-primary: #3db4f2;--al-primary-h: #7dd3fc;--al-primary-soft: rgba(61, 180, 242, .16);--al-shadow: 0 20px 25px -5px rgba(0, 0, 0, .5), 0 8px 10px -6px rgba(0, 0, 0, .35)}.al-flex{display:flex}.al-flex-col{flex-direction:column}.al-flex-1{flex:1;min-width:0}.al-items-center{align-items:center}.al-justify-between{justify-content:space-between}.al-justify-center{justify-content:center}.al-shrink-0{flex-shrink:0}.al-w-full{width:100%}.al-flex-wrap{flex-wrap:wrap}.al-gap-1{gap:4px}.al-gap-2{gap:8px}.al-gap-3{gap:12px}.al-gap-4{gap:16px}.al-p-1{padding:4px}.al-p-2{padding:8px}.al-p-3{padding:12px}.al-p-4{padding:16px}.al-pt-2{padding-top:8px}.al-pb-2{padding-bottom:8px}.al-pt-3{padding-top:12px}.al-mt-1{margin-top:4px}.al-mt-2{margin-top:8px}.al-mt-3{margin-top:12px}.al-mt-4{margin-top:16px}.al-mb-1{margin-bottom:4px}.al-mb-2{margin-bottom:8px}.al-mb-3{margin-bottom:12px}.al-ml-1{margin-left:4px}.al-mr-1{margin-right:4px}.al-text-xs{font-size:12px;line-height:1.4}.al-text-sm{font-size:13px;line-height:1.45}.al-text-base{font-size:14px;line-height:1.5}.al-text-lg{font-size:15px;line-height:1.4}.al-font-bold{font-weight:600}.al-text-sub{color:var(--al-text-sub)}.al-text-primary{color:var(--al-primary)}.al-text-success{color:var(--al-success);font-weight:600}.al-text-warn{color:var(--al-warn)}.al-text-danger{color:var(--al-danger)}.al-link{color:var(--al-primary);text-decoration:none;cursor:pointer}.al-link:hover{text-decoration:underline}.al-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:7px 14px;font-size:13px;font-weight:500;border-radius:var(--al-radius-sm);border:1px solid transparent;cursor:pointer;transition:all .15s ease;background:var(--al-bg-sec);color:var(--al-text);white-space:nowrap;text-decoration:none;box-sizing:border-box}.al-btn:hover:not(:disabled){filter:brightness(.95);transform:translateY(-1px)}.al-btn:active:not(:disabled){transform:translateY(0)}.al-btn:disabled{opacity:.5;cursor:not-allowed}.al-btn-primary{background:var(--al-primary);color:#fff}.al-btn-success{background:var(--al-success);color:#fff}.al-btn-warn{background:var(--al-warn);color:#fff}.al-btn-danger{background:var(--al-danger);color:#fff}.al-btn-danger:hover:not(:disabled){background:var(--al-danger-h);filter:none}.al-btn-outline{background:transparent;border-color:var(--al-border-strong);color:var(--al-text-sub)}.al-btn-outline:hover:not(:disabled){border-color:var(--al-primary);color:var(--al-text);background:var(--al-bg-hover);filter:none}.al-btn-sm{padding:4px 10px;font-size:12px;height:28px}.al-btn-block{width:100%}.al-input{background:var(--al-bg);color:var(--al-text);border:1px solid var(--al-border-strong);border-radius:var(--al-radius-sm);padding:8px 10px;font-size:13px;width:100%;box-sizing:border-box;transition:border-color .15s,box-shadow .15s;font-family:inherit}.al-input:focus{outline:none;border-color:var(--al-primary);box-shadow:0 0 0 3px var(--al-primary-soft)}.al-input-sm{padding:4px 8px;height:30px;font-size:12px}.al-cover{object-fit:cover;border-radius:6px;background:var(--al-bg-hover);display:block;border:1px solid var(--al-border)}.al-cover-lg{width:92px;height:130px}.al-cover-md{width:64px;height:90px}.al-cover-sm{width:46px;height:65px;min-width:46px}.al-icon{width:16px;height:16px;vertical-align:middle}.al-card{background:var(--al-bg-sec);border:1px solid var(--al-border);border-radius:var(--al-radius);padding:14px}.al-card-elevated{background:var(--al-bg-elevated);border:1px solid var(--al-border);border-radius:var(--al-radius);padding:14px}.al-card-suggest{background:var(--al-warn-soft);border-color:#f59e0b73}.al-notice-warn{background:var(--al-warn-soft);color:#92400e;border:1px solid rgba(245,158,11,.4);border-radius:var(--al-radius-sm);padding:10px 12px;font-size:12.5px;line-height:1.5}.al-theme-dark .al-notice-warn{color:#fcd34d}.al-meta-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 12px;margin-top:8px;font-size:12px;color:var(--al-text-sub)}.al-meta-item{display:flex;align-items:center;gap:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.al-meta-label{color:var(--al-text-sub);opacity:.85}.al-meta-val{color:var(--al-text);font-weight:500}.al-tag{display:inline-flex;align-items:center;padding:3px 8px;border-radius:999px;font-size:11px;font-weight:600;white-space:nowrap;line-height:1.2}.al-tag.success{background:#d1fae5;color:#047857}.al-tag.warn{background:#fef3c7;color:#b45309}.al-tag.error{background:#fee2e2;color:#b91c1c}.al-tag.info{background:#e0f2fe;color:#0369a1}.al-tag.default{background:#e2e8f0;color:#475569}.al-theme-dark .al-tag.success{background:#10b98133;color:#6ee7b7}.al-theme-dark .al-tag.warn{background:#f59e0b33;color:#fcd34d}.al-theme-dark .al-tag.error{background:#ef444433;color:#fca5a5}.al-theme-dark .al-tag.info{background:#38bdf833;color:#7dd3fc}.al-theme-dark .al-tag.default{background:#334155;color:#cbd5e1}.al-modal-overlay{position:fixed;top:0;right:0;bottom:0;left:0;z-index:99999;background:#000000a6;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;animation:al-fadein .18s ease-out}.al-modal-content{background:var(--al-bg);color:var(--al-text);width:760px;max-width:95vw;max-height:90vh;display:flex;flex-direction:column;border-radius:10px;box-shadow:var(--al-shadow);border:1px solid var(--al-border);overflow:hidden}.al-modal-header{padding:14px 18px;border-bottom:1px solid var(--al-border);display:flex;justify-content:space-between;align-items:center;background:var(--al-bg-sec)}.al-close-btn{background:none;border:none;font-size:20px;line-height:1;color:var(--al-text-sub);cursor:pointer;padding:4px 8px;border-radius:4px}.al-close-btn:hover{background:var(--al-bg-hover);color:var(--al-text)}.al-tabs-nav{display:flex;border-bottom:1px solid var(--al-border);background:var(--al-bg-sec);padding:0 8px;gap:4px}.al-tab-item{flex:1;padding:11px 8px;text-align:center;cursor:pointer;color:var(--al-text-sub);font-weight:600;font-size:13px;border:none;border-bottom:2px solid transparent;background:transparent;transition:color .15s,border-color .15s}.al-tab-item:hover:not(:disabled){color:var(--al-text)}.al-tab-item.active{color:var(--al-primary);border-bottom-color:var(--al-primary)}.al-tab-item:disabled{opacity:.45;cursor:not-allowed}.al-modal-body{overflow-y:auto;flex:1;min-height:280px}.al-tab-pane{animation:al-fadein .18s ease-out}.al-nav-item{float:left}.al-nav-link{display:flex;align-items:center;gap:6px;cursor:pointer;border-left:1px solid var(--al-nav-border)!important;font-size:13px}#al-user-status,#al-title{border-left:1px solid var(--al-nav-border);padding-left:8px;margin-left:4px}#al-title{flex-shrink:1;max-width:clamp(100px,20vw,360px);width:auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}.al-toast{position:fixed;bottom:28px;left:50%;transform:translate(-50%);background:#0f172a;color:#fff;padding:9px 20px;border-radius:999px;font-size:13px;box-shadow:0 10px 25px #00000040;z-index:100000;pointer-events:none;animation:al-fadein .2s}.al-table-wrap{border:1px solid var(--al-border);border-radius:var(--al-radius);overflow-x:auto}.al-table{width:100%;border-collapse:collapse;font-size:13px;table-layout:fixed}.al-table th{text-align:center;padding:10px 8px;border-bottom:1px solid var(--al-border);color:var(--al-text-sub);font-size:12px;font-weight:600;background:var(--al-bg-sec);white-space:nowrap}.al-table th:nth-child(2){text-align:left}.al-table td{padding:10px 8px;border-bottom:1px solid var(--al-border);vertical-align:middle}.al-table tbody tr:last-child td{border-bottom:none}.al-row-active{background:var(--al-primary-soft)}.al-row-suggest{background:var(--al-warn-soft)}.al-table .inp-start{text-align:center;font-weight:600;height:32px;padding:4px}.al-table .inp-start::-webkit-outer-spin-button,.al-table .inp-start::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}.al-table .inp-start{-moz-appearance:textfield}.al-info-split-layout{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}@media(max-width:720px){.al-info-split-layout{grid-template-columns:1fr}}.al-info-scroll{max-height:250px;overflow-y:auto;padding-right:4px}.al-info-row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 4px;border-bottom:1px dashed var(--al-border);font-size:13px}.al-info-row:last-child{border-bottom:none}.al-info-title{font-size:14px;font-weight:700;color:var(--al-primary);margin-bottom:8px}#al-inline-root{width:100%;max-width:100%;box-sizing:border-box;overflow:hidden}.al-inline-card{width:100%;max-width:100%;box-sizing:border-box;background:var(--al-bg);color:var(--al-text);border:1px solid var(--al-border);border-radius:var(--al-radius);padding:14px}@keyframes al-fadein{0%{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}@media(max-width:768px){#al-title,#al-user-status{display:none!important}} ");

(function () {
  'use strict';

  var __defProp = Object.defineProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
  var n$1, l$2, u$3, t$2, i$2, r$2, o$2, e$2, f$3, c$2, a$2, s$2, h$2, p$2, v$2, y$2, d$2 = {}, w$3 = [], _$2 = /acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i, g$1 = Array.isArray;
  function m$3(n2, l2) {
    for (var u2 in l2) n2[u2] = l2[u2];
    return n2;
  }
  function b$2(n2) {
    n2 && n2.parentNode && n2.parentNode.removeChild(n2);
  }
  function k$2(l2, u2, t2) {
    var i2, r2, o2, e2 = {};
    for (o2 in u2) "key" == o2 ? i2 = u2[o2] : "ref" == o2 ? r2 = u2[o2] : e2[o2] = u2[o2];
    if (arguments.length > 2 && (e2.children = arguments.length > 3 ? n$1.call(arguments, 2) : t2), "function" == typeof l2 && null != l2.defaultProps) for (o2 in l2.defaultProps) void 0 === e2[o2] && (e2[o2] = l2.defaultProps[o2]);
    return x$2(l2, e2, i2, r2, null);
  }
  function x$2(n2, t2, i2, r2, o2) {
    var e2 = { type: n2, props: t2, key: i2, ref: r2, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: null == o2 ? ++u$3 : o2, __i: -1, __u: 0 };
    return null == o2 && null != l$2.vnode && l$2.vnode(e2), e2;
  }
  function S$2(n2) {
    return n2.children;
  }
  function C$2(n2, l2) {
    this.props = n2, this.context = l2;
  }
  function $(n2, l2) {
    if (null == l2) return n2.__ ? $(n2.__, n2.__i + 1) : null;
    for (var u2; l2 < n2.__k.length; l2++) if (null != (u2 = n2.__k[l2]) && null != u2.__e) return u2.__e;
    return "function" == typeof n2.type ? $(n2) : null;
  }
  function I(n2) {
    if (n2.__P && n2.__d) {
      var u2 = n2.__v, t2 = u2.__e, i2 = [], r2 = [], o2 = m$3({}, u2);
      o2.__v = u2.__v + 1, l$2.vnode && l$2.vnode(o2), q$1(n2.__P, o2, u2, n2.__n, n2.__P.namespaceURI, 32 & u2.__u ? [t2] : null, i2, null == t2 ? $(u2) : t2, !!(32 & u2.__u), r2), o2.__v = u2.__v, o2.__.__k[o2.__i] = o2, D$1(i2, o2, r2), u2.__e = u2.__ = null, o2.__e != t2 && P(o2);
    }
  }
  function P(n2) {
    if (null != (n2 = n2.__) && null != n2.__c) return n2.__e = n2.__c.base = null, n2.__k.some(function(l2) {
      if (null != l2 && null != l2.__e) return n2.__e = n2.__c.base = l2.__e;
    }), P(n2);
  }
  function A$1(n2) {
    (!n2.__d && (n2.__d = true) && i$2.push(n2) && !H.__r++ || r$2 != l$2.debounceRendering) && ((r$2 = l$2.debounceRendering) || o$2)(H);
  }
  function H() {
    try {
      for (var n2, l2 = 1; i$2.length; ) i$2.length > l2 && i$2.sort(e$2), n2 = i$2.shift(), l2 = i$2.length, I(n2);
    } finally {
      i$2.length = H.__r = 0;
    }
  }
  function L(n2, l2, u2, t2, i2, r2, o2, e2, f2, c2, a2) {
    var s2, h2, p2, v2, y2, _2, g2 = t2 && t2.__k || w$3, m2 = l2.length;
    for (f2 = T$1(u2, l2, g2, f2, m2), s2 = 0; s2 < m2; s2++) null != (p2 = u2.__k[s2]) && (h2 = -1 != p2.__i && g2[p2.__i] || d$2, p2.__i = s2, _2 = q$1(n2, p2, h2, i2, r2, o2, e2, f2, c2, a2), v2 = p2.__e, p2.ref && h2.ref != p2.ref && (h2.ref && J(h2.ref, null, p2), a2.push(p2.ref, p2.__c || v2, p2)), null == y2 && null != v2 && (y2 = v2), 4 & p2.__u ? (f2 = j$3(p2, f2, n2), h2.__e && (h2.__e = null)) : "function" == typeof p2.type && void 0 !== _2 ? f2 = _2 : v2 && (f2 = v2.nextSibling), p2.__u &= -7);
    return u2.__e = y2, f2;
  }
  function T$1(n2, l2, u2, t2, i2) {
    var r2, o2, e2, f2, c2, a2 = u2.length, s2 = a2, h2 = 0;
    for (n2.__k = new Array(i2), r2 = 0; r2 < i2; r2++) null != (o2 = l2[r2]) && "boolean" != typeof o2 && "function" != typeof o2 ? ("string" == typeof o2 || "number" == typeof o2 || "bigint" == typeof o2 || o2.constructor == String ? o2 = n2.__k[r2] = x$2(null, o2, null, null, null) : g$1(o2) ? o2 = n2.__k[r2] = x$2(S$2, { children: o2 }, null, null, null) : void 0 === o2.constructor && o2.__b > 0 ? o2 = n2.__k[r2] = x$2(o2.type, o2.props, o2.key, o2.ref ? o2.ref : null, o2.__v) : n2.__k[r2] = o2, f2 = r2 + h2, o2.__ = n2, o2.__b = n2.__b + 1, e2 = null, -1 != (c2 = o2.__i = O$1(o2, u2, f2, s2)) && (s2--, (e2 = u2[c2]) && (e2.__u |= 2)), null == e2 || null == e2.__v ? (-1 == c2 && (i2 > a2 ? h2-- : i2 < a2 && h2++), "function" != typeof o2.type && (o2.__u |= 4)) : c2 != f2 && (c2 == f2 - 1 ? h2-- : c2 == f2 + 1 ? h2++ : (c2 > f2 ? h2-- : h2++, o2.__u |= 4))) : n2.__k[r2] = null;
    if (s2) for (r2 = 0; r2 < a2; r2++) null != (e2 = u2[r2]) && 0 == (2 & e2.__u) && (e2.__e == t2 && (t2 = $(e2)), K(e2, e2));
    return t2;
  }
  function j$3(n2, l2, u2) {
    var t2, i2;
    if ("function" == typeof n2.type) {
      for (t2 = n2.__k, i2 = 0; t2 && i2 < t2.length; i2++) t2[i2] && (t2[i2].__ = n2, l2 = j$3(t2[i2], l2, u2));
      return l2;
    }
    n2.__e != l2 && (l2 && n2.type && !l2.parentNode && (l2 = $(n2)), l2 = u2.insertBefore(n2.__e, l2 || null));
    do {
      l2 = l2 && l2.nextSibling;
    } while (null != l2 && 8 == l2.nodeType);
    return l2;
  }
  function O$1(n2, l2, u2, t2) {
    var i2, r2, o2, e2 = n2.key, f2 = n2.type, c2 = l2[u2], a2 = null != c2 && 0 == (2 & c2.__u);
    if (null === c2 && null == e2 || a2 && e2 == c2.key && f2 == c2.type) return u2;
    if (t2 > (a2 ? 1 : 0)) {
      for (i2 = u2 - 1, r2 = u2 + 1; i2 >= 0 || r2 < l2.length; ) if (null != (c2 = l2[o2 = i2 >= 0 ? i2-- : r2++]) && 0 == (2 & c2.__u) && e2 == c2.key && f2 == c2.type) return o2;
    }
    return -1;
  }
  function z$1(n2, l2, u2) {
    "-" == l2[0] ? n2.setProperty(l2, null == u2 ? "" : u2) : n2[l2] = null == u2 ? "" : "number" != typeof u2 || _$2.test(l2) ? u2 : u2 + "px";
  }
  function N(n2, l2, u2, t2, i2) {
    var r2, o2;
    n: if ("style" == l2) if ("string" == typeof u2) n2.style.cssText = u2;
    else {
      if ("string" == typeof t2 && (n2.style.cssText = t2 = ""), t2) for (l2 in t2) u2 && l2 in u2 || z$1(n2.style, l2, "");
      if (u2) for (l2 in u2) t2 && u2[l2] == t2[l2] || z$1(n2.style, l2, u2[l2]);
    }
    else if ("o" == l2[0] && "n" == l2[1]) r2 = l2 != (l2 = l2.replace(s$2, "$1")), o2 = l2.toLowerCase(), l2 = o2 in n2 || "onFocusOut" == l2 || "onFocusIn" == l2 ? o2.slice(2) : l2.slice(2), n2.l || (n2.l = {}), n2.l[l2 + r2] = u2, u2 ? t2 ? u2[a$2] = t2[a$2] : (u2[a$2] = h$2, n2.addEventListener(l2, r2 ? v$2 : p$2, r2)) : n2.removeEventListener(l2, r2 ? v$2 : p$2, r2);
    else {
      if ("http://www.w3.org/2000/svg" == i2) l2 = l2.replace(/xlink(H|:h)/, "h").replace(/sName$/, "s");
      else if ("width" != l2 && "height" != l2 && "href" != l2 && "list" != l2 && "form" != l2 && "tabIndex" != l2 && "download" != l2 && "rowSpan" != l2 && "colSpan" != l2 && "role" != l2 && "popover" != l2 && l2 in n2) try {
        n2[l2] = null == u2 ? "" : u2;
        break n;
      } catch (n3) {
      }
      "function" == typeof u2 || (null == u2 || false === u2 && "-" != l2[4] ? n2.removeAttribute(l2) : n2.setAttribute(l2, "popover" == l2 && 1 == u2 ? "" : u2));
    }
  }
  function V(n2) {
    return function(u2) {
      if (this.l) {
        var t2 = this.l[u2.type + n2];
        if (null == u2[c$2]) u2[c$2] = h$2++;
        else if (u2[c$2] < t2[a$2]) return;
        return t2(l$2.event ? l$2.event(u2) : u2);
      }
    };
  }
  function q$1(n2, u2, t2, i2, r2, o2, e2, f2, c2, a2) {
    var s2, h2, p2, v2, y2, d2, _2, k2, x2, M, I2, P2, A2, H2, T2, j2, F2 = u2.type;
    if (void 0 !== u2.constructor) return null;
    128 & t2.__u && (c2 = !!(32 & t2.__u), o2 = [f2 = u2.__e = t2.__e]), (s2 = l$2.__b) && s2(u2);
    n: if ("function" == typeof F2) {
      h2 = e2.length;
      try {
        if (x2 = u2.props, M = F2.prototype && F2.prototype.render, I2 = (s2 = F2.contextType) && i2[s2.__c], P2 = s2 ? I2 ? I2.props.value : s2.__ : i2, t2.__c ? k2 = (p2 = u2.__c = t2.__c).__ = p2.__E : (M ? u2.__c = p2 = new F2(x2, P2) : (u2.__c = p2 = new C$2(x2, P2), p2.constructor = F2, p2.render = Q), I2 && I2.sub(p2), p2.state || (p2.state = {}), p2.__n = i2, v2 = p2.__d = true, p2.__h = [], p2._sb = []), M && null == p2.__s && (p2.__s = p2.state), M && null != F2.getDerivedStateFromProps && (p2.__s == p2.state && (p2.__s = m$3({}, p2.__s)), m$3(p2.__s, F2.getDerivedStateFromProps(x2, p2.__s))), y2 = p2.props, d2 = p2.state, p2.__v = u2, v2) M && null == F2.getDerivedStateFromProps && null != p2.componentWillMount && p2.componentWillMount(), M && null != p2.componentDidMount && p2.__h.push(p2.componentDidMount);
        else {
          if (M && null == F2.getDerivedStateFromProps && x2 !== y2 && null != p2.componentWillReceiveProps && p2.componentWillReceiveProps(x2, P2), u2.__v == t2.__v || !p2.__e && null != p2.shouldComponentUpdate && false === p2.shouldComponentUpdate(x2, p2.__s, P2)) {
            u2.__v != t2.__v && (p2.props = x2, p2.state = p2.__s, p2.__d = false), u2.__e = t2.__e, u2.__k = t2.__k, u2.__k.some(function(n3) {
              n3 && (n3.__ = u2);
            }), w$3.push.apply(p2.__h, p2._sb), p2._sb = [], p2.__h.length && e2.push(p2), f2 = $(t2);
            break n;
          }
          null != p2.componentWillUpdate && p2.componentWillUpdate(x2, p2.__s, P2), M && null != p2.componentDidUpdate && p2.__h.push(function() {
            p2.componentDidUpdate(y2, d2, _2);
          });
        }
        if (p2.context = P2, p2.props = x2, p2.__P = n2, p2.__e = false, A2 = l$2.__r, H2 = 0, M) p2.state = p2.__s, p2.__d = false, A2 && A2(u2), s2 = p2.render(p2.props, p2.state, p2.context), w$3.push.apply(p2.__h, p2._sb), p2._sb = [];
        else do {
          p2.__d = false, A2 && A2(u2), s2 = p2.render(p2.props, p2.state, p2.context), p2.state = p2.__s;
        } while (p2.__d && ++H2 < 25);
        p2.state = p2.__s, null != p2.getChildContext && (i2 = m$3(m$3({}, i2), p2.getChildContext())), M && !v2 && null != p2.getSnapshotBeforeUpdate && (_2 = p2.getSnapshotBeforeUpdate(y2, d2)), T2 = null != s2 && s2.type === S$2 && null == s2.key ? E(s2.props.children) : s2, f2 = L(n2, g$1(T2) ? T2 : [T2], u2, t2, i2, r2, o2, e2, f2, c2, a2), p2.base = u2.__e, u2.__u &= -161, p2.__h.length && e2.push(p2), k2 && (p2.__E = p2.__ = null);
      } catch (n3) {
        if (e2.length = h2, u2.__v = null, c2 || null != o2) {
          if (n3.then) {
            for (u2.__u |= c2 ? 160 : 128; f2 && 8 == f2.nodeType && f2.nextSibling; ) f2 = f2.nextSibling;
            null != o2 && (o2[o2.indexOf(f2)] = null), u2.__e = f2;
          } else if (null != o2) for (j2 = o2.length; j2--; ) b$2(o2[j2]);
        } else u2.__e = t2.__e;
        null == u2.__k && (u2.__k = t2.__k || []), n3.then || B$1(u2), l$2.__e(n3, u2, t2);
      }
    } else null == o2 && u2.__v == t2.__v ? (u2.__k = t2.__k, u2.__e = t2.__e) : f2 = u2.__e = G(t2.__e, u2, t2, i2, r2, o2, e2, c2, a2);
    return (s2 = l$2.diffed) && s2(u2), 128 & u2.__u ? void 0 : f2;
  }
  function B$1(n2) {
    n2 && (n2.__c && (n2.__c.__e = true), n2.__k && n2.__k.some(B$1));
  }
  function D$1(n2, u2, t2) {
    for (var i2 = 0; i2 < t2.length; i2++) J(t2[i2], t2[++i2], t2[++i2]);
    l$2.__c && l$2.__c(u2, n2), n2.some(function(u3) {
      try {
        n2 = u3.__h, u3.__h = [], n2.some(function(n3) {
          n3.call(u3);
        });
      } catch (n3) {
        l$2.__e(n3, u3.__v);
      }
    });
  }
  function E(n2) {
    return "object" != typeof n2 || null == n2 || n2.__b > 0 ? n2 : g$1(n2) ? n2.map(E) : void 0 !== n2.constructor ? null : m$3({}, n2);
  }
  function G(u2, t2, i2, r2, o2, e2, f2, c2, a2) {
    var s2, h2, p2, v2, y2, w2, _2, m2 = i2.props || d$2, k2 = t2.props, x2 = t2.type;
    if ("svg" == x2 ? o2 = "http://www.w3.org/2000/svg" : "math" == x2 ? o2 = "http://www.w3.org/1998/Math/MathML" : o2 || (o2 = "http://www.w3.org/1999/xhtml"), null != e2) {
      for (s2 = 0; s2 < e2.length; s2++) if ((y2 = e2[s2]) && "setAttribute" in y2 == !!x2 && (x2 ? y2.localName == x2 : 3 == y2.nodeType)) {
        u2 = y2, e2[s2] = null;
        break;
      }
    }
    if (null == u2) {
      if (null == x2) return document.createTextNode(k2);
      u2 = document.createElementNS(o2, x2, k2.is && k2), c2 && (l$2.__m && l$2.__m(t2, e2), c2 = false), e2 = null;
    }
    if (null == x2) m2 === k2 || c2 && u2.data == k2 || (u2.data = k2);
    else {
      if (e2 = "textarea" == x2 && null != k2.defaultValue ? null : e2 && n$1.call(u2.childNodes), !c2 && null != e2) for (m2 = {}, s2 = 0; s2 < u2.attributes.length; s2++) m2[(y2 = u2.attributes[s2]).name] = y2.value;
      for (s2 in m2) y2 = m2[s2], "dangerouslySetInnerHTML" == s2 ? p2 = y2 : "children" == s2 || s2 in k2 || "value" == s2 && "defaultValue" in k2 || "checked" == s2 && "defaultChecked" in k2 || N(u2, s2, null, y2, o2);
      for (s2 in k2) y2 = k2[s2], "children" == s2 ? v2 = y2 : "dangerouslySetInnerHTML" == s2 ? h2 = y2 : "value" == s2 ? w2 = y2 : "checked" == s2 ? _2 = y2 : c2 && "function" != typeof y2 || m2[s2] === y2 || N(u2, s2, y2, m2[s2], o2);
      if (h2) c2 || p2 && (h2.__html == p2.__html || h2.__html == u2.innerHTML) || (u2.innerHTML = h2.__html), t2.__k = [];
      else if (p2 && (u2.innerHTML = ""), L("template" == t2.type ? u2.content : u2, g$1(v2) ? v2 : [v2], t2, i2, r2, "foreignObject" == x2 ? "http://www.w3.org/1999/xhtml" : o2, e2, f2, e2 ? e2[0] : i2.__k && $(i2, 0), c2, a2), null != e2) for (s2 = e2.length; s2--; ) b$2(e2[s2]);
      c2 && "textarea" != x2 || (s2 = "value", "progress" == x2 && null == w2 ? u2.removeAttribute("value") : null != w2 && (w2 !== u2[s2] || "progress" == x2 && !w2 || "option" == x2 && w2 != m2[s2]) && N(u2, s2, w2, m2[s2], o2), s2 = "checked", null != _2 && _2 != u2[s2] && N(u2, s2, _2, m2[s2], o2));
    }
    return u2;
  }
  function J(n2, u2, t2) {
    try {
      if ("function" == typeof n2) {
        var i2 = "function" == typeof n2.__u;
        i2 && n2.__u(), i2 && null == u2 || (n2.__u = n2(u2));
      } else n2.current = u2;
    } catch (n3) {
      l$2.__e(n3, t2);
    }
  }
  function K(n2, u2, t2) {
    var i2, r2;
    if (l$2.unmount && l$2.unmount(n2), (i2 = n2.ref) && (i2.current && i2.current != n2.__e || J(i2, null, u2)), null != (i2 = n2.__c)) {
      if (i2.componentWillUnmount) try {
        i2.componentWillUnmount();
      } catch (n3) {
        l$2.__e(n3, u2);
      }
      i2.base = i2.__P = i2.__n = null;
    }
    if (i2 = n2.__k) for (r2 = 0; r2 < i2.length; r2++) i2[r2] && K(i2[r2], u2, t2 || "function" != typeof n2.type);
    t2 || b$2(n2.__e), n2.__c = n2.__ = n2.__e = void 0;
  }
  function Q(n2, l2, u2) {
    return this.constructor(n2, u2);
  }
  function R(u2, t2, i2) {
    var r2, o2, e2, f2;
    t2 == document && (t2 = document.documentElement), l$2.__ && l$2.__(u2, t2), o2 = (r2 = false) ? null : t2.__k, e2 = [], f2 = [], q$1(t2, u2 = t2.__k = k$2(S$2, null, [u2]), o2 || d$2, d$2, t2.namespaceURI, o2 ? null : t2.firstChild ? n$1.call(t2.childNodes) : null, e2, o2 ? o2.__e : t2.firstChild, r2, f2), D$1(e2, u2, f2), u2.props.children = null;
  }
  function X(n2) {
    function l2(n3) {
      var u2, t2;
      return this.getChildContext || (u2 = /* @__PURE__ */ new Set(), (t2 = {})[l2.__c] = this, this.getChildContext = function() {
        return t2;
      }, this.componentWillUnmount = function() {
        u2 = null;
      }, this.shouldComponentUpdate = function(n4) {
        this.props.value != n4.value && u2.forEach(function(n5) {
          n5.__e = true, A$1(n5);
        });
      }, this.sub = function(n4) {
        u2.add(n4);
        var l3 = n4.componentWillUnmount;
        n4.componentWillUnmount = function() {
          u2 && u2.delete(n4), l3 && l3.call(n4);
        };
      }), n3.children;
    }
    return l2.__c = "__cC" + y$2++, l2.__ = n2, l2.Provider = l2.__l = (l2.Consumer = function(n3, l3) {
      return n3.children(l3);
    }).contextType = l2, l2;
  }
  n$1 = w$3.slice, l$2 = { __e: function(n2, l2, u2, t2) {
    for (var i2, r2, o2; l2 = l2.__; ) if ((i2 = l2.__c) && !i2.__) try {
      if ((r2 = i2.constructor) && null != r2.getDerivedStateFromError && (i2.setState(r2.getDerivedStateFromError(n2)), o2 = i2.__d), null != i2.componentDidCatch && (i2.componentDidCatch(n2, t2 || {}), o2 = i2.__d), o2) return i2.__E = i2;
    } catch (l3) {
      n2 = l3;
    }
    throw n2;
  } }, u$3 = 0, t$2 = function(n2) {
    return null != n2 && void 0 === n2.constructor;
  }, C$2.prototype.setState = function(n2, l2) {
    var u2;
    u2 = null != this.__s && this.__s != this.state ? this.__s : this.__s = m$3({}, this.state), "function" == typeof n2 && (n2 = n2(m$3({}, u2), this.props)), n2 && m$3(u2, n2), null != n2 && this.__v && (l2 && this._sb.push(l2), A$1(this));
  }, C$2.prototype.forceUpdate = function(n2) {
    this.__v && (this.__e = true, n2 && this.__h.push(n2), A$1(this));
  }, C$2.prototype.render = S$2, i$2 = [], o$2 = "function" == typeof Promise ? Promise.prototype.then.bind(Promise.resolve()) : setTimeout, e$2 = function(n2, l2) {
    return n2.__v.__b - l2.__v.__b;
  }, H.__r = 0, f$3 = Math.random().toString(8), c$2 = "__d" + f$3, a$2 = "__a" + f$3, s$2 = /(PointerCapture)$|Capture$/i, h$2 = 0, p$2 = V(false), v$2 = V(true), y$2 = 0;
  var f$2 = 0;
  function u$2(e2, t2, n2, o2, i2, u2) {
    t2 || (t2 = {});
    var a2, c2, p2 = t2;
    if ("ref" in p2) for (c2 in p2 = {}, t2) "ref" == c2 ? a2 = t2[c2] : p2[c2] = t2[c2];
    var l2 = { type: e2, props: p2, key: n2, ref: a2, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: --f$2, __i: -1, __u: 0, __source: i2, __self: u2 };
    if ("function" == typeof e2 && (a2 = e2.defaultProps)) for (c2 in a2) void 0 === p2[c2] && (p2[c2] = a2[c2]);
    return l$2.vnode && l$2.vnode(l2), l2;
  }
  const CONSTANTS = {
    DEBUG: false,
    API_URL: "https://graphql.anilist.co",
    ANILIST_CLIENT_ID: "35264",
    SYNC_DEBOUNCE_MS: 2e3,
    MATCH_TOLERANCE_DAYS: 2,
    SEARCH_RANGE_DAYS: 10,
    STORAGE_PREFIX: "baha_acg_",
    SYNC_ON_BIND: false,
    MAPPING_DB_CACHE_TTL_MS: 24 * 60 * 60 * 1e3,
    URLS: {
      VIDEO_PAGE: "animeVideo.php",
      ANILIST_BASE: "https://anilist.co",
      ANILIST_MEDIA: "https://anilist.co/anime/",
      MAL_MEDIA: "https://myanimelist.net/anime/",
      SYOBOI_TID: "https://cal.syoboi.jp/tid/"
    },
    API_MAX_RETRIES: 5,
    RETRY_DELAY_MS: 3e3,
    KEYS: {
      TOKEN: "ANILIST_TOKEN",
      SYNC_MODE: "SYNC_MODE",
      CUSTOM_SEC: "SYNC_CUSTOM_SECONDS",
      CUSTOM_PCT: "SYNC_CUSTOM_PERCENTAGE",
      OVERRIDE_MODE: "SYNC_OVERRIDE_MODE",
      SHOW_ALL_SERIES: "SYNC_SHOW_ALL_SERIES",
      SHOW_INLINE_INFO: "SYNC_SHOW_INLINE_INFO",
      LOCAL_MAPPING_DB: "LOCAL_MAPPING_DB",
      MAPPING_DB_URL: "MAPPING_DB_URL",
      MAPPING_DB_REMOTE_CACHE: "MAPPING_DB_REMOTE_CACHE",
      MAPPING_DB_FETCHED_AT: "MAPPING_DB_FETCHED_AT"
    },
    SELECTORS: {
      BAHA: {
        PAGE: {
          seasonList: ".season ul li",
          seasonUl: ".season ul",
          playing: ".playing",
          acgLink: 'a[href*="acgDetail.php"]',
          acgLinkAlt: "a",
          videoElement: "video",
          inlineContainer: ".anime-option"
        },
        PARSER: {
          infoTitle: ".ACG-info-container > h2",
          infoList: ".ACG-box1listA > li"
        }
      },
      MAL: {
        externalLinks: ".external_links",
        syoboiLink: 'a[href*="cal.syoboi.jp/tid/"]',
        opTheme: ".theme-songs.opnening",
        edTheme: ".theme-songs.ending"
      }
    },
    STATUS: {
      TOKEN_ERROR: "token_error",
      UNBOUND: "unbound",
      BOUND: "bound",
      SYNCING: "syncing",
      DONE: "done",
      ERROR: "error",
      INFO: "info",
      STANDBY: "standby",
      SKIPPED: "skipped"
    },
    SYNC_MODES: {
      INSTANT: { value: "instant", label: "🚀 即時同步 (播放 5 秒後)" },
      TWO_MIN: { value: "2min", label: "⏳ 觀看確認 (播放 2 分鐘後)" },
      EIGHTY_PCT: { value: "80pct", label: "🏁 快看完時 (進度 80%)" },
      CUSTOM_SEC: { value: "custom_sec", label: "⚙️ 自訂時間 (秒)" },
      CUSTOM_PCT: { value: "custom_pct", label: "📊 自訂進度 (%)" },
      PAUSED: { value: "paused", label: "⏸️ 暫停同步" }
    },
    ANI_STATUS: {
      CURRENT: { value: "CURRENT", label: "📺 觀看中", anilist_label: "Watching" },
      COMPLETED: { value: "COMPLETED", label: "🎉 已看完", anilist_label: "Completed" },
      PLANNING: { value: "PLANNING", label: "📅 計畫中", anilist_label: "Plan to watch" },
      REPEATING: { value: "REPEATING", label: "🔁 重看中", anilist_label: "Rewatching" },
      PAUSED: { value: "PAUSED", label: "⏸️ 暫停", anilist_label: "Paused" },
      DROPPED: { value: "DROPPED", label: "🗑️ 棄番", anilist_label: "Dropped" }
    },
    MEDIA_STATUS: {
      FINISHED: "已完結",
      RELEASING: "連載中",
      NOT_YET_RELEASED: "尚未開播",
      CANCELLED: "已取消",
      HIATUS: "暫停連載"
    },
    OVERRIDE_MODES: {
      PROTECT: { value: "protect", label: "🛡️ 保護進度 (總是以最新觀看集數為主)" },
      PROMPT: {
        value: "prompt",
        label: "💬 彈出詢問 (以最新觀看集數為主，觀看舊集數時詢問是否覆蓋)"
      },
      ALWAYS: { value: "always", label: "⚠️ 強制覆蓋 (總是以當前觀看集數為主)" }
    },
    DEFAULTS: {
      TOKEN: "",
      SYNC_MODE: "instant",
      CUSTOM_SEC: 60,
      CUSTOM_PCT: 80,
      OVERRIDE_MODE: "protect",
      SHOW_INLINE_INFO: false,
      MAPPING_DB_URL: "https://raw.githubusercontent.com/downwarjers/WebTweaks/main/UserScripts/bahamut-anime-to-anilist-sync/data/anime-info.json"
    }
  };
  const GQL = {
    MEDIA_FIELDS: `id idMal title { romaji native } status coverImage { medium } format episodes seasonYear startDate { year month day }`,
    SEARCH: `query($s:String){Page(page:1,perPage:10){media(search:$s,type:ANIME,sort:SEARCH_MATCH){id idMal title{romaji english native} status coverImage{medium} episodes seasonYear startDate{year month day} format externalLinks{url site}}}}`,
    SEARCH_RANGE: `query ($start:FuzzyDateInt,$end:FuzzyDateInt){Page(page:1,perPage:100){media(startDate_greater:$start,startDate_lesser:$end,type:ANIME,format_in:[MOVIE]){id idMal title{romaji native} status startDate{year month day}externalLinks{url site}}}}`,
    GET_MEDIA: `query ($id:Int){Media(id:$id){id idMal title{romaji native} status coverImage{medium}seasonYear episodes startDate{year month day} format }}`,
    GET_USER_STATUS: `query ($id:Int){Media(id:$id){mediaListEntry{status progress}}}`,
    UPDATE_PROGRESS: `mutation ($id:Int,$p:Int){SaveMediaListEntry(mediaId:$id,progress:$p){id progress status}}`,
    UPDATE_STATUS: `mutation ($id:Int,$status:MediaListStatus){SaveMediaListEntry(mediaId:$id,status:$status){id progress status}}`,
    GET_VIEWER: `query { Viewer { id name } }`,
    SEQUEL_CHAIN: (fields) => `
    query ($id: Int) {
      Media(id: $id) { ${fields} relations { edges { relationType(version: 2) node { ${fields} relations { edges { relationType(version: 2) node { ${fields} relations { edges { relationType(version: 2) node { ${fields} } } } } } } } } } }
    }`,
    GET_MEDIA_AND_STATUS: `query ($id: Int) {
    Media(id: $id) {
      id idMal title { romaji native } status coverImage { medium } episodes seasonYear startDate { year month day } format
      mediaListEntry { status progress id }
      characters(sort: [ROLE, RELEVANCE], perPage: 25) {
        edges {
          role
          node {
            name { native full }
          }
          voiceActors(language: JAPANESE) {
            id
            name { native full }
          }
        }
      }
    }
  }`
  };
  function jsDateToInt(d2) {
    return d2.getFullYear() * 1e4 + (d2.getMonth() + 1) * 100 + d2.getDate();
  }
  function toJsDate(dObj, maximize = false) {
    if (!(dObj == null ? void 0 : dObj.year)) return null;
    let month = dObj.month ?? void 0;
    let day = dObj.day ?? void 0;
    if (maximize) {
      month = month || 12;
      day = day || new Date(dObj.year, month, 0).getDate();
    } else {
      month = month || 1;
      day = day || 1;
    }
    return new Date(dObj.year, month - 1, day);
  }
  function formatDate(dObj) {
    if (!dObj || !dObj.year) return "日期未定";
    if (!dObj.month) return `${dObj.year}`;
    if (!dObj.day) return `${dObj.year}/${String(dObj.month).padStart(2, "0")}`;
    return `${dObj.year}/${String(dObj.month).padStart(2, "0")}/${String(dObj.day).padStart(2, "0")}`;
  }
  function getFuzzyDateRange(dateObj, toleranceDays) {
    const target = toJsDate(dateObj);
    if (!target) return null;
    const min = new Date(target);
    min.setDate(min.getDate() - toleranceDays);
    const max = new Date(target);
    max.setDate(max.getDate() + toleranceDays);
    return { start: jsDateToInt(min), end: jsDateToInt(max) };
  }
  function isDateCloseEnough(targetObj, checkObj, toleranceDays = CONSTANTS.MATCH_TOLERANCE_DAYS) {
    const target = toJsDate(targetObj);
    const check = toJsDate(checkObj);
    if (!target || !check) return false;
    const diffTime = Math.abs(target.getTime() - check.getTime());
    const diffDays = Math.ceil(diffTime / (1e3 * 60 * 60 * 24));
    return diffDays <= toleranceDays;
  }
  function parseDateStr(str) {
    if (!str || typeof str !== "string") return null;
    const match = str.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (match) {
      return {
        year: parseInt(match[1], 10),
        month: parseInt(match[2], 10),
        day: parseInt(match[3], 10)
      };
    }
    return null;
  }
  const ESCAPE_MAP = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  };
  function deepSanitize(input) {
    if (typeof input === "string") {
      return input.replace(/[&<>"']/g, (m2) => ESCAPE_MAP[m2]);
    }
    if (Array.isArray(input)) {
      return input.map((item) => deepSanitize(item));
    }
    if (typeof input === "object" && input !== null) {
      const newObj = {};
      for (const key of Object.keys(input)) {
        newObj[key] = deepSanitize(input[key]);
      }
      return newObj;
    }
    return input;
  }
  function decodeHTML(html) {
    if (!html) return "";
    if (typeof document !== "undefined") {
      const txt = document.createElement("textarea");
      txt.innerHTML = html;
      return txt.value;
    }
    return html.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'");
  }
  function extractDomain(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
    } catch {
      return null;
    }
  }
  function extractCast(mediaData) {
    var _a;
    if (!((_a = mediaData == null ? void 0 : mediaData.characters) == null ? void 0 : _a.edges)) return [];
    return mediaData.characters.edges.map((edge) => {
      var _a2, _b, _c, _d, _e, _f, _g;
      const charName = ((_b = (_a2 = edge.node) == null ? void 0 : _a2.name) == null ? void 0 : _b.native) || ((_d = (_c = edge.node) == null ? void 0 : _c.name) == null ? void 0 : _d.full) || "未知角色";
      const actor = (_e = edge.voiceActors) == null ? void 0 : _e[0];
      if (!actor) return null;
      const cvName = ((_f = actor.name) == null ? void 0 : _f.native) || ((_g = actor.name) == null ? void 0 : _g.full) || "未知聲優";
      return {
        char: charName,
        cv: cvName,
        role: edge.role
      };
    }).filter((item) => item !== null);
  }
  function getSourceName(url) {
    if (!url) return "未知來源";
    if (url.includes("syoboi.jp")) return "しょぼいカレンダー";
    if (url.includes("myanimelist.net")) return "MyAnimeList";
    if (url.includes("anilist.co")) return "AniList";
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch {
      return "外部來源";
    }
  }
  const Log = {
    info(msg, ...args) {
      console.log(
        `%c[AniList Sync]%c ${msg}`,
        "color: #3db4f2; font-weight: bold;",
        "color: inherit;",
        ...args
      );
    },
    warn(msg, ...args) {
      console.warn(`%c[AniList Sync] ⚠️ ${msg}`, "color: #e6a23c; font-weight: bold;", ...args);
    },
    error(msg, ...args) {
      console.error(`%c[AniList Sync] ❌ ${msg}`, "color: #f56c6c; font-weight: bold;", ...args);
    },
    debug(msg, ...args) {
    }
  };
  class AniListAuthError extends Error {
    constructor(message = "Invalid Token") {
      super(message);
      this.name = "AniListAuthError";
    }
  }
  class AniListMaintenanceError extends Error {
    constructor(message = "AniList 維護中") {
      super(message);
      this.name = "AniListMaintenanceError";
    }
  }
  class AniListRateLimitError extends Error {
    constructor(message = "Too Many Requests (已達重試上限)") {
      super(message);
      this.name = "AniListRateLimitError";
    }
  }
  class AniListClient {
    constructor(options) {
      __publicField(this, "http");
      __publicField(this, "getToken");
      __publicField(this, "onRetryStatus");
      this.http = options.http;
      this.getToken = options.getToken;
      this.onRetryStatus = options.onRetryStatus;
    }
    async request(query, variables = {}, retryCount = 0) {
      var _a, _b;
      const token = this.getToken();
      if (!token && !query.includes("search")) {
        throw new AniListAuthError("Token 未設定");
      }
      if (retryCount > 0) {
        Log.warn(`API 重試中 (${retryCount}/${CONSTANTS.API_MAX_RETRIES})...`);
      } else {
        Log.info("API Request:", {
          query: `${query.substring(0, 50)}...`,
          variables
        });
      }
      const headers = {
        "Content-Type": "application/json",
        Accept: "application/json"
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      try {
        const r2 = await this.http.request({
          method: "POST",
          url: CONSTANTS.API_URL,
          headers,
          data: JSON.stringify({ query, variables })
        });
        const isMaintenance = r2.status >= 500 || r2.responseText.includes("temporarily disabled") || r2.responseText.includes("stability issues");
        if (isMaintenance) {
          Log.error("AniList Maintenance Mode Detected");
          throw new AniListMaintenanceError("AniList 維護中");
        }
        if (r2.status === 429) {
          if (retryCount < CONSTANTS.API_MAX_RETRIES) {
            const delay = CONSTANTS.RETRY_DELAY_MS * Math.pow(2, retryCount);
            (_a = this.onRetryStatus) == null ? void 0 : _a.call(
              this,
              `連線過於頻繁，重試中...(${retryCount + 1}/${CONSTANTS.API_MAX_RETRIES})`
            );
            await new Promise((resolve) => setTimeout(resolve, delay));
            return this.request(query, variables, retryCount + 1);
          }
          throw new AniListRateLimitError();
        }
        if (r2.status === 401 || r2.responseText.includes("Invalid token")) {
          throw new AniListAuthError("Invalid Token");
        }
        try {
          const d2 = JSON.parse(r2.responseText);
          if (d2.errors && d2.errors.length > 0) {
            const msg = d2.errors[0].message;
            Log.warn("API Logic Error:", msg);
            throw new Error(msg);
          }
          return deepSanitize(d2);
        } catch (e2) {
          if (e2 instanceof SyntaxError && r2.status >= 500) {
            throw new Error("伺服器回應錯誤 (非 JSON)");
          }
          throw e2;
        }
      } catch (e2) {
        if (e2 instanceof AniListAuthError || e2 instanceof AniListMaintenanceError || e2 instanceof AniListRateLimitError) {
          throw e2;
        }
        const err = e2 instanceof Error ? e2 : new Error(String(e2));
        const isNetworkError = err.message.includes("GM_xmlhttpRequest network error") || err.message.includes("GM_xmlhttpRequest timeout");
        if (isNetworkError && retryCount < CONSTANTS.API_MAX_RETRIES) {
          (_b = this.onRetryStatus) == null ? void 0 : _b.call(this, `連線重試 (${retryCount + 1}/${CONSTANTS.API_MAX_RETRIES})`);
          await new Promise((resolve) => setTimeout(resolve, CONSTANTS.RETRY_DELAY_MS));
          return this.request(query, variables, retryCount + 1);
        }
        throw err;
      }
    }
    async getViewer() {
      const d2 = await this.request(GQL.GET_VIEWER);
      return d2.data.Viewer;
    }
    search(term) {
      return this.request(GQL.SEARCH, { s: term });
    }
    searchByDateRange(start, end) {
      return this.request(GQL.SEARCH_RANGE, { start, end });
    }
    getMedia(id) {
      return this.request(GQL.GET_MEDIA, { id }).then((d2) => d2.data.Media);
    }
    getMediaAndStatus(id) {
      return this.request(GQL.GET_MEDIA_AND_STATUS, { id }).then(
        (d2) => d2.data.Media
      );
    }
    getUserStatus(id) {
      return this.request(
        GQL.GET_USER_STATUS,
        { id }
      ).then((d2) => d2.data.Media.mediaListEntry);
    }
    updateUserProgress(id, p2) {
      return this.request(GQL.UPDATE_PROGRESS, {
        id,
        p: p2
      }).then((d2) => d2.data.SaveMediaListEntry);
    }
    updateUserStatus(id, status) {
      return this.request(GQL.UPDATE_STATUS, {
        id,
        status
      }).then((d2) => d2.data.SaveMediaListEntry);
    }
    async getSequelChain(id) {
      const query = GQL.SEQUEL_CHAIN(GQL.MEDIA_FIELDS);
      const data = await this.request(query, { id });
      const root = data.data.Media;
      if (!root) {
        return [];
      }
      const targetFormats = ["TV", "TV_SHORT", "ONA", "OVA", "SPECIAL", "MOVIE"];
      const visited = /* @__PURE__ */ new Map();
      const targetRelations = ["SEQUEL", "PREQUEL", "PARENT", "SIDE_STORY", "SPIN_OFF"];
      const traverse = (node) => {
        var _a;
        if (!node || visited.has(node.id)) {
          return;
        }
        visited.set(node.id, node);
        if ((_a = node.relations) == null ? void 0 : _a.edges) {
          const relatedEdges = node.relations.edges.filter(
            (e2) => targetRelations.includes(e2.relationType)
          );
          for (const edge of relatedEdges) {
            if (edge.node) {
              traverse(edge.node);
            }
          }
        }
      };
      traverse(root);
      const resultChain = Array.from(visited.values()).filter(
        (media) => media.format && targetFormats.includes(media.format)
      );
      resultChain.sort((a2, b2) => {
        const dateA = toJsDate(a2.startDate, true);
        const dateB = toJsDate(b2.startDate, true);
        const timeA = dateA ? dateA.getTime() : Infinity;
        const timeB = dateB ? dateB.getTime() : Infinity;
        if (timeA === timeB) {
          return a2.id - b2.id;
        }
        return timeA - timeB;
      });
      return resultChain;
    }
  }
  class BahamutClient {
    constructor(http) {
      this.http = http;
    }
    async fetchBahaData(url) {
      var _a, _b, _c, _d;
      try {
        const res = await this.http.request({ method: "GET", url });
        const doc = new DOMParser().parseFromString(res.responseText, "text/html");
        if (!doc.querySelector(CONSTANTS.SELECTORS.BAHA.PARSER.infoTitle)) {
          Log.error("Parser Error: 找不到標題，巴哈可能改版");
        }
        const titleJp = ((_b = (_a = doc.querySelector(CONSTANTS.SELECTORS.BAHA.PARSER.infoTitle)) == null ? void 0 : _a.textContent) == null ? void 0 : _b.trim()) || "";
        const titles = doc.querySelectorAll(CONSTANTS.SELECTORS.BAHA.PARSER.infoTitle);
        const titleEn = titles.length > 1 ? ((_c = titles[1].textContent) == null ? void 0 : _c.trim()) || "" : "";
        const getTextFromList = (items, keyword) => {
          const found = items.find((el) => (el.textContent || "").includes(keyword));
          if (!found) return null;
          const parts = (found.textContent || "").split("：");
          return parts.length > 1 ? parts[1].trim() : null;
        };
        const listItems = [...doc.querySelectorAll(CONSTANTS.SELECTORS.BAHA.PARSER.infoList)];
        const dateJpStr = getTextFromList(listItems, "當地");
        const dateTwStr = getTextFromList(listItems, "台灣");
        let siteDomain = "";
        const offLinkEl = (_d = [...doc.querySelectorAll(".ACG-box1listB > li")].find((el) => (el.textContent || "").includes("官方網站"))) == null ? void 0 : _d.querySelector("a");
        if (offLinkEl) {
          try {
            const rawHref = offLinkEl.getAttribute("href");
            if (rawHref) {
              const u2 = new URL(rawHref, "https://acg.gamer.com.tw");
              siteDomain = extractDomain(u2.searchParams.get("url") || rawHref) || "";
            }
          } catch (e2) {
            Log.error("Domain Parse Error", e2);
          }
        }
        return {
          nameJp: titleJp,
          nameEn: titleEn,
          site: siteDomain,
          dateJP: { str: dateJpStr, obj: parseDateStr(dateJpStr) },
          dateTW: { str: dateTwStr, obj: parseDateStr(dateTwStr) }
        };
      } catch (e2) {
        Log.error("Baha Data Error", e2);
        return null;
      }
    }
  }
  class MalClient {
    constructor(http, repo) {
      this.http = http;
      this.repo = repo;
    }
    async fetchSyoboiTid(mediaInfo, resolvedEntry) {
      var _a;
      if (!mediaInfo) {
        return "";
      }
      const targetEntry = resolvedEntry ?? ((_a = this.repo.getEntry(mediaInfo.id)) == null ? void 0 : _a.entry) ?? null;
      if (targetEntry && targetEntry.aniListId === mediaInfo.id && typeof targetEntry.mappings.syoboiTid === "number" && Number.isFinite(targetEntry.mappings.syoboiTid) && targetEntry.mappings.syoboiTid > 0) {
        Log.info(
          `[MAL Cache] Hit for AniList ID ${mediaInfo.id}: TID=${targetEntry.mappings.syoboiTid}`
        );
        return String(targetEntry.mappings.syoboiTid);
      }
      if (!mediaInfo.idMal) {
        return "";
      }
      const malId = mediaInfo.idMal;
      const url = `${CONSTANTS.URLS.MAL_MEDIA}${malId}`;
      try {
        const res = await this.http.request({ method: "GET", url });
        const doc = new DOMParser().parseFromString(res.responseText, "text/html");
        if (!doc.querySelector(CONSTANTS.SELECTORS.MAL.externalLinks)) {
          Log.error("Parser Error: 找不到外部資源區塊，MAL 可能改版");
        }
        const syoboiEl = doc.querySelector(CONSTANTS.SELECTORS.MAL.syoboiLink);
        let syoboiTid = "";
        if (syoboiEl) {
          const href = syoboiEl.getAttribute("href") || "";
          const match = href.match(/cal\.syoboi\.jp\/tid\/(\d+)/);
          if (match) {
            syoboiTid = match[1];
          }
        }
        if (!syoboiTid) {
          Log.warn(
            `MAL Parser Warning: 該作品頁面未建立 Syoboi 連結或無法解析 TID (MALID: ${malId})`
          );
        }
        if (targetEntry && targetEntry.aniListId === mediaInfo.id) {
          const parsedTid = syoboiTid ? parseInt(syoboiTid, 10) : NaN;
          const updatedEntry = {
            ...targetEntry,
            mappings: {
              ...targetEntry.mappings,
              malId,
              ...Number.isFinite(parsedTid) && parsedTid > 0 ? { syoboiTid: parsedTid } : {}
            }
          };
          this.repo.upsertEntry(updatedEntry);
        }
        return syoboiTid;
      } catch (e2) {
        Log.error("MAL Data Fetch Error", e2);
        return null;
      }
    }
    async fetchThemeSongs(malId) {
      if (!malId) {
        return [];
      }
      const url = `${CONSTANTS.URLS.MAL_MEDIA}${malId}`;
      try {
        const res = await this.http.request({ method: "GET", url });
        const doc = new DOMParser().parseFromString(res.responseText, "text/html");
        const songs = [];
        const parseSection = (selector, type) => {
          const container = doc.querySelector(selector);
          if (!container) return;
          container.querySelectorAll("table tr").forEach((row) => {
            var _a, _b;
            const text = ((_b = (_a = row.querySelector("td:nth-child(2)")) == null ? void 0 : _a.textContent) == null ? void 0 : _b.trim()) || "";
            if (!text) return;
            const match = text.match(/"([^"]+)"(?:\s*by\s*(.+))?/);
            if (match) {
              songs.push({
                type,
                title: match[1].trim(),
                singer: match[2] ? match[2].trim() : "-"
              });
            }
          });
        };
        parseSection(CONSTANTS.SELECTORS.MAL.opTheme, "OP");
        parseSection(CONSTANTS.SELECTORS.MAL.edTheme, "ED");
        return songs;
      } catch (e2) {
        Log.error("MAL Theme Songs Fetch Error", e2);
        return [];
      }
    }
  }
  function getSyoboiSongType(heading) {
    if (heading.includes("オープニング")) return "OP";
    if (heading.includes("エンディング")) return "ED";
    if (heading.includes("挿入歌")) return "插入曲";
    if (heading.includes("主題歌")) return "主題曲";
    return null;
  }
  function parseSyoboiComment(comment) {
    var _a, _b;
    const cast = [];
    const song = [];
    if (!comment) {
      return { cast, song };
    }
    let section = null;
    for (const rawLine of comment.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line) continue;
      if (line.startsWith("*")) {
        const heading = line.replace(/^\*+/, "").trim();
        const songType = getSyoboiSongType(heading);
        if (heading.startsWith("キャスト")) {
          section = { kind: "cast" };
        } else if (songType) {
          const quotedTitle = (_b = (_a = heading.match(/「(.*)」/)) == null ? void 0 : _a[1]) == null ? void 0 : _b.trim();
          const fallbackTitle = heading.replace(
            /^(?:オープニングテーマ|オープニング|エンディングテーマ|エンディング|挿入歌|主題歌)\s*/,
            ""
          ).trim().replace(/^「|」$/g, "");
          const title = quotedTitle || fallbackTitle;
          if (title) {
            const songItem = {
              type: songType,
              title,
              singer: "-"
            };
            song.push(songItem);
            section = { kind: "song", song: songItem };
          } else {
            section = null;
          }
        } else {
          section = null;
        }
        continue;
      }
      const match = line.match(/^:([^:]*):(.*)$/);
      if (!match || !section) continue;
      const [, key, value] = match;
      if (section.kind === "cast") {
        const char = key.trim();
        const cv = value.trim();
        if (char && cv) {
          cast.push({ char, cv });
        }
      } else if (key.includes("歌") && section.song.singer === "-") {
        const singer = value.trim();
        if (singer) {
          section.song.singer = singer;
        }
      }
    }
    return { cast, song };
  }
  class SyoboiClient {
    constructor(http) {
      this.http = http;
    }
    async fetchInfo(syoboiTid) {
      var _a;
      const tid = String(syoboiTid || "").trim();
      if (!tid) {
        return null;
      }
      const url = `https://cal.syoboi.jp/json.php?Req=TitleFull&TID=${encodeURIComponent(tid)}`;
      try {
        const res = await this.http.request({ method: "GET", url });
        if (res.status < 200 || res.status >= 300) {
          throw new Error(`HTTP ${res.status} ${res.statusText}`);
        }
        const data = JSON.parse(res.responseText);
        const titleRecord = (_a = data.Titles) == null ? void 0 : _a[tid];
        if (!titleRecord) {
          return null;
        }
        return parseSyoboiComment(titleRecord.Comment ?? "");
      } catch (e2) {
        Log.error("Syoboi Fetch Error", e2);
        return null;
      }
    }
  }
  class WikipediaClient {
    constructor(http) {
      this.http = http;
    }
    async getZhWikiLinks(castList) {
      var _a, _b;
      if (!castList || castList.length === 0) {
        return {};
      }
      const cvNames = [
        ...new Set(
          castList.map((c2) => c2.cv).filter((cv) => cv && cv !== "未知聲優" && cv !== "無配音")
        )
      ];
      const chunks = [];
      for (let i2 = 0; i2 < cvNames.length; i2 += 20) {
        chunks.push(cvNames.slice(i2, i2 + 20));
      }
      const wikiResults = {};
      for (const chunk of chunks) {
        const titles = chunk.join("|");
        const url = `https://ja.wikipedia.org/w/api.php?action=query&format=json&prop=langlinks|pageprops&titles=${encodeURIComponent(
        titles
      )}&redirects=1&lllang=zh&lllimit=100&ppprop=disambiguation`;
        try {
          const res = await this.http.request({ method: "GET", url });
          const data = JSON.parse(res.responseText);
          const query = data.query || {};
          const pages = query.pages || {};
          const titleMap = /* @__PURE__ */ new Map();
          if (query.normalized) {
            for (const item of query.normalized) {
              titleMap.set(item.to, item.from);
            }
          }
          if (query.redirects) {
            for (const item of query.redirects) {
              const originalFrom = titleMap.get(item.from) || item.from;
              titleMap.set(item.to, originalFrom);
            }
          }
          for (const page of Object.values(pages)) {
            const jpTitle = page.title;
            const originalTitle = titleMap.get(jpTitle) || jpTitle;
            const zhLangLink = (_b = (_a = page.langlinks) == null ? void 0 : _a[0]) == null ? void 0 : _b["*"];
            let linkInfo = null;
            if (zhLangLink) {
              linkInfo = {
                url: `https://zh.wikipedia.org/zh-tw/${encodeURIComponent(zhLangLink)}`,
                label: "Wiki"
              };
            } else if (page.missing === void 0) {
              linkInfo = {
                url: `https://ja.wikipedia.org/wiki/${encodeURIComponent(jpTitle)}`,
                label: "WikiJP"
              };
            }
            if (linkInfo) {
              wikiResults[jpTitle] = linkInfo;
              wikiResults[originalTitle] = linkInfo;
            }
          }
        } catch (e2) {
          Log.error("Wiki API Error", e2);
        }
      }
      for (const cv of cvNames) {
        if (!wikiResults[cv]) {
          wikiResults[cv] = {
            url: `https://www.google.com/search?q=${encodeURIComponent(cv)}`,
            label: "Google"
          };
        }
      }
      return wikiResults;
    }
  }
  function extractSnFromHref(href) {
    const match = href.match(/(?:[?&]|^)sn=(\d+)/);
    if (!match) return null;
    const sn = parseInt(match[1], 10);
    return Number.isFinite(sn) && sn > 0 ? sn : null;
  }
  function parseEpisodeLabel(label) {
    const trimmed = label.trim();
    if (/^\d+$/.test(trimmed)) {
      return { numericEp: parseInt(trimmed, 10), isDecimal: false };
    }
    if (/^\d+\.\d+$/.test(trimmed)) {
      return { numericEp: parseFloat(trimmed), isDecimal: true };
    }
    return { numericEp: null, isDecimal: false };
  }
  function parseEpisodeFromTitle(title) {
    const match = title.match(/\[(\d+(?:\.\d+)?)\]/);
    return match ? parseFloat(match[1]) : null;
  }
  function getIntegerEpisodes(pageEpisodes) {
    return pageEpisodes.filter((ep) => !ep.isDecimal && ep.numericEp !== null).map((ep) => ep.numericEp);
  }
  function getMinEpisode(pageEpisodes, pageTitle = "") {
    const eps = getIntegerEpisodes(pageEpisodes);
    if (eps.length > 0) {
      return Math.min(...eps);
    }
    const titleEp = parseEpisodeFromTitle(pageTitle);
    return titleEp !== null ? Math.ceil(titleEp) : null;
  }
  function getMaxEpisode(pageEpisodes, pageTitle = "") {
    const eps = getIntegerEpisodes(pageEpisodes);
    if (eps.length > 0) {
      return Math.max(...eps);
    }
    const titleEp = parseEpisodeFromTitle(pageTitle);
    return titleEp !== null ? Math.ceil(titleEp) : null;
  }
  const BahaPageAdapter = {
    getAcgLink() {
      const el = document.querySelector(CONSTANTS.SELECTORS.BAHA.PAGE.acgLink);
      if (el) {
        return el.getAttribute("href");
      }
      const alt = [...document.querySelectorAll(CONSTANTS.SELECTORS.BAHA.PAGE.acgLinkAlt)].find(
        (a2) => (a2.textContent || "").includes("作品資料")
      );
      return alt ? alt.getAttribute("href") : null;
    },
    getEpisodeList() {
      const playingEl = document.querySelector(
        `${CONSTANTS.SELECTORS.BAHA.PAGE.seasonList}${CONSTANTS.SELECTORS.BAHA.PAGE.playing}`
      );
      const targetUl = playingEl ? playingEl.closest("ul") : document.querySelector(CONSTANTS.SELECTORS.BAHA.PAGE.seasonUl);
      const anchors = targetUl ? [...targetUl.querySelectorAll('li a[href*="sn="]')] : [...document.querySelectorAll('.season ul li a[href*="sn="]')];
      const items = [];
      for (const anchor of anchors) {
        const href = anchor.getAttribute("href") ?? "";
        const sn = extractSnFromHref(href);
        if (sn === null) continue;
        const label = (anchor.textContent ?? "").trim();
        const { numericEp, isDecimal } = parseEpisodeLabel(label);
        items.push({
          sn,
          label,
          numericEp,
          isDecimal
        });
      }
      return items;
    },
    getRawCurrentEpisode(pageEpisodes) {
      const urlParams = new URLSearchParams(location.search);
      const currentSn = urlParams.get("sn");
      let targetLi = null;
      if (currentSn) {
        const anchor = document.querySelector(
          `${CONSTANTS.SELECTORS.BAHA.PAGE.seasonList} a[href*="sn=${currentSn}"]`
        );
        targetLi = anchor ? anchor.closest("li") : null;
      }
      if (!targetLi) {
        targetLi = document.querySelector(
          `${CONSTANTS.SELECTORS.BAHA.PAGE.seasonList}${CONSTANTS.SELECTORS.BAHA.PAGE.playing}`
        );
      }
      if (targetLi) {
        const text = (targetLi.textContent ?? "").trim();
        if (text.includes(".") || !/\d/.test(text)) {
          return null;
        }
        return parseInt(text, 10);
      }
      const titleEp = parseEpisodeFromTitle(document.title);
      if (titleEp !== null) {
        return Number.isInteger(titleEp) ? titleEp : null;
      }
      if (getIntegerEpisodes(pageEpisodes).length === 0) {
        return 1;
      }
      return null;
    },
    waitForElement(selector, timeout = 1e4) {
      return new Promise((resolve) => {
        const el = document.querySelector(selector);
        if (el) {
          resolve(el);
          return;
        }
        const observer = new MutationObserver(() => {
          const found = document.querySelector(selector);
          if (found) {
            observer.disconnect();
            resolve(found);
          }
        });
        observer.observe(document.body, {
          childList: true,
          subtree: true
        });
        setTimeout(() => {
          observer.disconnect();
          Log.warn(`Timeout waiting for element: ${selector}`);
          resolve(null);
        }, timeout);
      });
    },
    isDarkMode() {
      const moonBtn = document.getElementById("darkmode-moon");
      return Boolean(moonBtn == null ? void 0 : moonBtn.checked);
    },
    observeDarkMode(onChange) {
      const handler = () => onChange(this.isDarkMode());
      const radios = document.querySelectorAll('input[name="darkmode"]');
      radios.forEach((radio) => radio.addEventListener("change", handler));
      return () => {
        radios.forEach((radio) => radio.removeEventListener("change", handler));
      };
    }
  };
  class GmHttpClient {
    request(options) {
      return new Promise((resolve, reject) => {
        if (typeof GM_xmlhttpRequest !== "function") {
          reject(new Error("GM_xmlhttpRequest is not available"));
          return;
        }
        GM_xmlhttpRequest({
          method: options.method ?? "GET",
          url: options.url,
          headers: options.headers,
          data: options.data,
          timeout: options.timeout ?? 15e3,
          responseType: options.responseType,
          onload: (res) => {
            resolve({
              status: res.status,
              statusText: res.statusText,
              responseText: res.responseText,
              response: res.response,
              responseHeaders: res.responseHeaders
            });
          },
          onerror: (err) => {
            reject(
              new Error(`GM_xmlhttpRequest network error: ${String(err.statusText || "unknown")}`)
            );
          },
          ontimeout: () => {
            reject(new Error(`GM_xmlhttpRequest timeout after ${options.timeout ?? 15e3}ms`));
          }
        });
      });
    }
  }
  const DEFAULT_CONFIG = {
    lang: void 0,
    message: void 0,
    abortEarly: void 0,
    abortPipeEarly: void 0
  };
  // @__NO_SIDE_EFFECTS__
  function getGlobalConfig(config$1) {
    return DEFAULT_CONFIG;
  }
  // @__NO_SIDE_EFFECTS__
  function getGlobalMessage(lang) {
    return void 0 ;
  }
  // @__NO_SIDE_EFFECTS__
  function getSchemaMessage(lang) {
    return void 0 ;
  }
  // @__NO_SIDE_EFFECTS__
  function getSpecificMessage(reference, lang) {
    var _a;
    return (_a = void 0 ) == null ? void 0 : _a.get(lang);
  }
  // @__NO_SIDE_EFFECTS__
  function _stringify(input) {
    var _a, _b;
    const type = typeof input;
    if (type === "string") return `"${input}"`;
    if (type === "number" || type === "bigint" || type === "boolean") return `${input}`;
    if (type === "object" || type === "function") return (input && ((_b = (_a = Object.getPrototypeOf(input)) == null ? void 0 : _a.constructor) == null ? void 0 : _b.name)) ?? "null";
    return type;
  }
  function _addIssue(context, label, dataset, config$1, other) {
    const input = other && "input" in other ? other.input : dataset.value;
    const expected = (other == null ? void 0 : other.expected) ?? context.expects ?? null;
    const received = (other == null ? void 0 : other.received) ?? /* @__PURE__ */ _stringify(input);
    const issue = {
      kind: context.kind,
      type: context.type,
      input,
      expected,
      received,
      message: `Invalid ${label}: ${expected ? `Expected ${expected} but r` : "R"}eceived ${received}`,
      requirement: context.requirement,
      path: other == null ? void 0 : other.path,
      issues: other == null ? void 0 : other.issues,
      lang: config$1.lang,
      abortEarly: config$1.abortEarly,
      abortPipeEarly: config$1.abortPipeEarly
    };
    const isSchema = context.kind === "schema";
    const message$1 = (other == null ? void 0 : other.message) ?? context.message ?? /* @__PURE__ */ getSpecificMessage(context.reference, issue.lang) ?? (isSchema ? /* @__PURE__ */ getSchemaMessage(issue.lang) : null) ?? config$1.message ?? /* @__PURE__ */ getGlobalMessage(issue.lang);
    if (message$1 !== void 0) issue.message = typeof message$1 === "function" ? message$1(issue) : message$1;
    if (isSchema) dataset.typed = false;
    if (dataset.issues) dataset.issues.push(issue);
    else dataset.issues = [issue];
  }
  // @__NO_SIDE_EFFECTS__
  function _isValidObjectKey(object$1, key) {
    return Object.prototype.hasOwnProperty.call(object$1, key) && key !== "__proto__" && key !== "prototype" && key !== "constructor";
  }
  // @__NO_SIDE_EFFECTS__
  function _joinExpects(values$1, separator) {
    const list = [...new Set(values$1)];
    if (list.length > 1) return `(${list.join(` ${separator} `)})`;
    return list[0] ?? "never";
  }
  function _standardSchema(schema) {
    schema["~standard"] = {
      version: 1,
      vendor: "valibot",
      validate: (value$1) => schema["~run"]({ value: value$1 }, /* @__PURE__ */ getGlobalConfig())
    };
    return schema;
  }
  // @__NO_SIDE_EFFECTS__
  function finite(message$1) {
    return {
      kind: "validation",
      type: "finite",
      reference: finite,
      async: false,
      expects: null,
      requirement: Number.isFinite,
      message: message$1,
      "~run"(dataset, config$1) {
        if (dataset.typed && !this.requirement(dataset.value)) _addIssue(this, "finite", dataset, config$1);
        return dataset;
      }
    };
  }
  // @__NO_SIDE_EFFECTS__
  function maxValue(requirement, message$1) {
    return {
      kind: "validation",
      type: "max_value",
      reference: maxValue,
      async: false,
      expects: `<=${requirement instanceof Date ? requirement.toJSON() : /* @__PURE__ */ _stringify(requirement)}`,
      requirement,
      message: message$1,
      "~run"(dataset, config$1) {
        if (dataset.typed && !(dataset.value <= this.requirement)) _addIssue(this, "value", dataset, config$1, { received: dataset.value instanceof Date ? dataset.value.toJSON() : /* @__PURE__ */ _stringify(dataset.value) });
        return dataset;
      }
    };
  }
  // @__NO_SIDE_EFFECTS__
  function minValue(requirement, message$1) {
    return {
      kind: "validation",
      type: "min_value",
      reference: minValue,
      async: false,
      expects: `>=${requirement instanceof Date ? requirement.toJSON() : /* @__PURE__ */ _stringify(requirement)}`,
      requirement,
      message: message$1,
      "~run"(dataset, config$1) {
        if (dataset.typed && !(dataset.value >= this.requirement)) _addIssue(this, "value", dataset, config$1, { received: dataset.value instanceof Date ? dataset.value.toJSON() : /* @__PURE__ */ _stringify(dataset.value) });
        return dataset;
      }
    };
  }
  // @__NO_SIDE_EFFECTS__
  function getFallback(schema, dataset, config$1) {
    return typeof schema.fallback === "function" ? schema.fallback(dataset, config$1) : schema.fallback;
  }
  // @__NO_SIDE_EFFECTS__
  function getDefault(schema, dataset, config$1) {
    return typeof schema.default === "function" ? schema.default(dataset, config$1) : schema.default;
  }
  // @__NO_SIDE_EFFECTS__
  function boolean(message$1) {
    return _standardSchema({
      kind: "schema",
      type: "boolean",
      reference: boolean,
      expects: "boolean",
      async: false,
      message: message$1,
      "~run"(dataset, config$1) {
        if (typeof dataset.value === "boolean") dataset.typed = true;
        else _addIssue(this, "type", dataset, config$1);
        return dataset;
      }
    });
  }
  // @__NO_SIDE_EFFECTS__
  function number(message$1) {
    return _standardSchema({
      kind: "schema",
      type: "number",
      reference: number,
      expects: "number",
      async: false,
      message: message$1,
      "~run"(dataset, config$1) {
        if (typeof dataset.value === "number" && !isNaN(dataset.value)) dataset.typed = true;
        else _addIssue(this, "type", dataset, config$1);
        return dataset;
      }
    });
  }
  // @__NO_SIDE_EFFECTS__
  function object(entries$1, message$1) {
    return _standardSchema({
      kind: "schema",
      type: "object",
      reference: object,
      expects: "Object",
      async: false,
      entries: entries$1,
      message: message$1,
      "~run"(dataset, config$1) {
        var _a;
        const input = dataset.value;
        if (input && typeof input === "object") {
          dataset.typed = true;
          dataset.value = {};
          for (const key in this.entries) {
            const valueSchema = this.entries[key];
            const isKeyPresent = key in input;
            if (isKeyPresent || (valueSchema.type === "exact_optional" || valueSchema.type === "optional" || valueSchema.type === "nullish") && valueSchema.default !== void 0) {
              const value$1 = isKeyPresent ? input[key] : /* @__PURE__ */ getDefault(valueSchema);
              const valueDataset = valueSchema["~run"]({ value: value$1 }, config$1);
              if (valueDataset.issues) {
                const pathItem = {
                  type: "object",
                  origin: "value",
                  input,
                  key,
                  value: value$1
                };
                for (const issue of valueDataset.issues) {
                  if (issue.path) issue.path.unshift(pathItem);
                  else issue.path = [pathItem];
                  (_a = dataset.issues) == null ? void 0 : _a.push(issue);
                }
                if (!dataset.issues) dataset.issues = valueDataset.issues;
                if (config$1.abortEarly) {
                  dataset.typed = false;
                  break;
                }
              }
              if (!valueDataset.typed) dataset.typed = false;
              dataset.value[key] = valueDataset.value;
            } else if (valueSchema.fallback !== void 0) dataset.value[key] = /* @__PURE__ */ getFallback(valueSchema);
            else if (valueSchema.type !== "exact_optional" && valueSchema.type !== "optional" && valueSchema.type !== "nullish") {
              _addIssue(this, "key", dataset, config$1, {
                input: void 0,
                expected: `"${key}"`,
                path: [{
                  type: "object",
                  origin: "key",
                  input,
                  key,
                  value: input[key]
                }]
              });
              if (config$1.abortEarly) break;
            }
          }
        } else _addIssue(this, "type", dataset, config$1);
        return dataset;
      }
    });
  }
  // @__NO_SIDE_EFFECTS__
  function optional(wrapped, default_) {
    return _standardSchema({
      kind: "schema",
      type: "optional",
      reference: optional,
      expects: `(${wrapped.expects} | undefined)`,
      async: false,
      wrapped,
      default: default_,
      "~run"(dataset, config$1) {
        if (dataset.value === void 0) {
          if (this.default !== void 0) dataset.value = /* @__PURE__ */ getDefault(this, dataset, config$1);
          if (dataset.value === void 0) {
            dataset.typed = true;
            return dataset;
          }
        }
        return this.wrapped["~run"](dataset, config$1);
      }
    });
  }
  // @__NO_SIDE_EFFECTS__
  function picklist(options, message$1) {
    return _standardSchema({
      kind: "schema",
      type: "picklist",
      reference: picklist,
      expects: /* @__PURE__ */ _joinExpects(options.map(_stringify), "|"),
      async: false,
      options,
      message: message$1,
      "~run"(dataset, config$1) {
        if (this.options.includes(dataset.value)) dataset.typed = true;
        else _addIssue(this, "type", dataset, config$1);
        return dataset;
      }
    });
  }
  // @__NO_SIDE_EFFECTS__
  function record(key, value$1, message$1) {
    return _standardSchema({
      kind: "schema",
      type: "record",
      reference: record,
      expects: "Object",
      async: false,
      key,
      value: value$1,
      message: message$1,
      "~run"(dataset, config$1) {
        var _a, _b;
        const input = dataset.value;
        if (input && typeof input === "object") {
          dataset.typed = true;
          dataset.value = {};
          for (const entryKey in input) if (/* @__PURE__ */ _isValidObjectKey(input, entryKey)) {
            const entryValue = input[entryKey];
            const keyDataset = this.key["~run"]({ value: entryKey }, config$1);
            if (keyDataset.issues) {
              const pathItem = {
                type: "object",
                origin: "key",
                input,
                key: entryKey,
                value: entryValue
              };
              for (const issue of keyDataset.issues) {
                issue.path = [pathItem];
                (_a = dataset.issues) == null ? void 0 : _a.push(issue);
              }
              if (!dataset.issues) dataset.issues = keyDataset.issues;
              if (config$1.abortEarly) {
                dataset.typed = false;
                break;
              }
            }
            const valueDataset = this.value["~run"]({ value: entryValue }, config$1);
            if (valueDataset.issues) {
              const pathItem = {
                type: "object",
                origin: "value",
                input,
                key: entryKey,
                value: entryValue
              };
              for (const issue of valueDataset.issues) {
                if (issue.path) issue.path.unshift(pathItem);
                else issue.path = [pathItem];
                (_b = dataset.issues) == null ? void 0 : _b.push(issue);
              }
              if (!dataset.issues) dataset.issues = valueDataset.issues;
              if (config$1.abortEarly) {
                dataset.typed = false;
                break;
              }
            }
            if (!keyDataset.typed || !valueDataset.typed) dataset.typed = false;
            if (keyDataset.typed) dataset.value[keyDataset.value] = valueDataset.value;
          }
        } else _addIssue(this, "type", dataset, config$1);
        return dataset;
      }
    });
  }
  // @__NO_SIDE_EFFECTS__
  function string(message$1) {
    return _standardSchema({
      kind: "schema",
      type: "string",
      reference: string,
      expects: "string",
      async: false,
      message: message$1,
      "~run"(dataset, config$1) {
        if (typeof dataset.value === "string") dataset.typed = true;
        else _addIssue(this, "type", dataset, config$1);
        return dataset;
      }
    });
  }
  // @__NO_SIDE_EFFECTS__
  function pipe(...pipe$1) {
    return _standardSchema({
      ...pipe$1[0],
      pipe: pipe$1,
      "~run"(dataset, config$1) {
        for (const item of pipe$1) if (item.kind !== "metadata") {
          if (dataset.issues && (item.kind === "schema" || item.kind === "transformation")) {
            dataset.typed = false;
            break;
          }
          if (!dataset.issues || !config$1.abortEarly && !config$1.abortPipeEarly) dataset = item["~run"](dataset, config$1);
        }
        return dataset;
      }
    });
  }
  // @__NO_SIDE_EFFECTS__
  function safeParse(schema, input, config$1) {
    const dataset = schema["~run"]({ value: input }, /* @__PURE__ */ getGlobalConfig());
    return {
      typed: dataset.typed,
      success: !dataset.issues,
      output: dataset.value,
      issues: dataset.issues
    };
  }
  class GmStorageAdapter {
    get(key, defaultValue) {
      return typeof GM_getValue === "function" ? GM_getValue(key, defaultValue) : defaultValue;
    }
    getValidated(key, schema, defaultValue) {
      const raw = this.get(key, void 0);
      if (raw === void 0) {
        return defaultValue;
      }
      const result = /* @__PURE__ */ safeParse(schema, raw);
      return result.success ? result.output : defaultValue;
    }
    set(key, value) {
      if (typeof GM_setValue === "function") {
        GM_setValue(key, value);
      }
    }
    delete(key) {
      if (typeof GM_deleteValue === "function") {
        GM_deleteValue(key);
      }
    }
  }
  const SkipInfoSchema = /* @__PURE__ */ object({
    bahaEp: /* @__PURE__ */ string(),
    type: /* @__PURE__ */ string(),
    displayEp: /* @__PURE__ */ optional(/* @__PURE__ */ number()),
    note: /* @__PURE__ */ optional(/* @__PURE__ */ string())
  });
  const BahaSourceMappingSchema = /* @__PURE__ */ object({
    bahaId: /* @__PURE__ */ pipe(/* @__PURE__ */ number(), /* @__PURE__ */ finite(), /* @__PURE__ */ minValue(1)),
    episodes: /* @__PURE__ */ record(/* @__PURE__ */ string(), /* @__PURE__ */ pipe(/* @__PURE__ */ number(), /* @__PURE__ */ finite())),
    skips: /* @__PURE__ */ optional(/* @__PURE__ */ record(/* @__PURE__ */ string(), SkipInfoSchema))
  });
  const MappingEntrySchema = /* @__PURE__ */ object({
    aniListId: /* @__PURE__ */ pipe(/* @__PURE__ */ number(), /* @__PURE__ */ finite(), /* @__PURE__ */ minValue(1)),
    title: /* @__PURE__ */ object({
      native: /* @__PURE__ */ string(),
      romaji: /* @__PURE__ */ string()
    }),
    type: /* @__PURE__ */ string(),
    mappings: /* @__PURE__ */ object({
      bangumiId: /* @__PURE__ */ optional(/* @__PURE__ */ number()),
      malId: /* @__PURE__ */ optional(/* @__PURE__ */ number()),
      syoboiTid: /* @__PURE__ */ optional(/* @__PURE__ */ number())
    }),
    sources: /* @__PURE__ */ object({
      baha: /* @__PURE__ */ optional(BahaSourceMappingSchema)
    })
  });
  const LegacyBahaRuleSchema = /* @__PURE__ */ object({
    aniId: /* @__PURE__ */ pipe(/* @__PURE__ */ number(), /* @__PURE__ */ finite(), /* @__PURE__ */ minValue(1)),
    title: /* @__PURE__ */ optional(/* @__PURE__ */ string()),
    malId: /* @__PURE__ */ optional(/* @__PURE__ */ number()),
    syoboiTid: /* @__PURE__ */ optional(/* @__PURE__ */ number()),
    bahaStart: /* @__PURE__ */ pipe(/* @__PURE__ */ number(), /* @__PURE__ */ finite())
  });
  function parseMappingEntry(raw) {
    const result = /* @__PURE__ */ safeParse(MappingEntrySchema, raw);
    return result.success ? result.output : null;
  }
  function parseMappingDatabase(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return {};
    }
    const obj = raw;
    const db = {};
    if (typeof obj.$schema === "string") {
      db.$schema = obj.$schema;
    }
    for (const [key, val] of Object.entries(obj)) {
      if (key === "$schema") continue;
      const parsed = /* @__PURE__ */ safeParse(MappingEntrySchema, val);
      if (parsed.success) {
        db[String(parsed.output.aniListId)] = parsed.output;
      }
    }
    return db;
  }
  function mergeEntries(remote, local) {
    const mergedMappings = {
      ...remote.mappings,
      ...local.mappings
    };
    let mergedBaha;
    const remoteBaha = remote.sources.baha;
    const localBaha = local.sources.baha;
    if (remoteBaha && localBaha) {
      const mergedSkips = {
        ...remoteBaha.skips ?? {},
        ...localBaha.skips ?? {}
      };
      mergedBaha = {
        bahaId: localBaha.bahaId ?? remoteBaha.bahaId,
        episodes: {
          ...remoteBaha.episodes,
          ...localBaha.episodes
        },
        ...Object.keys(mergedSkips).length > 0 ? { skips: mergedSkips } : {}
      };
    } else if (localBaha) {
      mergedBaha = {
        bahaId: localBaha.bahaId,
        episodes: { ...localBaha.episodes },
        ...localBaha.skips ? { skips: { ...localBaha.skips } } : {}
      };
    } else if (remoteBaha) {
      mergedBaha = {
        bahaId: remoteBaha.bahaId,
        episodes: { ...remoteBaha.episodes },
        ...remoteBaha.skips ? { skips: { ...remoteBaha.skips } } : {}
      };
    }
    return {
      aniListId: local.aniListId,
      title: {
        native: local.title.native || remote.title.native,
        romaji: local.title.romaji || remote.title.romaji
      },
      type: local.type || remote.type,
      mappings: mergedMappings,
      sources: mergedBaha ? { baha: mergedBaha } : {}
    };
  }
  function getDatabaseEntries(db) {
    const entries = [];
    for (const [key, value] of Object.entries(db)) {
      if (key === "$schema" || typeof value === "string" || !value) continue;
      entries.push(value);
    }
    return entries;
  }
  function cloneEntry(entry) {
    return parseMappingEntry(entry) ?? entry;
  }
  class MappingRepository {
    constructor(storage, http) {
      this.storage = storage;
      this.http = http;
    }
    getLocalDb() {
      const raw = this.storage.get(CONSTANTS.KEYS.LOCAL_MAPPING_DB, {});
      return parseMappingDatabase(raw);
    }
    saveLocalDb(db) {
      const clean = parseMappingDatabase(db);
      this.storage.set(CONSTANTS.KEYS.LOCAL_MAPPING_DB, clean);
    }
    getRemoteDb() {
      const raw = this.storage.get(CONSTANTS.KEYS.MAPPING_DB_REMOTE_CACHE, {});
      return parseMappingDatabase(raw);
    }
    getMergedDb() {
      const remote = this.getRemoteDb();
      const local = this.getLocalDb();
      const merged = {};
      if (local.$schema || remote.$schema) {
        merged.$schema = local.$schema ?? remote.$schema;
      }
      for (const entry of getDatabaseEntries(remote)) {
        merged[String(entry.aniListId)] = cloneEntry(entry);
      }
      for (const localEntry of getDatabaseEntries(local)) {
        const key = String(localEntry.aniListId);
        const remoteEntry = merged[key];
        if (remoteEntry && typeof remoteEntry !== "string") {
          merged[key] = mergeEntries(remoteEntry, localEntry);
        } else {
          merged[key] = cloneEntry(localEntry);
        }
      }
      return merged;
    }
    getEffectiveRemoteUrl() {
      const raw = this.storage.get(
        CONSTANTS.KEYS.MAPPING_DB_URL,
        CONSTANTS.DEFAULTS.MAPPING_DB_URL
      );
      return raw && raw.trim() ? raw.trim() : CONSTANTS.DEFAULTS.MAPPING_DB_URL;
    }
    async fetchRemoteDb(force = false) {
      const url = this.getEffectiveRemoteUrl();
      const fetchedAt = this.storage.get(CONSTANTS.KEYS.MAPPING_DB_FETCHED_AT, null);
      const now = Date.now();
      if (!force && typeof fetchedAt === "number" && now - fetchedAt < CONSTANTS.MAPPING_DB_CACHE_TTL_MS) {
        const cached = this.getRemoteDb();
        if (getDatabaseEntries(cached).length > 0) {
          return cached;
        }
      }
      try {
        const res = await this.http.request({
          method: "GET",
          url: url.trim(),
          timeout: 15e3
        });
        if (res.status < 200 || res.status >= 300) {
          throw new Error(`HTTP ${res.status} ${res.statusText}`);
        }
        const parsed = JSON.parse(res.responseText);
        const clean = parseMappingDatabase(parsed);
        this.storage.set(CONSTANTS.KEYS.MAPPING_DB_REMOTE_CACHE, clean);
        this.storage.set(CONSTANTS.KEYS.MAPPING_DB_FETCHED_AT, now);
        return clean;
      } catch (err) {
        Log.error("Failed to fetch remote mapping DB:", err);
        throw err;
      }
    }
    clearRemoteCache() {
      this.storage.delete(CONSTANTS.KEYS.MAPPING_DB_REMOTE_CACHE);
      this.storage.delete(CONSTANTS.KEYS.MAPPING_DB_FETCHED_AT);
    }
    getEntry(aniListId) {
      const key = String(aniListId);
      const local = this.getLocalDb();
      const remote = this.getRemoteDb();
      const localEntry = local[key];
      const remoteEntry = remote[key];
      const hasLocal = Boolean(localEntry && typeof localEntry !== "string");
      const hasRemote = Boolean(remoteEntry && typeof remoteEntry !== "string");
      if (hasLocal && hasRemote) {
        return {
          entry: mergeEntries(remoteEntry, localEntry),
          source: "merged"
        };
      }
      if (hasLocal) {
        return { entry: cloneEntry(localEntry), source: "local" };
      }
      if (hasRemote) {
        return { entry: cloneEntry(remoteEntry), source: "remote" };
      }
      return null;
    }
    getEntriesByBahaId(bahaId) {
      var _a;
      const local = this.getLocalDb();
      const remote = this.getRemoteDb();
      const merged = this.getMergedDb();
      const results = [];
      for (const entry of getDatabaseEntries(merged)) {
        if (((_a = entry.sources.baha) == null ? void 0 : _a.bahaId) !== bahaId) continue;
        const key = String(entry.aniListId);
        const hasLocal = Boolean(local[key] && typeof local[key] !== "string");
        const hasRemote = Boolean(remote[key] && typeof remote[key] !== "string");
        const source = hasLocal && hasRemote ? "merged" : hasLocal ? "local" : "remote";
        results.push({ entry, source });
      }
      return results;
    }
    upsertEntry(entry) {
      const clean = parseMappingEntry(entry);
      if (!clean) return;
      const local = this.getLocalDb();
      const key = String(clean.aniListId);
      const existing = local[key];
      if (existing && typeof existing !== "string") {
        local[key] = mergeEntries(existing, clean);
      } else {
        local[key] = clean;
      }
      this.saveLocalDb(local);
    }
    upsertEntries(entries) {
      const local = this.getLocalDb();
      for (const entry of entries) {
        const clean = parseMappingEntry(entry);
        if (!clean) continue;
        const key = String(clean.aniListId);
        const existing = local[key];
        if (existing && typeof existing !== "string") {
          local[key] = mergeEntries(existing, clean);
        } else {
          local[key] = clean;
        }
      }
      this.saveLocalDb(local);
    }
    replaceEntriesForBahaId(bahaId, entries) {
      var _a, _b;
      const local = this.getLocalDb();
      const prevById = /* @__PURE__ */ new Map();
      for (const [key, value] of Object.entries(local)) {
        if (key === "$schema" || typeof value === "string" || !value) continue;
        if (((_a = value.sources.baha) == null ? void 0 : _a.bahaId) === bahaId) {
          prevById.set(key, value);
          delete local[key];
        }
      }
      for (const entry of entries) {
        const clean = parseMappingEntry(entry);
        if (!clean) continue;
        const key = String(clean.aniListId);
        const prev = prevById.get(key);
        if (prev) {
          clean.mappings = { ...prev.mappings, ...clean.mappings };
          if (clean.sources.baha && ((_b = prev.sources.baha) == null ? void 0 : _b.skips) && !clean.sources.baha.skips) {
            clean.sources.baha.skips = { ...prev.sources.baha.skips };
          }
        }
        local[key] = clean;
      }
      this.saveLocalDb(local);
    }
    removeEntry(aniListId) {
      const local = this.getLocalDb();
      const key = String(aniListId);
      if (!local[key]) return false;
      delete local[key];
      this.saveLocalDb(local);
      return true;
    }
    removeByBahaId(bahaId) {
      var _a;
      const local = this.getLocalDb();
      let removed = 0;
      for (const [key, value] of Object.entries(local)) {
        if (key === "$schema" || typeof value === "string" || !value) continue;
        if (((_a = value.sources.baha) == null ? void 0 : _a.bahaId) === bahaId) {
          delete local[key];
          removed++;
        }
      }
      if (removed > 0) {
        this.saveLocalDb(local);
      }
      return removed;
    }
    toggleSkip(aniListId, sn, skipInfo) {
      const snKey = String(sn);
      const local = this.getLocalDb();
      const key = String(aniListId);
      let localEntry = local[key];
      if (!localEntry || typeof localEntry === "string") {
        const remote = this.getRemoteDb();
        const remoteEntry = remote[key];
        if (!remoteEntry || typeof remoteEntry === "string" || !remoteEntry.sources.baha) {
          return false;
        }
        localEntry = {
          aniListId: remoteEntry.aniListId,
          title: { ...remoteEntry.title },
          type: remoteEntry.type,
          mappings: { ...remoteEntry.mappings },
          sources: {
            baha: {
              bahaId: remoteEntry.sources.baha.bahaId,
              episodes: {}
            }
          }
        };
      }
      if (!localEntry.sources.baha) {
        return false;
      }
      const skips = localEntry.sources.baha.skips ?? {};
      if (skips[snKey]) {
        delete skips[snKey];
        if (Object.keys(skips).length === 0) {
          delete localEntry.sources.baha.skips;
        } else {
          localEntry.sources.baha.skips = skips;
        }
        local[key] = localEntry;
        this.saveLocalDb(local);
        return false;
      }
      skips[snKey] = skipInfo ?? {
        bahaEp: snKey,
        type: "OTHER",
        note: "使用者手動標記略過"
      };
      localEntry.sources.baha.skips = skips;
      local[key] = localEntry;
      this.saveLocalDb(local);
      return true;
    }
    exportLocalJson(pretty = true) {
      const local = this.getLocalDb();
      return JSON.stringify(local, null, pretty ? 2 : void 0);
    }
    importLocalJson(json, mode = "merge") {
      const parsed = JSON.parse(json);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("Invalid format.json: root must be a JSON object");
      }
      const record2 = parsed;
      let imported = 0;
      let skipped = 0;
      const nextDb = mode === "replace" ? {} : this.getLocalDb();
      if (typeof record2.$schema === "string") {
        nextDb.$schema = record2.$schema;
      }
      for (const [key, value] of Object.entries(record2)) {
        if (key === "$schema") continue;
        const entry = parseMappingEntry(value);
        if (!entry) {
          skipped++;
          continue;
        }
        const idKey = String(entry.aniListId);
        const existing = nextDb[idKey];
        if (mode === "merge" && existing && typeof existing !== "string") {
          nextDb[idKey] = mergeEntries(existing, entry);
        } else {
          nextDb[idKey] = entry;
        }
        imported++;
      }
      this.saveLocalDb(nextDb);
      return { imported, skipped };
    }
    getDbStatus() {
      const remoteUrl = this.getEffectiveRemoteUrl();
      const fetchedAt = this.storage.get(CONSTANTS.KEYS.MAPPING_DB_FETCHED_AT, null);
      const remoteCount = getDatabaseEntries(this.getRemoteDb()).length;
      const localCount = getDatabaseEntries(this.getLocalDb()).length;
      return {
        remoteUrl,
        fetchedAt,
        remoteCount,
        localCount
      };
    }
  }
  var t$1, r$1, u$1, i$1, o$1 = 0, f$1 = [], c$1 = l$2, e$1 = c$1.__b, a$1 = c$1.__r, v$1 = c$1.diffed, l$1 = c$1.__c, m$2 = c$1.unmount, p$1 = c$1.__;
  function s$1(n2, t2) {
    c$1.__h && c$1.__h(r$1, n2, o$1 || t2), o$1 = 0;
    var u2 = r$1.__H || (r$1.__H = { __: [], __h: [] });
    return n2 >= u2.__.length && u2.__.push({}), u2.__[n2];
  }
  function d$1(n2) {
    return o$1 = 1, y$1(D, n2);
  }
  function y$1(n2, u2, i2) {
    var o2 = s$1(t$1++, 2);
    if (o2.t = n2, !o2.__c && (o2.__ = [D(void 0, u2), function(n3) {
      var t2 = o2.__N ? o2.__N[0] : o2.__[0], r2 = o2.t(t2, n3);
      t2 !== r2 && (o2.__N = [r2, o2.__[1]], o2.__c.setState({}));
    }], o2.__c = r$1, !r$1.__f)) {
      var f2 = function(n3, t2, r2) {
        if (!o2.__c.__H) return true;
        var u3 = false, i3 = o2.__c.props !== n3;
        if (o2.__c.__H.__.some(function(n4) {
          if (n4.__N) {
            u3 = true;
            var t3 = n4.__[0];
            n4.__ = n4.__N, n4.__N = void 0, t3 !== n4.__[0] && (i3 = true);
          }
        }), c2) {
          var f3 = c2.call(this, n3, t2, r2);
          return u3 ? f3 || i3 : f3;
        }
        return !u3 || i3;
      };
      r$1.__f = true;
      var c2 = r$1.shouldComponentUpdate, e2 = r$1.componentWillUpdate;
      r$1.componentWillUpdate = function(n3, t2, r2) {
        if (this.__e) {
          var u3 = c2;
          c2 = void 0, f2(n3, t2, r2), c2 = u3;
        }
        e2 && e2.call(this, n3, t2, r2);
      }, r$1.shouldComponentUpdate = f2;
    }
    return o2.__N || o2.__;
  }
  function h$1(n2, u2) {
    var i2 = s$1(t$1++, 3);
    !c$1.__s && C$1(i2.__H, u2) && (i2.__ = n2, i2.u = u2, r$1.__H.__h.push(i2));
  }
  function T(n2, r2) {
    var u2 = s$1(t$1++, 7);
    return C$1(u2.__H, r2) && (u2.__ = n2(), u2.__H = r2, u2.__h = n2), u2.__;
  }
  function x$1(n2) {
    var u2 = r$1.context[n2.__c], i2 = s$1(t$1++, 9);
    return i2.c = n2, u2 ? (null == i2.__ && (i2.__ = true, u2.sub(r$1)), u2.props.value) : n2.__;
  }
  function j$2() {
    for (var n2; n2 = f$1.shift(); ) {
      var t2 = n2.__H;
      if (n2.__P && t2) try {
        t2.__h.some(z), t2.__h.some(B), t2.__h = [];
      } catch (r2) {
        t2.__h = [], c$1.__e(r2, n2.__v);
      }
    }
  }
  c$1.__b = function(n2) {
    r$1 = null, e$1 && e$1(n2);
  }, c$1.__ = function(n2, t2) {
    n2 && t2.__k && t2.__k.__m && (n2.__m = t2.__k.__m), p$1 && p$1(n2, t2);
  }, c$1.__r = function(n2) {
    a$1 && a$1(n2), t$1 = 0;
    var i2 = (r$1 = n2.__c).__H;
    i2 && (u$1 === r$1 ? (i2.__h = [], r$1.__h = [], i2.__.some(function(n3) {
      n3.__N && (n3.__ = n3.__N), n3.u = n3.__N = void 0;
    })) : (i2.__h.some(z), i2.__h.some(B), i2.__h = [], t$1 = 0)), u$1 = r$1;
  }, c$1.diffed = function(n2) {
    v$1 && v$1(n2);
    var t2 = n2.__c;
    t2 && t2.__H && (t2.__H.__h.length && (1 !== f$1.push(t2) && i$1 === c$1.requestAnimationFrame || ((i$1 = c$1.requestAnimationFrame) || w$2)(j$2)), t2.__H.__.some(function(n3) {
      n3.u && (n3.__H = n3.u, n3.u = void 0);
    })), u$1 = r$1 = null;
  }, c$1.__c = function(n2, t2) {
    t2.some(function(n3) {
      try {
        n3.__h.some(z), n3.__h = n3.__h.filter(function(n4) {
          return !n4.__ || B(n4);
        });
      } catch (r2) {
        t2.some(function(n4) {
          n4.__h && (n4.__h = []);
        }), t2 = [], c$1.__e(r2, n3.__v);
      }
    }), l$1 && l$1(n2, t2);
  }, c$1.unmount = function(n2) {
    m$2 && m$2(n2);
    var t2, r2 = n2.__c;
    r2 && r2.__H && (r2.__H.__.some(function(n3) {
      try {
        z(n3);
      } catch (n4) {
        t2 = n4;
      }
    }), r2.__H = void 0, t2 && c$1.__e(t2, r2.__v));
  };
  var k$1 = "function" == typeof requestAnimationFrame;
  function w$2(n2) {
    var t2, r2 = function() {
      clearTimeout(u2), k$1 && cancelAnimationFrame(t2), setTimeout(n2);
    }, u2 = setTimeout(r2, 35);
    k$1 && (t2 = requestAnimationFrame(r2));
  }
  function z(n2) {
    var t2 = r$1, u2 = n2.__c;
    "function" == typeof u2 && (n2.__c = void 0, u2()), r$1 = t2;
  }
  function B(n2) {
    var t2 = r$1;
    n2.__c = n2.__(), r$1 = t2;
  }
  function C$1(n2, t2) {
    return !n2 || n2.length !== t2.length || t2.some(function(t3, r2) {
      return t3 !== n2[r2];
    });
  }
  function D(n2, t2) {
    return "function" == typeof t2 ? t2(n2) : t2;
  }
  const AppContext = X(null);
  function useApp() {
    const ctx = x$1(AppContext);
    if (!ctx) {
      throw new Error("useApp must be used within AppContext.Provider");
    }
    return ctx;
  }
  function buildEntryFromMedia(media, bahaId, episodes, existingEntry, replaceEpisodes = false) {
    var _a, _b, _c, _d, _e, _f;
    const mappings = {
      ...(existingEntry == null ? void 0 : existingEntry.mappings) ?? {}
    };
    if (typeof media.idMal === "number" && Number.isFinite(media.idMal)) {
      mappings.malId = media.idMal;
    }
    if (typeof media.syoboiTid === "number" && Number.isFinite(media.syoboiTid)) {
      mappings.syoboiTid = media.syoboiTid;
    }
    const existingSkips = (_a = existingEntry == null ? void 0 : existingEntry.sources.baha) == null ? void 0 : _a.skips;
    const mergedEpisodes = replaceEpisodes ? { ...episodes } : {
      ...((_b = existingEntry == null ? void 0 : existingEntry.sources.baha) == null ? void 0 : _b.bahaId) === bahaId ? existingEntry.sources.baha.episodes : {},
      ...episodes
    };
    return {
      aniListId: media.id,
      title: {
        native: ((_c = media.title) == null ? void 0 : _c.native) || ((_d = media.title) == null ? void 0 : _d.romaji) || (existingEntry == null ? void 0 : existingEntry.title.native) || "",
        romaji: ((_e = media.title) == null ? void 0 : _e.romaji) || ((_f = media.title) == null ? void 0 : _f.native) || (existingEntry == null ? void 0 : existingEntry.title.romaji) || ""
      },
      type: media.format || (existingEntry == null ? void 0 : existingEntry.type) || "TV",
      mappings,
      sources: {
        baha: {
          bahaId,
          episodes: mergedEpisodes,
          ...existingSkips && Object.keys(existingSkips).length > 0 ? { skips: { ...existingSkips } } : {}
        }
      }
    };
  }
  function buildEntriesFromChain(options) {
    const { chain, bahaId, pageEpisodes, currentSn, existingDb, uiState, replaceEpisodes = false } = options;
    const hasUiState = Boolean(uiState && Object.keys(uiState).length > 0);
    const entries = [];
    for (const item of chain) {
      if (hasUiState && uiState && !Object.prototype.hasOwnProperty.call(uiState, item.id)) {
        continue;
      }
      const mStart = item.calculatedStart;
      if (typeof mStart !== "number" || !Number.isFinite(mStart)) {
        continue;
      }
      const mEnd = item.episodes ? mStart + item.episodes - 1 : Infinity;
      const episodes = {};
      for (const ep of pageEpisodes) {
        if (ep.isDecimal || ep.numericEp === null) continue;
        if (ep.numericEp >= mStart && ep.numericEp <= mEnd) {
          const aniEp = ep.numericEp - mStart + 1;
          episodes[String(aniEp)] = ep.sn;
        }
      }
      if (Object.keys(episodes).length === 0 && typeof currentSn === "number" && Number.isFinite(currentSn) && (pageEpisodes.length === 0 || item.episodes === 1 || item.format === "MOVIE")) {
        episodes["1"] = currentSn;
      }
      const rawExisting = existingDb == null ? void 0 : existingDb[String(item.id)];
      const existingEntry = rawExisting && typeof rawExisting !== "string" ? rawExisting : void 0;
      entries.push(buildEntryFromMedia(item, bahaId, episodes, existingEntry, replaceEpisodes));
    }
    return entries;
  }
  function buildSingleEntry(media, bahaId, pageEpisodes, anchorStart = 1, currentSn, existingDb) {
    const [entry] = buildEntriesFromChain({
      chain: [{ ...media, calculatedStart: anchorStart }],
      bahaId,
      pageEpisodes,
      currentSn,
      existingDb
    });
    return entry;
  }
  function inferBahaStart(entry, pageEpisodes) {
    var _a;
    const episodes = (_a = entry.sources.baha) == null ? void 0 : _a.episodes;
    if (!episodes) return null;
    const snToPageEp = /* @__PURE__ */ new Map();
    for (const ep of pageEpisodes) {
      snToPageEp.set(ep.sn, ep);
    }
    for (const [aniEpStr, sn] of Object.entries(episodes)) {
      const aniEp = Number(aniEpStr);
      if (!Number.isFinite(aniEp)) continue;
      const pageEp = snToPageEp.get(sn);
      if (pageEp && !pageEp.isDecimal && pageEp.numericEp !== null) {
        return pageEp.numericEp - aniEp + 1;
      }
    }
    return null;
  }
  function entriesToSeriesRules(entries, pageEpisodes) {
    const rules = entries.map((entry) => ({
      aniId: entry.aniListId,
      title: entry.title.native || entry.title.romaji || String(entry.aniListId),
      malId: entry.mappings.malId ?? null,
      syoboiTid: entry.mappings.syoboiTid ?? null,
      bahaStart: inferBahaStart(entry, pageEpisodes) ?? 1,
      format: entry.type
    }));
    rules.sort((a2, b2) => b2.bahaStart - a2.bahaStart);
    return rules;
  }
  function calculateSeriesOffsets(chain, targetId, anchorStart, uiState = {}) {
    const anchorIndex = chain.findIndex((m2) => m2.id === targetId);
    if (anchorIndex === -1) {
      return chain;
    }
    let baseStart = anchorStart;
    if (uiState[targetId] !== void 0 && uiState[targetId] !== null) {
      baseStart = uiState[targetId];
    }
    chain[anchorIndex].calculatedStart = baseStart;
    let nextValidStart = chain[anchorIndex].calculatedStart ?? baseStart;
    for (let i2 = anchorIndex - 1; i2 >= 0; i2--) {
      const current = chain[i2];
      const epCount = current.episodes ?? 12;
      if (uiState[current.id] !== void 0 && uiState[current.id] !== null) {
        current.calculatedStart = uiState[current.id];
      } else {
        current.calculatedStart = nextValidStart - epCount;
      }
      const isRuleActive = Object.keys(uiState).length === 0 || Object.prototype.hasOwnProperty.call(uiState, current.id) || current.id === targetId;
      if (isRuleActive) {
        nextValidStart = current.calculatedStart;
      }
    }
    let prevValidStart = chain[anchorIndex].calculatedStart ?? baseStart;
    let prevValidEpisodes = chain[anchorIndex].episodes || Infinity;
    for (let i2 = anchorIndex + 1; i2 < chain.length; i2++) {
      const current = chain[i2];
      if (uiState[current.id] !== void 0 && uiState[current.id] !== null) {
        current.calculatedStart = uiState[current.id];
      } else if (prevValidEpisodes === Infinity) {
        current.calculatedStart = Infinity;
      } else {
        current.calculatedStart = prevValidStart + prevValidEpisodes;
      }
      const isRuleActive = Object.keys(uiState).length === 0 || Object.prototype.hasOwnProperty.call(uiState, current.id) || current.id === targetId;
      if (isRuleActive) {
        prevValidStart = current.calculatedStart;
        prevValidEpisodes = current.episodes || Infinity;
      }
    }
    return chain;
  }
  class BindingService {
    constructor(session, ui, anilist, repo, sync) {
      __publicField(this, "onReloadEpisode");
      this.session = session;
      this.ui = ui;
      this.anilist = anilist;
      this.repo = repo;
      this.sync = sync;
    }
    setReloadHandler(handler) {
      this.onReloadEpisode = handler;
    }
    async tryAutoBind() {
      const bahaData = this.session.bahaData.value;
      if (!bahaData) {
        return;
      }
      this.session.navStatus.value = { type: CONSTANTS.STATUS.SYNCING, message: "自動匹配中..." };
      const strategies = [
        {
          name: "NameSearch",
          execute: async () => {
            const { nameEn, nameJp, dateJP, dateTW } = bahaData;
            const terms = [nameEn, nameJp].filter(Boolean);
            for (const term of terms) {
              try {
                const res = await this.anilist.search(term);
                const list = res.data.Page.media || [];
                if (list.length > 0 && !this.session.candidate.value) {
                  this.session.candidate.value = list[0];
                }
                const match2 = list.find(
                  (media) => isDateCloseEnough(dateJP.obj, media.startDate) || isDateCloseEnough(dateTW.obj, media.startDate)
                );
                if (match2) {
                  return match2;
                }
              } catch (e2) {
                Log.warn(`[AutoBind] NameSearch Error (${term}):`, e2);
              }
            }
            return null;
          }
        },
        {
          name: "DateRangeDomainSearch",
          execute: async () => {
            const { dateJP, dateTW, site } = bahaData;
            if (!site) return null;
            const range = getFuzzyDateRange(dateJP.obj || dateTW.obj, CONSTANTS.SEARCH_RANGE_DAYS);
            if (!range) return null;
            try {
              const res = await this.anilist.searchByDateRange(range.start, range.end);
              const list = res.data.Page.media || [];
              return list.find((media) => {
                var _a;
                const domainMatch = (_a = media.externalLinks) == null ? void 0 : _a.some(
                  (l2) => {
                    var _a2;
                    return (_a2 = extractDomain(l2.url)) == null ? void 0 : _a2.includes(site);
                  }
                );
                const dateMatch = isDateCloseEnough(dateJP.obj, media.startDate) || isDateCloseEnough(dateTW.obj, media.startDate);
                return Boolean(domainMatch && dateMatch);
              }) ?? null;
            } catch (e2) {
              Log.warn("[AutoBind] DateRangeSearch Error:", e2);
              return null;
            }
          }
        }
      ];
      let match = null;
      for (const strategy of strategies) {
        Log.info(`Executing AutoBind Strategy: ${strategy.name}`);
        match = await strategy.execute();
        if (match) {
          Log.info(`[AutoBind] Matched by ${strategy.name}:`, match.title.native);
          break;
        }
      }
      if (match) {
        await this.bindSeries(match.id, match.title.native || match.title.romaji || "");
      } else {
        this.session.navStatus.value = { type: CONSTANTS.STATUS.UNBOUND };
        if (this.session.candidate.value) {
          this.ui.showToast("🧐 找到可能的作品，請點擊確認");
        }
      }
    }
    async bindSeries(id, title) {
      const targetId = typeof id === "number" ? id : parseInt(id, 10);
      let resolvedTitle = title;
      let fallbackMedia = null;
      if (resolvedTitle === "手動更新" || resolvedTitle === "手動輸入" || !resolvedTitle) {
        try {
          const info = await this.anilist.getMedia(targetId);
          fallbackMedia = info;
          resolvedTitle = info.title.native || info.title.romaji || "Unknown Title";
        } catch (e2) {
          Log.error("Failed to fetch media title:", e2);
          resolvedTitle = "Unknown Title";
        }
      }
      this.session.navStatus.value = {
        type: CONSTANTS.STATUS.SYNCING,
        message: "分析系列作結構..."
      };
      const bahaSn = this.session.bahaSn.value;
      const bahaId = bahaSn ? parseInt(bahaSn, 10) : NaN;
      if (!Number.isFinite(bahaId) || bahaId <= 0) {
        this.session.navStatus.value = {
          type: CONSTANTS.STATUS.ERROR,
          message: "無法取得巴哈作品 ID"
        };
        return;
      }
      const pageEpisodes = this.session.pageEpisodes.value.length > 0 ? this.session.pageEpisodes.value : BahaPageAdapter.getEpisodeList();
      this.session.pageEpisodes.value = pageEpisodes;
      const urlSn = this.session.currentUrlSn.value;
      const currentSn = urlSn ? parseInt(urlSn, 10) : null;
      const existingDb = this.repo.getLocalDb();
      let newEntries = [];
      try {
        const rawChain = await this.anilist.getSequelChain(targetId);
        const chain = rawChain.map((m2) => ({ ...m2 }));
        if (!chain.find((m2) => m2.id === targetId)) {
          chain.push(
            fallbackMedia ?? {
              id: targetId,
              title: { native: resolvedTitle, romaji: resolvedTitle },
              episodes: 12,
              format: "TV"
            }
          );
        }
        const pageTitle = typeof document !== "undefined" ? document.title : "";
        const pageMin = getMinEpisode(pageEpisodes, pageTitle);
        const pageMax = getMaxEpisode(pageEpisodes, pageTitle);
        const anchorStart = pageMin !== null ? pageMin : 1;
        const currentUIState = {};
        const currentRules = this.session.rules.value;
        if (currentRules.some((r2) => r2.aniId === targetId)) {
          for (const r2 of currentRules) {
            currentUIState[r2.aniId] = r2.bahaStart;
          }
        }
        calculateSeriesOffsets(chain, targetId, anchorStart, currentUIState);
        const targetMedia = chain.find((x2) => x2.id === targetId);
        const targetStart = (targetMedia == null ? void 0 : targetMedia.calculatedStart) ?? null;
        const matchedChain = chain.filter((m2) => {
          if (m2.calculatedStart === void 0) return false;
          const mStart = m2.calculatedStart;
          const mEnd = m2.episodes ? mStart + m2.episodes : 999999;
          let isOverlapping = pageMax !== null && pageMax > 0 && pageMin !== null ? mStart <= pageMax && mEnd >= pageMin : false;
          if (targetStart !== null && targetStart === pageMin && mStart < targetStart) {
            isOverlapping = false;
          }
          return m2.id === targetId || isOverlapping;
        });
        newEntries = buildEntriesFromChain({
          chain: matchedChain,
          bahaId,
          pageEpisodes,
          currentSn,
          existingDb,
          replaceEpisodes: true
        });
      } catch (e2) {
        Log.warn("Series Bind Failed:", e2);
      }
      if (newEntries.length === 0) {
        const pageTitle = typeof document !== "undefined" ? document.title : "";
        const fallbackStart = getMinEpisode(pageEpisodes, pageTitle) ?? 1;
        newEntries = [
          buildSingleEntry(
            fallbackMedia ?? {
              id: targetId,
              title: { native: resolvedTitle, romaji: resolvedTitle },
              format: "TV"
            },
            bahaId,
            pageEpisodes,
            fallbackStart,
            currentSn,
            existingDb
          )
        ];
      }
      this.repo.replaceEntriesForBahaId(bahaId, newEntries);
      this.session.cachedCreditsData.value = null;
      if (this.onReloadEpisode) {
        await this.onReloadEpisode();
      }
      this.ui.showToast(`✅ 綁定成功！(已自動設定 ${this.session.rules.value.length} 個系列作)`);
      this.ui.closeModal();
    }
  }
  class CreditsService {
    constructor(session, anilist, mal, syoboi, wiki, repo) {
      this.session = session;
      this.anilist = anilist;
      this.mal = mal;
      this.syoboi = syoboi;
      this.wiki = wiki;
      this.repo = repo;
    }
    async ensureSyoboiTid(mediaInfo, resolvedEntry) {
      var _a;
      if (mediaInfo.syoboiTid) {
        return mediaInfo.syoboiTid;
      }
      const activeRule = this.session.activeRule.value;
      if (activeRule && activeRule.aniId === mediaInfo.id && activeRule.syoboiTid) {
        mediaInfo.syoboiTid = activeRule.syoboiTid;
        return mediaInfo.syoboiTid;
      }
      const storedEntry = resolvedEntry ?? ((_a = this.repo.getEntry(mediaInfo.id)) == null ? void 0 : _a.entry) ?? null;
      if (storedEntry == null ? void 0 : storedEntry.mappings.syoboiTid) {
        mediaInfo.syoboiTid = storedEntry.mappings.syoboiTid;
        if (activeRule && activeRule.aniId === mediaInfo.id) {
          this.session.activeRule.value = {
            ...activeRule,
            syoboiTid: storedEntry.mappings.syoboiTid
          };
        }
        return mediaInfo.syoboiTid;
      }
      const tid = await this.mal.fetchSyoboiTid(mediaInfo, storedEntry);
      if (tid) {
        mediaInfo.syoboiTid = tid;
        const numTid = parseInt(tid, 10);
        if (activeRule && activeRule.aniId === mediaInfo.id && Number.isFinite(numTid) && numTid > 0) {
          this.session.activeRule.value = {
            ...activeRule,
            syoboiTid: numTid
          };
        }
      }
      return mediaInfo.syoboiTid;
    }
    async getMediaData(id) {
      const cached = this.session.cachedMediaInfo.value;
      if (cached && cached.id === id) {
        Log.info("Using Cached Data (CreditsService.getMediaData)");
        if (cached.syoboiTid === void 0) {
          await this.ensureSyoboiTid(cached);
        }
        return cached;
      }
      const data = await this.anilist.getMediaAndStatus(id);
      if (data) {
        await this.ensureSyoboiTid(data);
      }
      this.session.cachedMediaInfo.value = data;
      return data;
    }
    async loadMediaDetailsForRule(aniListId, resolvedEntry) {
      try {
        const data = await this.anilist.getMediaAndStatus(aniListId);
        if (data) {
          await this.ensureSyoboiTid(data, resolvedEntry);
        }
        this.session.userStatus.value = data.mediaListEntry ?? null;
        this.session.cachedMediaInfo.value = data;
      } catch (e2) {
        if (e2 instanceof AniListAuthError) {
          this.session.navStatus.value = { type: CONSTANTS.STATUS.TOKEN_ERROR };
        } else if (e2 instanceof AniListMaintenanceError) {
          this.session.isMaintenance.value = true;
          this.session.stopSync.value = true;
        }
        Log.error("Fetch status error:", e2);
      }
    }
    async getShowCreditsForActiveRule() {
      const rule = this.session.activeRule.value;
      if (!rule) {
        return null;
      }
      try {
        const mediaInfo = await this.getMediaData(rule.aniId);
        if (!mediaInfo) {
          return null;
        }
        const cacheKey = `media_${mediaInfo.id}`;
        const cached = this.session.cachedCreditsData.value;
        if (cached && cached.cacheKey === cacheKey) {
          return cached;
        }
        const syoboiTid = await this.ensureSyoboiTid(mediaInfo);
        let finalCast = [];
        let finalSongs = [];
        const sources = /* @__PURE__ */ new Set();
        if (syoboiTid) {
          const syoboiData = await this.syoboi.fetchInfo(syoboiTid);
          if (syoboiData) {
            finalSongs = syoboiData.song || [];
            finalCast = syoboiData.cast || [];
            if (finalSongs.length > 0 || finalCast.length > 0) {
              sources.add(`${CONSTANTS.URLS.SYOBOI_TID}${syoboiTid}`);
              Log.info("[Cast Source] 成功使用 Syoboi 資料");
            }
          }
        }
        if (finalCast.length === 0) {
          Log.warn("[Cast Source] 無 Syoboi 聲優資料，備用切換至 AniList");
          finalCast = extractCast(mediaInfo);
          if (finalCast.length > 0) {
            sources.add(`${CONSTANTS.URLS.ANILIST_MEDIA}${mediaInfo.id}`);
          }
        }
        if (finalSongs.length === 0 && mediaInfo.idMal) {
          Log.info("[Song Source] 無 Syoboi 主題曲資料，備用切換至 MAL");
          finalSongs = await this.mal.fetchThemeSongs(mediaInfo.idMal);
          if (finalSongs.length > 0) {
            sources.add(`${CONSTANTS.URLS.MAL_MEDIA}${mediaInfo.idMal}`);
          }
        }
        if (sources.size === 0) {
          sources.add(`${CONSTANTS.URLS.ANILIST_MEDIA}${mediaInfo.id}`);
        }
        const wikiMap = await this.wiki.getZhWikiLinks(finalCast);
        const combinedData = {
          creditsData: {
            cast: finalCast,
            song: finalSongs,
            sources: Array.from(sources)
          },
          wikiMap,
          cacheKey
        };
        this.session.cachedCreditsData.value = combinedData;
        return combinedData;
      } catch (e2) {
        Log.error("Fetch Combined Info Error", e2);
        return null;
      }
    }
  }
  function setupOAuthListener(settings, ui) {
    const handler = (event) => {
      const data = event.data;
      if (data && data.type === "ANILIST_AUTH_TOKEN" && data.token) {
        settings.setToken(data.token);
        ui.showToast("🎉 授權成功！正在重新整理...");
        Log.info("Token received via OAuth");
        setTimeout(() => {
          location.reload();
        }, 1e3);
      }
    };
    window.addEventListener("message", handler, false);
    return () => {
      window.removeEventListener("message", handler, false);
    };
  }
  class SyncService {
    constructor(session, settings, ui, anilist, credits, confirmFn = (msg) => window.confirm(msg), isVideoPageFn = () => typeof location !== "undefined" && location.href.includes(CONSTANTS.URLS.VIDEO_PAGE)) {
      this.session = session;
      this.settings = settings;
      this.ui = ui;
      this.anilist = anilist;
      this.credits = credits;
      this.confirmFn = confirmFn;
      this.isVideoPageFn = isVideoPageFn;
    }
    updateNavStatus() {
      if (!this.settings.token.value) {
        this.session.navStatus.value = { type: CONSTANTS.STATUS.TOKEN_ERROR };
        return;
      }
      if (!this.isVideoPageFn()) {
        this.session.navStatus.value = { type: CONSTANTS.STATUS.STANDBY };
        return;
      }
      const resolution = this.session.mappingResolution.value;
      if ((resolution == null ? void 0 : resolution.status) === "SKIPPED") {
        this.session.navStatus.value = {
          type: CONSTANTS.STATUS.SKIPPED,
          message: resolution.skipInfo.note || "已標記略過"
        };
        return;
      }
      if ((resolution == null ? void 0 : resolution.status) === "UNMAPPED_SKIP_CANDIDATE") {
        this.session.navStatus.value = {
          type: CONSTANTS.STATUS.INFO,
          message: "特別篇/小數集數 (未同步)"
        };
        return;
      }
      if (this.session.rules.value.length === 0) {
        this.session.navStatus.value = { type: CONSTANTS.STATUS.UNBOUND };
      } else if (this.session.isMaintenance.value) {
        this.session.navStatus.value = { type: CONSTANTS.STATUS.ERROR, message: "AniList 維護中" };
      } else if (this.settings.syncSettings.value.syncMode === CONSTANTS.SYNC_MODES.PAUSED.value) {
        this.session.navStatus.value = { type: CONSTANTS.STATUS.INFO, message: "已暫停同步" };
      } else {
        this.session.navStatus.value = { type: CONSTANTS.STATUS.BOUND };
      }
    }
    async syncProgress() {
      const resolution = this.session.mappingResolution.value;
      if ((resolution == null ? void 0 : resolution.status) === "SKIPPED" || (resolution == null ? void 0 : resolution.status) === "UNMAPPED_SKIP_CANDIDATE") {
        return;
      }
      const activeRule = this.session.activeRule.value;
      let targetAniListId = null;
      let progress = null;
      if ((resolution == null ? void 0 : resolution.status) === "MAPPED") {
        targetAniListId = resolution.aniListId;
        progress = resolution.episode;
      } else if (activeRule) {
        const rawEp = BahaPageAdapter.getRawCurrentEpisode(this.session.pageEpisodes.value);
        if (rawEp !== null) {
          targetAniListId = activeRule.aniId;
          progress = rawEp - activeRule.bahaStart + 1;
        }
      }
      if (targetAniListId === null || progress === null) {
        return;
      }
      this.session.navStatus.value = {
        type: CONSTANTS.STATUS.SYNCING,
        message: `同步 Ep.${progress}...`
      };
      Log.info(`Syncing progress: Ep.${progress} for media ${targetAniListId}`);
      try {
        const data = await this.credits.getMediaData(targetAniListId);
        const maxEp = data.episodes;
        const checkData = data.mediaListEntry;
        if (maxEp && progress > maxEp) {
          Log.info(`Progress clamped from ${progress} to ${maxEp}`);
          progress = maxEp;
        }
        if ((checkData == null ? void 0 : checkData.status) === CONSTANTS.ANI_STATUS.COMPLETED.value && (checkData == null ? void 0 : checkData.progress) === maxEp) {
          this.session.navStatus.value = {
            type: CONSTANTS.STATUS.INFO,
            message: "略過同步(已完成)"
          };
          return;
        }
        if ((checkData == null ? void 0 : checkData.status) === CONSTANTS.ANI_STATUS.PLANNING.value || (checkData == null ? void 0 : checkData.status) === CONSTANTS.ANI_STATUS.PAUSED.value) {
          Log.info(`Auto switching status from ${checkData.status} to CURRENT`);
          await this.anilist.updateUserStatus(targetAniListId, CONSTANTS.ANI_STATUS.CURRENT.value);
        }
        if (checkData && checkData.progress > progress) {
          const overrideMode = this.settings.syncSettings.value.overrideMode;
          if (overrideMode === CONSTANTS.OVERRIDE_MODES.PROTECT.value) {
            this.session.navStatus.value = {
              type: CONSTANTS.STATUS.INFO,
              message: "略過同步(已同步)"
            };
            return;
          }
          if (overrideMode === CONSTANTS.OVERRIDE_MODES.PROMPT.value) {
            const isConfirm = this.confirmFn(
              `您目前正在觀看 Ep.${progress}
但 AniList 紀錄已達 Ep.${checkData.progress}。

請問是否要將雲端進度「往前回退」到 Ep.${progress}？`
            );
            if (!isConfirm) {
              this.session.navStatus.value = {
                type: CONSTANTS.STATUS.INFO,
                message: "略過同步(取消覆蓋)"
              };
              return;
            }
          }
        } else if ((checkData == null ? void 0 : checkData.progress) === progress) {
          this.session.navStatus.value = {
            type: CONSTANTS.STATUS.INFO,
            message: "略過同步(已同步)"
          };
          return;
        }
        let result = await this.anilist.updateUserProgress(targetAniListId, progress);
        this.session.updateLocalStatus(targetAniListId, result);
        if (maxEp && progress === maxEp && result.status !== CONSTANTS.ANI_STATUS.COMPLETED.value) {
          Log.info("Auto completing media...");
          result = await this.anilist.updateUserStatus(
            targetAniListId,
            CONSTANTS.ANI_STATUS.COMPLETED.value
          );
          this.session.updateLocalStatus(targetAniListId, result);
          this.session.navStatus.value = {
            type: CONSTANTS.STATUS.DONE,
            message: `已同步 Ep.${progress} (完結)`
          };
        } else {
          this.session.navStatus.value = {
            type: CONSTANTS.STATUS.DONE,
            message: `已同步 Ep.${progress}`
          };
        }
      } catch (e2) {
        if (e2 instanceof AniListMaintenanceError) {
          this.session.isMaintenance.value = true;
          this.session.stopSync.value = true;
          this.session.navStatus.value = { type: CONSTANTS.STATUS.ERROR, message: "AniList 維護中" };
          this.ui.showToast("⚠️ 伺服器維護中，已暫停自動同步");
        } else if (e2 instanceof AniListAuthError) {
          this.session.tokenErrorCount.value += 1;
          if (this.session.tokenErrorCount.value >= 3) {
            this.session.stopSync.value = true;
          }
          this.session.navStatus.value = { type: CONSTANTS.STATUS.TOKEN_ERROR };
          this.ui.showToast("❌ Token 無效或過期，請重新設定");
        } else if (e2 instanceof AniListRateLimitError) {
          this.session.stopSync.value = true;
          this.session.navStatus.value = { type: CONSTANTS.STATUS.ERROR, message: "同步失敗" };
          this.ui.showToast("⚠️ 請求過於頻繁，已暫停同步");
        } else {
          this.session.navStatus.value = { type: CONSTANTS.STATUS.ERROR, message: "同步失敗" };
          setTimeout(() => {
            this.session.hasSynced.value = false;
          }, CONSTANTS.SYNC_DEBOUNCE_MS);
        }
      }
    }
  }
  function findEntryEpisodeForSn(entry, sn) {
    var _a;
    const episodes = (_a = entry.sources.baha) == null ? void 0 : _a.episodes;
    if (!episodes) return null;
    for (const [epStr, mappedSn] of Object.entries(episodes)) {
      if (mappedSn === sn) {
        const epNum = Number(epStr);
        if (Number.isFinite(epNum)) {
          return epNum;
        }
      }
    }
    return null;
  }
  function collectKnownSns(bahaEntries) {
    const known = /* @__PURE__ */ new Set();
    for (const { entry } of bahaEntries) {
      const baha = entry.sources.baha;
      if (!baha) continue;
      for (const sn of Object.values(baha.episodes)) {
        known.add(sn);
      }
      if (baha.skips) {
        for (const snKey of Object.keys(baha.skips)) {
          const sn = Number(snKey);
          if (Number.isFinite(sn)) {
            known.add(sn);
          }
        }
      }
    }
    return known;
  }
  function createDeltaEntry(base, bahaId, episodes) {
    return {
      aniListId: base.aniListId,
      title: { ...base.title },
      type: base.type,
      mappings: { ...base.mappings },
      sources: {
        baha: {
          bahaId,
          episodes
        }
      }
    };
  }
  async function syncMissingPageEpisodes(store, bahaEntries, bahaId, pageEpisodes, getSequelChain) {
    var _a;
    if (pageEpisodes.length === 0) {
      return false;
    }
    const knownSns = collectKnownSns(bahaEntries);
    const missingItems = pageEpisodes.filter(
      (ep) => !ep.isDecimal && ep.numericEp !== null && !knownSns.has(ep.sn)
    );
    if (missingItems.length === 0) {
      return false;
    }
    const candidates = bahaEntries.map((item) => ({
      ...item,
      bahaStart: inferBahaStart(item.entry, pageEpisodes)
    })).filter(
      (item) => item.bahaStart !== null
    ).sort((a2, b2) => b2.bahaStart - a2.bahaStart);
    if (candidates.length === 0) {
      return false;
    }
    const chainCache = /* @__PURE__ */ new Map();
    const getChainCached = async (aniListId) => {
      if (!getSequelChain) return null;
      if (chainCache.has(aniListId)) {
        return chainCache.get(aniListId) ?? null;
      }
      try {
        const rawChain = await getSequelChain(aniListId);
        const chain = rawChain.map((item) => ({ ...item }));
        chainCache.set(aniListId, chain);
        return chain;
      } catch (err) {
        Log.warn("Failed to fetch sequel chain while syncing missing episodes:", err);
        return null;
      }
    };
    const pendingDeltas = /* @__PURE__ */ new Map();
    const addEpisodeDelta = (base, aniEp, sn) => {
      const existing = pendingDeltas.get(base.aniListId);
      if (existing == null ? void 0 : existing.sources.baha) {
        existing.sources.baha.episodes[String(aniEp)] = sn;
      } else {
        pendingDeltas.set(base.aniListId, createDeltaEntry(base, bahaId, { [String(aniEp)]: sn }));
      }
    };
    for (const epItem of missingItems) {
      if (epItem.numericEp === null) continue;
      const target = candidates.find((c2) => epItem.numericEp !== null && epItem.numericEp >= c2.bahaStart);
      if (!target) continue;
      const targetAniEp = epItem.numericEp - target.bahaStart + 1;
      const chain = await getChainCached(target.entry.aniListId);
      if (chain) {
        const chainMedia = chain.find((m2) => m2.id === target.entry.aniListId);
        const maxEp = (chainMedia == null ? void 0 : chainMedia.episodes) ?? Infinity;
        if (targetAniEp <= maxEp) {
          addEpisodeDelta(target.entry, targetAniEp, epItem.sn);
          continue;
        }
        const uiState = {};
        for (const m2 of chain) {
          const existing = bahaEntries.find((e2) => e2.entry.aniListId === m2.id);
          uiState[m2.id] = existing ? inferBahaStart(existing.entry, pageEpisodes) : null;
        }
        calculateSeriesOffsets(chain, target.entry.aniListId, target.bahaStart, uiState);
        let matchedSequel = false;
        for (const m2 of chain) {
          if (typeof m2.calculatedStart !== "number" || !Number.isFinite(m2.calculatedStart)) {
            continue;
          }
          const mStart = m2.calculatedStart;
          const mEnd = m2.episodes ? mStart + m2.episodes - 1 : Infinity;
          if (epItem.numericEp >= mStart && epItem.numericEp <= mEnd) {
            const existingEntry = (_a = bahaEntries.find((e2) => e2.entry.aniListId === m2.id)) == null ? void 0 : _a.entry;
            const aniEp = epItem.numericEp - mStart + 1;
            if (existingEntry) {
              addEpisodeDelta(existingEntry, aniEp, epItem.sn);
            } else {
              const [newEntry] = buildEntriesFromChain({
                chain: [m2],
                bahaId,
                pageEpisodes,
                currentSn: epItem.sn,
                existingDb: store.getLocalDb()
              });
              if (newEntry) {
                addEpisodeDelta(newEntry, aniEp, epItem.sn);
              }
            }
            matchedSequel = true;
            break;
          }
        }
        if (!matchedSequel) {
          addEpisodeDelta(target.entry, targetAniEp, epItem.sn);
        }
      } else {
        addEpisodeDelta(target.entry, targetAniEp, epItem.sn);
      }
    }
    if (pendingDeltas.size === 0) {
      return false;
    }
    for (const deltaEntry of pendingDeltas.values()) {
      store.upsertEntry(deltaEntry);
    }
    return true;
  }
  async function tryAutoExpandOrOverflow(store, bahaEntries, bahaId, currentSn, epItem, pageEpisodes, getSequelChain) {
    if (epItem.isDecimal || epItem.numericEp === null) {
      return null;
    }
    const candidates = bahaEntries.map((item) => ({
      ...item,
      bahaStart: inferBahaStart(item.entry, pageEpisodes)
    })).filter(
      (item) => item.bahaStart !== null && epItem.numericEp !== null && epItem.numericEp >= item.bahaStart
    ).sort((a2, b2) => b2.bahaStart - a2.bahaStart);
    if (candidates.length === 0) {
      return null;
    }
    const target = candidates[0];
    const targetAniEp = epItem.numericEp - target.bahaStart + 1;
    if (getSequelChain) {
      try {
        const rawChain = await getSequelChain(target.entry.aniListId);
        const chain = rawChain.map((item) => ({ ...item }));
        const chainMedia = chain.find((m2) => m2.id === target.entry.aniListId);
        const maxEp = (chainMedia == null ? void 0 : chainMedia.episodes) ?? Infinity;
        if (targetAniEp <= maxEp) {
          store.upsertEntry(createDeltaEntry(target.entry, bahaId, { [String(targetAniEp)]: currentSn }));
          const updated2 = store.getEntriesByBahaId(bahaId).find((item) => item.entry.aniListId === target.entry.aniListId);
          return {
            status: "MAPPED",
            sn: currentSn,
            episode: targetAniEp,
            aniListId: target.entry.aniListId,
            entry: (updated2 == null ? void 0 : updated2.entry) ?? target.entry,
            source: (updated2 == null ? void 0 : updated2.source) ?? "local"
          };
        }
        const uiState = {};
        for (const m2 of chain) {
          const existing = bahaEntries.find((e2) => e2.entry.aniListId === m2.id);
          uiState[m2.id] = existing ? inferBahaStart(existing.entry, pageEpisodes) : null;
        }
        calculateSeriesOffsets(chain, target.entry.aniListId, target.bahaStart, uiState);
        for (const m2 of chain) {
          const alreadyExists = bahaEntries.some((e2) => e2.entry.aniListId === m2.id);
          if (alreadyExists || typeof m2.calculatedStart !== "number" || !Number.isFinite(m2.calculatedStart)) {
            continue;
          }
          const mStart = m2.calculatedStart;
          const mEnd = m2.episodes ? mStart + m2.episodes - 1 : Infinity;
          if (epItem.numericEp >= mStart && epItem.numericEp <= mEnd) {
            const [newEntry] = buildEntriesFromChain({
              chain: [m2],
              bahaId,
              pageEpisodes,
              currentSn,
              existingDb: store.getLocalDb()
            });
            if (newEntry) {
              store.upsertEntry(newEntry);
              return {
                status: "MAPPED",
                sn: currentSn,
                episode: epItem.numericEp - mStart + 1,
                aniListId: newEntry.aniListId,
                entry: newEntry,
                source: "local"
              };
            }
          }
        }
      } catch (err) {
        Log.warn("Failed to check sequel overflow in Tier 3:", err);
      }
    }
    store.upsertEntry(createDeltaEntry(target.entry, bahaId, { [String(targetAniEp)]: currentSn }));
    const updated = store.getEntriesByBahaId(bahaId).find((item) => item.entry.aniListId === target.entry.aniListId);
    return {
      status: "MAPPED",
      sn: currentSn,
      episode: targetAniEp,
      aniListId: target.entry.aniListId,
      entry: (updated == null ? void 0 : updated.entry) ?? target.entry,
      source: (updated == null ? void 0 : updated.source) ?? "local"
    };
  }
  async function resolveMapping(options, store) {
    var _a, _b;
    const { bahaId, currentSn, pageEpisodes, currentEpisodeItem, getSequelChain } = options;
    let bahaEntries = store.getEntriesByBahaId(bahaId);
    if (bahaEntries.length === 0) {
      return {
        status: "UNBOUND",
        sn: currentSn
      };
    }
    const didSync = await syncMissingPageEpisodes(
      store,
      bahaEntries,
      bahaId,
      pageEpisodes,
      getSequelChain
    );
    if (didSync) {
      bahaEntries = store.getEntriesByBahaId(bahaId);
    }
    const snKey = String(currentSn);
    for (const { entry, source } of bahaEntries) {
      const skipInfo = (_b = (_a = entry.sources.baha) == null ? void 0 : _a.skips) == null ? void 0 : _b[snKey];
      if (skipInfo) {
        return {
          status: "SKIPPED",
          sn: currentSn,
          skipInfo,
          entry,
          aniListId: entry.aniListId,
          source
        };
      }
    }
    for (const { entry, source } of bahaEntries) {
      const episode = findEntryEpisodeForSn(entry, currentSn);
      if (episode !== null) {
        return {
          status: "MAPPED",
          sn: currentSn,
          episode,
          aniListId: entry.aniListId,
          entry,
          source
        };
      }
    }
    const epItem = currentEpisodeItem ?? pageEpisodes.find((e2) => e2.sn === currentSn) ?? {
      sn: currentSn,
      label: String(currentSn),
      numericEp: null,
      isDecimal: false
    };
    if (epItem.isDecimal || epItem.numericEp === null) {
      const primary2 = bahaEntries[0];
      return {
        status: "UNMAPPED_SKIP_CANDIDATE",
        sn: currentSn,
        episodeItem: epItem,
        entry: primary2.entry,
        aniListId: primary2.entry.aniListId,
        source: primary2.source
      };
    }
    const expanded = await tryAutoExpandOrOverflow(
      store,
      bahaEntries,
      bahaId,
      currentSn,
      epItem,
      pageEpisodes,
      getSequelChain
    );
    if (expanded) {
      return expanded;
    }
    const primary = bahaEntries[0];
    return {
      status: "UNMAPPED_SKIP_CANDIDATE",
      sn: currentSn,
      episodeItem: epItem,
      entry: primary.entry,
      aniListId: primary.entry.aniListId,
      source: primary.source
    };
  }
  function migrateLegacyBahaKey(bahaId, pageEpisodes, storage, repo, currentSn) {
    const legacyKey = `${CONSTANTS.STORAGE_PREFIX}${bahaId}`;
    const raw = storage.get(legacyKey, null);
    if (!Array.isArray(raw) || raw.length === 0) {
      return [];
    }
    const rules = raw.map((item) => /* @__PURE__ */ safeParse(LegacyBahaRuleSchema, item)).filter((res) => res.success).map((res) => res.output).sort((a2, b2) => a2.bahaStart - b2.bahaStart);
    if (rules.length === 0) {
      storage.delete(legacyKey);
      return [];
    }
    const migratedEntries = [];
    for (let i2 = 0; i2 < rules.length; i2++) {
      const rule = rules[i2];
      const nextRule = rules[i2 + 1];
      const mStart = rule.bahaStart;
      const mEnd = nextRule ? nextRule.bahaStart - 1 : Infinity;
      const episodes = {};
      for (const ep of pageEpisodes) {
        if (ep.isDecimal || ep.numericEp === null) continue;
        if (ep.numericEp >= mStart && ep.numericEp <= mEnd) {
          const aniEp = ep.numericEp - mStart + 1;
          episodes[String(aniEp)] = ep.sn;
        }
      }
      if (Object.keys(episodes).length === 0 && pageEpisodes.length === 0 && typeof currentSn === "number" && Number.isFinite(currentSn) && rules.length === 1) {
        episodes["1"] = currentSn;
      }
      const mappings = {};
      if (typeof rule.malId === "number" && Number.isFinite(rule.malId)) {
        mappings.malId = rule.malId;
      }
      if (typeof rule.syoboiTid === "number" && Number.isFinite(rule.syoboiTid)) {
        mappings.syoboiTid = rule.syoboiTid;
      }
      migratedEntries.push({
        aniListId: rule.aniId,
        title: {
          native: rule.title || "",
          romaji: ""
        },
        type: "TV",
        mappings,
        sources: {
          baha: {
            bahaId,
            episodes
          }
        }
      });
    }
    if (migratedEntries.length > 0) {
      repo.upsertEntries(migratedEntries);
      Log.info(`Migrated ${migratedEntries.length} legacy entries for bahaId ${bahaId}`);
    }
    storage.delete(legacyKey);
    return migratedEntries;
  }
  function entryToFallbackRule(entry, pageEpisodes) {
    return {
      aniId: entry.aniListId,
      title: entry.title.native || entry.title.romaji || String(entry.aniListId),
      malId: entry.mappings.malId ?? null,
      syoboiTid: entry.mappings.syoboiTid ?? null,
      bahaStart: inferBahaStart(entry, pageEpisodes) ?? 1,
      format: entry.type
    };
  }
  class VideoMonitorService {
    constructor(session, settings, storage, repo, anilist, bahamut, credits, sync, binding) {
      __publicField(this, "lastTimeUpdate", 0);
      __publicField(this, "monitorTimer", null);
      __publicField(this, "boundTimeUpdate");
      this.session = session;
      this.settings = settings;
      this.storage = storage;
      this.repo = repo;
      this.anilist = anilist;
      this.bahamut = bahamut;
      this.credits = credits;
      this.sync = sync;
      this.binding = binding;
      this.boundTimeUpdate = this.handleTimeUpdate.bind(this);
    }
    start() {
      this.checkUrlChange();
      if (!this.monitorTimer) {
        this.monitorTimer = setInterval(() => {
          this.checkUrlChange();
        }, 1e3);
      }
    }
    stop() {
      if (this.monitorTimer) {
        clearInterval(this.monitorTimer);
        this.monitorTimer = null;
      }
    }
    checkUrlChange() {
      if (!location.href.includes(CONSTANTS.URLS.VIDEO_PAGE)) {
        return;
      }
      const params = new URLSearchParams(location.search);
      const newSn = params.get("sn");
      if (newSn && newSn !== this.session.currentUrlSn.value) {
        this.session.currentUrlSn.value = newSn;
        this.resetEpisodeState();
        void this.loadEpisodeData();
        void this.startVideoHunt();
      }
    }
    resetEpisodeState() {
      const video = document.querySelector(
        CONSTANTS.SELECTORS.BAHA.PAGE.videoElement
      );
      if (video) {
        video.removeEventListener("timeupdate", this.boundTimeUpdate);
      }
      this.lastTimeUpdate = 0;
      this.session.resetForNewEpisode();
    }
    async loadEpisodeData() {
      const requestId = ++this.session.currentRequestId;
      if (document.hidden) {
        Log.info("分頁在背景中，暫停同步...");
        this.session.navStatus.value = { type: CONSTANTS.STATUS.STANDBY };
        await new Promise((resolve) => {
          const handler = () => {
            if (!document.hidden) {
              document.removeEventListener("visibilitychange", handler);
              resolve();
            }
          };
          document.addEventListener("visibilitychange", handler);
        });
        await new Promise((resolve) => setTimeout(resolve, 300));
      }
      const acgLink = BahaPageAdapter.getAcgLink();
      if (!acgLink) {
        return;
      }
      const queryPart = acgLink.split("?")[1] ?? "";
      const bahaSn = new URLSearchParams(queryPart).get("s");
      this.session.bahaSn.value = bahaSn;
      const bahaId = bahaSn ? parseInt(bahaSn, 10) : NaN;
      if (!this.session.bahaData.value) {
        this.session.bahaData.value = await this.bahamut.fetchBahaData(acgLink);
      }
      if (requestId !== this.session.currentRequestId) {
        return;
      }
      let pageEpisodes = BahaPageAdapter.getEpisodeList();
      if (pageEpisodes.length === 0) {
        await BahaPageAdapter.waitForElement(
          `${CONSTANTS.SELECTORS.BAHA.PAGE.seasonList} a[href*="sn="]`,
          2e3
        );
        if (requestId !== this.session.currentRequestId) {
          return;
        }
        pageEpisodes = BahaPageAdapter.getEpisodeList();
      }
      this.session.pageEpisodes.value = pageEpisodes;
      const urlSn = this.session.currentUrlSn.value;
      const currentSn = urlSn ? parseInt(urlSn, 10) : NaN;
      if (Number.isFinite(bahaId) && bahaId > 0) {
        migrateLegacyBahaKey(
          bahaId,
          pageEpisodes,
          this.storage,
          this.repo,
          Number.isFinite(currentSn) ? currentSn : null
        );
      }
      try {
        await this.repo.fetchRemoteDb(false);
      } catch (e2) {
        Log.warn("Remote mapping DB fetch failed (using local/cache):", e2);
      }
      if (requestId !== this.session.currentRequestId) {
        return;
      }
      if (Number.isFinite(bahaId) && bahaId > 0 && Number.isFinite(currentSn) && currentSn > 0) {
        const currentEpisodeItem = pageEpisodes.find((ep) => ep.sn === currentSn) ?? null;
        const resolution = await resolveMapping(
          {
            bahaId,
            currentSn,
            pageEpisodes,
            currentEpisodeItem,
            getSequelChain: (baseId) => this.anilist.getSequelChain(baseId)
          },
          this.repo
        );
        if (requestId !== this.session.currentRequestId) {
          return;
        }
        this.session.mappingResolution.value = resolution;
        const bahaEntries = this.repo.getEntriesByBahaId(bahaId).map((item) => item.entry);
        const rules = entriesToSeriesRules(bahaEntries, pageEpisodes);
        this.session.rules.value = rules;
        if (resolution.status === "SKIPPED") {
          this.session.stopSync.value = true;
          const active = rules.find((r2) => r2.aniId === resolution.aniListId) ?? entryToFallbackRule(resolution.entry, pageEpisodes);
          this.session.activeRule.value = active;
          if (this.settings.token.value) {
            await this.credits.loadMediaDetailsForRule(active.aniId, resolution.entry);
          }
        } else if (resolution.status === "MAPPED") {
          const active = rules.find((r2) => r2.aniId === resolution.aniListId) ?? entryToFallbackRule(resolution.entry, pageEpisodes);
          this.session.activeRule.value = active;
          if (this.settings.token.value) {
            await this.credits.loadMediaDetailsForRule(resolution.aniListId, resolution.entry);
          }
        } else if (resolution.status === "UNMAPPED_SKIP_CANDIDATE") {
          this.session.stopSync.value = true;
          const active = rules.find((r2) => r2.aniId === resolution.aniListId) ?? entryToFallbackRule(resolution.entry, pageEpisodes);
          this.session.activeRule.value = active;
          if (this.settings.token.value) {
            await this.credits.loadMediaDetailsForRule(resolution.aniListId, resolution.entry);
          }
        } else {
          this.session.activeRule.value = null;
          this.session.userStatus.value = null;
          if (this.settings.token.value) {
            await this.binding.tryAutoBind();
          }
        }
      } else {
        this.session.rules.value = [];
        this.session.activeRule.value = null;
        this.session.mappingResolution.value = null;
      }
      if (requestId !== this.session.currentRequestId) {
        return;
      }
      this.sync.updateNavStatus();
      if (this.settings.syncSettings.value.showInlineInfo && this.session.activeRule.value) {
        void this.credits.getShowCreditsForActiveRule();
      }
    }
    async startVideoHunt() {
      if (this.session.isHunting.value) {
        return;
      }
      this.session.isHunting.value = true;
      if (this.session.rules.value.length > 0) {
        this.session.navStatus.value = { type: CONSTANTS.STATUS.SYNCING, message: "搜尋播放器..." };
      }
      this.settings.reloadFromStorage();
      const video = await BahaPageAdapter.waitForElement(
        CONSTANTS.SELECTORS.BAHA.PAGE.videoElement,
        12e4
      );
      if (video) {
        const currentSn = this.session.currentUrlSn.value ?? "";
        if (video.dataset.alHooked !== currentSn) {
          video.dataset.alHooked = currentSn;
          video.addEventListener("timeupdate", this.boundTimeUpdate);
          this.session.isHunting.value = false;
          if (this.session.rules.value.length > 0) {
            this.sync.updateNavStatus();
          }
        }
      } else {
        this.session.isHunting.value = false;
        Log.warn("Video player search timeout");
      }
    }
    handleTimeUpdate(e2) {
      var _a;
      if (this.session.hasSynced.value || this.session.stopSync.value) {
        return;
      }
      const status = (_a = this.session.mappingResolution.value) == null ? void 0 : _a.status;
      if (status === "SKIPPED" || status === "UNMAPPED_SKIP_CANDIDATE") {
        return;
      }
      const now = Date.now();
      if (now - this.lastTimeUpdate < 1e3) {
        return;
      }
      this.lastTimeUpdate = now;
      const video = e2.target;
      if (!video) {
        return;
      }
      const playerContainer = video.closest(".video-js");
      const isAdClass = Boolean(playerContainer == null ? void 0 : playerContainer.classList.contains("vjs-ad-playing"));
      const isTooShort = !video.duration || video.duration < 90;
      if (isAdClass || isTooShort) {
        Log.info("Skipping: Ad detected or video too short.");
        return;
      }
      const { syncMode, customSec, customPct } = this.settings.syncSettings.value;
      if (syncMode === CONSTANTS.SYNC_MODES.PAUSED.value) {
        return;
      }
      let shouldSync = false;
      if (syncMode === CONSTANTS.SYNC_MODES.INSTANT.value) {
        shouldSync = video.currentTime > 5;
      } else if (syncMode === CONSTANTS.SYNC_MODES.TWO_MIN.value) {
        shouldSync = video.currentTime > 120;
      } else if (syncMode === CONSTANTS.SYNC_MODES.EIGHTY_PCT.value) {
        shouldSync = video.duration > 0 && video.currentTime / video.duration > 0.8;
      } else if (syncMode === CONSTANTS.SYNC_MODES.CUSTOM_SEC.value) {
        shouldSync = video.currentTime > customSec;
      } else if (syncMode === CONSTANTS.SYNC_MODES.CUSTOM_PCT.value) {
        shouldSync = video.duration > 0 && video.currentTime / video.duration > customPct / 100;
      }
      if (shouldSync) {
        this.session.hasSynced.value = true;
        void this.sync.syncProgress();
      }
    }
  }
  var i = Symbol.for("preact-signals");
  function t() {
    if (!(e > 1)) {
      var i2, t2 = false;
      !(function() {
        var i3 = c;
        c = void 0;
        while (void 0 !== i3) {
          var t3 = i3.S;
          if (t3.v === i3.v) {
            for (var n3 = t3.t; void 0 !== n3; n3 = n3.x) if (n3.i === i3.i) n3.i = t3.i;
          }
          i3 = i3.o;
        }
      })();
      while (void 0 !== v) {
        var n2 = v;
        v = void 0;
        h++;
        while (void 0 !== n2) {
          var r2 = n2.u;
          n2.u = void 0;
          n2.f &= -3;
          if (!(8 & n2.f) && w$1(n2)) try {
            n2.c();
          } catch (n3) {
            if (!t2) {
              i2 = n3;
              t2 = true;
            }
          }
          n2 = r2;
        }
      }
      h = 0;
      e--;
      if (t2) throw i2;
    } else e--;
  }
  function n(i2) {
    if (e > 0) return i2();
    u = ++s;
    e++;
    try {
      return i2();
    } finally {
      t();
    }
  }
  var r, o = void 0;
  function f(i2) {
    var t2 = o, n2 = r;
    o = void 0;
    r = void 0;
    try {
      return i2();
    } finally {
      o = t2;
      r = n2;
    }
  }
  var v = void 0, e = 0, h = 0, s = 0, u = 0, c = void 0, a = 0;
  function d(i2) {
    if (void 0 !== o) {
      var t2 = i2.n;
      if (void 0 === t2 || t2.t !== o) {
        t2 = { i: 0, S: i2, p: o.s, n: void 0, t: o, e: void 0, x: void 0, r: t2 };
        if (void 0 !== o.s) o.s.n = t2;
        o.s = t2;
        i2.n = t2;
        if (32 & o.f) i2.S(t2);
        return t2;
      } else if (-1 === t2.i) {
        t2.i = 0;
        if (void 0 !== t2.n) {
          t2.n.p = t2.p;
          if (void 0 !== t2.p) t2.p.n = t2.n;
          t2.p = o.s;
          t2.n = void 0;
          o.s.n = t2;
          o.s = t2;
        }
        return t2;
      }
    }
  }
  function l(i2, t2) {
    this.v = i2;
    this.i = 0;
    this.n = void 0;
    this.t = void 0;
    this.l = 0;
    this.W = null == t2 ? void 0 : t2.watched;
    this.Z = null == t2 ? void 0 : t2.unwatched;
    this.name = null == t2 ? void 0 : t2.name;
  }
  l.prototype.brand = i;
  l.prototype.h = function() {
    return true;
  };
  l.prototype.S = function(i2) {
    var t2 = this, n2 = this.t;
    if (n2 !== i2 && void 0 === i2.e) {
      i2.x = n2;
      this.t = i2;
      if (void 0 !== n2) n2.e = i2;
      else f(function() {
        var i3;
        null == (i3 = t2.W) || i3.call(t2);
      });
    }
  };
  l.prototype.U = function(i2) {
    var t2 = this;
    if (void 0 !== this.t) {
      var n2 = i2.e, r2 = i2.x;
      if (void 0 !== n2) {
        n2.x = r2;
        i2.e = void 0;
      }
      if (void 0 !== r2) {
        r2.e = n2;
        i2.x = void 0;
      }
      if (i2 === this.t) {
        this.t = r2;
        if (void 0 === r2) f(function() {
          var i3;
          null == (i3 = t2.Z) || i3.call(t2);
        });
      }
    }
  };
  l.prototype.subscribe = function(i2) {
    var t2 = this;
    return x(function() {
      var n2 = t2.value;
      f(function() {
        return i2(n2);
      });
    }, { name: "sub" });
  };
  l.prototype.valueOf = function() {
    return this.value;
  };
  l.prototype.toString = function() {
    return this.value + "";
  };
  l.prototype.toJSON = function() {
    return this.value;
  };
  l.prototype.peek = function() {
    var i2 = this;
    return f(function() {
      return i2.value;
    });
  };
  Object.defineProperty(l.prototype, "value", { get: function() {
    var i2 = d(this);
    if (void 0 !== i2) i2.i = this.i;
    return this.v;
  }, set: function(i2) {
    if (i2 !== this.v) {
      if (h > 100) throw new Error("Cycle detected");
      !(function(i3) {
        if (0 !== e && 0 === h) {
          if (i3.l !== u) {
            i3.l = u;
            c = { S: i3, v: i3.v, i: i3.i, o: c };
          }
        }
      })(this);
      this.v = i2;
      this.i++;
      a++;
      e++;
      try {
        for (var n2 = this.t; void 0 !== n2; n2 = n2.x) n2.t.N();
      } finally {
        t();
      }
    }
  } });
  function y(i2, t2) {
    return new l(i2, t2);
  }
  function w$1(i2) {
    for (var t2 = i2.s; void 0 !== t2; t2 = t2.n) if (t2.S.i !== t2.i || !t2.S.h() || t2.S.i !== t2.i) return true;
    return false;
  }
  function b$1(i2) {
    for (var t2 = i2.s; void 0 !== t2; t2 = t2.n) {
      var n2 = t2.S.n;
      if (void 0 !== n2) t2.r = n2;
      t2.S.n = t2;
      t2.i = -1;
      if (void 0 === t2.n) {
        i2.s = t2;
        break;
      }
    }
  }
  function _$1(i2) {
    var t2 = i2.s, n2 = void 0;
    while (void 0 !== t2) {
      var r2 = t2.p;
      if (-1 === t2.i) {
        t2.S.U(t2);
        if (void 0 !== r2) r2.n = t2.n;
        if (void 0 !== t2.n) t2.n.p = r2;
      } else n2 = t2;
      t2.S.n = t2.r;
      if (void 0 !== t2.r) t2.r = void 0;
      t2 = r2;
    }
    i2.s = n2;
  }
  function j$1(i2, t2) {
    l.call(this, void 0, t2);
    this.x = i2;
    this.s = void 0;
    this.g = a - 1;
    this.f = 4;
  }
  j$1.prototype = new l();
  j$1.prototype.h = function() {
    this.f &= -3;
    if (1 & this.f) return false;
    if (32 == (36 & this.f)) return true;
    this.f &= -5;
    if (this.g === a) return true;
    this.g = a;
    this.f |= 1;
    if (this.i > 0 && !w$1(this)) {
      this.f &= -2;
      return true;
    }
    var i2 = o;
    try {
      b$1(this);
      o = this;
      var t2 = this.x();
      if (16 & this.f || this.v !== t2 || 0 === this.i) {
        this.v = t2;
        this.f &= -17;
        this.i++;
      }
    } catch (i3) {
      this.v = i3;
      this.f |= 16;
      this.i++;
    }
    o = i2;
    _$1(this);
    this.f &= -2;
    return true;
  };
  j$1.prototype.S = function(i2) {
    if (void 0 === this.t) {
      this.f |= 36;
      for (var t2 = this.s; void 0 !== t2; t2 = t2.n) t2.S.S(t2);
    }
    l.prototype.S.call(this, i2);
  };
  j$1.prototype.U = function(i2) {
    if (void 0 !== this.t) {
      l.prototype.U.call(this, i2);
      if (void 0 === this.t) {
        this.f &= -33;
        for (var t2 = this.s; void 0 !== t2; t2 = t2.n) t2.S.U(t2);
      }
    }
  };
  j$1.prototype.N = function() {
    if (!(2 & this.f)) {
      this.f |= 6;
      for (var i2 = this.t; void 0 !== i2; i2 = i2.x) i2.t.N();
    }
  };
  Object.defineProperty(j$1.prototype, "value", { get: function() {
    if (1 & this.f) throw new Error("Cycle detected");
    var i2 = d(this);
    this.h();
    if (void 0 !== i2) i2.i = this.i;
    if (16 & this.f) throw this.v;
    return this.v;
  } });
  function p(i2, t2) {
    return new j$1(i2, t2);
  }
  function O(i2) {
    var n2 = i2.j;
    i2.j = void 0;
    if ("function" == typeof n2) {
      e++;
      var r2 = o;
      o = void 0;
      try {
        n2();
      } catch (t2) {
        i2.x = void 0;
        i2.f &= -2;
        i2.f |= 8;
        m$1(i2);
        throw t2;
      } finally {
        o = r2;
        t();
      }
    }
  }
  function m$1(i2) {
    for (var t2 = i2.s; void 0 !== t2; t2 = t2.n) t2.S.U(t2);
    i2.s = void 0;
    O(i2);
  }
  function g(i2) {
    if (o !== this) throw new Error("Out-of-order effect");
    _$1(this);
    o = i2;
    this.f &= -2;
    try {
      if (8 & this.f) m$1(this);
    } finally {
      t();
    }
  }
  function S$1(i2, t2) {
    this.x = i2;
    this.j = void 0;
    this.s = void 0;
    this.u = void 0;
    this.f = 32;
    this.name = null == t2 ? void 0 : t2.name;
    if (r) r.push(this);
  }
  S$1.prototype.c = function() {
    var i2 = this.S();
    try {
      if (8 & this.f) return;
      if (void 0 === this.x) return;
      var t2 = this.x();
      if ("function" == typeof t2) this.j = t2;
    } finally {
      i2();
    }
  };
  S$1.prototype.S = function() {
    if (1 & this.f) throw new Error("Cycle detected");
    this.f |= 1;
    this.f &= -9;
    O(this);
    b$1(this);
    e++;
    var i2 = o;
    o = this;
    return g.bind(this, i2);
  };
  S$1.prototype.N = function() {
    if (!(2 & this.f)) {
      this.f |= 2;
      this.u = v;
      v = this;
    }
  };
  S$1.prototype.d = function() {
    this.x = void 0;
    this.f |= 8;
    if (!(1 & this.f)) m$1(this);
  };
  S$1.prototype.dispose = function() {
    this.d();
  };
  function x(i2, t2) {
    var n2 = new S$1(i2, t2);
    try {
      n2.c();
    } catch (i3) {
      n2.d();
      throw i3;
    }
    var r2 = n2.d.bind(n2);
    r2[Symbol.dispose] = r2;
    return r2;
  }
  var m, _, b = "undefined" != typeof window && !!window.__PREACT_SIGNALS_DEVTOOLS__, w = [];
  x(function() {
    m = this.N;
  })();
  function k(n2, i2) {
    l$2[n2] = i2.bind(null, l$2[n2] || function() {
    });
  }
  function A(n2) {
    if (_) {
      var i2 = _;
      _ = void 0;
      i2();
    }
    _ = n2 && n2.S();
  }
  function q(n2) {
    var i2 = this, r2 = n2.data, t2 = useSignal(r2);
    t2.name = "ReactiveDom";
    t2.value = r2;
    var e2 = T(function() {
      var n3 = i2, r3 = i2.__v;
      while (r3 = r3.__) if (r3.__c) {
        r3.__c.__$f |= 4;
        break;
      }
      var f2 = p(function() {
        var n4 = t2.value.value;
        return 0 === n4 ? 0 : true === n4 ? "" : n4 || "";
      }), e3 = p(function() {
        return !Array.isArray(f2.value) && !t$2(f2.value);
      }), u3 = x(function() {
        this.N = C;
        if (e3.value) {
          var i3 = f2.value;
          if (n3.__v && n3.__v.__e && 3 === n3.__v.__e.nodeType) n3.__v.__e.data = i3;
        }
      }), a3 = i2.__$u.d;
      i2.__$u.d = function() {
        u3();
        a3.call(this);
      };
      return [e3, f2];
    }, []), u2 = e2[0], a2 = e2[1];
    return u2.value ? a2.peek() : a2.value;
  }
  q.displayName = "ReactiveTextNode";
  Object.defineProperties(l.prototype, { constructor: { configurable: true, value: k$2(S$2, null).constructor }, type: { configurable: true, value: q }, props: { configurable: true, get: function() {
    var n2 = this;
    return { data: { get value() {
      return n2.value;
    } } };
  } }, __b: { configurable: true, value: 1 } });
  k("__b", function(n2, i2) {
    A();
    if ("string" == typeof i2.type) {
      var r2, t2 = i2.props;
      for (var o2 in t2) if ("children" !== o2) {
        var f2 = t2[o2];
        if (f2 instanceof l) {
          if (!r2) i2.__np = r2 = {};
          r2[o2] = f2;
          t2[o2] = f2.peek();
        }
      }
    }
    n2(i2);
  });
  k("__r", function(n2, r2) {
    n2(r2);
    if (r2.type !== S$2) {
      A();
      var t2, o2 = r2.__c;
      if (o2) {
        o2.__$f &= -2;
        if (void 0 === (t2 = o2.__$u)) o2.__$u = t2 = (function(n3, i2) {
          var r3;
          x(function() {
            r3 = this;
          }, { name: i2 });
          r3.c = n3;
          return r3;
        })(/* @__PURE__ */ (function(n3) {
          return function() {
            var i2;
            if (b) null == (i2 = this.y) || i2.call(this);
            n3.__$f |= 1;
            n3.setState({});
          };
        })(o2), "function" == typeof r2.type ? r2.type.displayName || r2.type.name : "");
      }
      A(t2);
    }
  });
  k("__e", function(n2, i2, r2, t2) {
    A();
    n2(i2, r2, t2);
  });
  k("diffed", function(n2, i2) {
    A();
    var r2;
    if ("string" == typeof i2.type && (r2 = i2.__e)) {
      var t2 = i2.__np, o2 = i2.props, f2 = r2.U;
      if (f2) for (var e2 in f2) {
        var u2 = f2[e2];
        if (!(void 0 === u2 || t2 && e2 in t2)) {
          u2.d();
          f2[e2] = void 0;
        }
      }
      if (t2) {
        if (!f2) {
          f2 = {};
          r2.U = f2;
        }
        for (var a2 in t2) {
          var c2 = f2[a2], v2 = t2[a2];
          if (void 0 === c2) {
            c2 = S(r2, a2, v2, o2);
            f2[a2] = c2;
          } else c2.o(v2, o2);
        }
      }
    }
    n2(i2);
  });
  function S(n2, i2, r2, t2) {
    var o2 = i2 in n2 && void 0 === n2.ownerSVGElement, f2 = y(r2);
    return { o: function(n3, i3) {
      f2.value = n3;
      t2 = i3;
    }, d: x(function() {
      this.N = C;
      var r3 = f2.value.value;
      if (t2[i2] !== r3) {
        t2[i2] = r3;
        if (o2) n2[i2] = r3;
        else if (null != r3 && (false !== r3 || "-" === i2[4])) n2.setAttribute(i2, r3);
        else n2.removeAttribute(i2);
      }
    }) };
  }
  k("unmount", function(n2, i2) {
    if ("string" == typeof i2.type) {
      var r2 = i2.__e;
      if (r2) {
        var t2 = r2.U;
        if (t2) {
          r2.U = void 0;
          for (var o2 in t2) {
            var f2 = t2[o2];
            if (f2) f2.d();
          }
        }
      }
      var e2 = i2.__np;
      if (e2) {
        var u2 = i2.props;
        for (var a2 in e2) u2[a2] = e2[a2];
      }
      i2.__np = void 0;
    } else {
      var c2 = i2.__c;
      if (c2) {
        c2.__$f |= 8;
        var v2 = c2.__$u;
        if (v2) {
          c2.__$u = void 0;
          v2.d();
        }
        var s2 = c2.__$m;
        if (s2) {
          c2.__$m = void 0;
          var l2;
          while (l2 = s2.pop()) if (l2[Symbol.dispose]) l2[Symbol.dispose]();
        }
      }
    }
    n2(i2);
  });
  k("__k", function(n2) {
    return f(n2);
  });
  k("__h", function(n2, i2, r2, t2) {
    if (t2 < 3) i2.__$f |= 2;
    n2(i2, r2, t2);
  });
  C$2.prototype.shouldComponentUpdate = function(n2, i2) {
    if (this.__R) return true;
    var r2 = this.__$u, t2 = r2 && void 0 !== r2.s;
    for (var o2 in i2) return true;
    if (this.__f || "boolean" == typeof this.u && true === this.u) {
      var f2 = 2 & this.__$f;
      if (!(t2 || f2 || 4 & this.__$f)) return true;
      if (1 & this.__$f) return true;
    } else {
      if (!(t2 || 4 & this.__$f)) return true;
      if (3 & this.__$f) return true;
    }
    for (var e2 in n2) if ("__source" !== e2 && n2[e2] !== this.props[e2]) return true;
    for (var u2 in this.props) if (!(u2 in n2)) return true;
    return false;
  };
  function useSignal(n2, i2) {
    return T(function() {
      return y(n2, i2);
    }, []);
  }
  var F = function(n2) {
    queueMicrotask(function() {
      queueMicrotask(n2);
    });
  };
  function j() {
    n(function() {
      var n2;
      while (n2 = w.shift()) m.call(n2);
    });
  }
  function C() {
    if (1 === w.push(this)) (l$2.requestAnimationFrame || F)(j);
  }
  class SessionStore {
    constructor() {
      __publicField(this, "bahaSn", y(null));
      __publicField(this, "currentUrlSn", y(null));
      __publicField(this, "bahaData", y(null));
      __publicField(this, "rules", y([]));
      __publicField(this, "activeRule", y(null));
      __publicField(this, "mappingResolution", y(null));
      __publicField(this, "pageEpisodes", y([]));
      __publicField(this, "candidate", y(null));
      __publicField(this, "userStatus", y(null));
      __publicField(this, "navStatus", y({ type: CONSTANTS.STATUS.STANDBY }));
      __publicField(this, "hasSynced", y(false));
      __publicField(this, "isHunting", y(false));
      __publicField(this, "stopSync", y(false));
      __publicField(this, "isMaintenance", y(false));
      __publicField(this, "pendingSyoboiRetry", y(false));
      __publicField(this, "tokenErrorCount", y(0));
      __publicField(this, "cachedViewer", y(null));
      __publicField(this, "cachedMediaInfo", y(null));
      __publicField(this, "cachedSeriesChain", y(null));
      __publicField(this, "cachedSeriesBaseId", y(null));
      __publicField(this, "cachedCreditsData", y(null));
      __publicField(this, "currentRequestId", 0);
    }
    resetForNewEpisode() {
      this.hasSynced.value = false;
      this.isHunting.value = false;
      this.stopSync.value = false;
      this.tokenErrorCount.value = 0;
      this.mappingResolution.value = null;
      this.pendingSyoboiRetry.value = false;
    }
    updateLocalStatus(targetId, newStatusEntry) {
      this.userStatus.value = newStatusEntry;
      const cached = this.cachedMediaInfo.value;
      if (cached && cached.id === targetId) {
        this.cachedMediaInfo.value = {
          ...cached,
          mediaListEntry: newStatusEntry
        };
      }
    }
  }
  const SyncModeSchema = /* @__PURE__ */ picklist([
    "instant",
    "2min",
    "80pct",
    "custom_sec",
    "custom_pct",
    "paused"
  ]);
  const OverrideModeSchema = /* @__PURE__ */ picklist(["protect", "prompt", "always"]);
  class SettingsStore {
    constructor(storage) {
      __publicField(this, "token");
      __publicField(this, "syncSettings");
      __publicField(this, "showAllSeries");
      this.storage = storage;
      this.token = y(storage.get(CONSTANTS.KEYS.TOKEN, CONSTANTS.DEFAULTS.TOKEN));
      this.showAllSeries = y(storage.get(CONSTANTS.KEYS.SHOW_ALL_SERIES, false));
      this.syncSettings = y({
        syncMode: storage.getValidated(
          CONSTANTS.KEYS.SYNC_MODE,
          SyncModeSchema,
          CONSTANTS.DEFAULTS.SYNC_MODE
        ),
        customSec: storage.getValidated(
          CONSTANTS.KEYS.CUSTOM_SEC,
          /* @__PURE__ */ pipe(/* @__PURE__ */ number(), /* @__PURE__ */ finite(), /* @__PURE__ */ minValue(1)),
          CONSTANTS.DEFAULTS.CUSTOM_SEC
        ),
        customPct: storage.getValidated(
          CONSTANTS.KEYS.CUSTOM_PCT,
          /* @__PURE__ */ pipe(/* @__PURE__ */ number(), /* @__PURE__ */ finite(), /* @__PURE__ */ minValue(1), /* @__PURE__ */ maxValue(100)),
          CONSTANTS.DEFAULTS.CUSTOM_PCT
        ),
        overrideMode: storage.getValidated(
          CONSTANTS.KEYS.OVERRIDE_MODE,
          OverrideModeSchema,
          CONSTANTS.DEFAULTS.OVERRIDE_MODE
        ),
        showInlineInfo: storage.getValidated(
          CONSTANTS.KEYS.SHOW_INLINE_INFO,
          /* @__PURE__ */ boolean(),
          CONSTANTS.DEFAULTS.SHOW_INLINE_INFO
        ),
        mappingDbUrl: this.readMappingDbUrl()
      });
    }
    readMappingDbUrl() {
      const stored = this.storage.getValidated(
        CONSTANTS.KEYS.MAPPING_DB_URL,
        /* @__PURE__ */ string(),
        CONSTANTS.DEFAULTS.MAPPING_DB_URL
      );
      return stored.trim() || CONSTANTS.DEFAULTS.MAPPING_DB_URL;
    }
    setToken(token) {
      const trimmed = token.trim();
      this.token.value = trimmed;
      if (trimmed) {
        this.storage.set(CONSTANTS.KEYS.TOKEN, trimmed);
      } else {
        this.storage.delete(CONSTANTS.KEYS.TOKEN);
      }
    }
    setSyncMode(mode) {
      this.syncSettings.value = { ...this.syncSettings.value, syncMode: mode };
      this.storage.set(CONSTANTS.KEYS.SYNC_MODE, mode);
    }
    setCustomSec(sec) {
      const valid = Math.max(1, Math.round(sec));
      this.syncSettings.value = { ...this.syncSettings.value, customSec: valid };
      this.storage.set(CONSTANTS.KEYS.CUSTOM_SEC, valid);
    }
    setCustomPct(pct) {
      const valid = Math.min(100, Math.max(1, Math.round(pct)));
      this.syncSettings.value = { ...this.syncSettings.value, customPct: valid };
      this.storage.set(CONSTANTS.KEYS.CUSTOM_PCT, valid);
    }
    setOverrideMode(mode) {
      this.syncSettings.value = { ...this.syncSettings.value, overrideMode: mode };
      this.storage.set(CONSTANTS.KEYS.OVERRIDE_MODE, mode);
    }
    setShowInlineInfo(show) {
      this.syncSettings.value = { ...this.syncSettings.value, showInlineInfo: show };
      this.storage.set(CONSTANTS.KEYS.SHOW_INLINE_INFO, show);
    }
    setMappingDbUrl(url) {
      const resolved = url.trim() || CONSTANTS.DEFAULTS.MAPPING_DB_URL;
      this.syncSettings.value = { ...this.syncSettings.value, mappingDbUrl: resolved };
      this.storage.set(CONSTANTS.KEYS.MAPPING_DB_URL, resolved);
    }
    resetMappingDbUrl() {
      const defaultUrl = CONSTANTS.DEFAULTS.MAPPING_DB_URL;
      this.syncSettings.value = { ...this.syncSettings.value, mappingDbUrl: defaultUrl };
      this.storage.set(CONSTANTS.KEYS.MAPPING_DB_URL, defaultUrl);
      return defaultUrl;
    }
    setShowAllSeries(show) {
      this.showAllSeries.value = show;
      this.storage.set(CONSTANTS.KEYS.SHOW_ALL_SERIES, show);
    }
    reloadFromStorage() {
      this.syncSettings.value = {
        ...this.syncSettings.value,
        syncMode: this.storage.getValidated(
          CONSTANTS.KEYS.SYNC_MODE,
          SyncModeSchema,
          CONSTANTS.DEFAULTS.SYNC_MODE
        ),
        customSec: this.storage.getValidated(
          CONSTANTS.KEYS.CUSTOM_SEC,
          /* @__PURE__ */ pipe(/* @__PURE__ */ number(), /* @__PURE__ */ finite(), /* @__PURE__ */ minValue(1)),
          CONSTANTS.DEFAULTS.CUSTOM_SEC
        ),
        customPct: this.storage.getValidated(
          CONSTANTS.KEYS.CUSTOM_PCT,
          /* @__PURE__ */ pipe(/* @__PURE__ */ number(), /* @__PURE__ */ finite(), /* @__PURE__ */ minValue(1), /* @__PURE__ */ maxValue(100)),
          CONSTANTS.DEFAULTS.CUSTOM_PCT
        ),
        overrideMode: this.storage.getValidated(
          CONSTANTS.KEYS.OVERRIDE_MODE,
          OverrideModeSchema,
          CONSTANTS.DEFAULTS.OVERRIDE_MODE
        ),
        showInlineInfo: this.storage.getValidated(
          CONSTANTS.KEYS.SHOW_INLINE_INFO,
          /* @__PURE__ */ boolean(),
          CONSTANTS.DEFAULTS.SHOW_INLINE_INFO
        ),
        mappingDbUrl: this.readMappingDbUrl()
      };
    }
  }
  class UiStore {
    constructor() {
      __publicField(this, "isModalOpen", y(false));
      __publicField(this, "activeTab", y("home"));
      __publicField(this, "toastMessage", y(null));
      __publicField(this, "isDarkMode", y(false));
      __publicField(this, "toastTimer", null);
    }
    openModal(tab) {
      if (tab) {
        this.activeTab.value = tab;
      }
      this.isModalOpen.value = true;
    }
    closeModal() {
      this.isModalOpen.value = false;
    }
    setTab(tab) {
      this.activeTab.value = tab;
    }
    showToast(message, durationMs = 2500) {
      if (this.toastTimer) {
        clearTimeout(this.toastTimer);
      }
      this.toastMessage.value = message;
      this.toastTimer = setTimeout(() => {
        this.toastMessage.value = null;
        this.toastTimer = null;
      }, durationMs);
    }
  }
  function CreditsSection({
    data,
    isInline = false,
    onRetrySyoboi
  }) {
    const { creditsData, wikiMap, syoboiChallenge } = data;
    const castList = creditsData.cast || [];
    const songList = creditsData.song || [];
    const sources = creditsData.sources || [];
    const layoutClass = isInline ? "al-info-split-layout" : "al-flex al-flex-col al-gap-3";
    return /* @__PURE__ */ u$2("div", { id: "al-syoboi-info-container", class: isInline ? "al-inline-card" : "al-p-4", children: [
      (syoboiChallenge == null ? void 0 : syoboiChallenge.blocked) && /* @__PURE__ */ u$2("div", { class: "al-notice-warn al-mb-3 al-flex al-items-center al-justify-between al-gap-2 al-flex-wrap", children: [
        /* @__PURE__ */ u$2("span", { children: "⚠️ Syoboi 觸發 Cloudflare 人機驗證，目前暫時顯示備援資料（驗證完成後切回本頁將自動更新）。" }),
        /* @__PURE__ */ u$2("div", { class: "al-flex al-gap-2 al-shrink-0", children: [
          /* @__PURE__ */ u$2(
            "a",
            {
              href: syoboiChallenge.url,
              target: "_blank",
              rel: "noopener noreferrer",
              class: "al-btn al-btn-outline al-btn-sm",
              children: "前往 Syoboi 完成驗證"
            }
          ),
          onRetrySyoboi && /* @__PURE__ */ u$2(
            "button",
            {
              type: "button",
              id: "btn-retry-syoboi",
              class: "al-btn al-btn-primary al-btn-sm",
              onClick: onRetrySyoboi,
              children: "🔄 重新讀取 Syoboi"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ u$2("div", { class: layoutClass, children: [
        /* @__PURE__ */ u$2("div", { class: "al-card", children: [
          /* @__PURE__ */ u$2("div", { class: "al-info-title", children: "👥 聲優名單 (CV)" }),
          /* @__PURE__ */ u$2("div", { class: "al-info-scroll", children: castList.length === 0 ? /* @__PURE__ */ u$2("div", { class: "al-text-sub al-text-sm", children: "無 CAST 資料" }) : castList.map((c2, idx) => {
            const wikiInfo = wikiMap[c2.cv];
            const wikiUrl = (wikiInfo == null ? void 0 : wikiInfo.url) ?? `https://www.google.com/search?q=${encodeURIComponent(c2.cv)}`;
            const wikiLabel = (wikiInfo == null ? void 0 : wikiInfo.label) ?? "Google";
            return /* @__PURE__ */ u$2("div", { class: "al-info-row", children: [
              /* @__PURE__ */ u$2(
                "div",
                {
                  style: {
                    minWidth: 0,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap"
                  },
                  children: [
                    /* @__PURE__ */ u$2("span", { class: "al-font-bold", children: c2.char }),
                    /* @__PURE__ */ u$2("span", { class: "al-text-sub al-ml-1", children: [
                      "CV: ",
                      c2.cv
                    ] })
                  ]
                }
              ),
              /* @__PURE__ */ u$2(
                "a",
                {
                  href: wikiUrl,
                  target: "_blank",
                  rel: "noopener noreferrer",
                  class: "al-link al-text-xs al-shrink-0",
                  children: [
                    "🔗 ",
                    wikiLabel
                  ]
                }
              )
            ] }, `${c2.char}-${c2.cv}-${idx}`);
          }) })
        ] }),
        /* @__PURE__ */ u$2("div", { class: "al-card", children: [
          /* @__PURE__ */ u$2("div", { class: "al-info-title", children: "🎵 主題曲 (OP / ED / 插入曲)" }),
          /* @__PURE__ */ u$2("div", { class: "al-info-scroll", children: songList.length === 0 ? /* @__PURE__ */ u$2("div", { class: "al-text-sub al-text-sm", children: "無主題曲資料" }) : songList.map((s2, idx) => {
            const searchQuery = `${s2.title} ${s2.singer !== "-" ? s2.singer : ""}`.trim();
            const encodedQuery = encodeURIComponent(searchQuery);
            return /* @__PURE__ */ u$2("div", { class: "al-info-row", children: [
              /* @__PURE__ */ u$2(
                "div",
                {
                  style: {
                    minWidth: 0,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap"
                  },
                  children: [
                    /* @__PURE__ */ u$2(
                      "span",
                      {
                        class: `al-tag al-mr-1 ${s2.type === "OP" ? "info" : s2.type === "ED" ? "warn" : "default"}`,
                        children: s2.type
                      }
                    ),
                    /* @__PURE__ */ u$2("span", { class: "al-font-bold", children: [
                      "「",
                      s2.title,
                      "」"
                    ] }),
                    /* @__PURE__ */ u$2("span", { class: "al-text-sub", children: [
                      " / ",
                      s2.singer
                    ] })
                  ]
                }
              ),
              /* @__PURE__ */ u$2("div", { class: "al-flex al-gap-2 al-shrink-0", children: [
                /* @__PURE__ */ u$2(
                  "a",
                  {
                    href: `https://music.youtube.com/search?q=${encodedQuery}`,
                    target: "_blank",
                    rel: "noopener noreferrer",
                    class: "al-link al-text-xs",
                    children: "🎧 YT Music"
                  }
                ),
                /* @__PURE__ */ u$2(
                  "a",
                  {
                    href: `https://open.spotify.com/search/${encodedQuery}`,
                    target: "_blank",
                    rel: "noopener noreferrer",
                    class: "al-link al-text-xs",
                    children: "🎧 Spotify"
                  }
                )
              ] })
            ] }, `${s2.type}-${s2.title}-${idx}`);
          }) })
        ] })
      ] }),
      sources.length > 0 && /* @__PURE__ */ u$2("div", { class: "al-text-xs al-text-sub al-mt-2", style: { textAlign: "right" }, children: [
        "資料來源：",
        sources.map((url, i2) => /* @__PURE__ */ u$2("span", { children: [
          i2 > 0 && /* @__PURE__ */ u$2("span", { style: { opacity: 0.4 }, children: " | " }),
          /* @__PURE__ */ u$2("a", { href: url, target: "_blank", rel: "noopener noreferrer", class: "al-link", children: getSourceName(url) })
        ] }, url))
      ] })
    ] });
  }
  function InlineInfo() {
    const { session, settings, ui, credits } = useApp();
    const showInline = settings.syncSettings.value.showInlineInfo;
    const activeRule = session.activeRule.value;
    const cachedCredits = session.cachedCreditsData.value;
    const isDark = ui.isDarkMode.value;
    const [loading, setLoading] = d$1(false);
    const [localData, setLocalData] = d$1(cachedCredits);
    h$1(() => {
      setLocalData(cachedCredits);
    }, [cachedCredits]);
    const fetchCredits = async () => {
      setLoading(true);
      const res = await credits.getShowCreditsForActiveRule();
      setLocalData(res);
      setLoading(false);
    };
    h$1(() => {
      if (!showInline || !activeRule) {
        setLocalData(null);
        return;
      }
      let cancelled = false;
      setLoading(true);
      void credits.getShowCreditsForActiveRule().then((res) => {
        if (!cancelled) {
          setLocalData(res);
          setLoading(false);
        }
      });
      return () => {
        cancelled = true;
      };
    }, [showInline, activeRule == null ? void 0 : activeRule.aniId, credits]);
    if (!showInline || !activeRule) {
      return null;
    }
    return /* @__PURE__ */ u$2("div", { id: "al-inline-info", class: `al-mt-3 ${isDark ? "al-theme-dark" : ""}`, children: loading && !localData ? /* @__PURE__ */ u$2("div", { class: "al-inline-card al-p-4 al-text-sub", style: { textAlign: "center" }, children: "讀取資訊中..." }) : localData ? /* @__PURE__ */ u$2(
      CreditsSection,
      {
        data: localData,
        isInline: true,
        onRetrySyoboi: () => {
          session.cachedCreditsData.value = null;
          void fetchCredits();
        }
      }
    ) : /* @__PURE__ */ u$2("div", { class: "al-inline-card al-p-4 al-text-sub", style: { textAlign: "center" }, children: "無法載入情報" }) });
  }
  function ErrorCard({ message, isMaintenance }) {
    return /* @__PURE__ */ u$2("div", { class: "al-p-4", children: /* @__PURE__ */ u$2("div", { class: "al-card", style: { borderColor: "var(--al-danger)" }, children: [
      /* @__PURE__ */ u$2("div", { class: "al-text-danger al-font-bold al-mb-1", children: "❌ 無法載入資訊" }),
      /* @__PURE__ */ u$2("div", { class: "al-text-sm al-text-sub al-mb-2", children: message }),
      isMaintenance && /* @__PURE__ */ u$2(
        "a",
        {
          href: "https://discord.com/invite/anilist",
          target: "_blank",
          rel: "noopener noreferrer",
          class: "al-btn al-btn-primary al-btn-sm",
          children: "前往 AniList Discord ↗"
        }
      )
    ] }) });
  }
  function HomeTab() {
    const { session, settings, ui, anilist, repo, credits, binding, sync, monitor } = useApp();
    const activeRule = session.activeRule.value ?? session.rules.value[0] ?? null;
    const isMaintenance = session.isMaintenance.value;
    if (!activeRule) {
      return /* @__PURE__ */ u$2(HomeUnbound, {});
    }
    return /* @__PURE__ */ u$2(HomeBound, { rule: activeRule, isMaintenance });
    function HomeBound({
      rule,
      isMaintenance: maint
    }) {
      var _a, _b;
      const [mediaInfo, setMediaInfo] = d$1(null);
      const [loading, setLoading] = d$1(true);
      const [error, setError] = d$1(null);
      const [editId, setEditId] = d$1(String(rule.aniId));
      const [updatingStatus, setUpdatingStatus] = d$1(false);
      const loadData = async () => {
        setLoading(true);
        setError(null);
        try {
          const info = await credits.getMediaData(rule.aniId);
          session.userStatus.value = info.mediaListEntry ?? null;
          setMediaInfo(info);
          sync.updateNavStatus();
        } catch (e2) {
          setError(e2 instanceof Error ? e2.message : String(e2));
        } finally {
          setLoading(false);
        }
      };
      h$1(() => {
        setEditId(String(rule.aniId));
        void loadData();
      }, [rule.aniId]);
      if (loading) {
        return /* @__PURE__ */ u$2("div", { class: "al-p-4 al-text-sub", style: { textAlign: "center" }, children: "讀取中..." });
      }
      if (error || !mediaInfo) {
        return /* @__PURE__ */ u$2(ErrorCard, { message: error ?? "未知錯誤", isMaintenance: maint });
      }
      const statusData = mediaInfo.mediaListEntry;
      const currentStatus = (statusData == null ? void 0 : statusData.status) ?? "NOT_IN_LIST";
      const res = session.mappingResolution.value;
      const mappingSource = res && "source" in res ? res.source : ((_a = repo.getEntry(rule.aniId)) == null ? void 0 : _a.source) ?? null;
      const skipInfo = (res == null ? void 0 : res.status) === "SKIPPED" ? res.skipInfo : null;
      const isSkipCandidate = (res == null ? void 0 : res.status) === "UNMAPPED_SKIP_CANDIDATE";
      const urlSn = session.currentUrlSn.value;
      const currentSn = urlSn ? parseInt(urlSn, 10) : null;
      const isUnknownEp = BahaPageAdapter.getRawCurrentEpisode(session.pageEpisodes.value) === null;
      const handleStatusChange = async (newStatus) => {
        if (newStatus === "NOT_IN_LIST") return;
        setUpdatingStatus(true);
        try {
          const updated = await anilist.updateUserStatus(
            rule.aniId,
            newStatus
          );
          session.updateLocalStatus(rule.aniId, updated);
          setMediaInfo((prev) => prev ? { ...prev, mediaListEntry: updated } : prev);
          ui.showToast("✅ 狀態已更新");
        } catch (e2) {
          const msg = e2 instanceof Error ? e2.message : String(e2);
          ui.showToast(`❌ 更新失敗: ${msg}`);
        } finally {
          setUpdatingStatus(false);
        }
      };
      const handleSaveId = () => {
        const nid = parseInt(editId, 10);
        if (nid) {
          void binding.bindSeries(nid, "手動更新");
        }
      };
      const handleToggleSkip = async () => {
        if (!currentSn) return;
        const targetAniId = res && "aniListId" in res ? res.aniListId : rule.aniId;
        const epItem = session.pageEpisodes.value.find((e2) => e2.sn === currentSn);
        const skipPayload = epItem ? {
          bahaEp: epItem.label,
          type: epItem.isDecimal ? "SPECIAL" : "OTHER",
          ...epItem.numericEp !== null ? { displayEp: epItem.numericEp } : {},
          note: "使用者手動標記略過"
        } : void 0;
        const isNowSkipped = repo.toggleSkip(targetAniId, currentSn, skipPayload);
        ui.showToast(isNowSkipped ? "⏭️ 已標記 Skip" : "✅ 已取消 Skip");
        await monitor.loadEpisodeData();
      };
      const handleUnbind = () => {
        if (!confirm("確定要解除此作品的所有綁定嗎？")) return;
        const bahaSn = session.bahaSn.value;
        if (bahaSn) {
          const bahaId = Number(bahaSn);
          if (Number.isFinite(bahaId)) {
            repo.removeByBahaId(bahaId);
          }
          settings.setShowAllSeries(false);
        }
        session.cachedCreditsData.value = null;
        location.reload();
      };
      const handleRefresh = () => {
        session.cachedMediaInfo.value = null;
        session.cachedCreditsData.value = null;
        void loadData();
      };
      const mediaStatusText = (mediaInfo.status ? CONSTANTS.MEDIA_STATUS[mediaInfo.status] : "") || mediaInfo.status || "未知";
      const romajiTitle = mediaInfo.title.romaji || "";
      const syoboiTid = mediaInfo.syoboiTid ?? rule.syoboiTid;
      return /* @__PURE__ */ u$2("div", { class: "al-p-4 al-flex al-flex-col al-gap-3", children: [
        skipInfo ? /* @__PURE__ */ u$2("div", { class: "al-notice-warn", children: [
          "⚠️ 本集",
          skipInfo.bahaEp ? ` [${skipInfo.bahaEp}]` : "",
          " 已標記為略過同步 (",
          skipInfo.type,
          ")",
          skipInfo.note ? `（${skipInfo.note}）` : "",
          "，",
          /* @__PURE__ */ u$2("b", { children: "已暫停自動同步" }),
          "。"
        ] }) : (isUnknownEp || isSkipCandidate) && /* @__PURE__ */ u$2("div", { class: "al-notice-warn", children: [
          "⚠️ 當前集數無法判定 (如小數點集數或特別篇)，",
          /* @__PURE__ */ u$2("b", { children: "已暫停自動同步" }),
          "，但您仍可手動管理狀態或標記 Skip。"
        ] }),
        /* @__PURE__ */ u$2("div", { class: "al-flex al-justify-between al-items-center", children: [
          /* @__PURE__ */ u$2("div", { class: "al-flex al-items-center al-gap-2", children: [
            /* @__PURE__ */ u$2("span", { class: "al-text-sub al-font-bold al-text-xs", children: "目前綁定作品" }),
            mappingSource && /* @__PURE__ */ u$2(
              "span",
              {
                class: `al-tag ${mappingSource === "remote" ? "info" : mappingSource === "merged" ? "warn" : "success"}`,
                children: mappingSource === "remote" ? "遠端對照表" : mappingSource === "merged" ? "本地覆寫" : "本地紀錄"
              }
            )
          ] }),
          /* @__PURE__ */ u$2("div", { class: "al-flex al-items-center al-gap-2", children: [
            currentSn && /* @__PURE__ */ u$2(
              "button",
              {
                id: "btn-toggle-skip",
                class: `al-btn al-btn-sm ${skipInfo ? "al-btn-warn" : "al-btn-outline"}`,
                onClick: () => void handleToggleSkip(),
                children: skipInfo ? "取消 Skip" : "標記 Skip"
              }
            ),
            /* @__PURE__ */ u$2(
              "button",
              {
                id: "btn-refresh-data",
                class: "al-btn al-btn-outline al-btn-sm",
                onClick: handleRefresh,
                children: "🔄 刷新"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ u$2("div", { class: "al-card al-flex al-gap-4", children: [
          ((_b = mediaInfo.coverImage) == null ? void 0 : _b.medium) && /* @__PURE__ */ u$2(
            "a",
            {
              href: `${CONSTANTS.URLS.ANILIST_MEDIA}${rule.aniId}`,
              target: "_blank",
              rel: "noopener noreferrer",
              class: "al-shrink-0",
              children: /* @__PURE__ */ u$2("img", { src: mediaInfo.coverImage.medium, class: "al-cover al-cover-lg" })
            }
          ),
          /* @__PURE__ */ u$2("div", { class: "al-flex-1 al-flex al-flex-col al-justify-between", style: { overflow: "hidden" }, children: [
            /* @__PURE__ */ u$2("div", { children: [
              /* @__PURE__ */ u$2(
                "a",
                {
                  href: `${CONSTANTS.URLS.ANILIST_MEDIA}${rule.aniId}`,
                  target: "_blank",
                  rel: "noopener noreferrer",
                  class: "al-link al-font-bold al-text-lg",
                  style: { display: "block" },
                  children: [
                    decodeHTML(mediaInfo.title.native || mediaInfo.title.romaji || rule.title),
                    " ↗"
                  ]
                }
              ),
              romajiTitle && /* @__PURE__ */ u$2(
                "div",
                {
                  class: "al-text-sub al-text-xs al-mt-1",
                  style: { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
                  children: decodeHTML(romajiTitle)
                }
              ),
              /* @__PURE__ */ u$2("div", { class: "al-meta-grid", children: [
                /* @__PURE__ */ u$2("div", { class: "al-meta-item", children: [
                  /* @__PURE__ */ u$2("span", { class: "al-meta-label", children: "AniList ID：" }),
                  /* @__PURE__ */ u$2("span", { class: "al-meta-val", children: rule.aniId })
                ] }),
                /* @__PURE__ */ u$2("div", { class: "al-meta-item", children: [
                  /* @__PURE__ */ u$2("span", { class: "al-meta-label", children: "開播日：" }),
                  /* @__PURE__ */ u$2("span", { class: "al-meta-val", children: formatDate(mediaInfo.startDate) })
                ] }),
                /* @__PURE__ */ u$2("div", { class: "al-meta-item", children: [
                  /* @__PURE__ */ u$2("span", { class: "al-meta-label", children: "放送狀態：" }),
                  /* @__PURE__ */ u$2("span", { class: "al-meta-val", children: mediaStatusText })
                ] }),
                /* @__PURE__ */ u$2("div", { class: "al-meta-item", children: [
                  /* @__PURE__ */ u$2("span", { class: "al-meta-label", children: "播映方式：" }),
                  /* @__PURE__ */ u$2("span", { class: "al-meta-val", children: [
                    mediaInfo.format || "未知",
                    " (",
                    mediaInfo.episodes ?? "?",
                    " 集)"
                  ] })
                ] })
              ] })
            ] }),
            /* @__PURE__ */ u$2("div", { class: "al-mt-2 al-pt-2", style: { borderTop: "1px dashed var(--al-border)" }, children: /* @__PURE__ */ u$2("div", { class: "al-flex al-items-center al-justify-between al-flex-wrap al-gap-2 al-text-sm", children: [
              /* @__PURE__ */ u$2("span", { class: "al-text-success", children: [
                "AniList 進度：",
                (statusData == null ? void 0 : statusData.progress) ?? 0,
                " / ",
                mediaInfo.episodes ?? "?"
              ] }),
              (mediaInfo.idMal || syoboiTid) && /* @__PURE__ */ u$2("div", { class: "al-flex al-items-center al-gap-2 al-text-xs", children: [
                /* @__PURE__ */ u$2("span", { class: "al-text-sub", children: "外部連結：" }),
                mediaInfo.idMal && /* @__PURE__ */ u$2(
                  "a",
                  {
                    href: `${CONSTANTS.URLS.MAL_MEDIA}${mediaInfo.idMal}`,
                    target: "_blank",
                    rel: "noopener noreferrer",
                    class: "al-link",
                    children: "MyAnimeList"
                  }
                ),
                mediaInfo.idMal && syoboiTid && /* @__PURE__ */ u$2("span", { class: "al-text-sub", style: { opacity: 0.4 }, children: "|" }),
                syoboiTid && /* @__PURE__ */ u$2(
                  "a",
                  {
                    href: `${CONSTANTS.URLS.SYOBOI_TID}${syoboiTid}`,
                    target: "_blank",
                    rel: "noopener noreferrer",
                    class: "al-link",
                    children: "しょぼいカレンダー"
                  }
                )
              ] })
            ] }) })
          ] })
        ] }),
        /* @__PURE__ */ u$2("div", { class: "al-card-elevated al-flex al-flex-col al-gap-3", children: [
          /* @__PURE__ */ u$2("div", { children: [
            /* @__PURE__ */ u$2("label", { class: "al-text-sub al-font-bold al-text-xs al-mb-1", style: { display: "block" }, children: "切換狀態" }),
            /* @__PURE__ */ u$2(
              "select",
              {
                id: "home-status",
                class: "al-input",
                value: currentStatus,
                disabled: updatingStatus,
                onChange: (e2) => void handleStatusChange(e2.target.value),
                children: [
                  currentStatus === "NOT_IN_LIST" && /* @__PURE__ */ u$2("option", { value: "NOT_IN_LIST", children: "尚未加入清單 (Not in List)" }),
                  Object.values(CONSTANTS.ANI_STATUS).map((s2) => /* @__PURE__ */ u$2("option", { value: s2.value, children: [
                    s2.label,
                    " (",
                    s2.anilist_label,
                    ")"
                  ] }, s2.value))
                ]
              }
            )
          ] }),
          /* @__PURE__ */ u$2("div", { children: [
            /* @__PURE__ */ u$2("label", { class: "al-text-sub al-font-bold al-text-xs al-mb-1", style: { display: "block" }, children: "手動修改 ID" }),
            /* @__PURE__ */ u$2("div", { class: "al-flex al-gap-2", children: [
              /* @__PURE__ */ u$2(
                "input",
                {
                  id: "home-edit-id",
                  type: "number",
                  class: "al-input",
                  value: editId,
                  onInput: (e2) => setEditId(e2.target.value)
                }
              ),
              /* @__PURE__ */ u$2("button", { id: "home-save-id", class: "al-btn al-btn-outline", onClick: handleSaveId, children: "更新" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ u$2("button", { id: "btn-unbind", class: "al-btn al-btn-danger al-btn-block", onClick: handleUnbind, children: "解除所有綁定" })
      ] });
    }
    function HomeUnbound() {
      var _a;
      const bahaData = session.bahaData.value;
      const candidate = session.candidate.value;
      const initialSearch = (bahaData == null ? void 0 : bahaData.nameJp) || "";
      const [query, setQuery] = d$1(initialSearch);
      const [results, setResults] = d$1([]);
      const [searching, setSearching] = d$1(false);
      const [searchError, setSearchError] = d$1(null);
      const [hasSearched, setHasSearched] = d$1(false);
      const doSearch = async (term) => {
        if (!term.trim()) return;
        setSearching(true);
        setSearchError(null);
        setHasSearched(true);
        try {
          const res = await anilist.search(term.trim());
          setResults(res.data.Page.media || []);
        } catch (e2) {
          setSearchError(e2 instanceof Error ? e2.message : String(e2));
        } finally {
          setSearching(false);
        }
      };
      h$1(() => {
        if (initialSearch) {
          void doSearch(initialSearch);
        }
      }, [initialSearch]);
      return /* @__PURE__ */ u$2("div", { class: "al-p-4 al-flex al-flex-col al-gap-3", children: [
        candidate && /* @__PURE__ */ u$2("div", { class: "al-card al-card-suggest", children: [
          /* @__PURE__ */ u$2("div", { class: "al-font-bold al-text-warn al-text-xs al-mb-2", children: "💡 建議匹配" }),
          /* @__PURE__ */ u$2("div", { class: "al-flex al-gap-3 al-items-center", children: [
            ((_a = candidate.coverImage) == null ? void 0 : _a.medium) && /* @__PURE__ */ u$2(
              "a",
              {
                href: `${CONSTANTS.URLS.ANILIST_MEDIA}${candidate.id}`,
                target: "_blank",
                rel: "noopener noreferrer",
                class: "al-shrink-0",
                children: /* @__PURE__ */ u$2("img", { src: candidate.coverImage.medium, class: "al-cover al-cover-md" })
              }
            ),
            /* @__PURE__ */ u$2("div", { class: "al-flex-1", style: { overflow: "hidden" }, children: [
              /* @__PURE__ */ u$2(
                "a",
                {
                  href: `${CONSTANTS.URLS.ANILIST_MEDIA}${candidate.id}`,
                  target: "_blank",
                  rel: "noopener noreferrer",
                  class: "al-link al-font-bold al-text-base",
                  children: decodeHTML(candidate.title.native || candidate.title.romaji || "")
                }
              ),
              candidate.title.romaji && /* @__PURE__ */ u$2(
                "div",
                {
                  class: "al-text-sub al-text-xs",
                  style: { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
                  children: decodeHTML(candidate.title.romaji)
                }
              ),
              /* @__PURE__ */ u$2("div", { class: "al-text-sub al-text-xs al-mt-1", children: [
                formatDate(candidate.startDate),
                " · ",
                candidate.format || "未知",
                " ·",
                " ",
                candidate.episodes ?? "?",
                " 集"
              ] })
            ] }),
            /* @__PURE__ */ u$2(
              "button",
              {
                id: "btn-quick",
                class: "al-btn al-btn-primary al-btn-sm",
                onClick: () => void binding.bindSeries(
                  candidate.id,
                  candidate.title.native || candidate.title.romaji || ""
                ),
                children: "綁定"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ u$2("div", { class: "al-flex al-gap-2", children: [
          /* @__PURE__ */ u$2(
            "input",
            {
              id: "search-in",
              type: "text",
              class: "al-input al-flex-1",
              placeholder: "搜尋作品...",
              value: query,
              onInput: (e2) => setQuery(e2.target.value),
              onKeyPress: (e2) => {
                if (e2.key === "Enter") void doSearch(query);
              }
            }
          ),
          /* @__PURE__ */ u$2(
            "button",
            {
              id: "btn-search",
              class: "al-btn al-btn-primary",
              onClick: () => void doSearch(query),
              children: "搜尋"
            }
          )
        ] }),
        /* @__PURE__ */ u$2("div", { id: "search-res", children: searching ? /* @__PURE__ */ u$2("div", { class: "al-p-4 al-text-sub", style: { textAlign: "center" }, children: "搜尋中..." }) : searchError ? /* @__PURE__ */ u$2(ErrorCard, { message: searchError, isMaintenance }) : hasSearched && results.length === 0 ? /* @__PURE__ */ u$2("div", { class: "al-p-4 al-text-sub", style: { textAlign: "center" }, children: "找不到結果" }) : results.length > 0 && /* @__PURE__ */ u$2("div", { class: "al-card-elevated al-flex al-flex-col", style: { padding: "4px 12px" }, children: results.map((m2, idx) => {
          var _a2;
          return /* @__PURE__ */ u$2(
            "div",
            {
              class: "al-flex al-gap-3 al-items-center al-pt-2 al-pb-2",
              style: idx < results.length - 1 ? { borderBottom: "1px solid var(--al-border)" } : void 0,
              children: [
                ((_a2 = m2.coverImage) == null ? void 0 : _a2.medium) && /* @__PURE__ */ u$2(
                  "a",
                  {
                    href: `${CONSTANTS.URLS.ANILIST_MEDIA}${m2.id}`,
                    target: "_blank",
                    rel: "noopener noreferrer",
                    class: "al-shrink-0",
                    children: /* @__PURE__ */ u$2("img", { src: m2.coverImage.medium, class: "al-cover al-cover-sm" })
                  }
                ),
                /* @__PURE__ */ u$2("div", { class: "al-flex-1", style: { overflow: "hidden" }, children: [
                  /* @__PURE__ */ u$2(
                    "a",
                    {
                      href: `${CONSTANTS.URLS.ANILIST_MEDIA}${m2.id}`,
                      target: "_blank",
                      rel: "noopener noreferrer",
                      class: "al-link al-font-bold al-text-sm",
                      children: decodeHTML(m2.title.native || m2.title.romaji || "")
                    }
                  ),
                  m2.title.romaji && /* @__PURE__ */ u$2(
                    "div",
                    {
                      class: "al-text-sub al-text-xs",
                      style: {
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis"
                      },
                      children: decodeHTML(m2.title.romaji)
                    }
                  ),
                  /* @__PURE__ */ u$2("div", { class: "al-text-sub al-text-xs", children: [
                    formatDate(m2.startDate),
                    " |",
                    " ",
                    (m2.status ? CONSTANTS.MEDIA_STATUS[m2.status] : "") || m2.status || "未知",
                    " |",
                    " ",
                    m2.format || "未知",
                    " | ",
                    m2.episodes ?? "?",
                    "集"
                  ] })
                ] }),
                /* @__PURE__ */ u$2(
                  "button",
                  {
                    class: "al-btn al-btn-primary al-btn-sm bind-it",
                    onClick: () => void binding.bindSeries(m2.id, m2.title.native || m2.title.romaji || ""),
                    children: "綁定"
                  }
                )
              ]
            },
            m2.id
          );
        }) }) })
      ] });
    }
  }
  function InfoTab() {
    const { session, credits } = useApp();
    const activeRule = session.activeRule.value;
    const [data, setData] = d$1(session.cachedCreditsData.value);
    const [loading, setLoading] = d$1(!session.cachedCreditsData.value);
    const loadCredits = async () => {
      setLoading(true);
      const res = await credits.getShowCreditsForActiveRule();
      setData(res);
      setLoading(false);
    };
    h$1(() => {
      if (!activeRule) {
        setData(null);
        setLoading(false);
        return;
      }
      let cancelled = false;
      setLoading(true);
      void credits.getShowCreditsForActiveRule().then((res) => {
        if (!cancelled) {
          setData(res);
          setLoading(false);
        }
      });
      return () => {
        cancelled = true;
      };
    }, [activeRule == null ? void 0 : activeRule.aniId, credits]);
    if (!activeRule) {
      return /* @__PURE__ */ u$2("div", { class: "al-p-4 al-text-sub", style: { textAlign: "center" }, children: "請先在主頁綁定作品" });
    }
    if (loading && !data) {
      return /* @__PURE__ */ u$2("div", { class: "al-p-4 al-text-sub", style: { textAlign: "center" }, children: "讀取聲優與主題曲情報中..." });
    }
    if (!data) {
      return /* @__PURE__ */ u$2("div", { class: "al-p-4 al-text-sub", style: { textAlign: "center" }, children: "無法載入情報" });
    }
    return /* @__PURE__ */ u$2(
      CreditsSection,
      {
        data,
        onRetrySyoboi: () => {
          session.cachedCreditsData.value = null;
          void loadCredits();
        }
      }
    );
  }
  function SeriesTab() {
    const { session, settings, ui, anilist, repo } = useApp();
    const activeRules = session.rules.value;
    const baseRule = (session.activeRule.value && activeRules.find((r2) => {
      var _a;
      return r2.aniId === ((_a = session.activeRule.value) == null ? void 0 : _a.aniId);
    }) ? session.activeRule.value : activeRules[0]) ?? null;
    const searchId = (baseRule == null ? void 0 : baseRule.aniId) ?? null;
    const showAllSeries = settings.showAllSeries.value;
    const [chain, setChain] = d$1([]);
    const [loading, setLoading] = d$1(true);
    const [error, setError] = d$1(null);
    const [rowInputs, setRowInputs] = d$1({});
    const [rowActive, setRowActive] = d$1({});
    const pageTitle = typeof document !== "undefined" ? document.title : "";
    const pageMin = T(
      () => getMinEpisode(session.pageEpisodes.value, pageTitle),
      [session.pageEpisodes.value, pageTitle]
    );
    const pageMax = T(
      () => getMaxEpisode(session.pageEpisodes.value, pageTitle),
      [session.pageEpisodes.value, pageTitle]
    );
    const loadChain = async (forceRefresh = false) => {
      if (!searchId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        let rawChain;
        if (!forceRefresh && session.cachedSeriesChain.value && session.cachedSeriesBaseId.value === searchId) {
          rawChain = session.cachedSeriesChain.value.map((m2) => ({ ...m2 }));
        } else {
          rawChain = (await anilist.getSequelChain(searchId)).map((m2) => ({ ...m2 }));
          session.cachedSeriesChain.value = rawChain;
          session.cachedSeriesBaseId.value = searchId;
        }
        const initialActive = {};
        const initialInputs = {};
        for (const r2 of activeRules) {
          initialActive[r2.aniId] = true;
          initialInputs[r2.aniId] = String(r2.bahaStart);
        }
        setRowActive(initialActive);
        setRowInputs(initialInputs);
        setChain(rawChain);
      } catch (e2) {
        setError(e2 instanceof Error ? e2.message : String(e2));
      } finally {
        setLoading(false);
      }
    };
    h$1(() => {
      void loadChain(false);
    }, [searchId]);
    const anchorStart = baseRule ? baseRule.bahaStart : pageMin ?? 1;
    const computedChain = T(() => {
      if (!searchId || chain.length === 0) return [];
      const cloned = chain.map((m2) => ({ ...m2 }));
      const uiState = {};
      for (const m2 of cloned) {
        if (rowActive[m2.id]) {
          const parsed = parseInt(rowInputs[m2.id] ?? "", 10);
          uiState[m2.id] = Number.isNaN(parsed) ? null : parsed;
        }
      }
      calculateSeriesOffsets(cloned, searchId, anchorStart, uiState);
      return cloned;
    }, [chain, searchId, anchorStart, rowActive, rowInputs]);
    if (!baseRule && activeRules.length === 0) {
      return /* @__PURE__ */ u$2("div", { class: "al-p-4 al-text-sub", style: { textAlign: "center" }, children: "請先在主頁綁定作品" });
    }
    if (loading) {
      return /* @__PURE__ */ u$2("div", { class: "al-p-4 al-text-sub", style: { textAlign: "center" }, children: "讀取系列資訊中..." });
    }
    if (error) {
      return /* @__PURE__ */ u$2("div", { class: "al-p-4", children: /* @__PURE__ */ u$2("div", { class: "al-card", style: { borderColor: "var(--al-danger)" }, children: [
        /* @__PURE__ */ u$2("div", { class: "al-text-danger al-font-bold al-mb-1", children: "❌ 無法載入系列資訊" }),
        /* @__PURE__ */ u$2("div", { class: "al-text-sm al-text-sub", children: error })
      ] }) });
    }
    const rootMedia = computedChain.find((x2) => x2.id === searchId);
    const rootFormat = (rootMedia == null ? void 0 : rootMedia.format) ?? null;
    const isItemFilterable = (m2) => {
      const isActive = activeRules.some((r2) => r2.aniId === m2.id);
      if (isActive || !rootFormat) return false;
      if (["OVA", "SPECIAL"].includes(rootFormat)) {
        return !["OVA", "SPECIAL"].includes(m2.format ?? "");
      }
      if (rootFormat === "MOVIE") {
        return m2.format !== "MOVIE";
      }
      return m2.format === "MOVIE";
    };
    const hasFilterableItems = computedChain.some(isItemFilterable);
    const visibleChain = computedChain.filter((m2) => {
      const isActive = activeRules.some((r2) => r2.aniId === m2.id);
      if (showAllSeries || isActive || !rootFormat) return true;
      return !isItemFilterable(m2);
    });
    const toggleRow = (id, suggested) => {
      const currentlyActive = Boolean(rowActive[id]);
      if (currentlyActive) {
        setRowActive((prev) => ({ ...prev, [id]: false }));
        setRowInputs((prev) => ({ ...prev, [id]: "" }));
      } else {
        setRowActive((prev) => ({ ...prev, [id]: true }));
        if (suggested !== void 0 && Number.isFinite(suggested)) {
          const clamped = Math.max(1, Math.round(suggested));
          setRowInputs((prev) => ({ ...prev, [id]: String(clamped) }));
        }
      }
    };
    const handleInput = (id, raw) => {
      let val = raw;
      if (val !== "" && Number(val) < 0) {
        val = "0";
      }
      setRowInputs((prev) => ({ ...prev, [id]: val }));
      setRowActive((prev) => ({ ...prev, [id]: Boolean(val) }));
    };
    const handleSave = () => {
      if (!searchId) return;
      const uiState = {};
      for (const m2 of computedChain) {
        const val = parseInt(rowInputs[m2.id] ?? "", 10);
        if (rowActive[m2.id] && !Number.isNaN(val)) {
          uiState[m2.id] = val;
        }
      }
      if (Object.keys(uiState).length === 0) {
        ui.showToast("❌ 至少需要設定一個起始集數");
        return;
      }
      const bahaSn = session.bahaSn.value;
      const bahaId = bahaSn ? Number(bahaSn) : NaN;
      if (!Number.isFinite(bahaId)) {
        ui.showToast("❌ 無法取得巴哈作品 ID");
        return;
      }
      const workingChain = computedChain.map((m2) => ({ ...m2 }));
      calculateSeriesOffsets(workingChain, searchId, anchorStart, uiState);
      const pageEpisodes = session.pageEpisodes.value.length > 0 ? session.pageEpisodes.value : BahaPageAdapter.getEpisodeList();
      const urlSn = session.currentUrlSn.value;
      const currentSn = urlSn ? parseInt(urlSn, 10) : null;
      const entries = buildEntriesFromChain({
        chain: workingChain,
        bahaId,
        pageEpisodes,
        currentSn: currentSn && Number.isFinite(currentSn) ? currentSn : null,
        existingDb: repo.getLocalDb(),
        uiState,
        replaceEpisodes: true
      });
      repo.replaceEntriesForBahaId(bahaId, entries);
      ui.showToast("✅ 系列設定已儲存，重新整理中...");
      ui.closeModal();
      setTimeout(() => {
        location.reload();
      }, 500);
    };
    return /* @__PURE__ */ u$2("div", { class: "al-p-4 al-flex al-flex-col al-gap-3", children: [
      /* @__PURE__ */ u$2("div", { class: "al-flex al-justify-between al-items-center al-flex-wrap al-gap-2", children: [
        /* @__PURE__ */ u$2("span", { class: "al-font-bold al-text-sub al-text-sm", children: [
          "系列作設定 (本頁範圍: ",
          pageMin ?? "?",
          "~",
          pageMax ?? "?",
          ")"
        ] }),
        /* @__PURE__ */ u$2("div", { class: "al-flex al-items-center al-gap-3", children: [
          hasFilterableItems && /* @__PURE__ */ u$2(
            "label",
            {
              class: "al-text-xs al-text-sub al-flex al-items-center al-gap-1",
              style: { cursor: "pointer", userSelect: "none" },
              children: [
                /* @__PURE__ */ u$2(
                  "input",
                  {
                    type: "checkbox",
                    checked: showAllSeries,
                    onChange: (e2) => settings.setShowAllSeries(e2.target.checked)
                  }
                ),
                "🗂️ 顯示全部系列作"
              ]
            }
          ),
          /* @__PURE__ */ u$2(
            "button",
            {
              id: "btn-refresh-series",
              class: "al-btn al-btn-outline al-btn-sm",
              title: "強制重新抓取",
              onClick: () => {
                session.cachedSeriesChain.value = null;
                void loadChain(true);
              },
              children: "🔄 刷新"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ u$2("div", { class: "al-table-wrap", children: /* @__PURE__ */ u$2("table", { class: "al-table", children: [
        /* @__PURE__ */ u$2("thead", { children: /* @__PURE__ */ u$2("tr", { children: [
          /* @__PURE__ */ u$2("th", { style: { width: "74px" }, children: "狀態" }),
          /* @__PURE__ */ u$2("th", { children: "作品名稱" }),
          /* @__PURE__ */ u$2("th", { style: { width: "56px" }, children: "總集" }),
          /* @__PURE__ */ u$2("th", { style: { width: "88px" }, children: "巴哈起始" }),
          /* @__PURE__ */ u$2("th", { style: { width: "76px" }, children: "操作" })
        ] }) }),
        /* @__PURE__ */ u$2("tbody", { children: visibleChain.map((m2) => {
          var _a, _b, _c;
          const isActive = Boolean(rowActive[m2.id]);
          const calcStart = m2.calculatedStart;
          let isOut = true;
          if (calcStart !== void 0 && Number.isFinite(calcStart)) {
            if (pageMin !== null && pageMax !== null) {
              const mEnd = m2.episodes ? calcStart + m2.episodes - 1 : 999999;
              isOut = calcStart > pageMax || mEnd < pageMin;
            } else {
              isOut = m2.id !== searchId;
            }
          }
          const isSuggestion = !isActive && !isOut;
          const storedEntry = (_a = repo.getEntry(m2.id)) == null ? void 0 : _a.entry;
          const mappedCount = ((_b = storedEntry == null ? void 0 : storedEntry.sources.baha) == null ? void 0 : _b.episodes) ? Object.keys(storedEntry.sources.baha.episodes).length : 0;
          const placeholder = calcStart === void 0 || calcStart === Infinity ? "?" : String(calcStart);
          const titleText = decodeHTML(m2.title.native || m2.title.romaji || String(m2.id));
          const mediaStatus = (m2.status ? CONSTANTS.MEDIA_STATUS[m2.status] : "") || m2.status || "未知";
          let tagClass = "default";
          let tagLabel = "未使用";
          let btnClass = "al-btn-outline";
          let btnLabel = "啟用";
          if (isActive) {
            tagClass = "success";
            tagLabel = "使用中";
            btnClass = "al-btn-danger";
            btnLabel = "取消";
          } else if (isSuggestion) {
            tagClass = "warn";
            tagLabel = "建議";
            btnClass = "al-btn-primary";
            btnLabel = "套用";
          } else if (isOut) {
            tagClass = "error";
            tagLabel = "非本頁";
          }
          return /* @__PURE__ */ u$2(
            "tr",
            {
              class: `series-row ${isActive ? "al-row-active" : isSuggestion ? "al-row-suggest" : ""}`,
              children: [
                /* @__PURE__ */ u$2("td", { style: { textAlign: "center" }, children: /* @__PURE__ */ u$2("span", { class: `al-tag ${tagClass}`, children: tagLabel }) }),
                /* @__PURE__ */ u$2("td", { children: /* @__PURE__ */ u$2("div", { class: "al-flex al-gap-2 al-items-center", children: [
                  ((_c = m2.coverImage) == null ? void 0 : _c.medium) && /* @__PURE__ */ u$2(
                    "a",
                    {
                      href: `${CONSTANTS.URLS.ANILIST_MEDIA}${m2.id}`,
                      target: "_blank",
                      rel: "noopener noreferrer",
                      class: "al-shrink-0",
                      children: /* @__PURE__ */ u$2("img", { src: m2.coverImage.medium, class: "al-cover al-cover-sm" })
                    }
                  ),
                  /* @__PURE__ */ u$2("div", { style: { minWidth: 0, flex: 1 }, children: [
                    /* @__PURE__ */ u$2(
                      "a",
                      {
                        href: `${CONSTANTS.URLS.ANILIST_MEDIA}${m2.id}`,
                        target: "_blank",
                        rel: "noopener noreferrer",
                        class: "al-link al-text-sm al-font-bold",
                        style: {
                          display: "block",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis"
                        },
                        children: titleText
                      }
                    ),
                    /* @__PURE__ */ u$2("div", { class: "al-text-sub al-text-xs", children: [
                      formatDate(m2.startDate),
                      " · ",
                      mediaStatus,
                      " · ",
                      m2.format || "未知",
                      mappedCount > 0 && /* @__PURE__ */ u$2("span", { class: "al-text-success al-ml-1", children: [
                        "(已對照 ",
                        mappedCount,
                        " 集)"
                      ] })
                    ] })
                  ] })
                ] }) }),
                /* @__PURE__ */ u$2("td", { style: { textAlign: "center", fontWeight: 600, color: "var(--al-text-sub)" }, children: m2.episodes ?? "?" }),
                /* @__PURE__ */ u$2("td", { children: /* @__PURE__ */ u$2(
                  "input",
                  {
                    type: "number",
                    class: "al-input inp-start",
                    value: rowInputs[m2.id] ?? (isSuggestion && calcStart ? String(calcStart) : ""),
                    placeholder,
                    onInput: (e2) => handleInput(m2.id, e2.target.value)
                  }
                ) }),
                /* @__PURE__ */ u$2("td", { style: { textAlign: "center" }, children: /* @__PURE__ */ u$2(
                  "button",
                  {
                    class: `al-btn btn-toggle al-btn-sm ${btnClass}`,
                    onClick: () => toggleRow(m2.id, calcStart),
                    children: btnLabel
                  }
                ) })
              ]
            },
            m2.id
          );
        }) })
      ] }) }),
      /* @__PURE__ */ u$2("button", { id: "save-series", class: "al-btn al-btn-success al-btn-block", onClick: handleSave, children: "儲存系列設定" })
    ] });
  }
  function EyeOpenIcon() {
    return /* @__PURE__ */ u$2(
      "svg",
      {
        class: "al-icon",
        width: "24",
        height: "24",
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        "stroke-width": "2",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        children: [
          /* @__PURE__ */ u$2("path", { d: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" }),
          /* @__PURE__ */ u$2("circle", { cx: "12", cy: "12", r: "3" })
        ]
      }
    );
  }
  function EyeOffIcon() {
    return /* @__PURE__ */ u$2(
      "svg",
      {
        class: "al-icon",
        width: "24",
        height: "24",
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        "stroke-width": "2",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        children: [
          /* @__PURE__ */ u$2("path", { d: "M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07-2.3 2.3" }),
          /* @__PURE__ */ u$2("line", { x1: "1", y1: "1", x2: "23", y2: "23" })
        ]
      }
    );
  }
  function copyToClipboard(text) {
    var _a;
    if (typeof GM_setClipboard === "function") {
      GM_setClipboard(text);
      return;
    }
    if ((_a = navigator.clipboard) == null ? void 0 : _a.writeText) {
      void navigator.clipboard.writeText(text);
    }
  }
  function SettingsTab() {
    const { session, settings, ui, anilist, repo } = useApp();
    const currentSettings = settings.syncSettings.value;
    const savedToken = settings.token.value;
    const [tokenInput, setTokenInput] = d$1(savedToken);
    const [showToken, setShowToken] = d$1(false);
    const [clientId, setClientId] = d$1("");
    const [syncMode, setSyncMode] = d$1(currentSettings.syncMode);
    const [customSec, setCustomSec] = d$1(String(currentSettings.customSec));
    const [customPct, setCustomPct] = d$1(String(currentSettings.customPct));
    const [overrideMode, setOverrideMode] = d$1(currentSettings.overrideMode);
    const [showInlineInfo, setShowInlineInfo] = d$1(currentSettings.showInlineInfo);
    const [mappingDbUrl, setMappingDbUrl] = d$1(currentSettings.mappingDbUrl);
    const [importJson, setImportJson] = d$1("");
    const [importMode, setImportMode] = d$1("merge");
    const [fetchingDb, setFetchingDb] = d$1(false);
    const [dbStatus, setDbStatus] = d$1(() => repo.getDbStatus());
    const [authState, setAuthState] = d$1({
      status: "idle",
      title: savedToken ? "身分驗證中..." : "尚未授權",
      sub: savedToken ? "正在確認 Token 有效性" : "請點擊按鈕進行 OAuth 授權"
    });
    h$1(() => {
      if (!savedToken) {
        setAuthState({
          status: "idle",
          title: "尚未授權",
          sub: "請點擊按鈕進行 OAuth 授權"
        });
        return;
      }
      const cached = session.cachedViewer.value;
      if (cached) {
        setAuthState({ status: "ok", title: "已完成授權", sub: `Hi，${cached.name}` });
        return;
      }
      anilist.getViewer().then((viewer) => {
        session.cachedViewer.value = viewer;
        setAuthState({ status: "ok", title: "已完成授權", sub: `Hi，${viewer.name}` });
      }).catch((err) => {
        Log.error("Auth Error", err);
        setAuthState({
          status: "error",
          title: session.isMaintenance.value ? "伺服器維護中" : "Token 無效",
          sub: session.isMaintenance.value ? "API 暫時關閉" : "請檢查 Token 或重新登入"
        });
      });
    }, [savedToken, anilist, session]);
    const authUrl = `https://anilist.co/api/v2/oauth/authorize?client_id=${CONSTANTS.ANILIST_CLIENT_ID}&response_type=token`;
    const customAuthUrl = clientId.trim() ? `https://anilist.co/api/v2/oauth/authorize?client_id=${clientId.trim()}&response_type=token` : "#";
    const handleOAuth = () => {
      const w2 = 600;
      const h2 = 800;
      const left = screen.width / 2 - w2 / 2;
      const top = screen.height / 2 - h2 / 2;
      window.open(authUrl, "AniListAuth", `width=${w2},height=${h2},top=${top},left=${left}`);
      ui.showToast("⏳ 請在新視窗中完成授權...");
    };
    const handleLogout = () => {
      if (!confirm("確定要登出嗎？Token 將被清除。")) return;
      settings.setToken("");
      setTokenInput("");
      session.cachedViewer.value = null;
      ui.showToast("👋 已登出");
    };
    const handleFetchMappingDb = async () => {
      settings.setMappingDbUrl(mappingDbUrl);
      const effectiveUrl = settings.syncSettings.value.mappingDbUrl;
      setMappingDbUrl(effectiveUrl);
      setFetchingDb(true);
      try {
        await repo.fetchRemoteDb(true);
        setDbStatus(repo.getDbStatus());
        ui.showToast("✅ 遠端對照表更新完成");
      } catch (e2) {
        ui.showToast(`❌ 更新失敗: ${e2 instanceof Error ? e2.message : String(e2)}`);
      } finally {
        setFetchingDb(false);
      }
    };
    const handleResetMappingDbUrl = () => {
      const defaultUrl = settings.resetMappingDbUrl();
      setMappingDbUrl(defaultUrl);
      setDbStatus(repo.getDbStatus());
      ui.showToast("↩️ 已回復預設對照表網址");
    };
    const handleExportDownload = () => {
      const json = repo.exportLocalJson(true);
      const blob = new Blob([json], { type: "application/json;charset=utf-8" });
      const blobUrl = URL.createObjectURL(blob);
      const a2 = document.createElement("a");
      a2.href = blobUrl;
      a2.download = "format.json";
      document.body.appendChild(a2);
      a2.click();
      a2.remove();
      URL.revokeObjectURL(blobUrl);
      ui.showToast("💾 已匯出 format.json");
    };
    const handleImport = () => {
      const raw = importJson.trim();
      if (!raw) {
        ui.showToast("⚠️ 請貼上 JSON 內容或選擇檔案");
        return;
      }
      try {
        const result = repo.importLocalJson(raw, importMode);
        setDbStatus(repo.getDbStatus());
        ui.showToast(`✅ 匯入完成：${result.imported} 筆成功，${result.skipped} 筆略過`);
      } catch (e2) {
        ui.showToast(`❌ 匯入失敗: ${e2 instanceof Error ? e2.message : String(e2)}`);
      }
    };
    const handleSaveSettings = () => {
      if (tokenInput.trim()) {
        settings.setToken(tokenInput.trim());
      }
      settings.setSyncMode(syncMode);
      const secNum = parseInt(customSec, 10);
      if (!Number.isNaN(secNum)) settings.setCustomSec(secNum);
      const pctNum = parseInt(customPct, 10);
      if (!Number.isNaN(pctNum)) settings.setCustomPct(pctNum);
      settings.setOverrideMode(overrideMode);
      settings.setShowInlineInfo(showInlineInfo);
      settings.setMappingDbUrl(mappingDbUrl);
      ui.showToast("✅ 設定已儲存，重新整理中...");
      setTimeout(() => {
        location.reload();
      }, 500);
    };
    const timeText = dbStatus.fetchedAt ? new Date(dbStatus.fetchedAt).toLocaleString("zh-TW", { hour12: false }) : "尚未快取";
    return /* @__PURE__ */ u$2("div", { class: "al-p-4 al-flex al-flex-col al-gap-3", children: [
      /* @__PURE__ */ u$2("div", { class: "al-card", children: [
        /* @__PURE__ */ u$2("label", { class: "al-font-bold al-mb-2 al-text-sm", style: { display: "block" }, children: "帳號連結狀態" }),
        savedToken ? /* @__PURE__ */ u$2(
          "div",
          {
            id: "auth-card",
            class: "al-card-elevated al-flex al-items-center al-justify-between",
            style: {
              borderColor: authState.status === "ok" ? "var(--al-success)" : authState.status === "error" ? "var(--al-danger)" : void 0
            },
            children: [
              /* @__PURE__ */ u$2("div", { class: "al-flex al-items-center al-gap-3", children: [
                /* @__PURE__ */ u$2("span", { id: "auth-icon", style: { fontSize: "20px" }, children: authState.status === "ok" ? "✅" : authState.status === "error" ? "❌" : "⏳" }),
                /* @__PURE__ */ u$2("div", { children: [
                  /* @__PURE__ */ u$2("div", { id: "auth-title", class: "al-text-sm al-font-bold", children: authState.title }),
                  /* @__PURE__ */ u$2("div", { id: "auth-sub", class: "al-text-xs al-text-sub", children: authState.sub })
                ] })
              ] }),
              /* @__PURE__ */ u$2("button", { id: "btn-logout", class: "al-btn al-btn-danger al-btn-sm", onClick: handleLogout, children: "登出" })
            ]
          }
        ) : /* @__PURE__ */ u$2("div", { children: [
          /* @__PURE__ */ u$2("button", { id: "btn-oauth", class: "al-btn al-btn-primary al-btn-block", onClick: handleOAuth, children: "🔗 連結 AniList 帳號" }),
          /* @__PURE__ */ u$2("div", { class: "al-text-xs al-text-sub al-mt-2", children: "點擊後將跳轉至 AniList 官方進行授權" }),
          /* @__PURE__ */ u$2(
            "details",
            {
              class: "al-mt-3",
              style: { borderTop: "1px dashed var(--al-border)", paddingTop: "10px" },
              children: [
                /* @__PURE__ */ u$2("summary", { class: "al-text-xs al-link", style: { cursor: "pointer" }, children: "手動輸入 Token (進階)" }),
                /* @__PURE__ */ u$2("div", { class: "al-card-elevated al-mt-2 al-text-xs al-text-sub al-flex al-flex-col al-gap-2", children: [
                  /* @__PURE__ */ u$2(
                    "div",
                    {
                      class: "al-font-bold",
                      style: {
                        color: "var(--al-text)",
                        borderBottom: "1px solid var(--al-border)",
                        paddingBottom: "6px"
                      },
                      children: "如何自行申請 Token?"
                    }
                  ),
                  /* @__PURE__ */ u$2("div", { children: [
                    /* @__PURE__ */ u$2("b", { class: "al-text-primary", children: "1." }),
                    " 登入",
                    " ",
                    /* @__PURE__ */ u$2(
                      "a",
                      {
                        href: "https://anilist.co/",
                        target: "_blank",
                        rel: "noopener noreferrer",
                        class: "al-link",
                        children: "AniList"
                      }
                    ),
                    " ",
                    "後，前往",
                    " ",
                    /* @__PURE__ */ u$2(
                      "a",
                      {
                        href: "https://anilist.co/settings/developer",
                        target: "_blank",
                        rel: "noopener noreferrer",
                        class: "al-link",
                        children: "開發者設定"
                      }
                    ),
                    " ",
                    "新增 Client。"
                  ] }),
                  /* @__PURE__ */ u$2("div", { children: [
                    /* @__PURE__ */ u$2("b", { class: "al-text-primary", children: "2." }),
                    " Redirect URL 設定為",
                    " ",
                    /* @__PURE__ */ u$2(
                      "code",
                      {
                        id: "ref-url-btn",
                        class: "al-link",
                        title: "點擊複製",
                        style: {
                          background: "var(--al-primary-soft)",
                          padding: "2px 6px",
                          borderRadius: "4px",
                          cursor: "pointer"
                        },
                        onClick: () => {
                          copyToClipboard("https://anilist.co/api/v2/oauth/pin");
                          ui.showToast("✅ 網址已複製！");
                        },
                        children: "https://anilist.co/api/v2/oauth/pin"
                      }
                    ),
                    " ",
                    "(點擊複製)。"
                  ] }),
                  /* @__PURE__ */ u$2("div", { class: "al-flex al-items-center al-gap-2", children: [
                    /* @__PURE__ */ u$2("span", { children: [
                      /* @__PURE__ */ u$2("b", { class: "al-text-primary", children: "3." }),
                      " 輸入 Client ID："
                    ] }),
                    /* @__PURE__ */ u$2(
                      "input",
                      {
                        id: "client-id",
                        type: "text",
                        class: "al-input al-input-sm",
                        style: { width: "90px" },
                        placeholder: "ID",
                        value: clientId,
                        onInput: (e2) => setClientId(e2.target.value)
                      }
                    ),
                    /* @__PURE__ */ u$2(
                      "a",
                      {
                        id: "auth-link",
                        href: customAuthUrl,
                        target: "_blank",
                        rel: "noopener noreferrer",
                        class: "al-btn al-btn-primary al-btn-sm",
                        style: {
                          opacity: clientId.trim() ? 1 : 0.5,
                          pointerEvents: clientId.trim() ? "auto" : "none"
                        },
                        children: "前往授權"
                      }
                    )
                  ] }),
                  /* @__PURE__ */ u$2("div", { children: [
                    /* @__PURE__ */ u$2("b", { class: "al-text-primary", children: "4." }),
                    " 授權後將 Access Token 貼在下方："
                  ] })
                ] }),
                /* @__PURE__ */ u$2("div", { class: "al-flex al-gap-2 al-mt-2", children: [
                  /* @__PURE__ */ u$2(
                    "input",
                    {
                      id: "set-token",
                      type: showToken ? "text" : "password",
                      class: "al-input al-flex-1",
                      placeholder: "請貼上 Token",
                      value: tokenInput,
                      onInput: (e2) => setTokenInput(e2.target.value)
                    }
                  ),
                  /* @__PURE__ */ u$2(
                    "button",
                    {
                      id: "toggle-token-btn",
                      class: "al-btn al-btn-outline",
                      style: { width: "42px" },
                      onClick: () => setShowToken((prev) => !prev),
                      children: showToken ? /* @__PURE__ */ u$2(EyeOpenIcon, {}) : /* @__PURE__ */ u$2(EyeOffIcon, {})
                    }
                  )
                ] })
              ]
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ u$2("div", { class: "al-card al-flex al-flex-col al-gap-3", children: [
        /* @__PURE__ */ u$2("div", { children: [
          /* @__PURE__ */ u$2("label", { class: "al-font-bold al-mb-1 al-text-sm", style: { display: "block" }, children: "同步觸發時機" }),
          /* @__PURE__ */ u$2(
            "select",
            {
              id: "set-mode",
              class: "al-input",
              value: syncMode,
              onChange: (e2) => setSyncMode(e2.target.value),
              children: Object.values(CONSTANTS.SYNC_MODES).map((m2) => /* @__PURE__ */ u$2("option", { value: m2.value, children: m2.label }, m2.value))
            }
          ),
          syncMode === "custom_sec" && /* @__PURE__ */ u$2("div", { id: "custom-sec-group", class: "al-flex al-items-center al-gap-2 al-mt-2", children: [
            /* @__PURE__ */ u$2("span", { class: "al-text-sub al-text-sm", children: "播放超過：" }),
            /* @__PURE__ */ u$2(
              "input",
              {
                id: "set-custom-sec",
                type: "number",
                class: "al-input al-input-sm",
                style: { width: "80px" },
                min: 1,
                value: customSec,
                onInput: (e2) => setCustomSec(e2.target.value)
              }
            ),
            /* @__PURE__ */ u$2("span", { class: "al-text-sub al-text-sm", children: "秒後同步" })
          ] }),
          syncMode === "custom_pct" && /* @__PURE__ */ u$2("div", { id: "custom-pct-group", class: "al-flex al-items-center al-gap-2 al-mt-2", children: [
            /* @__PURE__ */ u$2("span", { class: "al-text-sub al-text-sm", children: "播放進度達：" }),
            /* @__PURE__ */ u$2(
              "input",
              {
                id: "set-custom-pct",
                type: "number",
                class: "al-input al-input-sm",
                style: { width: "80px" },
                min: 1,
                max: 100,
                value: customPct,
                onInput: (e2) => setCustomPct(e2.target.value)
              }
            ),
            /* @__PURE__ */ u$2("span", { class: "al-text-sub al-text-sm", children: "% 後同步" })
          ] })
        ] }),
        syncMode !== "paused" && /* @__PURE__ */ u$2("div", { id: "override-mode-group", children: [
          /* @__PURE__ */ u$2("label", { class: "al-font-bold al-mb-1 al-text-sm", style: { display: "block" }, children: "集數更新策略" }),
          /* @__PURE__ */ u$2(
            "select",
            {
              id: "set-override-mode",
              class: "al-input",
              value: overrideMode,
              onChange: (e2) => setOverrideMode(e2.target.value),
              children: Object.values(CONSTANTS.OVERRIDE_MODES).map((o2) => /* @__PURE__ */ u$2("option", { value: o2.value, children: o2.label }, o2.value))
            }
          )
        ] }),
        /* @__PURE__ */ u$2(
          "label",
          {
            class: "al-flex al-items-center al-gap-2 al-text-sm",
            style: { cursor: "pointer", userSelect: "none" },
            children: [
              /* @__PURE__ */ u$2(
                "input",
                {
                  id: "set-inline-info",
                  type: "checkbox",
                  checked: showInlineInfo,
                  onChange: (e2) => setShowInlineInfo(e2.target.checked)
                }
              ),
              /* @__PURE__ */ u$2("span", { children: "在播放頁面直接顯示聲優/主題曲資訊" })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ u$2("div", { class: "al-card", children: [
        /* @__PURE__ */ u$2("label", { class: "al-font-bold al-mb-1 al-text-sm", style: { display: "block" }, children: "對照表資料庫 (Mapping DB)" }),
        /* @__PURE__ */ u$2("div", { id: "mapping-db-status-text", class: "al-text-xs al-text-sub al-mb-2", children: [
          "遠端快取：",
          dbStatus.remoteCount,
          " 筆 | 本地紀錄：",
          dbStatus.localCount,
          " 筆 | 上次更新：",
          timeText
        ] }),
        /* @__PURE__ */ u$2("div", { class: "al-flex al-gap-2 al-mb-2", children: [
          /* @__PURE__ */ u$2(
            "input",
            {
              id: "set-mapping-db-url",
              type: "url",
              class: "al-input al-text-sm al-flex-1",
              placeholder: "遠端 format.json URL (https://...)",
              value: mappingDbUrl,
              onInput: (e2) => setMappingDbUrl(e2.target.value)
            }
          ),
          /* @__PURE__ */ u$2(
            "button",
            {
              id: "btn-fetch-mapping-db",
              class: "al-btn al-btn-primary al-btn-sm",
              style: { height: "36px" },
              disabled: fetchingDb,
              onClick: () => void handleFetchMappingDb(),
              children: fetchingDb ? "更新中..." : "立即更新對照表"
            }
          ),
          /* @__PURE__ */ u$2(
            "button",
            {
              id: "btn-reset-mapping-db-url",
              class: "al-btn al-btn-outline al-btn-sm",
              style: { height: "36px" },
              title: "回復預設遠端對照表網址",
              onClick: handleResetMappingDbUrl,
              children: "↩️ 回復預設"
            }
          )
        ] }),
        /* @__PURE__ */ u$2("div", { class: "al-flex al-gap-2 al-flex-wrap al-mb-2", children: [
          /* @__PURE__ */ u$2(
            "button",
            {
              id: "btn-export-download",
              class: "al-btn al-btn-outline al-btn-sm",
              onClick: handleExportDownload,
              children: "匯出本地 format.json (下載)"
            }
          ),
          /* @__PURE__ */ u$2(
            "button",
            {
              id: "btn-export-copy",
              class: "al-btn al-btn-outline al-btn-sm",
              onClick: () => {
                copyToClipboard(repo.exportLocalJson(true));
                ui.showToast("📋 已複製本地 format.json");
              },
              children: "複製本地 JSON"
            }
          ),
          /* @__PURE__ */ u$2(
            "button",
            {
              id: "btn-clear-remote-cache",
              class: "al-btn al-btn-outline al-btn-sm",
              onClick: () => {
                repo.clearRemoteCache();
                setDbStatus(repo.getDbStatus());
                ui.showToast("🧹 已清除遠端對照表快取");
              },
              children: "清除遠端快取"
            }
          )
        ] }),
        /* @__PURE__ */ u$2("details", { style: { borderTop: "1px dashed var(--al-border)", paddingTop: "8px" }, children: [
          /* @__PURE__ */ u$2("summary", { class: "al-text-xs al-link", style: { cursor: "pointer" }, children: "匯入 format.json" }),
          /* @__PURE__ */ u$2("div", { class: "al-flex al-flex-col al-gap-2 al-mt-2", children: [
            /* @__PURE__ */ u$2("div", { class: "al-flex al-items-center al-gap-2", children: [
              /* @__PURE__ */ u$2(
                "input",
                {
                  id: "file-import-mapping-db",
                  type: "file",
                  accept: ".json,application/json",
                  class: "al-text-xs al-flex-1",
                  onChange: (e2) => {
                    var _a;
                    const file = (_a = e2.target.files) == null ? void 0 : _a[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === "string") {
                        setImportJson(reader.result);
                      }
                    };
                    reader.readAsText(file);
                  }
                }
              ),
              /* @__PURE__ */ u$2(
                "select",
                {
                  id: "sel-import-mode",
                  class: "al-input al-input-sm",
                  style: { width: "140px" },
                  value: importMode,
                  onChange: (e2) => setImportMode(
                    e2.target.value === "replace" ? "replace" : "merge"
                  ),
                  children: [
                    /* @__PURE__ */ u$2("option", { value: "merge", children: "合併 (Merge)" }),
                    /* @__PURE__ */ u$2("option", { value: "replace", children: "覆蓋 (Replace)" })
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ u$2(
              "textarea",
              {
                id: "inp-import-json",
                class: "al-input al-text-xs",
                rows: 4,
                placeholder: "貼上 format.json 內容，或從上方選擇檔案...",
                value: importJson,
                onInput: (e2) => setImportJson(e2.target.value)
              }
            ),
            /* @__PURE__ */ u$2(
              "button",
              {
                id: "btn-import-mapping-db",
                class: "al-btn al-btn-primary al-btn-sm",
                onClick: handleImport,
                children: "執行匯入"
              }
            )
          ] })
        ] })
      ] }),
      /* @__PURE__ */ u$2("button", { id: "save-set", class: "al-btn al-btn-success al-btn-block", onClick: handleSaveSettings, children: "儲存設定" })
    ] });
  }
  function Modal() {
    const { session, ui } = useApp();
    const isOpen = ui.isModalOpen.value;
    const activeTab = ui.activeTab.value;
    const isDark = ui.isDarkMode.value;
    const hasRules = session.rules.value.length > 0;
    const isVideo = typeof location !== "undefined" && location.href.includes(CONSTANTS.URLS.VIDEO_PAGE);
    if (!isOpen) {
      return null;
    }
    const tabs = [
      { id: "home", label: "主頁 / 狀態", disabled: !isVideo },
      { id: "info", label: "聲優 / 主題曲", disabled: !isVideo || !hasRules },
      { id: "series", label: "系列設定", disabled: !isVideo || !hasRules },
      { id: "settings", label: "設定", disabled: false }
    ];
    return /* @__PURE__ */ u$2(
      "div",
      {
        id: "al-modal",
        class: "al-modal-overlay",
        onClick: (e2) => {
          var _a;
          if (((_a = e2.target) == null ? void 0 : _a.id) === "al-modal") {
            ui.closeModal();
          }
        },
        children: /* @__PURE__ */ u$2("div", { class: `al-modal-content ${isDark ? "al-theme-dark" : ""}`, children: [
          /* @__PURE__ */ u$2("div", { class: "al-modal-header", children: [
            /* @__PURE__ */ u$2("strong", { style: { fontSize: "15px" }, children: "AniList 同步設定" }),
            /* @__PURE__ */ u$2("button", { class: "al-close-btn", title: "關閉", onClick: () => ui.closeModal(), children: "×" })
          ] }),
          /* @__PURE__ */ u$2("div", { class: "al-tabs-nav", children: tabs.map((tab) => /* @__PURE__ */ u$2(
            "button",
            {
              class: `al-tab-item ${activeTab === tab.id ? "active" : ""}`,
              disabled: tab.disabled,
              onClick: () => ui.setTab(tab.id),
              children: tab.label
            },
            tab.id
          )) }),
          /* @__PURE__ */ u$2("div", { class: "al-modal-body", children: /* @__PURE__ */ u$2("div", { class: "al-tab-pane", children: [
            activeTab === "home" && /* @__PURE__ */ u$2(HomeTab, {}),
            activeTab === "info" && /* @__PURE__ */ u$2(InfoTab, {}),
            activeTab === "series" && /* @__PURE__ */ u$2(SeriesTab, {}),
            activeTab === "settings" && /* @__PURE__ */ u$2(SettingsTab, {})
          ] }) })
        ] })
      }
    );
  }
  const STATUS_MAP = {
    [CONSTANTS.STATUS.TOKEN_ERROR]: { icon: "⚠️", text: "設定 Token" },
    [CONSTANTS.STATUS.UNBOUND]: { icon: "🔗", text: "連結 AniList" },
    [CONSTANTS.STATUS.BOUND]: { icon: "✅", text: "已連動" },
    [CONSTANTS.STATUS.STANDBY]: { icon: "⚪", text: "AniList" },
    [CONSTANTS.STATUS.SYNCING]: { icon: "🔄", text: "同步中..." },
    [CONSTANTS.STATUS.DONE]: { icon: "✅", text: "同步完成" },
    [CONSTANTS.STATUS.ERROR]: { icon: "❌", text: "錯誤" },
    [CONSTANTS.STATUS.INFO]: { icon: "ℹ️", text: "" },
    [CONSTANTS.STATUS.SKIPPED]: { icon: "⏭️", text: "已略過此集" }
  };
  const SHOW_TITLE_STATUSES = [
    CONSTANTS.STATUS.BOUND,
    CONSTANTS.STATUS.SYNCING,
    CONSTANTS.STATUS.DONE,
    CONSTANTS.STATUS.INFO,
    CONSTANTS.STATUS.ERROR,
    CONSTANTS.STATUS.SKIPPED
  ];
  function NavbarTrigger() {
    const { session, settings, ui } = useApp();
    const navStatus = session.navStatus.value;
    const rule = session.activeRule.value;
    const userStatus = session.userStatus.value;
    const cachedMedia = session.cachedMediaInfo.value;
    h$1(() => {
      if (navStatus.type === CONSTANTS.STATUS.DONE || navStatus.type === CONSTANTS.STATUS.INFO) {
        const timer = setTimeout(() => {
          session.navStatus.value = { type: CONSTANTS.STATUS.BOUND };
        }, 5e3);
        return () => clearTimeout(timer);
      }
      return void 0;
    }, [navStatus.type, navStatus.message, session]);
    const showTitle = Boolean(rule && SHOW_TITLE_STATUSES.includes(navStatus.type));
    const decodedTitle = rule ? decodeHTML(rule.title) : "";
    let userStatusText = "";
    if (showTitle && userStatus) {
      const statusConfig = CONSTANTS.ANI_STATUS[userStatus.status];
      userStatusText = statusConfig ? statusConfig.label : "";
      if (userStatus.progress > 0) {
        const totalEp = cachedMedia == null ? void 0 : cachedMedia.episodes;
        if (typeof totalEp === "number" && Number.isInteger(totalEp) && userStatus.status !== CONSTANTS.ANI_STATUS.COMPLETED.value) {
          userStatusText += `【Ep.${userStatus.progress}/${totalEp}】`;
        } else {
          userStatusText += `【Ep.${userStatus.progress}】`;
        }
      }
    }
    const mapped = STATUS_MAP[navStatus.type] ?? STATUS_MAP[CONSTANTS.STATUS.UNBOUND];
    const displayText = navStatus.message || mapped.text;
    const handleOpen = () => {
      const isVideo = typeof location !== "undefined" && location.href.includes(CONSTANTS.URLS.VIDEO_PAGE);
      const hasToken = Boolean(settings.token.value);
      ui.openModal(hasToken ? isVideo ? "home" : "settings" : "settings");
    };
    return /* @__PURE__ */ u$2("a", { class: "al-nav-link", id: "al-trigger", onClick: handleOpen, children: [
      /* @__PURE__ */ u$2("span", { id: "al-icon", children: mapped.icon }),
      /* @__PURE__ */ u$2("span", { id: "al-text", children: displayText }),
      /* @__PURE__ */ u$2(
        "span",
        {
          id: "al-user-status",
          class: "al-user-status",
          style: { display: showTitle && userStatusText ? "inline-block" : "none" },
          children: userStatusText
        }
      ),
      /* @__PURE__ */ u$2(
        "span",
        {
          id: "al-title",
          class: "al-nav-title",
          title: decodedTitle,
          style: { display: showTitle ? "inline-block" : "none" },
          children: decodedTitle
        }
      )
    ] });
  }
  function Toast() {
    const { ui } = useApp();
    const message = ui.toastMessage.value;
    if (!message) {
      return null;
    }
    return /* @__PURE__ */ u$2("div", { class: "al-toast", children: message });
  }
  function createAppContainer() {
    const storage = new GmStorageAdapter();
    const http = new GmHttpClient();
    const repo = new MappingRepository(storage, http);
    const settings = new SettingsStore(storage);
    const session = new SessionStore();
    const ui = new UiStore();
    const anilist = new AniListClient({
      http,
      getToken: () => settings.token.value,
      onRetryStatus: (message) => {
        session.navStatus.value = { type: CONSTANTS.STATUS.SYNCING, message };
      }
    });
    const bahamut = new BahamutClient(http);
    const mal = new MalClient(http, repo);
    const syoboi = new SyoboiClient(http);
    const wiki = new WikipediaClient(http);
    const credits = new CreditsService(session, anilist, mal, syoboi, wiki, repo);
    const sync = new SyncService(session, settings, ui, anilist, credits);
    const binding = new BindingService(session, ui, anilist, repo, sync);
    const monitor = new VideoMonitorService(
      session,
      settings,
      storage,
      repo,
      anilist,
      bahamut,
      credits,
      sync,
      binding
    );
    binding.setReloadHandler(() => monitor.loadEpisodeData());
    return {
      session,
      settings,
      ui,
      anilist,
      repo,
      credits,
      sync,
      binding,
      monitor
    };
  }
  async function bootstrap() {
    const container = createAppContainer();
    if (!container.settings.token.value) {
      Log.warn("Token 未設定");
    }
    setupOAuthListener(container.settings, container.ui);
    container.ui.isDarkMode.value = BahaPageAdapter.isDarkMode();
    BahaPageAdapter.observeDarkMode((isDark) => {
      container.ui.isDarkMode.value = isDark;
    });
    const overlayRoot = document.createElement("div");
    overlayRoot.id = "al-overlay-root";
    document.body.appendChild(overlayRoot);
    R(
      /* @__PURE__ */ u$2(AppContext.Provider, { value: container, children: [
        /* @__PURE__ */ u$2(Modal, {}),
        /* @__PURE__ */ u$2(Toast, {})
      ] }),
      overlayRoot
    );
    void BahaPageAdapter.waitForElement('a[href="index.php"]').then((indexLink) => {
      const nav = indexLink == null ? void 0 : indexLink.closest("ul");
      if (!nav || document.getElementById("al-trigger")) {
        return;
      }
      const li = document.createElement("li");
      li.className = "al-nav-item";
      nav.appendChild(li);
      R(
        /* @__PURE__ */ u$2(AppContext.Provider, { value: container, children: /* @__PURE__ */ u$2(NavbarTrigger, {}) }),
        li
      );
      container.sync.updateNavStatus();
    });
    void BahaPageAdapter.waitForElement(CONSTANTS.SELECTORS.BAHA.PAGE.inlineContainer).then(
      (anchor) => {
        if (!anchor || document.getElementById("al-inline-root")) {
          return;
        }
        const inlineRoot = document.createElement("div");
        inlineRoot.id = "al-inline-root";
        anchor.appendChild(inlineRoot);
        R(
          /* @__PURE__ */ u$2(AppContext.Provider, { value: container, children: /* @__PURE__ */ u$2(InlineInfo, {}) }),
          inlineRoot
        );
      }
    );
    container.monitor.start();
  }
  void bootstrap();

})();