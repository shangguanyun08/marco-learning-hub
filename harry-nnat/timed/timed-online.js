(() => {
  const ids = ['04', '05'];
  const groups = ['answers', 'flags', 'eliminated'];
  const prefix = 'harry-nnat-timed:zozeck-v1:';
  const codePattern = /^[A-Fa-f0-9]{64}$/;
  const hex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  const bytesFromHex = code => Uint8Array.from(code.match(/../g), pair => parseInt(pair, 16));
  const toBase64 = bytes => btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''));
  const fromBase64 = value => Uint8Array.from(atob(value), char => char.charCodeAt(0));

  function savedValue(key) {
    try { return localStorage.getItem(prefix + key); } catch { return null; }
  }

  function saveValue(key, value) {
    try { localStorage.setItem(prefix + key, value); } catch {}
  }

  function track(attempt, action, time) {
    const values = attempt => Object.fromEntries(groups.map(name => [name, { ...attempt[name] }]));
    const before = values(attempt);
    const position = attempt.position;
    action(attempt);
    attempt.edits ??= {};
    if (position !== attempt.position) attempt.edits.position = time;
    for (const group of groups) {
      const after = attempt[group] || {};
      for (const index of new Set([...Object.keys(before[group]), ...Object.keys(after)])) {
        if (before[group][index] !== after[index]) attempt.edits[`${group}:${index}`] = time;
      }
    }
  }

  function combineAttempt(copies, resetAt) {
    const start = Math.min(...copies.map(copy => copy.startedAt));
    const deadline = Math.min(...copies.map(copy => copy.deadline));
    const submitted = copies.filter(copy => copy.endedAt && !copy.reset).sort((a, b) => a.endedAt - b.endedAt)[0];
    const resetTime = Math.min(resetAt ?? Infinity, ...copies.filter(copy => copy.reset).map(copy => copy.endedAt));
    const reset = resetTime < (submitted?.endedAt ?? Infinity);
    const cutoff = reset ? resetTime : submitted?.endedAt ?? deadline;
    const attempt = { id: copies[0].id, startedAt: start, deadline, position: 0, answers: {}, flags: {}, edits: {} };
    const stamps = new Map();
    for (const copy of copies) {
      function choose(key, value, set) {
        const at = copy.edits?.[key] ?? copy.startedAt;
        const order = JSON.stringify(value ?? null);
        const current = stamps.get(key);
        if (at > cutoff || (current && (at < current.at || (at === current.at && order <= current.order)))) return;
        stamps.set(key, { at, order });
        attempt.edits[key] = at;
        set();
      }
      choose('position', copy.position, () => { attempt.position = copy.position; });
      for (const group of groups) {
        const indices = new Set(Object.keys(copy[group] || {}));
        for (const key of Object.keys(copy.edits || {})) {
          if (key.startsWith(group + ':')) indices.add(key.slice(group.length + 1));
        }
        for (const index of indices) {
          const key = `${group}:${index}`;
          const value = copy[group]?.[index];
          choose(key, value, () => {
            attempt[group] ??= {};
            if (value === undefined) delete attempt[group][index];
            else attempt[group][index] = value;
          });
        }
      }
    }
    if (reset) {
      attempt.endedAt = resetTime;
      attempt.reset = true;
    } else if (submitted) {
      attempt.endedAt = submitted.endedAt;
      attempt.timedOut = submitted.timedOut;
    }
    return attempt;
  }

  function mergeForm(records) {
    const attempts = new Map();
    const resets = {};
    for (const record of records) {
      for (const [id, at] of Object.entries(record.resets || {})) resets[id] = Math.min(resets[id] ?? Infinity, at);
      for (const run of [record.active, ...(record.pending || []), ...record.history]) {
        if (!run) continue;
        if (!attempts.has(run.id)) attempts.set(run.id, []);
        attempts.get(run.id).push(run);
      }
    }
    const combined = Array.from(attempts, ([id, copies]) => combineAttempt(copies, resets[id]));
    const history = combined.filter(run => run.endedAt).sort((a, b) => a.endedAt - b.endedAt || a.id.localeCompare(b.id));
    const [active = null, ...pending] = combined.filter(run => !run.endedAt).sort((a, b) => b.startedAt - a.startedAt || a.id.localeCompare(b.id));
    return { active, history, pending, resets };
  }

  async function connect({ code, records, restore, onStatus, onConfirmed }) {
    const { create, merge, normalize, stable } = window.NNATSync;
    const keyBytes = bytesFromHex(code);
    const key = await crypto.subtle.importKey('raw', keyBytes, 'AES-GCM', false, ['encrypt', 'decrypt']);
    const digest = await crypto.subtle.digest('SHA-256', keyBytes);
    const bucket = 'timed-nnat-' + hex(new Uint8Array(digest));
    const deviceId = savedValue('device') || crypto.randomUUID();
    saveValue('device', deviceId);
    const stateOf = drafts => ({ version: 1, articles: Object.keys(drafts).length ? { [bucket]: [{ id: 'attempts', drafts }] } : {} });
    const draftsOf = state => normalize(state).articles[bucket]?.[0]?.drafts || {};
    const scope = new TextEncoder().encode(bucket);
    let drafts = {};
    try { drafts = draftsOf(JSON.parse(savedValue(bucket))); } catch {}
    let fingerprint = '';
    let lastEncrypted;

    async function getState() {
      const snapshot = Object.fromEntries(records());
      const next = stable(snapshot);
      const hasProgress = Object.values(snapshot).some(record => record.active || record.history.length || record.pending?.length || Object.keys(record.resets || {}).length);
      if (hasProgress && next !== fingerprint) {
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const payload = new TextEncoder().encode(next);
        const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: scope }, key, payload);
        const lastTime = Date.parse(drafts[deviceId]?.updatedAt) || 0;
        lastEncrypted = { iv: toBase64(iv), ciphertext: toBase64(new Uint8Array(cipher)), updatedAt: new Date(Math.max(Date.now(), lastTime + 1)).toISOString() };
        fingerprint = next;
      }
      return lastEncrypted ? merge(stateOf(drafts), stateOf({ [deviceId]: lastEncrypted })) : stateOf(drafts);
    }

    async function decryptDrafts(draftsToRead) {
      return Promise.all(Object.values(draftsToRead).map(async draft => {
        try {
          const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromBase64(draft.iv), additionalData: scope }, key, fromBase64(draft.ciphertext));
          return JSON.parse(new TextDecoder().decode(plain));
        } catch { return null; }
      }));
    }

    async function applyState(state) {
      drafts = draftsOf(state);
      saveValue(bucket, JSON.stringify(stateOf(drafts)));
      const snapshots = await decryptDrafts(drafts);
      const local = new Map(records());
      const revisions = ids.map(id => [id, mergeForm([local.get(id), ...snapshots.map(copy => copy?.[id]).filter(Boolean)])]);
      await restore(revisions);
    }

    let confirmedDrafts;
    return create({
      getState, applyState, onStatus, deviceId, keepalive: true,
      async onConfirmed(state) {
        const confirmed = draftsOf(state);
        const next = stable(confirmed);
        if (next === confirmedDrafts) return;
        const snapshots = await decryptDrafts(confirmed);
        confirmedDrafts = next;
        onConfirmed(ids.map(id => [id, mergeForm(snapshots.map(copy => copy?.[id]).filter(Boolean))]), bucket.slice(-8).toUpperCase());
      },
    });
  }

  function getCodes(backupCode) {
    const incoming = /^#sync=([A-Fa-f0-9]{64})$/.exec(location.hash)?.[1]?.toLowerCase();
    const stored = savedValue('sync-code') || backupCode;
    return { incoming, saved: codePattern.test(stored || '') ? stored : '' };
  }

  function progressLink(code) {
    const url = new URL(location.href);
    url.hash = 'sync=' + code;
    return url.href;
  }

  function openBackup() {
    return new Promise(resolve => {
      if (!window.indexedDB) return resolve(null);
      const request = indexedDB.open('harry-nnat-timed', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('progress');
      request.onerror = request.onblocked = () => resolve(null);
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => db.close();
        resolve({
          read(key) {
            return new Promise(done => {
              const transaction = db.transaction('progress');
              const value = transaction.objectStore('progress').get(key);
              value.onsuccess = () => done(value.result);
              value.onerror = () => done(undefined);
            }).catch(() => undefined);
          },
          write(key, value) {
            return new Promise(done => {
              const transaction = db.transaction('progress', 'readwrite');
              const store = transaction.objectStore('progress');
              transaction.oncomplete = () => done(true);
              transaction.onabort = () => done(false);
              if (ids.includes(key)) {
                const previous = store.get(key);
                previous.onsuccess = () => store.put(previous.result ? mergeForm([previous.result, value]) : value, key);
              } else {
                store.put(value, key);
              }
            }).catch(() => false);
          },
        });
      };
    }).catch(() => null);
  }

  window.NNATTimedOnline = {
    connect, track, getCodes, progressLink, mergeForm, openBackup,
    createCode: () => hex(crypto.getRandomValues(new Uint8Array(32))),
    saveCode: code => saveValue('sync-code', code),
  };
})();
