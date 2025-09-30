 // Pequeño wrapper para manejar JSON seguro en LocalStorage

 export const Storage = {
     get(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
         } catch (e) {
            console.error("Storage.get error", e);
           return fallback;
        }
 },
 set(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
   } catch (e) {
    console.error("Storage.set error", e);
  }
 },
 remove(key) {
    localStorage.removeItem(key);
    }
 };