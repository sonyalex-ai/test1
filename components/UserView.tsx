import React, { useState } from 'react';
import { InventoryItem } from '../types';
import { Search, Filter, ClipboardEdit, X, Save } from 'lucide-react';
import { StatusBadge } from './StatusBadge';

interface UserViewProps {
  items: InventoryItem[];
  onRequestWithdrawal: (itemId: string, qty: number, person: string) => void;
}

export const UserView: React.FC<UserViewProps> = ({ items, onRequestWithdrawal }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showOnlyLowStock, setShowOnlyLowStock] = useState(false);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [requestData, setRequestData] = useState({ itemId: '', quantity: 1, person: '' });

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStock = showOnlyLowStock ? item.quantity <= item.threshold : true;
    return matchesSearch && matchesStock;
  });

  const handleOpenModal = (item?: InventoryItem) => {
    setRequestData({
      itemId: item ? item.id : '',
      quantity: 1,
      person: ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if(!requestData.itemId || !requestData.person) return;
    
    // Check local validation
    const item = items.find(i => i.id === requestData.itemId);
    if(item && requestData.quantity > item.quantity) {
       alert(`庫存不足！目前剩餘 ${item.quantity} ${item.unit}`);
       return;
    }

    onRequestWithdrawal(requestData.itemId, requestData.quantity, requestData.person);
    setIsModalOpen(false);
    alert('申請已送出，請等待管理員確認。');
  };

  return (
    <div className="space-y-6">
      <header className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
           <h2 className="text-3xl font-bold text-slate-800">庫存總覽</h2>
           <p className="text-slate-500 mt-1">查看即時文具備品庫存與狀態。</p>
        </div>
        <button
           onClick={() => handleOpenModal()}
           className="flex items-center justify-center px-4 py-3 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors shadow-lg shadow-brand-500/30"
        >
           <ClipboardEdit className="w-5 h-5 mr-2" />
           <span className="font-bold">申請領用</span>
        </button>
      </header>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div className="relative w-full sm:w-96">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-400" />
          </div>
          <input
            type="text"
            placeholder="搜尋品項、描述或分類..."
            className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg leading-5 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 sm:text-sm transition duration-150 ease-in-out"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex items-center space-x-4 w-full sm:w-auto">
          <label className="flex items-center space-x-2 cursor-pointer select-none">
            <div className="relative">
              <input 
                type="checkbox" 
                className="sr-only"
                checked={showOnlyLowStock}
                onChange={(e) => setShowOnlyLowStock(e.target.checked)}
              />
              <div className={`block w-10 h-6 rounded-full transition-colors ${showOnlyLowStock ? 'bg-red-500' : 'bg-slate-300'}`}></div>
              <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${showOnlyLowStock ? 'transform translate-x-4' : ''}`}></div>
            </div>
            <div className="flex items-center text-sm font-medium text-slate-700">
               <Filter className="w-4 h-4 mr-1.5" />
               僅顯示低庫存
            </div>
          </label>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">品項名稱</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">分類</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">描述</th>
                <th scope="col" className="px-6 py-4 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">庫存狀態</th>
                <th scope="col" className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">數量</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {filteredItems.length > 0 ? (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-slate-900">{item.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-slate-100 text-slate-600">
                        {item.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-slate-600 max-w-xs truncate" title={item.description}>{item.description}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <StatusBadge quantity={item.quantity} threshold={item.threshold} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className={`text-sm font-bold ${item.quantity <= item.threshold ? 'text-red-600' : 'text-slate-900'}`}>
                        {item.quantity} <span className="font-normal text-slate-500 text-xs">{item.unit}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                       <button
                         onClick={() => handleOpenModal(item)}
                         className="text-brand-600 hover:text-brand-800 text-sm font-medium hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
                         disabled={item.quantity === 0}
                       >
                         {item.quantity === 0 ? '無庫存' : '申請'}
                       </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    <p className="text-lg font-medium">查無資料</p>
                    <p className="text-sm">請嘗試調整搜尋關鍵字或篩選條件。</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      <div className="text-center text-sm text-slate-400 pb-4">
         共 {filteredItems.length} 筆資料
      </div>

      {/* Request Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
             <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-brand-600 text-white">
              <h3 className="text-lg font-bold flex items-center">
                <ClipboardEdit className="w-5 h-5 mr-2" />
                申請領用
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-brand-100 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
               <div className="p-3 bg-blue-50 text-blue-800 text-sm rounded-lg mb-4">
                  申請後需經管理員確認才會正式扣除庫存。
               </div>

               <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">領用品項</label>
                  <select
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none bg-white"
                    value={requestData.itemId}
                    onChange={e => setRequestData({...requestData, itemId: e.target.value})}
                  >
                    <option value="" disabled>請選擇品項</option>
                    {items.map(i => (
                      <option key={i.id} value={i.id} disabled={i.quantity === 0}>
                        {i.name} (剩餘: {i.quantity} {i.unit})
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
                      value={requestData.quantity}
                      onChange={e => setRequestData({...requestData, quantity: parseInt(e.target.value) || 1})}
                    />
                     <span className="text-slate-500 text-sm whitespace-nowrap">
                       {requestData.itemId && items.find(i => i.id === requestData.itemId)?.unit}
                     </span>
                  </div>
               </div>

               <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">請領人員</label>
                  <input
                    required
                    type="text"
                    placeholder="請輸入您的姓名"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
                    value={requestData.person}
                    onChange={e => setRequestData({...requestData, person: e.target.value})}
                  />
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
                    送出申請
                  </button>
                </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};