import { useState } from 'react';
import TopNav from './components/TopNav';
import ControlPanel from './components/ControlPanel';
import StatsPanel from './components/StatsPanel';
import SimulationArea from './components/SimulationArea';
import ComparisonPanel from './components/ComparisonPanel';
import QuestionModal from './components/QuestionModal';

function App() {
  const [activeTab, setActiveTab] = useState('circuit');
  const [compareMode, setCompareMode] = useState(false);
  const [compareTab, setCompareTab] = useState('packet');
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [nodeCount, setNodeCount] = useState(5);
  const [congestion, setCongestion] = useState(0);
  const [showDetails, setShowDetails] = useState(true);
  const [showQuestions, setShowQuestions] = useState(false);
  
  const [stats, setStats] = useState({ delay: 0, throughput: 0, packetLoss: 0 });
  const [statsCompare, setStatsCompare] = useState({ delay: 0, throughput: 0, packetLoss: 0 });

  const handleStart = () => {
    setShowQuestions(true);
  };
  
  const handleQuestionsComplete = () => {
    setShowQuestions(false);
    setIsRunning(true);
  };
  
  const handleStop = () => setIsRunning(false);
  const handleReset = () => {
    setIsRunning(false);
    setStats({ delay: 0, throughput: 0, packetLoss: 0 });
    setStatsCompare({ delay: 0, throughput: 0, packetLoss: 0 });
  };

  return (
    <div className="flex flex-col h-screen bg-slate-900 text-slate-50 overflow-hidden font-sans">
      <TopNav 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        compareMode={compareMode}
        setCompareMode={setCompareMode}
        compareTab={compareTab}
        setCompareTab={setCompareTab}
      />
      
      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex flex-1 overflow-hidden">
            {/* Main Simulation */}
            <div className={`flex flex-col relative ${compareMode ? 'w-1/2 border-r-2' : 'w-full'} border-slate-700`}>
              <SimulationArea 
                type={activeTab} 
                isRunning={isRunning} 
                speed={speed} 
                nodeCount={nodeCount}
                congestion={congestion}
                showDetails={showDetails}
                setStats={setStats}
              />
              <StatsPanel stats={stats} type={activeTab} />
            </div>

            {/* Compare Simulation */}
            {compareMode && (
              <div className="w-1/2 flex flex-col relative border-slate-700">
                <SimulationArea 
                  type={compareTab} 
                  isRunning={isRunning} 
                  speed={speed} 
                  nodeCount={nodeCount}
                  congestion={congestion}
                  showDetails={showDetails}
                  setStats={setStatsCompare}
                />
                <StatsPanel stats={statsCompare} type={compareTab} />
              </div>
            )}
          </div>
          
          {/* Comparison Description Panel */}
          {compareMode && (
            <ComparisonPanel type1={activeTab} type2={compareTab} />
          )}
        </div>

        <ControlPanel 
          isRunning={isRunning}
          onStart={handleStart}
          onStop={handleStop}
          onReset={handleReset}
          speed={speed}
          setSpeed={setSpeed}
          nodeCount={nodeCount}
          setNodeCount={setNodeCount}
          congestion={congestion}
          setCongestion={setCongestion}
          showDetails={showDetails}
          setShowDetails={setShowDetails}
        />
      </div>
      
      {/* Question Modal */}
      {showQuestions && (
        <QuestionModal 
          onComplete={handleQuestionsComplete}
          onCancel={() => setShowQuestions(false)}
          simulationType={activeTab}
        />
      )}
    </div>
  );
}

export default App;
