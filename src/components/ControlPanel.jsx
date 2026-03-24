import { Play, Square, RotateCcw, Settings, Info } from 'lucide-react';

export default function ControlPanel({
  isRunning,
  onStart,
  onStop,
  onReset,
  speed,
  setSpeed,
  nodeCount,
  setNodeCount,
  congestion,
  setCongestion,
  showDetails,
  setShowDetails
}) {
  return (
    <div className="w-80 bg-slate-800 flex flex-col h-full shadow-lg border-l border-slate-700 overflow-y-auto">
      <div className="p-6 border-b border-slate-700 flex items-center space-x-3">
        <Settings className="text-blue-400" size={24} />
        <h2 className="text-lg font-bold">Controls</h2>
      </div>

      <div className="p-6 flex-1 space-y-8">
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Playback</h3>
          <div className="grid grid-cols-3 gap-2">
            <button 
              onClick={onStart}
              disabled={isRunning}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${
                isRunning 
                  ? 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed' 
                  : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 active:scale-95'
              }`}
            >
              <div className={`${!isRunning ? 'rounded-full p-1' : ''}`}>
                <Play size={24} fill={isRunning ? "none" : "currentColor"} className="mb-1" />
              </div>
              <span className="text-xs font-medium text-slate-300 mt-1">Start</span>
            </button>
            
            <button 
              onClick={onStop}
              disabled={!isRunning}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${
                !isRunning 
                  ? 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed' 
                  : 'bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20 active:scale-95'
              }`}
            >
              <div className={`${isRunning ? 'rounded-lg p-1' : ''}`}>
                <Square size={24} fill={!isRunning ? "none" : "currentColor"} className="mb-1" />
              </div>
              <span className="text-xs font-medium text-slate-300 mt-1">Stop</span>
            </button>
            
            <button 
              onClick={onReset}
              className="flex flex-col items-center justify-center p-3 rounded-xl border bg-blue-500/10 border-blue-500/20 text-blue-400 hover:bg-blue-500/20 active:scale-95 transition-all text-slate-300"
            >
              <div className="rounded-full p-1">
                <RotateCcw size={24} className="mb-1" />
              </div>
              <span className="text-xs font-medium text-slate-300 mt-1">Reset</span>
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Settings</h3>
          
          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm">
              <label htmlFor="speed" className="text-slate-300">Animation Speed</label>
              <span className="text-emerald-400 font-mono text-xs bg-slate-900 px-2 py-1 rounded">{speed}x</span>
            </div>
            <input 
              id="speed"
              type="range" 
              min="0.5" max="3" step="0.5" 
              value={speed} onChange={(e) => setSpeed(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
          </div>
          
          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm">
              <label htmlFor="nodes" className="text-slate-300">Network Nodes</label>
              <span className="text-blue-400 font-mono text-xs bg-slate-900 px-2 py-1 rounded">{nodeCount}</span>
            </div>
            <input 
              id="nodes"
              type="range" 
              min="3" max="8" step="1" 
              value={nodeCount} onChange={(e) => setNodeCount(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <p className="text-xs text-slate-500 mt-1">Intermediate routers between sender & receiver</p>
          </div>
          
          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm">
              <label htmlFor="congestion" className="text-slate-300">Network Congestion</label>
              <span className="text-amber-400 font-mono text-xs bg-slate-900 px-2 py-1 rounded">{congestion}%</span>
            </div>
            <input 
              id="congestion"
              type="range" 
              min="0" max="100" step="10" 
              value={congestion} onChange={(e) => setCongestion(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Display</h3>
          <label className="flex items-center space-x-3 cursor-pointer p-3 bg-slate-900/50 rounded-lg border border-slate-700/50 hover:bg-slate-900 transition-colors">
            <div className="relative">
              <input 
                type="checkbox" 
                className="sr-only" 
                checked={showDetails}
                onChange={(e) => setShowDetails(e.target.checked)}
              />
              <div className={`block w-10 h-6 rounded-full transition-colors ${showDetails ? 'bg-indigo-500' : 'bg-slate-700'}`}></div>
              <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${showDetails ? 'transform translate-x-4' : ''}`}></div>
            </div>
            <span className="text-sm text-slate-300">Show Packet/Message Details</span>
          </label>
        </div>
      </div>
    </div>
  );
}
