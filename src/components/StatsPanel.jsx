import { Activity, Clock, Zap, AlertTriangle } from 'lucide-react';

export default function StatsPanel({ stats, type }) {
  const getThemeColor = () => {
    switch (type) {
      case 'circuit': return 'text-blue-400 border-blue-500/30 bg-blue-500/10';
      case 'packet': return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
      case 'message': return 'text-violet-400 border-violet-500/30 bg-violet-500/10';
      default: return 'text-slate-400';
    }
  };

  return (
    <div className="absolute bottom-4 left-4 right-4 z-20">
      <div className="bg-slate-800/95 backdrop-blur-md rounded-xl border border-slate-700 shadow-2xl overflow-hidden p-4">
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg ${getThemeColor()}`}>
              <Activity size={18} />
            </div>
            <div>
              <div className="text-xs text-slate-400 uppercase tracking-wide">Live Stats</div>
              <div className="text-sm font-semibold capitalize">{type} Switching</div>
            </div>
          </div>
          
          <div className="flex space-x-6">
            <div className="flex flex-col items-center">
              <div className="flex items-center space-x-1 text-slate-400 text-xs mb-1">
                <Clock size={12} />
                <span>Delay</span>
              </div>
              <div className="text-lg font-mono font-bold text-slate-100">
                {stats.delay.toFixed(1)}<span className="text-xs text-slate-500 ml-1">ms</span>
              </div>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="flex items-center space-x-1 text-slate-400 text-xs mb-1">
                <Zap size={12} />
                <span>Throughput</span>
              </div>
              <div className="text-lg font-mono font-bold text-slate-100">
                {stats.throughput.toFixed(1)}<span className="text-xs text-slate-500 ml-1">kbps</span>
              </div>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="flex items-center space-x-1 text-slate-400 text-xs mb-1">
                <AlertTriangle size={12} className={stats.packetLoss > 0 ? "text-amber-400" : ""} />
                <span>Loss</span>
              </div>
              <div className="text-lg font-mono font-bold text-slate-100">
                {(stats.packetLoss * 100).toFixed(1)}<span className="text-xs text-slate-500 ml-1">%</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
