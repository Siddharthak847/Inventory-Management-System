/**
 * SmartStock AI — IndexedDB Persistence Layer
 * Stores users, products, sales, quotations, suppliers, and session data.
 */
class SmartStockDatabase {
  constructor() {
    this.dbName = 'SmartStock_DB';
    this.dbVersion = 2;
    this.db = null;
  }

  async init() {
    return new Promise((resolve, reject) => {
      console.log('⏳ Opening SmartStock DB...');
      const req = indexedDB.open(this.dbName, this.dbVersion);
      
      req.onupgradeneeded = (e) => {
        console.log('⚙️ Upgrading SmartStock DB...');
        const db = e.target.result;
        const stores = ['users','sessions','sales','suppliers','anomalies','chatHistory'];
        stores.forEach(name => {
          if (!db.objectStoreNames.contains(name)) {
            const keyPath = name === 'sessions' ? 'id' : name === 'users' ? 'email' : 'id';
            db.createObjectStore(name, { keyPath });
            console.log(`✅ Created store: ${name}`);
          }
        });
      };

      req.onsuccess = (e) => { 
        this.db = e.target.result; 
        console.log('✅ SmartStock DB Ready'); 
        resolve(); 
      };

      req.onerror = (e) => { 
        console.error('❌ SmartStock DB Error:', e.target.error); 
        reject(e.target.error); 
      };
    });
  }

  _store(name, mode='readonly') {
    if (!this.db) throw new Error("Database not initialized");
    return this.db.transaction(name, mode).objectStore(name);
  }

  async saveUser(data) {
    return new Promise((res, rej) => {
      const r = this._store('users','readwrite').put(data);
      r.onsuccess = () => res(true); r.onerror = () => rej(r.error);
    });
  }

  async getUser(email) {
    return new Promise((res, rej) => {
      const r = this._store('users').get(email.toLowerCase());
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
  }

  async deleteUser(email) {
    return new Promise((res, rej) => {
      const r = this._store('users','readwrite').delete(email.toLowerCase());
      r.onsuccess = () => res(true); r.onerror = () => rej(r.error);
    });
  }

  async setSession(email) {
    return new Promise((res, rej) => {
      const r = this._store('sessions','readwrite').put({ id:'current_session', email: email.toLowerCase(), timestamp: Date.now() });
      r.onsuccess = () => res(true); r.onerror = () => rej(r.error);
    });
  }

  async getSession() {
    return new Promise((res, rej) => {
      const r = this._store('sessions').get('current_session');
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
  }

  async clearSession() {
    return new Promise((res, rej) => {
      const r = this._store('sessions','readwrite').delete('current_session');
      r.onsuccess = () => res(true); r.onerror = () => rej(r.error);
    });
  }
}

const DB_INSTANCE = new SmartStockDatabase();
window.InventoryDB = DB_INSTANCE;
