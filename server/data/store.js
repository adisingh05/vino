import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

class JsonStore {
  constructor(filename) {
    this.path = join(__dirname, filename);
    this.data = [];
    this._ensureDir();
    this._load();
  }

  _ensureDir() {
    const dir = dirname(this.path);
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  }

  _load() {
    try {
      if (existsSync(this.path)) {
        const raw = readFileSync(this.path, "utf-8");
        this.data = JSON.parse(raw);
      }
    } catch {
      this.data = [];
    }
  }

  _save() {
    writeFileSync(this.path, JSON.stringify(this.data, null, 2));
  }

  getAll() {
    return [...this.data];
  }

  getById(id) {
    return this.data.find((item) => item.id === id) || null;
  }

  create(item) {
    this.data.push(item);
    this._save();
    return item;
  }

  update(id, updates) {
    const idx = this.data.findIndex((item) => item.id === id);
    if (idx === -1) return null;
    this.data[idx] = { ...this.data[idx], ...updates };
    this._save();
    return this.data[idx];
  }

  delete(id) {
    const idx = this.data.findIndex((item) => item.id === id);
    if (idx === -1) return false;
    this.data.splice(idx, 1);
    this._save();
    return true;
  }

  find(predicate) {
    return this.data.filter(predicate);
  }

  findOne(predicate) {
    return this.data.find(predicate) || null;
  }

  count() {
    return this.data.length;
  }
}

export const productsStore = new JsonStore("products.json");
export const usersStore = new JsonStore("users.json");
export const ordersStore = new JsonStore("orders.json");
export const contactStore = new JsonStore("contacts.json");
