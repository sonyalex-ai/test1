import React from 'react';
import { LayoutDashboard, Settings, Package, ClipboardList } from 'lucide-react';
import { ViewMode } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  currentView: ViewMode;
  onNavigate: (view: ViewMode) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentView, onNavigate }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar / Mobile Header */}
      <aside className="bg-slate-900 text-white w-full md:w-64 flex-shrink-0 flex flex-col">
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center space-x-2">
            <Package className="w-8 h-8 text-brand-500" />
            <h1 className="text-xl font-bold tracking-tight">文具管家</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">StationeryGuard v1.0</p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <button
            onClick={() => onNavigate('user')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
              currentView === 'user' 
                ? 'bg-brand-600 text-white shadow-lg' 
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="font-medium">前台總覽 (User)</span>
          </button>

          <button
            onClick={() => onNavigate('admin')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
              currentView === 'admin' 
                ? 'bg-brand-600 text-white shadow-lg' 
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span className="font-medium">後台管理 (Admin)</span>
          </button>
        </nav>

        <div className="p-4 bg-slate-800 m-4 rounded-lg">
          <div className="flex items-center space-x-2 text-yellow-400 mb-2">
             <ClipboardList className="w-4 h-4" />
             <span className="text-xs font-bold uppercase">系統提示</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            資料儲存於瀏覽器 LocalStorage。清除快取將遺失資料。
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto h-screen">
        <div className="p-4 md:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};