import { ArrowRight, Zap, Clock, Shield, TrendingUp, AlertCircle } from 'lucide-react';

export default function ComparisonPanel({ type1, type2 }) {
  const techniques = {
    circuit: {
      name: 'Circuit Switching',
      color: 'blue',
      setup: 'Required',
      routing: 'Fixed path',
      bandwidth: 'Dedicated',
      delay: 'Low (after setup)',
      reliability: 'High',
      efficiency: 'Low for bursty traffic'
    },
    packet: {
      name: 'Packet Switching',
      color: 'emerald',
      setup: 'Not required',
      routing: 'Dynamic per packet',
      bandwidth: 'Shared',
      delay: 'Variable',
      reliability: 'Medium (packet loss possible)',
      efficiency: 'High for bursty traffic'
    },
    message: {
      name: 'Message Switching',
      color: 'violet',
      setup: 'Not required',
      routing: 'Store-and-forward',
      bandwidth: 'Shared',
      delay: 'High (store delays)',
      reliability: 'High',
      efficiency: 'Low for real-time'
    }
  };

  const tech1 = techniques[type1];
  const tech2 = techniques[type2];

  const comparisons = [
    { icon: Zap, label: 'Setup Time', key: 'setup' },
    { icon: ArrowRight, label: 'Routing', key: 'routing' },
    { icon: TrendingUp, label: 'Bandwidth', key: 'bandwidth' },
    { icon: Clock, label: 'Delay', key: 'delay' },
    { icon: Shield, label: 'Reliability', key: 'reliability' },
    { icon: AlertCircle, label: 'Efficiency', key: 'efficiency' }
  ];

  return (
    <div className="bg-slate-800 border-t-2 border-slate-700 p-4">
      <div className="max-w-6xl mx-auto">
        <h3 className="text-lg font-bold text-slate-100 mb-4 flex items-center space-x-2">
          <span className="text-2xl">⚖️</span>
          <span>Key Differences</span>
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {comparisons.map((comp, idx) => {
            const Icon = comp.icon;
            return (
              <div key={idx} className="bg-slate-900/50 rounded-lg p-3 border border-slate-700">
                <div className="flex items-center space-x-2 mb-2">
                  <Icon size={16} className="text-slate-400" />
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    {comp.label}
                  </span>
                </div>
                <div className="flex items-center justify-between space-x-3">
                  <div className="flex-1">
                    <div className={`text-sm font-medium text-${tech1.color}-400 mb-1`}>
                      {tech1[comp.key]}
                    </div>
                    <div className="text-xs text-slate-500">{tech1.name}</div>
                  </div>
                  <div className="text-slate-600">vs</div>
                  <div className="flex-1 text-right">
                    <div className={`text-sm font-medium text-${tech2.color}-400 mb-1`}>
                      {tech2[comp.key]}
                    </div>
                    <div className="text-xs text-slate-500">{tech2.name}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="mt-4 p-3 bg-indigo-500/10 border border-indigo-500/30 rounded-lg">
          <p className="text-sm text-slate-300 leading-relaxed">
            <span className="font-semibold text-indigo-400">Quick Summary:</span>{' '}
            {type1 === 'circuit' && type2 === 'packet' && 
              'Circuit switching provides dedicated bandwidth with predictable delays but requires setup time. Packet switching is more flexible and efficient for bursty traffic but has variable delays.'
            }
            {type1 === 'circuit' && type2 === 'message' && 
              'Circuit switching offers real-time performance with dedicated paths. Message switching stores entire messages at each node, causing higher delays but ensuring reliability.'
            }
            {type1 === 'packet' && type2 === 'message' && 
              'Packet switching breaks data into small packets for fast routing. Message switching forwards complete messages, resulting in higher delays but simpler error handling.'
            }
            {type2 === 'circuit' && type1 === 'packet' && 
              'Packet switching is more flexible and efficient for bursty traffic but has variable delays. Circuit switching provides dedicated bandwidth with predictable delays but requires setup time.'
            }
            {type2 === 'circuit' && type1 === 'message' && 
              'Message switching stores entire messages at each node, causing higher delays but ensuring reliability. Circuit switching offers real-time performance with dedicated paths.'
            }
            {type2 === 'packet' && type1 === 'message' && 
              'Message switching forwards complete messages, resulting in higher delays but simpler error handling. Packet switching breaks data into small packets for fast routing.'
            }
          </p>
        </div>
      </div>
    </div>
  );
}
