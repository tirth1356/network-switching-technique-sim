import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

export default function MessageSimulation({ network, isRunning, speed, congestion, showDetails, setStats, nodeCount }) {
  const [messages, setMessages] = useState([]);
  const [nodeStates, setNodeStates] = useState({});
  const messageIdRef = useRef(0);
  
  const getPath = () => {
    if (!network.nodes.length) return [];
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

    while (queue.length > 0) {
      const path = queue.shift();
      const node = path[path.length - 1];
      if (node === targetId) return path;
      for (const neighbor of (graph[node] || [])) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push([...path, neighbor]);
        }
      }
    }
    return [];
  };

  useEffect(() => {
    if (!isRunning || !network.nodes.length) {
      setMessages([]);
      setNodeStates({});
      setStats({ delay: 0, throughput: 0, packetLoss: 0 });
      return;
    }

    let isMounted = true;
    const path = getPath();
    if (path.length < 2) return;
    let activeMessages = 0, completedMessages = 0;

    const spawnMessage = () => {
      if (!isMounted || !isRunning || activeMessages > 2) return;

      const travelTime = 1500 / speed;
      const storeTime = 2000 / speed;
      
      const newMsg = {
        id: messageIdRef.current++,
        path: path,
        currentHopIndex: 0,
        state: 'traveling',
      };
      
      setMessages(prev => [...prev, newMsg]);
      activeMessages++;
      
      let currentTime = 0;
      
      for (let i = 0; i < path.length - 1; i++) {
        const toNode = path[i + 1];
        
        setTimeout(() => {
          if (!isMounted) return;
          setMessages(prev => prev.map(m => 
            m.id === newMsg.id ? { ...m, currentHopIndex: i, state: 'traveling' } : m
          ));
        }, currentTime);
        
        currentTime += travelTime;
        
        if (i < path.length - 2) {
          setTimeout(() => {
            if (!isMounted) return;
            setMessages(prev => prev.map(m => 
              m.id === newMsg.id ? { ...m, state: 'storing' } : m
            ));
            setNodeStates(prev => ({ ...prev, [toNode]: { storing: true, messageId: newMsg.id } }));
          }, currentTime);
          
          currentTime += storeTime;
          
          setTimeout(() => {
            if (!isMounted) return;
            setNodeStates(prev => {
              const newState = { ...prev };
              delete newState[toNode];
              return newState;
            });
          }, currentTime);
        }
      }
      
      const totalDuration = (travelTime * (path.length - 1)) + (storeTime * (path.length - 2));
      
      setTimeout(() => {
        if (!isMounted) return;
        activeMessages--;
        completedMessages++;
        setMessages(prev => prev.filter(m => m.id !== newMsg.id));
        setStats(prev => ({
          delay: (prev.delay * 0.8) + (totalDuration * 0.2),
          throughput: completedMessages * (speed * 3),
          packetLoss: 0
        }));
      }, totalDuration + 500);
    };

    const baseInterval = 6000;
    const pathLengthFactor = Math.max(0.8, 1 + (path.length - 4) * 0.15);
    const spawnInterval = (baseInterval * pathLengthFactor) / speed;
    
    const messageInterval = setInterval(spawnMessage, spawnInterval);
    spawnMessage();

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
          <filter id="msgGlow">
            <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          <radialGradient id="storeGradient">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.6" />
            <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="messageGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a78bfa" />
            <stop offset="50%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
        </defs>
        
        {network.links.map((link, i) => {
          const s = getNodePos(link.source);
          const t = getNodePos(link.target);
          return <line key={`link-${i}`} x1={s.x} y1={s.y} x2={t.x} y2={t.y} stroke="#334155" strokeWidth="0.4" />;
        })}

        {Object.entries(nodeStates).map(([nodeId, state]) => {
          if (!state.storing) return null;
          const pos = getNodePos(parseInt(nodeId));
          return (
            <g key={`storage-${nodeId}`}>
              <motion.circle
                cx={pos.x}
                cy={pos.y}
                r={8}
                fill="url(#storeGradient)"
                initial={{ scale: 0.7, opacity: 0.9 }}
                animate={{ scale: [0.7, 1.3, 0.7], opacity: [0.9, 0.3, 0.9] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.text
                x={pos.x}
                y={pos.y - 10}
                fontSize="3.5"
                fill="#c4b5fd"
                textAnchor="middle"
                fontWeight="900"
                stroke="#8b5cf6"
                strokeWidth="0.3"
                initial={{ opacity: 0, y: pos.y - 8 }}
                animate={{ 
                  opacity: [0, 1, 1, 1, 0], 
                  y: [pos.y - 8, pos.y - 10, pos.y - 10, pos.y - 10, pos.y - 12],
                  scale: [0.8, 1, 1, 1, 1.1]
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                STORING
              </motion.text>
              <motion.text
                x={pos.x}
                y={pos.y - 5}
                fontSize="2"
                fill="#a78bfa"
                textAnchor="middle"
                fontWeight="700"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                ⏱️
              </motion.text>
            </g>
          );
        })}

        {messages.map(m => {
          const travelTime = 1500 / speed;
          const storeTime = 2000 / speed;
          
          let fromNode, toNode;
          
          if (m.state === 'traveling') {
            fromNode = m.path[m.currentHopIndex];
            toNode = m.path[m.currentHopIndex + 1];
          } else {
            fromNode = m.path[m.currentHopIndex + 1];
            toNode = m.path[m.currentHopIndex + 1];
          }
          
          const fromPos = getNodePos(fromNode);
          const toPos = getNodePos(toNode);
          
          return (
           <motion.g key={`msg-${m.id}`}>
               <motion.rect
                  width={8}
                  height={5}
                  rx={0.8}
                  fill="url(#messageGradient)"
                  stroke="#c4b5fd"
                  strokeWidth={0.6}
                  filter="url(#msgGlow)"
                  animate={{
                    x: m.state === 'traveling' ? [fromPos.x - 4, toPos.x - 4] : toPos.x - 4,
                    y: m.state === 'traveling' ? [fromPos.y - 2.5, toPos.y - 2.5] : toPos.y - 2.5,
                    scale: m.state === 'storing' ? [1, 1.15, 1] : 1
                  }}
                  transition={{
                    x: { duration: m.state === 'traveling' ? travelTime / 1000 : 0, ease: "linear" },
                    y: { duration: m.state === 'traveling' ? travelTime / 1000 : 0, ease: "linear" },
                    scale: { duration: 0.8, repeat: m.state === 'storing' ? Infinity : 0, ease: "easeInOut" }
                  }}
               />
               
               {m.state === 'storing' && (
                 <g>
                   <rect
                      x={toPos.x - 4}
                      y={toPos.y + 3.2}
                      width={8}
                      height={1}
                      rx={0.5}
                      fill="#1e293b"
                      stroke="#c4b5fd"
                      strokeWidth={0.3}
                   />
                   <motion.rect
                      x={toPos.x - 4}
                      y={toPos.y + 3.2}
                      width={0}
                      height={1}
                      rx={0.5}
                      fill="url(#messageGradient)"
                      animate={{ width: 8 }}
                      transition={{ duration: storeTime / 1000, ease: "linear" }}
                   />
                 </g>
               )}
               
               <motion.text
                 fontSize="2.2"
                 fontWeight="800"
                 fill="#fff"
                 textAnchor="middle"
                 dy="1.2"
                 stroke="#7c3aed"
                 strokeWidth="0.15"
                 animate={{
                   x: m.state === 'traveling' ? [fromPos.x, toPos.x] : toPos.x,
                   y: m.state === 'traveling' ? [fromPos.y, toPos.y] : toPos.y,
                 }}
                 transition={{
                   x: { duration: m.state === 'traveling' ? travelTime / 1000 : 0, ease: "linear" },
                   y: { duration: m.state === 'traveling' ? travelTime / 1000 : 0, ease: "linear" },
                 }}
               >
                 MSG {m.id}
               </motion.text>
           </motion.g>
          );
        })}

        {network.nodes.map(node => {
          const isStoring = nodeStates[node.id]?.storing;
          return (
            <g key={`node-${node.id}`}>
              {isStoring && (
                <motion.circle
                  cx={node.x}
                  cy={node.y}
                  r={node.type === 'router' ? 6 : 7}
                  fill="#8b5cf6"
                  opacity="0.3"
                  animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.1, 0.3] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              )}
              <motion.circle 
                cx={node.x} 
                cy={node.y} 
                r={node.type === 'router' ? 3 : 4} 
                fill="#1e293b" 
                stroke={isStoring ? "#8b5cf6" : "#475569"}
                strokeWidth={isStoring ? 1 : 0.5}
                animate={{ 
                  strokeWidth: isStoring ? [0.8, 1.2, 0.8] : 0.5,
                  stroke: isStoring ? ["#8b5cf6", "#a78bfa", "#8b5cf6"] : "#475569"
                }}
                transition={{ duration: 1.5, repeat: isStoring ? Infinity : 0 }}
              />
              <text x={node.x} y={node.y + 6} fontSize="3" fill="#cbd5e1" textAnchor="middle" fontWeight="500">{node.label}</text>
            </g>
          );
        })}
      </svg>
      
      <div className="absolute top-4 right-4 bg-slate-800/95 backdrop-blur-md rounded-xl px-4 py-3 border-2 border-slate-700 shadow-xl">
        <div className="flex flex-col space-y-2">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-violet-500 animate-pulse" />
            <span className="text-base font-bold text-slate-100">Store & Forward</span>
          </div>
          <div className="text-xs text-slate-400 space-y-1">
            <div className="flex items-center space-x-1">
              <span>📥</span>
              <span>Receive complete message</span>
            </div>
            <div className="flex items-center space-x-1">
              <span>💾</span>
              <span>Store at node</span>
            </div>
            <div className="flex items-center space-x-1">
              <span>📤</span>
              <span>Forward to next node</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
