import React, { useState } from 'react';
import { InventoryItem, Category, WithdrawalLog, WithdrawalRequest } from '../types';
import { Plus, Trash2, Edit2, Sparkles, X, Save, ArrowBigUp, ArrowBigDown, ClipboardList, Tag, PackageMinus, Bell, CheckCircle, XCircle } from 'lucide-react';
import { generateRestockAnalysis } from '../services/geminiService';
import { StatusBadge } from './StatusBadge';

interface AdminViewProps {
  items: InventoryItem[];
  categories: Category[];
  logs: WithdrawalLog[];
  requests: WithdrawalRequest[];
  onAdd: (item: InventoryItem) => void;
  onUpdate: (item: InventoryItem) => void;
  onDelete: (id: string) => void;
  onUpdateQty: (id: string, delta: number) => void;
  
  // Category Actions
  onAddCategory: (cat: Category) => void;
  onUpdateCategory: (cat: Category) => void;
  onDeleteCategory: (id: string) => void;

  // Log Actions
  onWithdraw: (itemId: string, qty: number, person: string) => void;

  // Request Actions
  onApproveRequest: (req: WithdrawalRequest) => void;
  onRejectRequest: (id: string) => void;
}

const EmptyItem: InventoryItem = {
  id: '',
  name: '',
  category: '',
  description: '',
  quantity: 0,
  threshold: 10,
  unit: '個',
  remarks: '',
  lastUpdated: 0,
};

type Tab = 'inventory' | 'categories' | 'logs' | 'requests';

