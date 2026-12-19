/**
 * Cloudflare Pages Function — GET/POST /api/sync
 * Binding KV: EPN_SYNC -> key epn_unified_progress
 *
 * Backward-compatible con sesiones activas:
 *   GET  /api/sync?pin=... (o header X-EPN-Pin)
 *   POST /api/sync?pin=... (o header X-EPN-Pin)
 *
 * KV vive fuera del deploy estático: redesplegar Pages no borra el historial.
 */

const DEFAULT_PIN = '235677';
const KV_KEY = 'epn_unified_progress';
const MAX_BODY_BYTES = 5 * 1024 * 1024; // 5 MiB guard

function emptyState() {
  return { updatedAt: 0, data: { hist: [], seen: {}, seen1000: {}, cfg: {}, active: null, activeClearedAt: 0 } };
}

function allowedOrigin(request) {
  var origin = request && request.headers ? request.headers.get('Origin') : '';
  if (!origin) return 'https://simulador-epn.pages.dev';
  if (
    origin === 'https://simulador-epn.pages.dev' ||
    /^https:\/\/[a-z0-9-]+\.simulador-epn\.pages\.dev$/i.test(origin) ||
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)
  ) {
    return origin;
  }
  return 'https://simulador-epn.pages.dev';
}

function json(body, status, request) {
  return new Response(JSON.stringify(body), {
    status: status || 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'Vary': 'Origin',
      'Access-Control-Allow-Origin': allowedOrigin(request),
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-EPN-Pin, Authorization',
    },
  });
}

function expectedPin(env) {
  return (env && env.SYNC_PIN) ? String(env.SYNC_PIN) : DEFAULT_PIN;
}

function pinFrom(request) {
  var hdr = request.headers.get('X-EPN-Pin');
  if (hdr) return hdr.trim();
  var auth = request.headers.get('Authorization');
  if (auth && auth.indexOf('Bearer ') === 0) return auth.slice(7).trim();
  return new URL(request.url).searchParams.get('pin');
}

function unauthorized(request) {
  return json({ ok: false, error: 'PIN de seguridad incorrecto' }, 401, request);
}

function byId(list) {
  var m = Object.create(null);
  (list || []).forEach(function (r) {
    if (r && typeof r === 'object' && typeof r.id === 'string' && r.id.length > 0 && r.id.length <= 128) {
      m[r.id] = r;
    }
  });
  return m;
}

function recVersionTs(r) {
  if (!r || typeof r !== 'object') return 0;
  return Math.max(Number(r.updatedAt) || 0, Number(r.deletedAt) || 0, Number(r.ts) || 0);
}

function mergeHist(local, remote) {
  var by = byId(remote);
  (local || []).forEach(function (r) {
    if (!r || typeof r !== 'object' || typeof r.id !== 'string' || !r.id || r.id.length > 128) return;
    var prev = by[r.id];
    if (!prev) { by[r.id] = r; return; }
    if (r.deleted && !prev.deleted) {
      var delTs = Math.max(Number(r.deletedAt) || 0, Number(r.updatedAt) || 0) || Date.now();
      var pUpd = Number(prev.updatedAt) || 0;
      if (delTs >= pUpd) {
        by[r.id] = Object.assign({}, prev, r, { deleted: true, deletedAt: delTs, updatedAt: delTs });
      }
    } else if (!r.deleted && prev.deleted) {
      // Prevent stale clients from resurrecting deleted attempts unless explicitly newer
      var rUpd = Number(r.updatedAt) || 0;
      var pDel = Math.max(Number(prev.deletedAt) || 0, Number(prev.updatedAt) || 0, Number(prev.ts) || 0);
      if (rUpd > pDel) {
        by[r.id] = r;
      }
    } else {
      var rN = (r.qs && r.qs.length) || 0;
      var pN = (prev.qs && prev.qs.length) || 0;
      var rTs = recVersionTs(r);
      var pTs = recVersionTs(prev);
      if (rTs > pTs || (rTs === pTs && rN >= pN)) {
        by[r.id] = Object.assign({}, prev, r);
      }
    }
  });
  return Object.keys(by).map(function (k) { return by[k]; })
    .sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); });
}

function unionArr(a, b) {
  var s = Object.create(null), out = [];
  (a || []).concat(b || []).forEach(function (x) {
    var k = String(x);
    if (!s[k]) { s[k] = 1; out.push(x); }
  });
  return out;
}

