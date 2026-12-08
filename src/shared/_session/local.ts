function set(key: string, value: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, value);
}

function get(key: string) {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(key);
}

function clear(key: string) {
  if (typeof window === "undefined") return;
  localStorage.removeItem(key);
}

function clearAll() {
  if (typeof window === "undefined") return;
  localStorage.clear();
}
  
  export const localService = { set, get, clear, clearAll }