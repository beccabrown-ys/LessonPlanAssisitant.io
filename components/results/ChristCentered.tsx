import React from 'react';
import { LessonData, WorksheetRequest } from '../../types';
import { BookOpen, HelpCircle, Compass, Search, Lightbulb, FilePlus } from 'lucide-react';

interface ChristCenteredProps {
  data: LessonData;
  onCreateWorksheet: (req: WorksheetRequest) => void;
}

const ChristCentered: React.FC<ChristCenteredProps> = ({ data, onCreateWorksheet }) => {
  const strategy = data.generatedPlan?.christCenteredStrategy;

  if (!strategy) {
    return (
        <div className="text-center p-8 text-gray-500 italic">
            No Christ-Centered strategy generated. Please check the "Christ-Centered (PAQ)" box and click Generate.
        </div>
    );
  }

  // Safe defaults
  const biblicalPassages = strategy.biblicalPassages || [];
  const teacherGuidance = strategy.teacherGuidance || "No guidance available.";
  const studentSearchTips = strategy.studentSearchTips || [];
  const outcomes = strategy.learningOutcomes || [];
  const assessments = strategy.assessments || [];
  const essentialQs = strategy.essentialQuestions || [];
  const relatedPhil = strategy.relatedPhilosophies || [];
  
  const purpose = strategy.purpose || [];
  const assumptions = strategy.assumptions || [];
  const questions = strategy.questions || [];

  return (
    <div className="space-y-8 animate-slide-up">
      
      {/* 1. Biblical Foundation & Teacher Guide */}
      <div className="bg-white rounded-lg shadow-sm border-t-[5px] border-[#8e44ad] overflow-hidden">
        <div className="bg-[#fdfbf9] p-8 border-b border-gray-100">
             <h3 className="text-2xl font-bold text-[#2c3e50] mb-6 flex items-center gap-2">
                <BookOpen className="text-[#8e44ad]" /> Biblical Foundation
             </h3>
             
             {/* Key Verse */}
             <div className="mb-6">
                <blockquote className="text-xl italic border-l-4 border-[#8e44ad] pl-6 py-2 text-gray-700 font-serif leading-relaxed">
                    "{strategy.verse}"
                </blockquote>
                {strategy.verseReference && (
                    <div className="text-right mt-2 text-[#8e44ad] font-bold font-serif text-lg">
                        — {strategy.verseReference}
                    </div>
                )}
             </div>

             {/* Additional Passages */}
             {biblicalPassages.length > 0 && (
                 <div className="mb-8">
                     <h4 className="font-bold text-gray-700 text-sm uppercase mb-3">Additional References</h4>
                     <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {biblicalPassages.map((ref, i) => (
                            <li key={i} className="flex items-center gap-2 text-gray-600 bg-white p-2 rounded border border-gray-200">
                                <span className="w-2 h-2 rounded-full bg-[#9b59b6]"></span>
                                {ref}
                            </li>
                        ))}
                     </ul>
                 </div>
             )}

             <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">
                {/* Teacher Guidance */}
                <div className="bg-[#f3e5f5] p-5 rounded-lg border border-[#e1bee7]">
                    <h4 className="font-bold text-[#6a1b9a] mb-3 flex items-center gap-2">
                        <Compass size={18} /> Teacher Guidance
                    </h4>
                    <p className="text-gray-800 text-sm leading-relaxed">
                        {teacherGuidance}
                    </p>
                </div>

                {/* Student Search Tips */}
                <div className="bg-[#fff3e0] p-5 rounded-lg border border-[#ffe0b2]">
                    <h4 className="font-bold text-[#e65100] mb-3 flex items-center gap-2">
                        <Search size={18} /> Encouraging Student Discovery
                    </h4>
                    <ul className="space-y-2">
                        {studentSearchTips.length > 0 ? studentSearchTips.map((tip, i) => (
                            <li key={i} className="text-sm text-gray-800 flex items-start gap-2">
                                <span className="mt-1 text-[#ef6c00]">•</span>
                                <span>{tip}</span>
                            </li>
                        )) : <li className="text-gray-500 italic">No tips generated.</li>}
                    </ul>
                </div>
             </div>
        </div>
      </div>

      {/* 2. Unit Framework (Outcomes, Assessments, Questions) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border-l-[4px] border-[#3498db]">
             <h4 className="font-bold text-[#2c3e50] mb-3">Faith Learning Outcomes</h4>
             <ul className="list-disc pl-5 space-y-1 text-gray-600">
                {outcomes.map((item, i) => <li key={i}>{item}</li>)}
             </ul>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border-l-[4px] border-[#27ae60]">
             <div className="flex justify-between items-center mb-3">
                <h4 className="font-bold text-[#2c3e50]">Assessments</h4>
                <button 
                    onClick={() => onCreateWorksheet({ title: "Faith Learning Assessment", type: "assessment", data: assessments })}
                    className="text-xs text-gray-500 hover:text-[#27ae60] flex items-center gap-1"
                >
                    <FilePlus size={14} /> Create
                </button>
             </div>
             <ul className="list-disc pl-5 space-y-1 text-gray-600">
                {assessments.map((item, i) => <li key={i}>{item}</li>)}
             </ul>
          </div>
           <div className="bg-white p-6 rounded-lg shadow-sm border-l-[4px] border-[#e74c3c]">
             <div className="flex justify-between items-center mb-3">
                <h4 className="font-bold text-[#2c3e50]">Essential Questions (Biblical Lens)</h4>
                <button 
                    onClick={() => onCreateWorksheet({ title: "Reflection Journal", type: "reading", data: essentialQs })}
                    className="text-xs text-gray-500 hover:text-[#e74c3c] flex items-center gap-1"
                >
                    <FilePlus size={14} /> Create
                </button>
             </div>
             <ul className="list-disc pl-5 space-y-1 text-gray-600">
                {essentialQs.map((item, i) => <li key={i}>{item}</li>)}
             </ul>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border-l-[4px] border-[#f1c40f]">
             <h4 className="font-bold text-[#2c3e50] mb-3">Related Philosophies/Worldviews</h4>
             <ul className="list-disc pl-5 space-y-1 text-gray-600">
                {relatedPhil.map((item, i) => <li key={i}>{item}</li>)}
             </ul>
          </div>
      </div>

      {/* 3. PAQ Strategy Details */}
      <h3 className="text-xl font-bold text-[#2c3e50] pt-4 border-t border-gray-200">PAQ Strategy Details</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border-t-[5px] border-[#9b59b6]">
          <h4 className="text-lg font-bold text-[#2c3e50] border-b border-gray-100 pb-2 mb-3">Purpose (The Reveal)</h4>
          <ul className="list-disc pl-5 space-y-2 text-gray-600 text-sm">
            {purpose.map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border-t-[5px] border-[#e67e22]">
          <h4 className="text-lg font-bold text-[#2c3e50] border-b border-gray-100 pb-2 mb-3">Assumptions (The Conflict)</h4>
           <ul className="list-disc pl-5 space-y-2 text-gray-600 text-sm">
            {assumptions.map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border-t-[5px] border-[#16a085]">
          <h4 className="text-lg font-bold text-[#2c3e50] border-b border-gray-100 pb-2 mb-3">Questions (The Response)</h4>
           <ul className="list-disc pl-5 space-y-2 text-gray-600 text-sm">
            {questions.map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ChristCentered;