function mergeSeen(local, remote) {
  var keys = Object.create(null);
  Object.keys(remote || {}).forEach(function (k) { keys[k] = 1; });
  Object.keys(local || {}).forEach(function (k) { keys[k] = 1; });
  var out = {};
  Object.keys(keys).forEach(function (k) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
    out[k] = unionArr((remote || {})[k], (local || {})[k]);
  });
  return out;
}

function mergeActive(local, remote, localClearedAt, remoteClearedAt) {
  var clearedAt = Math.max(Number(localClearedAt) || 0, Number(remoteClearedAt) || 0);
  var validLocal = (local && typeof local === 'object' && Array.isArray(local.qs) && typeof local.startMs === 'number') ? local : null;
  var validRemote = (remote && typeof remote === 'object' && Array.isArray(remote.qs) && typeof remote.startMs === 'number') ? remote : null;

  if (validLocal && (Number(validLocal.updatedAt) || Number(validLocal.startMs) || 0) <= clearedAt) validLocal = null;
  if (validRemote && (Number(validRemote.updatedAt) || Number(validRemote.startMs) || 0) <= clearedAt) validRemote = null;

  if (!validLocal) return validRemote;
  if (!validRemote) return validLocal;
  var lTs = Number(validLocal.updatedAt) || Number(validLocal.startMs) || 0;
  var rTs = Number(validRemote.updatedAt) || Number(validRemote.startMs) || 0;
  return lTs >= rTs ? validLocal : validRemote;
}

function mergeState(incoming, stored) {
  incoming = (incoming && typeof incoming === 'object') ? incoming : {};
  stored = (stored && typeof stored === 'object') ? stored : {};
  var incomingHist = Array.isArray(incoming.hist) ? incoming.hist : [];
  var storedHist = Array.isArray(stored.hist) ? stored.hist : [];
  var clearedAt = Math.max(Number(incoming.activeClearedAt || 0), Number(stored.activeClearedAt || 0));
  return {
    hist: mergeHist(incomingHist, storedHist),
    seen: mergeSeen(incoming.seen, stored.seen),
    seen1000: mergeSeen(incoming.seen1000, stored.seen1000),
    cfg: Object.assign({}, stored.cfg || {}, incoming.cfg || {}),
    active: mergeActive(incoming.active, stored.active, incoming.activeClearedAt, stored.activeClearedAt),
    activeClearedAt: clearedAt
  };
}

export async function onRequestOptions(context) {
  return json({ ok: true }, 200, context.request);
}

export async function onRequestGet(context) {
  if (pinFrom(context.request) !== expectedPin(context.env)) return unauthorized(context.request);
  var kv = context.env.EPN_SYNC;
  if (!kv) return json({ ok: false, error: 'KV EPN_SYNC no configurado' }, 500, context.request);
  var stored = (await kv.get(KV_KEY, 'json')) || emptyState();
  return json({ ok: true, data: stored }, 200, context.request);
}

export async function onRequestPost(context) {
  if (pinFrom(context.request) !== expectedPin(context.env)) return unauthorized(context.request);
  var kv = context.env.EPN_SYNC;
  if (!kv) return json({ ok: false, error: 'KV EPN_SYNC no configurado' }, 500, context.request);

  var rawText;
  try {
    rawText = await context.request.text();
  } catch (e) {
    return json({ ok: false, error: 'Error leyendo cuerpo de solicitud' }, 400, context.request);
  }
  if (rawText.length > MAX_BODY_BYTES) {
    return json({ ok: false, error: 'Payload excede el tamaño máximo permitido' }, 413, context.request);
  }

  var body;
  try {
    body = JSON.parse(rawText);
  } catch (e) {
    return json({ ok: false, error: 'JSON inválido' }, 400, context.request);
  }
  if (!body || typeof body !== 'object') {
    return json({ ok: false, error: 'Estructura JSON inválida' }, 400, context.request);
  }

  var incoming = (body.data && typeof body.data === 'object') ? body.data : {};
  var storedWrap = (await kv.get(KV_KEY, 'json')) || emptyState();
  var stored = (storedWrap && storedWrap.data) || {};

  var activeIn = incoming.active && typeof incoming.active === 'object' ? incoming.active : null;
  if (activeIn && (!Array.isArray(activeIn.qs) || typeof activeIn.startMs !== 'number' || typeof activeIn.limitMs !== 'number')) {
    activeIn = null;
  }
  incoming.active = activeIn;

  var mergedData = mergeState(incoming, stored);
  var merged = { updatedAt: Date.now(), data: mergedData };
  await kv.put(KV_KEY, JSON.stringify(merged));
  return json({ ok: true, data: merged }, 200, context.request);
}
