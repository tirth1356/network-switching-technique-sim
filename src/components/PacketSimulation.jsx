import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function PacketSimulation({ network, isRunning, speed, congestion, showDetails, setStats, nodeCount }) {
  const [packets, setPackets] = useState([]);
  const [messageSplitting, setMessageSplitting] = useState([]);
  const packetIdRef = useRef(0);
  const messageIdRef = useRef(0);
  
  const colors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
  
  const getGraph = () => {
    const graph = {};
    network.links.forEach(l => {
      if(!graph[l.source]) graph[l.source] = [];
      if(!graph[l.target]) graph[l.target] = [];
      graph[l.source].push(l.target);
      graph[l.target].push(l.source);
    });
    return graph;
  };

  const getRandomPath = (graph, start, target) => {
    let current = start;
    const path = [start];
    const visited = new Set([start]);
    let maxDepth = 15;
    
    while (current !== target && maxDepth > 0) {
      const neighbors = graph[current] || [];
      const unvisited = neighbors.filter(n => !visited.has(n));
      let next;
      if (unvisited.length > 0) {
        const targetNode = network.nodes.find(n => n.id === target);
        const sorted = [...unvisited].sort((a,b) => {
           const na = network.nodes.find(n => n.id === a);
           const nb = network.nodes.find(n => n.id === b);
           const da = Math.pow(na.x - targetNode.x, 2) + Math.pow(na.y - targetNode.y, 2);
           const db = Math.pow(nb.x - targetNode.x, 2) + Math.pow(nb.y - targetNode.y, 2);
           return da - db;
        });
        // More randomness for different paths
        const randomIndex = Math.floor(Math.random() * Math.min(sorted.length, 3));
        next = sorted[randomIndex];
      } else {
        path.pop();
        if (path.length === 0) break;
        next = path[path.length - 1];
      }
      if (!visited.has(next)) visited.add(next);
      current = next;
      if (current !== path[path.length-1]) path.push(current);
      maxDepth--;
    }
    if(path[path.length-1] !== target) return findShortestPath(graph, start, target);
    return path;
  };

  const findShortestPath = (graph, start, target) => {
      const queue = [[start]];
      const visited = new Set([start]);
      while(queue.length > 0) {
          const path = queue.shift();
          const node = path[path.length-1];
          if(node === target) return path;
          for(const n of (graph[node]||[])) {
              if(!visited.has(n)) {
                  visited.add(n);
                  queue.push([...path, n]);
              }
          }
      }
      return [start, target];
  };

  useEffect(() => {
    if (!isRunning || !network.nodes.length) {
      setPackets([]);
      setMessageSplitting([]);
      setStats({ delay: 0, throughput: 0, packetLoss: 0 });
      return;
    }

    let isMounted = true;
    const graph = getGraph();
    const targetId = network.nodes.find(n => n.type === 'receiver')?.id;
    let activePackets = 0, completedPackets = 0, droppedPackets = 0;

    const spawnMessage = () => {
      if (!isMounted || !isRunning) return;
      
      const messageId = messageIdRef.current++;
      const numPackets = 4 + Math.floor(Math.random() * 3); // 4-6 packets per message
      
      // Show splitting animation
      setMessageSplitting(prev => [...prev, { id: messageId, numPackets }]);
      
      setTimeout(() => {
        setMessageSplitting(prev => prev.filter(m => m.id !== messageId));
        
        // Create packets with different paths
        for (let i = 0; i < numPackets; i++) {
          setTimeout(() => {
            if (!isMounted || !isRunning) return;
            
            const path = getRandomPath(graph, 0, targetId);
            const isDropped = Math.random() < (congestion / 200);
            const actualPath = isDropped ? path.slice(0, Math.max(2, Math.floor(path.length * Math.random()))) : path;
            
            // Adaptive duration based on path length
            const baseDuration = 700;
            const pathLengthFactor = actualPath.length;
            const duration = (baseDuration * pathLengthFactor) / speed + (Math.random() * 300 * (congestion/50));
            
            const newPacket = {
              id: packetIdRef.current++,
              messageId,
              packetNum: i + 1,
              totalPackets: numPackets,
              path: actualPath,
              color: colors[messageId % colors.length],
              duration,
              isDropped
            };
            
            setPackets(prev => [...prev.slice(-50), newPacket]);
            activePackets++;
            
            setTimeout(() => {
              if (!isMounted) return;
              activePackets--;
              if (isDropped) droppedPackets++; else completedPackets++;
              setStats(prev => ({
                delay: (prev.delay * 0.9) + ((newPacket.duration/actualPath.length) * 0.1),
                throughput: completedPackets * (speed * 12),
                packetLoss: droppedPackets / Math.max(1, (completedPackets + droppedPackets))
              }));
            }, duration);
          }, i * 150 / speed); // Stagger packet release
        }
      }, 800 / speed); // Splitting animation duration
    };

    // Adaptive spawn interval based on network complexity
    const baseInterval = 3000;
    const nodeCountFactor = Math.max(0.8, 1 - (nodeCount - 5) * 0.1); // Slower for more nodes
    const spawnInterval = (baseInterval * nodeCountFactor) / speed;
    
    const messageInterval = setInterval(spawnMessage, spawnInterval);
    spawnMessage(); // Start immediately

    return () => { isMounted = false; clearInterval(messageInterval); };
  }, [isRunning, speed, congestion, network, nodeCount]);

  const getNodePos = (id) => {
    const node = network.nodes.find(n => n.id === id);
    return node ? { x: node.x, y: node.y } : { x: 0, y: 0 };
  };

  return (
    <div className="w-full h-full relative">
      <svg className="w-full h-full" viewBox="0 0 100 100">
        <defs>
          <filter id="packetGlow">
            <feGaussianBlur stdDeviation="0.8" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          <linearGradient id="splitGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.8" />
          </linearGradient>
        </defs>
        
        {network.links.map((link, i) => {
          const s = getNodePos(link.source);
          const t = getNodePos(link.target);
          return <line key={`link-${i}`} x1={s.x} y1={s.y} x2={t.x} y2={t.y} stroke="#334155" strokeWidth="0.4" />;
        })}

        {/* Message Splitting Animation */}
        <AnimatePresence>
          {messageSplitting.map(msg => {
            const senderPos = getNodePos(0);
            return (
              <motion.g key={`split-${msg.id}`}>
                {/* Original message */}
                <motion.rect
                  x={senderPos.x - 4}
                  y={senderPos.y - 2}
                  width={8}
                  height={4}
                  rx={0.5}
                  fill="url(#splitGradient)"
                  initial={{ opacity: 1, scale: 1 }}
                  animate={{ opacity: 0, scale: 0.5 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8 / speed }}
                />
                {/* Splitting particles */}
                {[...Array(msg.numPackets)].map((_, i) => (
                  <motion.circle
                    key={i}
                    cx={senderPos.x}
                    cy={senderPos.y}
                    r={0.8}
                    fill={colors[msg.id % colors.length]}
                    filter="url(#packetGlow)"
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ 
                      opacity: [0, 1, 1],
                      scale: [0, 1.2, 1],
                      cx: senderPos.x + (Math.cos(i * Math.PI * 2 / msg.numPackets) * 3),
                      cy: senderPos.y + (Math.sin(i * Math.PI * 2 / msg.numPackets) * 3)
                    }}
                    transition={{ duration: 0.8 / speed, delay: 0.2 / speed }}
                  />
                ))}
              </motion.g>
            );
          })}
        </AnimatePresence>

        {/* Packets traveling */}
        {packets.map(p => {
          const pathString = p.path.map((nodeId, i) => {
            const pos = getNodePos(nodeId);
            return i === 0 ? `M ${pos.x} ${pos.y}` : `L ${pos.x} ${pos.y}`;
          }).join(' ');
          
          return (
           <motion.g key={`pkt-${p.id}`}>
               <motion.rect
                  width={2.5}
                  height={1.8}
                  rx={0.4}
                  fill={p.color}
                  stroke={p.color}
                  strokeWidth={0.3}
                  filter="url(#packetGlow)"
                  initial={{ offsetDistance: "0%", opacity: 1 }}
                  animate={{ offsetDistance: "100%", opacity: p.isDropped ? [1, 1, 0] : [1, 1, 0] }}
                  transition={{ duration: p.duration / 1000, ease: "linear", opacity: { times: [0, 0.9, 1] } }}
                  style={{ offsetPath: `path("${pathString}")`, transformOrigin: "center" }}
               />
               {showDetails && (
                 <motion.text
                    fontSize="2"
                    fill="#fff"
                    fontWeight="700"
                    initial={{ offsetDistance: "0%", opacity: 1 }}
                    animate={{ offsetDistance: "100%", opacity: 0 }}
                    transition={{ duration: p.duration / 1000, ease: "linear" }}
                    style={{ offsetPath: `path("${pathString}")` }}
                    dy="-2" dx="-1"
                 >
                    {p.packetNum}/{p.totalPackets}
                 </motion.text>
               )}
           </motion.g>
          );
        })}

        {network.nodes.map(node => (
          <g key={`node-${node.id}`}>
            <circle cx={node.x} cy={node.y} r={node.type === 'router' ? 3 : 4} fill="#1e293b" stroke="#475569" strokeWidth="0.5" />
            <text x={node.x} y={node.y + 6} fontSize="3" fill="#cbd5e1" textAnchor="middle" fontWeight="500">{node.label}</text>
          </g>
        ))}
      </svg>
      
      <div className="absolute top-4 right-4 bg-slate-800/90 backdrop-blur rounded-lg px-3 py-2 border border-slate-700">
        <div className="flex items-center space-x-2">
          <div className="flex space-x-1">
            {colors.slice(0, 4).map((color, i) => (
              <div key={i} className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
            ))}
          </div>
          <span className="text-sm font-semibold text-slate-300">Independent Routes</span>
        </div>
      </div>
    </div>
  );
}
