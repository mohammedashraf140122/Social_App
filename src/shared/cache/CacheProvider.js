/**
 * Cache Provider — Set data structure (add, rm, get, getAll)
 */
class CacheProvider {
  constructor() {
    this.store = new Map();
  }

  add(key, value) {
    if (!this.store.has(key)) this.store.set(key, new Set());
    this.store.get(key).add(value);
    return this.getAll(key);
  }

  rm(key, value) {
    if (!this.store.has(key)) return [];
    this.store.get(key).delete(value);
    if (this.store.get(key).size === 0) this.store.delete(key);
    return this.getAll(key);
  }

  get(key) {
    return this.store.has(key) ? this.store.get(key) : new Set();
  }

  getAll(key) {
    return Array.from(this.get(key));
  }

  getKeysByPrefix(prefix) {
    return Array.from(this.store.keys()).filter((k) => k.startsWith(prefix));
  }
}

module.exports = new CacheProvider();
