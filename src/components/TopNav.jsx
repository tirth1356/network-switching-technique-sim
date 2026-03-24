import { Network, ArrowRightLeft, MessageSquare, Zap, GitCompare } from 'lucide-react';

export default function TopNav({ activeTab, setActiveTab, compareMode, setCompareMode, compareTab, setCompareTab }) {
  const tabs = [
    { id: 'circuit', label: 'Circuit Switching', icon: Zap },
    { id: 'packet', label: 'Packet Switching', icon: ArrowRightLeft },
    { id: 'message', label: 'Message Switching', icon: MessageSquare },
  ];

  return (
    <nav className="bg-slate-800 border-b border-slate-700 flex items-center justify-between px-6 py-4 shadow-md z-10">
      <div className="flex items-center space-x-3 text-emerald-400">
        <Network size={28} />
        <h1 className="text-xl font-bold text-slate-100 hidden md:block">Switching Techniques Simulator</h1>
      </div>
      
      <div className="flex items-center space-x-4">
        <div className="flex space-x-2 bg-slate-900 p-1 rounded-lg">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all duration-200 ${
                  isActive 
                    ? 'bg-slate-700 text-slate-50 shadow-sm font-medium' 
                    : 'text-slate-400 hover:text-slate-300 hover:bg-slate-800/50'
                }`}
              >
                <Icon size={18} className={isActive ? 'text-emerald-400' : ''} />
                <span className="text-sm">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Compare Mode Toggle */}
        <button
          onClick={() => setCompareMode(!compareMode)}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
            compareMode 
              ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' 
              : 'bg-slate-900 text-slate-400 hover:text-slate-300 border border-slate-700'
          }`}
        >
          <GitCompare size={18} />
          <span className="text-sm font-medium">Compare</span>
        </button>

        {/* Compare Tab Selector */}
        {compareMode && (
          <select
            value={compareTab}
            onChange={(e) => setCompareTab(e.target.value)}
            className="bg-slate-900 text-slate-300 px-3 py-2 rounded-lg border border-slate-700 text-sm focus:outline-none focus:border-indigo-500"
          >
            {tabs.filter(t => t.id !== activeTab).map(tab => (
              <option key={tab.id} value={tab.id}>{tab.label}</option>
            ))}
          </select>
        )}
      </div>
    </nav>
  );
}