export const AdminView: React.FC<AdminViewProps> = ({ 
  items, categories, logs, requests,
  onAdd, onUpdate, onDelete, onUpdateQty,
  onAddCategory, onUpdateCategory, onDeleteCategory,
  onWithdraw, onApproveRequest, onRejectRequest
}) => {
  const [activeTab, setActiveTab] = useState<Tab>('inventory');
  
  // Item Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [formData, setFormData] = useState<InventoryItem>(EmptyItem);
  
  // Category Modal State
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [catFormData, setCatFormData] = useState<Category>({ id: '', name: '' });

  // Withdrawal Modal State
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [withdrawData, setWithdrawData] = useState({ itemId: '', quantity: 1, person: '' });
  
  // AI State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisReport, setAnalysisReport] = useState<string | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  // --- Handlers for Items ---

  const handleEdit = (item: InventoryItem) => {
    setEditingItem(item);
    setFormData({ ...item });
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingItem(null);
    setFormData({ ...EmptyItem, id: Date.now().toString(), category: categories[0]?.name || '' });
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      onUpdate(formData);
    } else {
      onAdd(formData);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('確定要刪除此項目嗎？')) {
      onDelete(id);
    }
  };

  // --- Handlers for Categories ---
  const handleEditCat = (cat: Category) => {
    setEditingCat(cat);
    setCatFormData({ ...cat });
    setIsCatModalOpen(true);
  };

  const handleAddCat = () => {
    setEditingCat(null);
    setCatFormData({ id: Date.now().toString(), name: '' });
    setIsCatModalOpen(true);
  };

  const handleSaveCat = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCat) {
      onUpdateCategory(catFormData);
    } else {
      onAddCategory(catFormData);
    }
    setIsCatModalOpen(false);
  };

  const handleDeleteCat = (id: string) => {
    if (window.confirm('確定要刪除此分類嗎？注意：已經使用此分類的品項將不會被修改。')) {
      onDeleteCategory(id);
    }
  }

  // --- Handlers for Withdrawal ---
  const openWithdrawModal = (item?: InventoryItem) => {
    setWithdrawData({
      itemId: item ? item.id : (items.length > 0 ? items[0].id : ''),
      quantity: 1,
      person: ''
    });
    setIsWithdrawModalOpen(true);
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if(!withdrawData.itemId) return;
    
    // Validation: Check stock
    const item = items.find(i => i.id === withdrawData.itemId);
    if (item && item.quantity < withdrawData.quantity) {
      alert(`庫存不足！目前僅剩 ${item.quantity} ${item.unit}`);
      return;
    }

    onWithdraw(withdrawData.itemId, withdrawData.quantity, withdrawData.person);
    setIsWithdrawModalOpen(false);
  };

  // --- Handlers for Requests ---
  const handleApprove = (req: WithdrawalRequest) => {
     const item = items.find(i => i.id === req.itemId);
     if (item && item.quantity < req.quantity) {
        if(!window.confirm(`庫存不足！目前庫存 ${item.quantity}，申請數量 ${req.quantity}。確定要強制核准嗎？(庫存將變為負數)`)) {
          return;
        }
     }
     onApproveRequest(req);
  };

  // --- Handlers for AI ---

  const handleGenerateReport = async () => {
    setIsAnalyzing(true);
    setAnalysisReport(null);
    setIsReportModalOpen(true);
    
    const report = await generateRestockAnalysis(items);
    setAnalysisReport(report);
    setIsAnalyzing(false);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h2 className="text-3xl font-bold text-slate-800">後台管理</h2>
           <p className="text-slate-500 mt-1">維護基本資料、設定水位與庫存盤點。</p>
        </div>
        <div className="flex gap-3">
           <button
             onClick={() => openWithdrawModal()}
             className="flex items-center px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors shadow-sm"
           >
             <PackageMinus className="w-4 h-4 mr-2" />
             登記領用
           </button>
           <button
             onClick={handleGenerateReport}
             className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors shadow-sm"
           >
             <Sparkles className="w-4 h-4 mr-2" />
             AI 補貨分析
           </button>
        </div>
      </header>

      {/* Tabs Navigation */}
      <div className="border-b border-slate-200">
        <nav className="-mb-px flex space-x-8 overflow-x-auto">
          <button
            onClick={() => setActiveTab('inventory')}
            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
              activeTab === 'inventory'
                ? 'border-brand-500 text-brand-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <ClipboardList className="w-4 h-4 mr-2" />
            庫存管理
          </button>
          
          <button
            onClick={() => setActiveTab('requests')}
            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center relative ${
              activeTab === 'requests'
                ? 'border-brand-500 text-brand-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <div className="relative">
              <Bell className="w-4 h-4 mr-2" />
              {requests.length > 0 && (
                <span className="absolute -top-2 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white ring-2 ring-white">
                  {requests.length}
                </span>
              )}
            </div>
            待領用確認
          </button>

          <button
            onClick={() => setActiveTab('categories')}
            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
              activeTab === 'categories'
                ? 'border-brand-500 text-brand-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <Tag className="w-4 h-4 mr-2" />
            分類管理
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
              activeTab === 'logs'
                ? 'border-brand-500 text-brand-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <PackageMinus className="w-4 h-4 mr-2" />
            領用記錄
          </button>
        </nav>
      </div>

      {/* TAB CONTENT: INVENTORY */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-200">
             <div className="flex gap-4">
                <div className="text-center px-4">
                   <div className="text-sm text-slate-500">總品項</div>
                   <div className="text-xl font-bold text-slate-800">{items.length}</div>
                </div>
                <div className="text-center px-4 border-l border-slate-100">
                   <div className="text-sm text-slate-500">缺貨中</div>
                   <div className="text-xl font-bold text-red-600">{items.filter(i => i.quantity === 0).length}</div>
                </div>
             </div>
             <button
                onClick={handleAddNew}
                className="flex items-center px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4 mr-2" />
                新增品項
              </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">操作</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">品項</th>
                    <th className="px-6 py-3 text-center text-xs font-semibold text-slate-500 uppercase">快速盤點</th>
                    <th className="px-6 py-3 text-center text-xs font-semibold text-slate-500 uppercase">目前數量</th>
                    <th className="px-6 py-3 text-center text-xs font-semibold text-slate-500 uppercase">安全水位</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">狀態</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex space-x-2">
                          <button onClick={() => handleEdit(item)} className="p-1 text-slate-400 hover:text-brand-600 transition-colors" title="編輯">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(item.id)} className="p-1 text-slate-400 hover:text-red-600 transition-colors" title="刪除">
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => openWithdrawModal(item)} className="p-1 text-slate-400 hover:text-slate-800 transition-colors" title="領用">
                            <PackageMinus className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-slate-900">{item.name}</div>
                        <div className="text-xs text-slate-500">{item.category}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center space-x-2">
                            <button 
                              onClick={() => onUpdateQty(item.id, -1)}
                              className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 active:scale-95"
                            >
                              <ArrowBigDown className="w-5 h-5" />
                            </button>
                            <button 
                              onClick={() => onUpdateQty(item.id, 1)}
                              className="p-1 rounded bg-brand-50 hover:bg-brand-100 text-brand-600 active:scale-95"
                            >
                              <ArrowBigUp className="w-5 h-5" />
                            </button>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                          <span className="text-lg font-bold font-mono">{item.quantity}</span>
                          <span className="text-xs text-slate-400 ml-1">{item.unit}</span>
                      </td>
                      <td className="px-6 py-4 text-center text-sm text-slate-500">
                          {item.threshold}
                      </td>
                      <td className="px-6 py-4">
                          <StatusBadge quantity={item.quantity} threshold={item.threshold} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: REQUESTS */}
      {activeTab === 'requests' && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
           {requests.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center">
               <div className="bg-green-50 p-4 rounded-full mb-4">
                  <CheckCircle className="w-8 h-8 text-green-500" />
               </div>
               <p className="text-slate-800 font-medium text-lg">目前沒有待確認的申請</p>
               <p className="text-slate-500 text-sm mt-1">前台提出的領用申請將會顯示在這裡。</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">申請時間</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">請領人</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">品項</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">申請數量</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase">審核</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                   {requests.map((req) => {
                     const item = items.find(i => i.id === req.itemId);
                     const hasStock = item ? item.quantity >= req.quantity : false;
                     
                     return (
                       <tr key={req.id} className="hover:bg-slate-50">
                         <td className="px-6 py-4 text-sm text-slate-500">
                           {new Date(req.timestamp).toLocaleString('zh-TW')}
                         </td>
                         <td className="px-6 py-4 font-medium text-slate-900">{req.personName}</td>
                         <td className="px-6 py-4 text-slate-700">
                           {req.itemName}
                           {!item && <span className="ml-2 text-red-500 text-xs">(品項已刪除)</span>}
                         </td>
                         <td className="px-6 py-4 text-slate-900 font-bold">
                           {req.quantity} 
                           <span className="text-slate-500 font-normal text-xs ml-1">
                             {item?.unit || '個'}
                           </span>
                           {!hasStock && (
                              <div className="text-xs text-red-600 mt-1">庫存不足 (剩 {item?.quantity})</div>
                           )}
                         </td>
                         <td className="px-6 py-4 text-right">
                           <div className="flex justify-end gap-2">
                              <button 
                                onClick={() => onRejectRequest(req.id)}
                                className="flex items-center px-3 py-1.5 border border-slate-300 text-slate-600 rounded-lg hover:bg-slate-100 hover:text-slate-800 transition-colors text-sm"
                              >
                                <XCircle className="w-4 h-4 mr-1.5" />
                                駁回
                              </button>
                              <button 
                                onClick={() => handleApprove(req)}
                                className="flex items-center px-3 py-1.5 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors text-sm shadow-sm"
                              >
                                <CheckCircle className="w-4 h-4 mr-1.5" />
                                確認
                              </button>
                           </div>
                         </td>
                       </tr>
                     );
                   })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: CATEGORIES */}
      {activeTab === 'categories' && (
        <div className="space-y-4">
           <div className="flex justify-end">
             <button
                onClick={handleAddCat}
                className="flex items-center px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4 mr-2" />
                新增分類
              </button>
           </div>
           
           <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden max-w-3xl mx-auto">
             <table className="min-w-full divide-y divide-slate-200">
               <thead className="bg-slate-50">
                 <tr>
                   <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">分類名稱</th>
                   <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">包含品項數</th>
                   <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase">操作</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-200">
                 {categories.map((cat) => {
                   const itemCount = items.filter(i => i.category === cat.name).length;
                   return (
                     <tr key={cat.id} className="hover:bg-slate-50">
                       <td className="px-6 py-4 font-medium text-slate-900">{cat.name}</td>
                       <td className="px-6 py-4 text-slate-500">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                            {itemCount} 個品項
                          </span>
                       </td>
                       <td className="px-6 py-4 text-right">
                          <div className="flex justify-end space-x-2">
                             <button onClick={() => handleEditCat(cat)} className="text-slate-400 hover:text-brand-600 transition-colors">
                               <Edit2 className="w-4 h-4" />
                             </button>
                             <button onClick={() => handleDeleteCat(cat.id)} className="text-slate-400 hover:text-red-600 transition-colors">
                               <Trash2 className="w-4 h-4" />
                             </button>
                          </div>
                       </td>
                     </tr>
                   );
                 })}
               </tbody>
             </table>
           </div>
        </div>
      )}

      {/* TAB CONTENT: LOGS */}
      {activeTab === 'logs' && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {logs.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
               尚無領用記錄
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">時間</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">品項</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">數量</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">領用人員</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                   {logs.map((log) => (
                     <tr key={log.id} className="hover:bg-slate-50">
                       <td className="px-6 py-4 text-sm text-slate-500">
                         {new Date(log.timestamp).toLocaleString('zh-TW')}
                       </td>
                       <td className="px-6 py-4 font-medium text-slate-900">{log.itemName}</td>
                       <td className="px-6 py-4 text-sm text-red-600 font-bold">-{log.quantity}</td>
                       <td className="px-6 py-4 text-sm text-slate-700">
                         <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-800 border border-slate-200">
                            {log.personName}
                         </span>
                       </td>
                     </tr>
                   ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* --- MODALS --- */}

      {/* Item Edit/Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-lg font-bold text-slate-800">
                {editingItem ? '編輯品項' : '新增品項'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">品項名稱</label>
                  <input
                    required
                    type="text"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">分類</label>
                   <select
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none bg-white"
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                  >
                    <option value="" disabled>請選擇分類</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">單位</label>
                   <input
                    required
                    type="text"
                    placeholder="例如：支、盒、包"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
                    value={formData.unit}
                    onChange={e => setFormData({...formData, unit: e.target.value})}
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">描述/規格</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                  />
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">目前數量</label>
                   <input
                    required
                    type="number"
                    min="0"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
                    value={formData.quantity}
                    onChange={e => setFormData({...formData, quantity: parseInt(e.target.value) || 0})}
                  />
                </div>
                 <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1 text-red-600">安全水位 (警示)</label>
                   <input
                    required
                    type="number"
                    min="0"
                    className="w-full px-3 py-2 border border-red-200 rounded-lg focus:ring-2 focus:ring-red-500 outline-none bg-red-50"
                    value={formData.threshold}
                    onChange={e => setFormData({...formData, threshold: parseInt(e.target.value) || 0})}
                  />
                </div>
                 <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">備註</label>
                  <textarea
                    rows={2}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none resize-none"
                    value={formData.remarks || ''}
                    onChange={e => setFormData({...formData, remarks: e.target.value})}
                  />
                </div>
              </div>
              
              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors flex items-center"
                >
                  <Save className="w-4 h-4 mr-2" />
                  儲存
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {isCatModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-lg font-bold text-slate-800">
                {editingCat ? '編輯分類' : '新增分類'}
              </h3>
              <button onClick={() => setIsCatModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCat} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">分類名稱</label>
                  <input
                    required
                    type="text"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition"
                    value={catFormData.name}
                    onChange={e => setCatFormData({...catFormData, name: e.target.value})}
                  />
                </div>
                <div className="pt-4 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsCatModalOpen(false)}
                    className="px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors flex items-center"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    儲存
                  </button>
                </div>
            </form>
          </div>
        </div>
      )}

      {/* Withdrawal Modal */}
      {isWithdrawModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
             <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-800 text-white">
              <h3 className="text-lg font-bold flex items-center">
                <PackageMinus className="w-5 h-5 mr-2" />
                登記領用 (直接扣除)
              </h3>
              <button onClick={() => setIsWithdrawModalOpen(false)} className="text-slate-300 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleWithdrawSubmit} className="p-6 space-y-4">
               <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">領用品項</label>
                  <select
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none bg-white"
                    value={withdrawData.itemId}
                    onChange={e => setWithdrawData({...withdrawData, itemId: e.target.value})}
                  >
                    <option value="" disabled>請選擇品項</option>
                    {items.map(i => (
                      <option key={i.id} value={i.id} disabled={i.quantity === 0}>
                        {i.name} (庫存: {i.quantity} {i.unit})
                      </option>
                    ))}
                  </select>
               </div>
               
               <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">領用數量</label>
                  <div className="flex items-center space-x-2">
                     <input
                      required
                      type="number"
                      min="1"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
                      value={withdrawData.quantity}
                      onChange={e => setWithdrawData({...withdrawData, quantity: parseInt(e.target.value) || 1})}
                    />
                     <span className="text-slate-500 text-sm whitespace-nowrap">
                       {withdrawData.itemId && items.find(i => i.id === withdrawData.itemId)?.unit}
                     </span>
                  </div>
               </div>

               <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">取用人員</label>
                  <input
                    required
                    type="text"
                    placeholder="請輸入姓名"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
                    value={withdrawData.person}
                    onChange={e => setWithdrawData({...withdrawData, person: e.target.value})}
                  />
               </div>

               <div className="pt-4 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsWithdrawModalOpen(false)}
                    className="px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors flex items-center"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    確認領用
                  </button>
                </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Report Modal */}
      {isReportModalOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl h-[80vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-purple-50">
              <div className="flex items-center text-purple-800">
                <Sparkles className="w-5 h-5 mr-2" />
                <h3 className="text-lg font-bold">AI 智慧補貨分析</h3>
              </div>
              <button onClick={() => setIsReportModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-auto p-8">
              {isAnalyzing ? (
                 <div className="flex flex-col items-center justify-center h-full space-y-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
                    <p className="text-slate-600 animate-pulse">正在分析庫存數據與生成報告...</p>
                 </div>
              ) : (
                <div className="prose prose-purple max-w-none">
                  {/* Simple text rendering that preserves newlines since we don't have a markdown lib */}
                   <div className="whitespace-pre-wrap font-sans text-slate-800 leading-relaxed">
                     {analysisReport}
                   </div>
                </div>
              )}
            </div>
            
            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end">
               <button
                  onClick={() => setIsReportModalOpen(false)}
                  className="px-4 py-2 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300 transition-colors"
                >
                  關閉
                </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};