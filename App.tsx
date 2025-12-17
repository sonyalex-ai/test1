import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { UserView } from './components/UserView';
import { AdminView } from './components/AdminView';
import { InventoryItem, ViewMode, Category, WithdrawalLog, WithdrawalRequest } from './types';
import * as storage from './services/storageService';

const App: React.FC = () => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [logs, setLogs] = useState<WithdrawalLog[]>([]);
  const [requests, setRequests] = useState<WithdrawalRequest[]>([]);
  const [currentView, setCurrentView] = useState<ViewMode>('user');

  // Initial Data Load
  useEffect(() => {
    setItems(storage.getInventory());
    setCategories(storage.getCategories());
    setLogs(storage.getLogs());
    setRequests(storage.getRequests());
  }, []);

  // --- Item Handlers ---
  const handleAddItem = (item: InventoryItem) => {
    const updatedItems = storage.saveItem(item);
    setItems([...updatedItems]); 
  };

  const handleUpdateItem = (item: InventoryItem) => {
    const updatedItems = storage.saveItem(item);
    setItems([...updatedItems]);
  };

  const handleDeleteItem = (id: string) => {
    const updatedItems = storage.deleteItem(id);
    setItems([...updatedItems]);
  };

  const handleUpdateQty = (id: string, delta: number) => {
    const updatedItems = storage.updateQuantity(id, delta);
    setItems([...updatedItems]);
  }

  // --- Category Handlers ---
  const handleAddCategory = (cat: Category) => {
    const updatedCats = storage.saveCategory(cat);
    setCategories([...updatedCats]);
  };

  const handleUpdateCategory = (cat: Category) => {
    const updatedCats = storage.saveCategory(cat);
    setCategories([...updatedCats]);
  };

  const handleDeleteCategory = (id: string) => {
    const updatedCats = storage.deleteCategory(id);
    setCategories([...updatedCats]);
  };

  // --- Withdrawal Handlers (Direct Admin Action) ---
  const handleWithdraw = (itemId: string, qty: number, person: string) => {
    const item = items.find(i => i.id === itemId);
    if (!item) return;

    // 1. Create Log
    const newLog: WithdrawalLog = {
      id: Date.now().toString(),
      itemId: itemId,
      itemName: item.name,
      quantity: qty,
      personName: person,
      timestamp: Date.now()
    };
    const updatedLogs = storage.addLog(newLog);
    setLogs([...updatedLogs]);

    // 2. Deduct Inventory
    const updatedItems = storage.updateQuantity(itemId, -qty);
    setItems([...updatedItems]);
  };

  // --- Request Handlers (User flow) ---
  const handleRequestWithdrawal = (itemId: string, qty: number, person: string) => {
    const item = items.find(i => i.id === itemId);
    if (!item) return;

    const newRequest: WithdrawalRequest = {
      id: Date.now().toString(),
      itemId: itemId,
      itemName: item.name,
      quantity: qty,
      personName: person,
      timestamp: Date.now(),
      status: 'pending'
    };

    const updatedRequests = storage.addRequest(newRequest);
    setRequests([...updatedRequests]);
  };

  const handleApproveRequest = (req: WithdrawalRequest) => {
    // 1. Process as a withdrawal (Log + Deduct)
    handleWithdraw(req.itemId, req.quantity, req.personName);

    // 2. Remove request from pending list
    const updatedRequests = storage.deleteRequest(req.id);
    setRequests([...updatedRequests]);
  };

  const handleRejectRequest = (id: string) => {
    if(window.confirm('確定要駁回此申請嗎？')) {
      const updatedRequests = storage.deleteRequest(id);
      setRequests([...updatedRequests]);
    }
  };

  return (
    <Layout currentView={currentView} onNavigate={setCurrentView}>
      {currentView === 'user' ? (
        <UserView 
          items={items} 
          onRequestWithdrawal={handleRequestWithdrawal}
        />
      ) : (
        <AdminView 
          items={items}
          categories={categories}
          logs={logs}
          requests={requests}
          onAdd={handleAddItem}
          onUpdate={handleUpdateItem}
          onDelete={handleDeleteItem}
          onUpdateQty={handleUpdateQty}
          onAddCategory={handleAddCategory}
          onUpdateCategory={handleUpdateCategory}
          onDeleteCategory={handleDeleteCategory}
          onWithdraw={handleWithdraw}
          onApproveRequest={handleApproveRequest}
          onRejectRequest={handleRejectRequest}
        />
      )}
    </Layout>
  );
};

export default App;