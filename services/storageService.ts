import { InventoryItem, Category, WithdrawalLog, WithdrawalRequest } from '../types';

const STORAGE_KEY_ITEMS = 'stationery_inventory_db_v1';
const STORAGE_KEY_CATEGORIES = 'stationery_categories_v1';
const STORAGE_KEY_LOGS = 'stationery_logs_v1';
const STORAGE_KEY_REQUESTS = 'stationery_requests_v1';

const INITIAL_DATA: InventoryItem[] = [
  {
    id: '1',
    name: 'A4 列印紙',
    description: 'Double A 80gsm, 500張/包',
    quantity: 50,
    threshold: 10,
    category: '紙張類',
    unit: '包',
    remarks: '會議室專用',
    lastUpdated: Date.now(),
  },
  {
    id: '2',
    name: '原子筆 (藍)',
    description: '0.5mm 按壓式',
    quantity: 5,
    threshold: 20,
    category: '書寫用具',
    unit: '支',
    remarks: '庫存偏低，需補貨',
    lastUpdated: Date.now(),
  },
  {
    id: '3',
    name: '3M 便利貼',
    description: '75x75mm 黃色',
    quantity: 12,
    threshold: 15,
    category: '辦公耗材',
    unit: '本',
    lastUpdated: Date.now(),
  },
  {
    id: '4',
    name: '訂書針',
    description: '10號針',
    quantity: 100,
    threshold: 20,
    category: '辦公耗材',
    unit: '盒',
    lastUpdated: Date.now(),
  }
];

const INITIAL_CATEGORIES: Category[] = [
  { id: 'c1', name: '書寫用具' },
  { id: 'c2', name: '紙張類' },
  { id: 'c3', name: '辦公耗材' },
  { id: 'c4', name: '電腦周邊' },
  { id: 'c5', name: '生活用品' },
];

// --- Items ---

export const getInventory = (): InventoryItem[] => {
  const data = localStorage.getItem(STORAGE_KEY_ITEMS);
  if (!data) {
    localStorage.setItem(STORAGE_KEY_ITEMS, JSON.stringify(INITIAL_DATA));
    return INITIAL_DATA;
  }
  return JSON.parse(data);
};

export const saveItem = (item: InventoryItem): InventoryItem[] => {
  const items = getInventory();
  const index = items.findIndex((i) => i.id === item.id);
  
  if (index >= 0) {
    items[index] = { ...item, lastUpdated: Date.now() };
  } else {
    items.push({ ...item, lastUpdated: Date.now() });
  }
  
  localStorage.setItem(STORAGE_KEY_ITEMS, JSON.stringify(items));
  return items;
};

export const deleteItem = (id: string): InventoryItem[] => {
  const items = getInventory();
  const newItems = items.filter((i) => i.id !== id);
  localStorage.setItem(STORAGE_KEY_ITEMS, JSON.stringify(newItems));
  return newItems;
};

export const updateQuantity = (id: string, delta: number): InventoryItem[] => {
  const items = getInventory();
  const index = items.findIndex(i => i.id === id);
  if (index >= 0) {
    const newQty = Math.max(0, items[index].quantity + delta);
    items[index] = { ...items[index], quantity: newQty, lastUpdated: Date.now() };
    localStorage.setItem(STORAGE_KEY_ITEMS, JSON.stringify(items));
  }
  return items;
};

// --- Categories ---

export const getCategories = (): Category[] => {
  const data = localStorage.getItem(STORAGE_KEY_CATEGORIES);
  if (!data) {
    localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(INITIAL_CATEGORIES));
    return INITIAL_CATEGORIES;
  }
  return JSON.parse(data);
};

export const saveCategory = (category: Category): Category[] => {
  const list = getCategories();
  const index = list.findIndex(c => c.id === category.id);
  if (index >= 0) {
    list[index] = category;
  } else {
    list.push(category);
  }
  localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(list));
  return list;
};

export const deleteCategory = (id: string): Category[] => {
  const list = getCategories();
  const newList = list.filter(c => c.id !== id);
  localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(newList));
  return newList;
};

// --- Logs ---

export const getLogs = (): WithdrawalLog[] => {
  const data = localStorage.getItem(STORAGE_KEY_LOGS);
  if (!data) {
    return [];
  }
  return JSON.parse(data);
};

export const addLog = (log: WithdrawalLog): WithdrawalLog[] => {
  const logs = getLogs();
  // Add new log to the beginning
  const newLogs = [log, ...logs];
  localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(newLogs));
  return newLogs;
};

// --- Requests ---

export const getRequests = (): WithdrawalRequest[] => {
  const data = localStorage.getItem(STORAGE_KEY_REQUESTS);
  if (!data) {
    return [];
  }
  return JSON.parse(data);
};

export const addRequest = (request: WithdrawalRequest): WithdrawalRequest[] => {
  const list = getRequests();
  const newList = [...list, request];
  localStorage.setItem(STORAGE_KEY_REQUESTS, JSON.stringify(newList));
  return newList;
};

export const deleteRequest = (id: string): WithdrawalRequest[] => {
  const list = getRequests();
  const newList = list.filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEY_REQUESTS, JSON.stringify(newList));
  return newList;
};