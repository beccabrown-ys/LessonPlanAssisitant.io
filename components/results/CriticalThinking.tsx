import React, { useState } from 'react';
import { LessonData, CriticalThinkingActivity, WorksheetRequest } from '../../types';
import { BrainCircuit, Layers, MessageCircle, X, ChevronRight, Lightbulb, PlusCircle, Loader2, FilePlus } from 'lucide-react';

interface CriticalThinkingProps {
  data: LessonData;
  onGenerateMore: (selectedStrategies: string[]) => void;
  onCreateWorksheet: (req: WorksheetRequest) => void;
}

const QUESTIONING_STRATEGIES = [
    "Thinking Time", "Time Out", "No Hands Questioning", "Basketball Questioning",
    "Conscripts and Volunteers", "Phone a Friend", "Hot-seating", "Mantle of the Expert",
    "Preview", "Pair Rehearsal", "Eavesdropping", "5Ws (Who, What, Where...)",
    "High Challenge", "Staging / Sequencing", "Big Questions", "Focus Questioning",
    "Fat Questions", "Skinny Questions", "Signal Questions", "Seek Partial Answer",
    "Developing Key Questions", "Mnemonics (DEAL/SATIP/CPFM)", "SCAMPER", "Six Thinking Hats"
];

const CriticalThinking: React.FC<CriticalThinkingProps> = ({ data, onGenerateMore, onCreateWorksheet }) => {
  const [selectedActivity, setSelectedActivity] = useState<CriticalThinkingActivity | null>(null);
  const [selectedMoreStrategies, setSelectedMoreStrategies] = useState<string[]>([]);
  const [isGeneratingMore, setIsGeneratingMore] = useState(false);

  const activities = data.generatedPlan?.criticalThinkingActivities || [];

  // Filter out strategies that are already present in the generated activities
  const existingStrategies = new Set(activities.map(a => a.strategy));
  const availableStrategies = QUESTIONING_STRATEGIES.filter(s => {
      // Fuzzy match to check if strategy is already used
      return !Array.from(existingStrategies).some((exist: any) => exist.toLowerCase().includes(s.toLowerCase()) || s.toLowerCase().includes(exist.toLowerCase()));
  });

  const handleGenerateClick = async () => {
      if (selectedMoreStrategies.length === 0) return;
      setIsGeneratingMore(true);
      await onGenerateMore(selectedMoreStrategies);
      setSelectedMoreStrategies([]); // Clear selection after generating
      setIsGeneratingMore(false);
  };

  const toggleStrategy = (strategy: string) => {
      if (selectedMoreStrategies.includes(strategy)) {
          setSelectedMoreStrategies(prev => prev.filter(s => s !== strategy));
      } else {
          setSelectedMoreStrategies(prev => [...prev, strategy]);
      }
  };

  if (activities.length === 0) {
    return (
        <div className="text-center p-8 text-gray-500">
            Please regenerate the lesson plan to see Critical Thinking activities.
        </div>
    );
  }

  const procedures = selectedActivity?.procedure || [];
  const teacherQuestions = selectedActivity?.teacherQuestions || [];

  return (
    <div className="animate-slide-up relative pb-12">
      <h3 className="text-xl font-bold text-[#2c3e50] mb-6 flex items-center gap-2">
        <BrainCircuit className="text-[#e74c3c]" /> Critical Thinking Activities
      </h3>
      <p className="mb-6 text-gray-600">Select an activity below to view the detailed plan and questioning strategy.</p>

      {/* Grid of Summaries */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        {activities.map((act, index) => (
            <div 
                key={index} 
                onClick={() => setSelectedActivity(act)}
                className="bg-white p-6 rounded-lg shadow-sm border-l-[6px] cursor-pointer hover:shadow-md transition-shadow group relative flex flex-col"
                style={{ borderLeftColor: getColorForLevel(act.level) }}
            >
                <div className="flex justify-between items-start mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
                        <Layers size={12} /> {act.level}
                    </span>
                    <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded font-semibold">
                        {act.strategy}
                    </span>
                </div>
                <h4 className="text-lg font-bold text-[#2c3e50] mb-2 group-hover:text-[#3498db] transition-colors">
                    {act.title}
                </h4>
                <p className="text-gray-600 text-sm line-clamp-3 mb-4 flex-grow">
                    {act.summary}
                </p>
                <div className="flex items-center justify-between mt-auto pt-2">
                    <div className="text-[#3498db] text-sm font-bold flex items-center gap-1">
                        View Plan <ChevronRight size={16} />
                    </div>
                    <button 
                        onClick={(e) => {
                            e.stopPropagation();
                            onCreateWorksheet({ title: act.title, type: 'activity', data: act });
                        }}
                        className="p-1.5 text-gray-400 hover:text-[#3498db] hover:bg-blue-50 rounded transition-colors"
                        title="Create Worksheet"
                    >
                        <FilePlus size={18} />
                    </button>
                </div>
            </div>
        ))}
      </div>

      {/* "Don't see what you need?" Section */}
      <div className="bg-gray-50 p-8 rounded-xl border border-gray-200">
        <h4 className="text-lg font-bold text-[#2c3e50] mb-2 flex items-center gap-2">
            <PlusCircle size={20} className="text-[#3498db]" /> Don't see what you need?
        </h4>
        <p className="text-sm text-gray-600 mb-6">
            Select additional questioning methods from the list below, and the AI will generate specific activities for this lesson.
        </p>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-6">
            {availableStrategies.map((strategy) => (
                <label key={strategy} className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-white transition-colors border border-transparent hover:border-gray-200">
                    <input 
                        type="checkbox" 
                        className="rounded text-[#3498db] focus:ring-[#3498db]"
                        checked={selectedMoreStrategies.includes(strategy)}
                        onChange={() => toggleStrategy(strategy)}
                        disabled={isGeneratingMore}
                    />
                    <span className="text-sm text-gray-700">{strategy}</span>
                </label>
            ))}
        </div>

        <div className="flex justify-end">
            <button
                onClick={handleGenerateClick}
                disabled={selectedMoreStrategies.length === 0 || isGeneratingMore}
                className="bg-[#2c3e50] text-white px-6 py-2 rounded-md font-semibold text-sm hover:bg-[#34495e] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all"
            >
                {isGeneratingMore ? <Loader2 className="animate-spin" size={16} /> : <BrainCircuit size={16} />}
                {isGeneratingMore ? 'Generating...' : `Generate ${selectedMoreStrategies.length} Activities`}
            </button>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedActivity && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setSelectedActivity(null)}>
            <div 
                className="bg-white w-full max-w-2xl rounded-xl shadow-2xl max-h-[90vh] overflow-y-auto animate-fade-in"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Modal Header */}
                <div className="p-6 border-b border-gray-100 sticky top-0 bg-white z-10 flex justify-between items-start">
                    <div>
                        <div className="flex gap-2 mb-2">
                             <span className="bg-[#3498db]/10 text-[#3498db] text-xs px-2 py-1 rounded font-bold uppercase">
                                {selectedActivity.strategy}
                            </span>
                            <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded font-bold uppercase">
                                {selectedActivity.level}
                            </span>
                        </div>
                        <h2 className="text-2xl font-bold text-[#2c3e50]">{selectedActivity.title}</h2>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => onCreateWorksheet({ title: selectedActivity.title, type: 'activity', data: selectedActivity })}
                            className="px-3 py-1.5 bg-[#2c3e50] text-white rounded hover:bg-[#34495e] text-sm font-semibold flex items-center gap-2"
                        >
                            <FilePlus size={16} /> Create Worksheet
                        </button>
                        <button 
                            onClick={() => setSelectedActivity(null)}
                            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-600"
                        >
                            <X size={24} />
                        </button>
                    </div>
                </div>

                {/* Modal Content */}
                <div className="p-8 space-y-8">
                    
                    {/* Procedure */}
                    <div>
                        <h4 className="font-bold text-[#2c3e50] mb-4 flex items-center gap-2 text-lg">
                            <Lightbulb className="text-yellow-500" size={20} /> Activity Procedure
                        </h4>
                        {procedures.length > 0 ? (
                            <ol className="list-decimal pl-5 space-y-3 text-gray-700">
                                {procedures.map((step, i) => (
                                    <li key={i} className="pl-2">{step}</li>
                                ))}
                            </ol>
                        ) : <p className="text-gray-500 italic">No detailed procedure generated.</p>}
                    </div>

                    <div className="border-t border-gray-100 my-6"></div>

                    {/* Teacher Questions */}
                    <div className="bg-blue-50 p-6 rounded-lg border border-blue-100">
                        <h4 className="font-bold text-[#2c3e50] mb-4 flex items-center gap-2 text-lg">
                            <MessageCircle className="text-[#3498db]" size={20} /> Teacher Questions (Prompting)
                        </h4>
                        {teacherQuestions.length > 0 ? (
                            <ul className="space-y-3">
                                {teacherQuestions.map((q, i) => (
                                    <li key={i} className="flex gap-3 text-gray-700">
                                        <span className="text-[#3498db] font-bold">•</span>
                                        <span className="italic">{q}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : <p className="text-gray-500 italic">No specific questions generated.</p>}
                    </div>

                </div>
            </div>
        </div>
      )}
    </div>
  );
};

// Helper for color coding based on level/complexity
function getColorForLevel(level: string): string {
    const l = (level || "").toLowerCase();
    if (l.includes('knowledge') || l.includes('remember')) return '#3498db'; // Blue
    if (l.includes('analysis') || l.includes('analyze')) return '#f1c40f'; // Yellow
    if (l.includes('evaluation') || l.includes('evaluate')) return '#e67e22'; // Orange
    if (l.includes('creation') || l.includes('creative') || l.includes('synthesis')) return '#e74c3c'; // Red
    return '#95a5a6'; // Grey default
}

export default CriticalThinking;