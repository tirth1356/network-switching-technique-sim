import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

export default function CircuitSimulation({ network, isRunning, speed, congestion, showDetails, setStats, nodeCount }) {
  const [phase, setPhase] = useState('idle');
  const [phaseStep, setPhaseStep] = useState('');
  const [activePath, setActivePath] = useState([]);
  const [dataParticles, setDataParticles] = useState([]);
  const particleIdRef = useRef(0);

  useEffect(() => {
    if (!network.nodes.length) return;
    const graph = {};
    network.links.forEach(l => {
      if(!graph[l.source]) graph[l.source] = [];
      if(!graph[l.target]) graph[l.target] = [];
      graph[l.source].push(l.target);
      graph[l.target].push(l.source);
    });

    const targetId = network.nodes.find(n => n.type === 'receiver')?.id;
    const queue = [[0]];
    const visited = new Set([0]);
    let path = [];

    while (queue.length > 0) {
      const currentPath = queue.shift();
      const node = currentPath[currentPath.length - 1];
      if (node === targetId) { path = currentPath; break; }
      const neighbors = graph[node] || [];
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push([...currentPath, neighbor]);
        }
      }
    }
    
    const pathLinks = [];
    for(let i=0; i<path.length-1; i++) pathLinks.push({ source: path[i], target: path[i+1] });
    setActivePath(pathLinks);
  }, [network]);

  useEffect(() => {
    if (!isRunning) {
      setPhase('idle');
      setPhaseStep('');
      setDataParticles([]);
      setStats({ delay: 0, throughput: 0, packetLoss: 0 });
      return;
    }

    let isMounted = true;
    const runSimulation = async () => {
      setPhase('setup');
      setPhaseStep('Finding path...');
      await new Promise(r => setTimeout(r, 500 / speed));
      if (!isMounted || !isRunning) return;

      setPhaseStep('Reserving resources...');
      await new Promise(r => setTimeout(r, 500 / speed));
      if (!isMounted || !isRunning) return;

      setPhaseStep('Establishing connection...');
      await new Promise(r => setTimeout(r, 500 / speed));
      if (!isMounted || !isRunning) return;

      setPhase('transfer');
      setPhaseStep('Sending data...');
      setStats({ delay: 1500 / speed, throughput: 50 * speed, packetLoss: 0 });
      await new Promise(r => setTimeout(r, 4000 / speed));
      if (!isMounted || !isRunning) return;

      setPhase('teardown');
      setPhaseStep('Releasing resources...');
      setStats(prev => ({ ...prev, throughput: 0 }));
      await new Promise(r => setTimeout(r, 500 / speed));
      if (!isMounted || !isRunning) return;

      setPhase('idle');
      setPhaseStep('');
    };
    runSimulation();
    return () => { isMounted = false; };
  }, [isRunning, speed]);

  useEffect(() => {
    if (phase !== 'transfer') return;
    const interval = setInterval(() => {
      setDataParticles(prev => [...prev.slice(-20), { id: particleIdRef.current++ }]);
    }, 150 / speed);
    return () => clearInterval(interval);
  }, [phase, speed]);

  const getNodePos = (id) => {
    const node = network.nodes.find(n => n.id === id);
    return node ? { x: node.x, y: node.y } : { x: 0, y: 0 };
  };

  const isLinkActive = (l1, l2) => activePath.some(p => 
    (p.source === l1 && p.target === l2) || (p.source === l2 && p.target === l1)
  );

  return (
    <div className="w-full h-full relative">
      <svg className="w-full h-full" viewBox="0 0 100 100">
        <defs>
          <linearGradient id="activeLink" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
            <stop offset="50%" stopColor="#60a5fa" stopOpacity="1" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.3" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="1" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        
        {network.links.map((link, i) => {
          const s = getNodePos(link.source);
          const t = getNodePos(link.target);
          const isActive = phase !== 'idle' && isLinkActive(link.source, link.target);
          return (
            <motion.line
              key={`link-${i}`}
              x1={s.x} y1={s.y} x2={t.x} y2={t.y}
              animate={{
                stroke: isActive ? 'url(#activeLink)' : '#334155',
                strokeWidth: isActive ? 1 : 0.4,
              }}
              transition={{ duration: 0.3 }}
            />
          );
        })}

        {phase === 'setup' && activePath.map((link, i) => {
           const s = getNodePos(link.source);
           const t = getNodePos(link.target);
           return (
             <motion.circle
                key={`setup-${i}`}
                r={1.5}
                fill="#60a5fa"
                filter="url(#glow)"
                initial={{ cx: s.x, cy: s.y, opacity: 1 }}
                animate={{ cx: t.x, cy: t.y, opacity: 0 }}
                transition={{ duration: 0.8 / speed, repeat: Infinity }}
             />
           );
        })}

        {phase === 'transfer' && dataParticles.map(p => {
          const pathString = activePath.map((l, i) => {
            const s = getNodePos(l.source);
            const t = getNodePos(l.target);
            return i === 0 ? `M ${s.x} ${s.y} L ${t.x} ${t.y}` : `L ${t.x} ${t.y}`;
          }).join(' ');
          return (
            <motion.circle
              key={p.id}
              r={1}
              fill="#93c5fd"
              filter="url(#glow)"
              initial={{ offsetDistance: "0%" }}
              animate={{ offsetDistance: "100%" }}
              transition={{ duration: activePath.length * 0.5 / speed, ease: "linear" }}
              style={{ offsetPath: `path("${pathString}")` }}
            />
          );
        })}

        {network.nodes.map(node => {
          const isActive = phase !== 'idle' && (
            activePath.some(l => l.source === node.id || l.target === node.id) || 
            node.type === 'receiver' || node.id === 0
          );
          return (
            <g key={`node-${node.id}`}>
              {isActive && (
                <circle
                  cx={node.x} cy={node.y}
                  r={node.type === 'router' ? 5 : 6}
                  fill="#3b82f6"
                  opacity="0.3"
                  filter="url(#glow)"
                />
              )}
              <motion.circle
                cx={node.x} cy={node.y}
                r={node.type === 'router' ? 3 : 4}
                animate={{
                  fill: isActive ? '#3b82f6' : '#1e293b',
                  stroke: isActive ? '#93c5fd' : '#475569',
                  strokeWidth: isActive ? 0.8 : 0.5
                }}
              />
              <text x={node.x} y={node.y + 6} fontSize="3" fill="#cbd5e1" textAnchor="middle" fontWeight="500">
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>
      
      <div className="absolute top-4 right-4 bg-slate-800/95 backdrop-blur-md rounded-xl px-4 py-3 border-2 border-slate-700 shadow-xl min-w-[280px]">
        <div className="flex flex-col space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-300">Phase:</span>
            <span className={`px-3 py-1.5 rounded-lg text-lg font-bold uppercase tracking-wide ${
              phase === 'idle' ? 'bg-slate-800 text-slate-500 border border-slate-700' :
              phase === 'setup' ? 'bg-amber-500/20 text-amber-400 border-2 border-amber-500/50' :
              phase === 'transfer' ? 'bg-blue-500/20 text-blue-400 border-2 border-blue-500/50' :
              'bg-rose-500/20 text-rose-400 border-2 border-rose-500/50'
            }`}>
              {phase}
            </span>
          </div>
          {phaseStep && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center space-x-2 bg-slate-900/50 rounded-lg px-3 py-2 border border-slate-700"
            >
              <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
              <span className="text-sm font-medium text-slate-200">{phaseStep}</span>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
