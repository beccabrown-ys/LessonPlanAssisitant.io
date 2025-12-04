import React from 'react';
import { LessonData, WorksheetRequest } from '../../types';
import { Target, HelpCircle, Book, Clock, ListChecks, FileText, Briefcase, FilePlus } from 'lucide-react';

interface PlanContentProps {
  data: LessonData;
  onCreateWorksheet: (req: WorksheetRequest) => void;
}

const PlanContent: React.FC<PlanContentProps> = ({ data, onCreateWorksheet }) => {
  const { generatedPlan } = data;

  if (!generatedPlan) {
    return (
        <div className="text-center p-8 text-gray-500 italic">
            No plan generated yet. Please fill out the form, check "Plan & Content", and click Generate.
        </div>
    );
  }

  // Safe destructuring with defaults
  const objectives = generatedPlan.objectives || [];
  const essentialQuestions = generatedPlan.essentialQuestions || [];
  const vocabulary = generatedPlan.vocabulary || [];
  const outline = generatedPlan.outline || [];
  const materials = generatedPlan.materials || [];
  const lectureContent = generatedPlan.lectureContent || '';
  const activitySteps = generatedPlan.activitySteps || [];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-slide-up">
      
      {/* Left Column: Essentials */}
      <div className="space-y-6">
          {/* Objectives & Essentials Card */}
          <div className="bg-white p-6 rounded-lg shadow-sm border-t-[5px] border-[#2c3e50]">
            <h3 className="text-xl font-bold text-[#2c3e50] border-b border-gray-100 pb-3 mb-4 flex items-center gap-2">
                <Target className="text-[#3498db]" size={20} /> Objectives & Essentials
            </h3>
            
            <div className="mb-6">
                <h4 className="font-bold text-gray-700 mb-2 text-sm uppercase">Learning Objectives (SWBAT)</h4>
                <ul className="list-disc pl-5 space-y-1 text-gray-600">
                    {objectives.length > 0 ? objectives.map((obj, i) => (
                        <li key={i}>{obj}</li>
                    )) : <li className="italic text-gray-400">No objectives generated</li>}
                </ul>
            </div>

            <div>
                <h4 className="font-bold text-gray-700 mb-2 text-sm uppercase flex items-center gap-2">
                    <HelpCircle size={14} /> Essential Questions
                </h4>
                <div className="bg-yellow-50 border border-yellow-100 p-4 rounded-md">
                    <ul className="list-disc pl-5 space-y-2 text-[#2c3e50] italic font-medium">
                        {essentialQuestions.length > 0 ? essentialQuestions.map((eq, i) => (
                            <li key={i}>{eq}</li>
                        )) : <li className="italic text-gray-400">No essential questions generated</li>}
                    </ul>
                </div>
            </div>
          </div>

           {/* Materials & Resources */}
           <div className="bg-white p-6 rounded-lg shadow-sm border-t-[5px] border-[#e67e22]">
                <h3 className="text-xl font-bold text-[#2c3e50] border-b border-gray-100 pb-3 mb-4 flex items-center gap-2">
                    <Briefcase className="text-[#e67e22]" size={20} /> Required Materials
                </h3>
                {materials.length > 0 ? (
                    <ul className="grid grid-cols-1 gap-2">
                        {materials.map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-gray-700">
                                <span className="text-[#e67e22] mt-1">•</span>
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-gray-500 italic">No specific materials listed.</p>
                )}
           </div>

          {/* Vocabulary List */}
          <div className="bg-white p-6 rounded-lg shadow-sm border-t-[5px] border-[#16a085]">
             <div className="flex justify-between items-center border-b border-gray-100 pb-3 mb-4">
                <h3 className="text-xl font-bold text-[#2c3e50] flex items-center gap-2">
                    <Book className="text-[#16a085]" size={20} /> Key Vocabulary
                </h3>
                <button 
                    onClick={() => onCreateWorksheet({ title: "Vocabulary Review", type: "vocabulary", data: vocabulary })}
                    className="text-xs bg-[#16a085] hover:bg-[#117a65] text-white px-3 py-1 rounded flex items-center gap-1 transition-colors"
                    title="Create Vocab Worksheet"
                >
                    <FilePlus size={14} /> Worksheet
                </button>
             </div>
            <ul className="space-y-3">
              {vocabulary.length > 0 ? vocabulary.map((vocab, i) => (
                <li key={i} className="text-sm">
                  <span className="font-bold text-[#2c3e50] block">{vocab.term}</span>
                  <span className="text-gray-600">{vocab.definition}</span>
                </li>
              )) : <span className="text-gray-400 italic text-sm">No vocabulary generated</span>}
            </ul>
          </div>
      </div>

      {/* Right Column: Outline, Content, Activities */}
      <div className="space-y-6">
        
        {/* Outline */}
        <div className="bg-white p-6 rounded-lg shadow-sm border-t-[5px] border-[#3498db]">
             <h3 className="text-xl font-bold text-[#2c3e50] border-b border-gray-100 pb-3 mb-4 flex items-center gap-2">
                <Clock className="text-[#3498db]" size={20} /> Lesson Outline
            </h3>
            <div className="space-y-4">
                {outline.length > 0 ? outline.map((step, i) => (
                    <OutlineStep key={i} num={i + 1} title={step.title} text={step.description} duration={step.duration} />
                )) : <p className="text-gray-500 italic">No outline generated.</p>}
            </div>
        </div>

        {/* Activity Details */}
        <div className="bg-white p-6 rounded-lg shadow-sm border-t-[5px] border-[#9b59b6]">
             <div className="flex justify-between items-center border-b border-gray-100 pb-3 mb-4">
                <h3 className="text-xl font-bold text-[#2c3e50] flex items-center gap-2">
                    <ListChecks className="text-[#9b59b6]" size={20} /> Activity Procedure
                </h3>
                <button 
                    onClick={() => onCreateWorksheet({ title: "Main Activity Worksheet", type: "activity", data: { steps: activitySteps, objectives } })}
                    className="text-xs bg-[#9b59b6] hover:bg-[#8e44ad] text-white px-3 py-1 rounded flex items-center gap-1 transition-colors"
                    title="Create Activity Worksheet"
                >
                    <FilePlus size={14} /> Worksheet
                </button>
             </div>
             {activitySteps.length > 0 ? (
                <div className="bg-gray-50 p-4 rounded-md">
                     <ol className="list-decimal pl-5 space-y-3 text-gray-700">
                        {activitySteps.map((step, i) => (
                            <li key={i} className="pl-1">{step}</li>
                        ))}
                    </ol>
                </div>
             ) : (
                 <p className="text-gray-500 italic">No detailed activity steps generated.</p>
             )}
        </div>
      </div>

      {/* Full Width: Instructional Content */}
      <div className="md:col-span-2 bg-white p-8 rounded-lg shadow-sm border-t-[5px] border-[#34495e]">
            <h3 className="text-xl font-bold text-[#2c3e50] border-b border-gray-100 pb-3 mb-4 flex items-center gap-2">
                <FileText className="text-[#34495e]" size={20} /> Instructional Content & Notes
            </h3>
            <div 
                className="text-gray-700 leading-relaxed [&>h3]:text-xl [&>h3]:font-bold [&>h3]:text-[#2c3e50] [&>h3]:mt-8 [&>h3]:mb-3 [&>h3]:border-b [&>h3]:border-gray-200 [&>h3]:pb-2 [&>p]:mb-4 [&>ul]:list-disc [&>ul]:pl-6 [&>ul]:mb-4 [&>li]:mb-2 [&>a]:text-[#3498db] [&>a]:underline [&>strong]:text-[#2c3e50]"
                dangerouslySetInnerHTML={{ __html: lectureContent || "No instructional content generated." }}
            />
      </div>

    </div>
  );
};

const OutlineStep: React.FC<{ num: number; title: string; text: string; duration: string }> = ({ num, title, text, duration }) => (
  <div className="flex gap-4 border-l-[3px] border-[#3498db] pl-4 bg-[#fbfcfc] p-3 rounded-r-md items-start">
    <div className="font-black text-[#bdc3c7] text-2xl leading-none select-none mt-1">{num}</div>
    <div className="flex-1">
      <div className="flex justify-between items-center mb-1">
        <strong className="block text-[#2c3e50] text-lg">{title}</strong>
        <span className="text-xs font-semibold bg-white border border-gray-200 text-gray-600 px-2 py-1 rounded flex items-center gap-1">
            <Clock size={12} /> {duration}
        </span>
      </div>
      <p className="text-gray-600 text-sm">{text}</p>
    </div>
  </div>
);

export default PlanContent;