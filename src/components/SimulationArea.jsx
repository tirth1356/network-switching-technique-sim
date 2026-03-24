import { useState, useEffect } from 'react';
import CircuitSimulation from './CircuitSimulation';
import PacketSimulation from './PacketSimulation';
import MessageSimulation from './MessageSimulation';

const generateNetwork = (nodeCount) => {
  const nodes = [];
  const links = [];
  const totalNodes = nodeCount + 2;
  
  // Position sender and receiver
  nodes.push({ id: 0, x: 15, y: 50, type: 'sender', label: 'Sender' });
  nodes.push({ id: totalNodes - 1, x: 85, y: 50, type: 'receiver', label: 'Receiver' });
  
  // Calculate layout based on node count
  const availableWidth = 70; // Space between sender and receiver
  const availableHeight = 80; // Vertical space
  
  if (nodeCount <= 3) {
    // Linear layout for few nodes
    for (let i = 1; i <= nodeCount; i++) {
      const x = 15 + (availableWidth / (nodeCount + 1)) * i;
      const y = 50 + (Math.random() * 20 - 10);
      nodes.push({ id: i, x, y, type: 'router', label: `R${i}` });
    }
  } else if (nodeCount <= 6) {
    // Two rows layout
    const nodesPerRow = Math.ceil(nodeCount / 2);
    for (let i = 1; i <= nodeCount; i++) {
      const row = Math.floor((i - 1) / nodesPerRow);
      const col = (i - 1) % nodesPerRow;
      const x = 15 + (availableWidth / (nodesPerRow + 1)) * (col + 1);
      const y = 30 + row * 40 + (Math.random() * 10 - 5);
      nodes.push({ id: i, x, y, type: 'router', label: `R${i}` });
    }
  } else {
    // Grid layout for many nodes
    const cols = Math.ceil(Math.sqrt(nodeCount));
    const rows = Math.ceil(nodeCount / cols);
    for (let i = 1; i <= nodeCount; i++) {
      const row = Math.floor((i - 1) / cols);
      const col = (i - 1) % cols;
      const x = 15 + (availableWidth / (cols + 1)) * (col + 1);
      const y = 20 + (60 / (rows + 1)) * (row + 1) + (Math.random() * 8 - 4);
      nodes.push({ id: i, x, y, type: 'router', label: `R${i}` });
    }
  }

  // Create links - ensure connectivity
  // Connect sender to first layer
  const firstLayerSize = Math.min(3, nodeCount);
  for (let i = 1; i <= firstLayerSize; i++) {
    links.push({ source: 0, target: i });
  }
  
  // Connect last layer to receiver
  const lastLayerStart = Math.max(1, nodeCount - 2);
  for (let i = lastLayerStart; i <= nodeCount; i++) {
    links.push({ source: i, target: totalNodes - 1 });
  }
  
  // Connect intermediate nodes based on proximity
  for (let i = 1; i <= nodeCount; i++) {
    for (let j = i + 1; j <= nodeCount; j++) {
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      
      // Adaptive distance threshold based on node count
      const distThreshold = nodeCount <= 3 ? 50 : nodeCount <= 6 ? 35 : 25;
      
      if (dist < distThreshold && Math.random() > 0.3) {
        links.push({ source: i, target: j });
        links.push({ source: j, target: i });
      }
    }
  }

  // Ensure path exists - create guaranteed path
  const sortedNodes = [...nodes].filter(n => n.type === 'router').sort((a,b) => a.x - b.x);
  links.push({ source: 0, target: sortedNodes[0].id });
  for (let i = 0; i < sortedNodes.length - 1; i++) {
    const from = sortedNodes[i].id;
    const to = sortedNodes[i + 1].id;
    if (!links.some(l => (l.source === from && l.target === to) || (l.source === to && l.target === from))) {
      links.push({ source: from, target: to });
    }
  }
  links.push({ source: sortedNodes[sortedNodes.length - 1].id, target: totalNodes - 1 });

  return { nodes, links };
};

export default function SimulationArea({ type, isRunning, speed, nodeCount, congestion, showDetails, setStats }) {
  const [network, setNetwork] = useState({ nodes: [], links: [] });

  useEffect(() => {
    setNetwork(generateNetwork(nodeCount));
  }, [nodeCount]);

  if (network.nodes.length === 0) return null;

  return (
    <div className="flex-1 relative bg-slate-900 overflow-hidden">
      <div className="absolute inset-0">
        {type === 'circuit' && <CircuitSimulation {...{network, isRunning, speed, congestion, showDetails, setStats, nodeCount}} />}
        {type === 'packet' && <PacketSimulation {...{network, isRunning, speed, congestion, showDetails, setStats, nodeCount}} />}
        {type === 'message' && <MessageSimulation {...{network, isRunning, speed, congestion, showDetails, setStats, nodeCount}} />}
      </div>

      <div className="absolute top-4 left-4 max-w-xs bg-slate-800/90 backdrop-blur border border-slate-700 p-3 rounded-lg z-10">
        <h3 className="text-base font-bold text-slate-100 capitalize mb-1">{type} Switching</h3>
        <p className="text-xs text-slate-300 leading-relaxed">
          {type === 'circuit' && "Dedicated path established before data transfer. Connection reserved until terminated."}
          {type === 'packet' && "Data split into packets with routing info. Each packet takes independent routes."}
          {type === 'message' && "Full message sent node-to-node. Each node stores then forwards complete message."}
        </p>
      </div>
    </div>
  );
}
