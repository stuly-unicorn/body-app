// The connection between the body app and the workout app: the connect code and the lock.
// No screens, storage or internet in here. Both apps hold this same file: change it in both, or they stop understanding each other.

export const REPO = 'stuly-unicorn/workout-feed', HELLO = 'BODY1.';
export const pathOf = (who) => `body/${who}.json`;

const toText = (bytes) => btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const toBytes = (text) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

// The code holds the key to the private storage and a second key for the lock. The second key exists only in these two apps.
export const newLock = () => toText(crypto.getRandomValues(new Uint8Array(32)));
export const makeCode = ({ token, lock, who }) => HELLO + toText(new TextEncoder().encode(JSON.stringify({ t: token, k: lock, w: who })));
export function readCode(text) { // null if it is not a complete code
  try {
    const { t, k, w } = JSON.parse(new TextDecoder().decode(toBytes(/BODY1\.([\w-]+)/.exec(text.replace(/\s+/g, ''))[1])));
    return /^github_pat_\w{30,}$/.test(t) && toBytes(k).length === 32 && ['a', 'b'].includes(w) ? { token: t, lock: k, who: w } : null;
  } catch { return null; }
}

const LABEL = new TextEncoder().encode('body-levels-1'), keyOf = (lock, use) => crypto.subtle.importKey('raw', toBytes(lock), 'AES-GCM', false, [use]);
// AES-GCM: unreadable without the second key, and any change to it is noticed. Always the same length, so the length says nothing either.
export async function lockUp(levels, lock, at = Date.now()) {
  const iv = crypto.getRandomValues(new Uint8Array(12)), text = new TextEncoder().encode(JSON.stringify({ v: 1, at, levels }).padEnd(2000));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: LABEL }, await keyOf(lock, 'encrypt'), text);
  return JSON.stringify({ v: 1, iv: toText(iv), data: toText(new Uint8Array(data)) });
}
// { v, at, levels }. Throws with the wrong key or a damaged file
export async function unlock(file, lock) {
  const { iv, data } = JSON.parse(file);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: toBytes(iv), additionalData: LABEL }, await keyOf(lock, 'decrypt'), toBytes(data))));
}
