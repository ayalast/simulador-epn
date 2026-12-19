/* Unión de progreso local ∪ nube. Un registro remoto no se borra porque un cliente no lo traiga. */
(function (root) {
  function byId(list) {
    var m = Object.create(null);
    (list || []).forEach(function (r) { if (r && r.id) m[String(r.id)] = r; });
    return m;
  }
  function recTs(r) {
    if (!r) return 0;
    return Math.max(Number(r.updatedAt) || 0, Number(r.deletedAt) || 0, Number(r.ts) || 0);
  }
  function mergeHist(local, remote) {
    var by = byId(remote);
    (local || []).forEach(function (r) {
      if (!r || !r.id) return;
      var id = String(r.id);
      var prev = by[id];
      if (!prev) { by[id] = r; return; }
      if (r.deleted && !prev.deleted) {
        var rDelTs = Math.max(Number(r.deletedAt) || 0, Number(r.updatedAt) || 0);
        var pUpdTs = Number(prev.updatedAt) || 0;
        by[id] = (rDelTs >= pUpdTs) ? Object.assign({}, prev, r) : prev;
      } else if (!r.deleted && prev.deleted) {
        var pDelTs = Math.max(Number(prev.deletedAt) || 0, Number(prev.updatedAt) || 0);
        var rUpdTs = Number(r.updatedAt) || 0;
        by[id] = (rUpdTs > pDelTs) ? r : prev;
      } else {
        var rT = recTs(r), pT = recTs(prev);
        if (rT !== pT) {
          by[id] = rT >= pT ? Object.assign({}, prev, r) : prev;
        } else {
          var rN = (r.qs && r.qs.length) || 0;
          var pN = (prev.qs && prev.qs.length) || 0;
          by[id] = rN >= pN ? Object.assign({}, prev, r) : prev;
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
      out[k] = unionArr((remote || {})[k], (local || {})[k]);
    });
    return out;
  }
  function safeNum(v) {
    var n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }
  function mergeActive(local, remote, clearedAt) {
    var cut = safeNum(clearedAt);
    var l = (local && typeof local.startMs === 'number' && local.startMs > cut) ? local : null;
    var r = (remote && typeof remote.startMs === 'number' && remote.startMs > cut) ? remote : null;
    if (!l) return r;
    if (!r) return l;
    return (l.startMs || 0) >= (r.startMs || 0) ? l : r;
  }
  function mergeState(local, remote) {
    local = local || {};
    remote = remote || {};
    var clearedAt = Math.max(safeNum(local.activeClearedAt), safeNum(remote.activeClearedAt));
    var res = {
      hist: mergeHist(local.hist, remote.hist),
      seen: mergeSeen(local.seen, remote.seen),
      seen1000: mergeSeen(local.seen1000, remote.seen1000),
      cfg: Object.assign({}, remote.cfg || {}, local.cfg || {}),
      active: mergeActive(local.active, remote.active, clearedAt)
    };
    if (clearedAt > 0) res.activeClearedAt = clearedAt;
    return res;
  }
  root.EPN_MERGE = { mergeHist: mergeHist, mergeSeen: mergeSeen, mergeState: mergeState, mergeActive: mergeActive };
})(typeof window !== 'undefined' ? window : globalThis);
