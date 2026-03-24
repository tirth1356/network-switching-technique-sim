import { useState } from 'react';
import { X, HelpCircle, CheckCircle } from 'lucide-react';

export default function QuestionModal({ onComplete, onCancel, simulationType }) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});

  const questions = {
    circuit: [
      {
        id: 'understand',
        question: 'Do you understand that Circuit Switching establishes a dedicated path before data transfer?',
        options: ['Yes, show me the setup phase', 'No, explain more', 'Skip questions']
      },
      {
        id: 'focus',
        question: 'What would you like to focus on during the simulation?',
        options: ['Path establishment', 'Data transfer speed', 'Connection teardown', 'All phases']
      }
    ],
    packet: [
      {
        id: 'understand',
        question: 'Do you want to see how packets split from the original message?',
        options: ['Yes, show packet splitting', 'Yes, and show different routes', 'Just show the routing']
      },
      {
        id: 'routes',
        question: 'Should packets take different colored routes to show independence?',
        options: ['Yes, use different colors', 'Yes, and show packet IDs', 'Keep it simple']
      },
      {
        id: 'detail',
        question: 'How much detail do you want to see?',
        options: ['Show packet numbers and paths', 'Show timing information', 'Show everything', 'Minimal view']
      }
    ],
    message: [
      {
        id: 'understand',
        question: 'Do you want to see the "store-and-forward" process clearly?',
        options: ['Yes, show storage at each node', 'Yes, with timing delays', 'Show both']
      },
      {
        id: 'storage',
        question: 'How should we visualize message storage at nodes?',
        options: ['Pulsing effect while storing', 'Progress bar', 'Both visual indicators']
      },
      {
        id: 'queue',
        question: 'Should we show a queue/buffer at each node?',
        options: ['Yes, show message waiting', 'Yes, with wait time', 'Keep it simple']
      }
    ]
  };

  const currentQuestions = questions[simulationType] || questions.circuit;
  const question = currentQuestions[currentQuestion];

  const handleAnswer = (answer) => {
    setAnswers({ ...answers, [question.id]: answer });
    
    if (currentQuestion < currentQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      onComplete(answers);
    }
  };

  const handleSkip = () => {
    onComplete({});
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
      <div className="bg-slate-800 rounded-2xl shadow-2xl border border-slate-700 max-w-2xl w-full mx-4 animate-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-500/20 rounded-lg">
              <HelpCircle className="text-indigo-400" size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-100">Simulation Preferences</h2>
              <p className="text-sm text-slate-400">Help us customize your learning experience</p>
            </div>
          </div>
          <button 
            onClick={onCancel}
            className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
          >
            <X size={20} className="text-slate-400" />
          </button>
        </div>

        {/* Progress */}
        <div className="px-6 pt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-400">
              Question {currentQuestion + 1} of {currentQuestions.length}
            </span>
            <span className="text-xs font-medium text-indigo-400">
              {Math.round(((currentQuestion + 1) / currentQuestions.length) * 100)}%
            </span>
          </div>
          <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500 ease-out"
              style={{ width: `${((currentQuestion + 1) / currentQuestions.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Question */}
        <div className="p-6">
          <h3 className="text-lg font-semibold text-slate-100 mb-6">
            {question.question}
          </h3>

          <div className="space-y-3">
            {question.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswer(option)}
                className="w-full text-left p-4 bg-slate-900/50 hover:bg-slate-700/50 border border-slate-700 hover:border-indigo-500/50 rounded-xl transition-all duration-200 group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 rounded-full border-2 border-slate-600 group-hover:border-indigo-500 flex items-center justify-center transition-colors">
                    <div className="w-3 h-3 rounded-full bg-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <span className="text-slate-200 group-hover:text-slate-100 font-medium">
                    {option}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-slate-700 bg-slate-900/30">
          <button
            onClick={handleSkip}
            className="text-sm text-slate-400 hover:text-slate-300 transition-colors"
          >
            Skip all questions
          </button>
          <div className="flex items-center space-x-2 text-xs text-slate-500">
            <CheckCircle size={14} />
            <span>Your preferences will enhance the visualization</span>
          </div>
        </div>
      </div>
    </div>
  );
}
