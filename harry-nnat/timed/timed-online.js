(() => {
  const ids = ['04', '04-retake', '05', 'mistake-review'];
  const groups = ['answers', 'flags', 'eliminated'];
  const prefix = 'harry-nnat-timed:zozeck-v1:';
  const codePattern = /^[A-Fa-f0-9]{64}$/;
  const pairingKey = prefix + 'account-state';
  const accountRoute = 'https://marco-10-word-meaning-trial.alexsoton.chatgpt.site/harry/nnat-connect';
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
    const deadline = Math.min(...copies.map(copy => copy.deadline).filter(Number.isFinite));
    const practice = copies.some(copy => copy.practice);
    const submitted = copies.filter(copy => copy.endedAt && !copy.reset && !(practice && copy.timedOut))
      .sort((a, b) => a.endedAt - b.endedAt)[0];
    const resetTime = Math.min(resetAt ?? Infinity, ...copies.filter(copy => copy.reset).map(copy => copy.endedAt));
    const reset = resetTime < (submitted?.endedAt ?? Infinity);
    const cutoff = reset ? resetTime : submitted?.endedAt ?? (practice ? Infinity : deadline);
    const attempt = { id: copies[0].id, startedAt: start, position: 0, answers: {}, flags: {}, edits: {} };
    if (Number.isFinite(deadline)) attempt.deadline = deadline;
    if (practice) attempt.practice = true;
    const scopeTime = copy => copy.edits?.questionIndices ?? copy.startedAt;
    const scoped = copies.filter(copy => copy.questionIndices).sort((a, b) =>
      scopeTime(a) - scopeTime(b) || JSON.stringify(a.questionIndices).localeCompare(JSON.stringify(b.questionIndices)))[0];
    const questionKey = JSON.stringify(scoped?.questionIndices);
    if (scoped) {
      attempt.questionIndices = scoped.questionIndices;
      attempt.edits.questionIndices = scopeTime(scoped);
    }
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
      if (JSON.stringify(copy.questionIndices) === questionKey) {
        choose('position', copy.position, () => { attempt.position = copy.position; });
      }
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
    if (practice) {
      attempt.checks = {};
      const ordered = (left, right) => left.at - right.at || left.choice.localeCompare(right.choice);
      const indices = new Set(copies.flatMap(copy => Object.keys(copy.checks || {})));
      for (const index of indices) {
        const sequences = copies.map(copy => copy.checks?.[index]).filter(Boolean);
        const first = sequences.map(sequence => sequence[0]).filter(check => check?.at <= cutoff).sort(ordered)[0];
        if (!first) continue;
        const second = sequences.filter(([check]) => check?.at === first.at && check.choice === first.choice)
          .map(sequence => sequence[1]).filter(check => check?.at <= cutoff).sort(ordered)[0];
        attempt.checks[index] = second ? [first, second] : [first];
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

  async function scopeFor(code) {
    const bytes = bytesFromHex(code);
    const key = await crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt', 'decrypt']);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    const bucket = 'timed-nnat-' + hex(new Uint8Array(digest));
    return { key, bucket, data: new TextEncoder().encode(bucket) };
  }

  async function connect({ code, legacyCode, records, restore, onStatus, onConfirmed }) {
    const { create, merge, normalize, stable } = window.NNATSync;
    const scope = await scopeFor(code);
    const { key, bucket } = scope;
    const legacy = legacyCode && code !== legacyCode ? await scopeFor(legacyCode) : null;
    const deviceId = savedValue('device') || crypto.randomUUID();
    saveValue('device', deviceId);
    const stateOf = drafts => ({ version: 1, articles: Object.keys(drafts).length ? { [bucket]: [{ id: 'attempts', drafts }] } : {} });
    const draftsOf = (state, name = bucket) => normalize(state).articles[name]?.[0]?.drafts || {};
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
        const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: scope.data }, key, payload);
        const lastTime = Date.parse(drafts[deviceId]?.updatedAt) || 0;
        lastEncrypted = { iv: toBase64(iv), ciphertext: toBase64(new Uint8Array(cipher)), updatedAt: new Date(Math.max(Date.now(), lastTime + 1)).toISOString() };
        fingerprint = next;
      }
      return lastEncrypted ? merge(stateOf(drafts), stateOf({ [deviceId]: lastEncrypted })) : stateOf(drafts);
    }

    async function decryptDrafts(draftsToRead, group = scope) {
      return Promise.all(Object.values(draftsToRead).map(async draft => {
        try {
          const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromBase64(draft.iv), additionalData: group.data }, group.key, fromBase64(draft.ciphertext));
          return JSON.parse(new TextDecoder().decode(plain));
        } catch { return null; }
      }));
    }

    let transport;
    let legacyFingerprint;
    let recovered = [];
    let cachedLegacy;
    if (legacy) {
      try { cachedLegacy = JSON.parse(savedValue(legacy.bucket)); } catch {}
    }
    async function applyState(state) {
      drafts = draftsOf(state);
      saveValue(bucket, JSON.stringify(stateOf(drafts)));
      const snapshots = await decryptDrafts(drafts);
      if (legacy) {
        const oldDrafts = draftsOf(cachedLegacy ? merge(cachedLegacy, state) : state, legacy.bucket);
        const next = stable(oldDrafts);
        if (next !== legacyFingerprint) {
          recovered = await decryptDrafts(oldDrafts, legacy);
          legacyFingerprint = next;
        }
      }
      const local = new Map(records());
      const revisions = ids.map(id => [id, mergeForm([local.get(id), ...[...snapshots, ...recovered].map(copy => copy?.[id]).filter(Boolean)])]);
      const changed = await restore(revisions);
      if (changed && recovered.some(Boolean)) transport.sync();
    }

    let confirmedDrafts;
    transport = create({
      getState, applyState, onStatus, deviceId, keepalive: true,
      async onConfirmed(state) {
        const confirmed = draftsOf(state);
        const next = stable(confirmed);
        if (next === confirmedDrafts) return;
        const snapshots = await decryptDrafts(confirmed);
        confirmedDrafts = next;
        onConfirmed(ids.map(id => [id, mergeForm(snapshots.map(copy => copy?.[id]).filter(Boolean))]));
      },
    });
    return transport;
  }

  function getAccount(backupCode) {
    const stored = savedValue('account-code') || backupCode;
    const query = new URLSearchParams(location.hash.slice(1));
    const received = query.get('nnat-sync');
    const returned = received !== null || query.has('nnat-unavailable');
    if (!returned) return { code: codePattern.test(stored || '') ? stored : '' };

    history.replaceState(null, '', location.pathname + location.search);
    let expected;
    try {
      expected = sessionStorage.getItem(pairingKey);
      sessionStorage.removeItem(pairingKey);
    } catch {}
    const valid = Boolean(expected && query.get('state') === expected && codePattern.test(received || ''));
    return { code: valid ? received : codePattern.test(stored || '') ? stored : '', returned };
  }

  function openAccount(automatic = false) {
    const state = crypto.randomUUID();
    try {
      if (automatic && sessionStorage.getItem(pairingKey + ':tried')) return false;
      sessionStorage.setItem(pairingKey, state);
      sessionStorage.setItem(pairingKey + ':tried', '1');
    } catch { return false; }
    const target = new URL(accountRoute);
    target.searchParams.set('state', state);
    const signIn = new URL('/signin-with-chatgpt', target);
    signIn.searchParams.set('return_to', target.pathname + target.search);
    location.assign(automatic ? target.href : signIn.href);
    return true;
  }

  function canReuseFamilySignIn() {
    try { return Boolean(localStorage.getItem('harry-meaning-ai:connection-v1')); } catch { return false; }
  }

  function legacyCode(backupCode) {
    const value = savedValue('sync-code') || backupCode;
    return codePattern.test(value || '') ? value : '';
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
    connect, track, getAccount, openAccount, canReuseFamilySignIn, legacyCode, mergeForm, openBackup,
    saveAccount: code => saveValue('account-code', code),
  };
})();
