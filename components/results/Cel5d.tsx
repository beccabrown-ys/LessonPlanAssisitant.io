import React from 'react';
import { LessonData } from '../../types';
import { CheckCircle2, TrendingUp, ArrowRight } from 'lucide-react';

interface Cel5dProps {
  data: LessonData;
}

const Cel5d: React.FC<Cel5dProps> = ({ data }) => {
  const strategies = data.generatedPlan?.cel5dStrategies || [];

  if (strategies.length === 0) {
    return (
        <div className="text-center p-8 text-gray-500 italic">
            Please regenerate the lesson plan to see updated CEL 5D+ strategies.
        </div>
    );
  }

  // Define colors for each dimension for visual distinction
  const dimensionConfig: Record<string, string> = {
    "Purpose": "#2980b9",
    "Student Engagement": "#c0392b",
    "Curriculum & Pedagogy": "#f39c12",
    "Assessment for Student Learning": "#27ae60",
    "Classroom Environment & Culture": "#8e44ad",
    "Professional Collaboration & Communication": "#2c3e50"
  };

  return (
    <div className="animate-slide-up">
      <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg mb-8 flex items-start gap-3">
        <TrendingUp className="text-blue-600 shrink-0 mt-1" />
        <div>
            <h4 className="font-bold text-blue-800 text-lg">Moving from Proficient to Distinguished</h4>
            <p className="text-blue-700 text-sm">
                The strategies below are designed to shift the locus of control to the students, encouraging student-led inquiry, 
                self-regulation, and ownership of learning outcomes.
            </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {strategies.map((strategy, index) => {
            // Fuzzy match the dimension name to get color, default to blue if not found
            const colorKey = Object.keys(dimensionConfig).find(k => strategy.dimension.includes(k.split(' ')[0])) || "Purpose";
            const color = dimensionConfig[strategy.dimension] || dimensionConfig[colorKey] || "#2980b9";

            return (
                <div 
                    key={index} 
                    className="bg-white rounded-lg shadow-sm border-t-[6px] flex flex-col h-full"
                    style={{ borderTopColor: color }}
                >
                    <div className="p-6 pb-4 border-b border-gray-100">
                        <h3 className="text-lg font-bold text-[#2c3e50] mb-1">{strategy.dimension}</h3>
                        <div className="text-xs font-bold uppercase tracking-wider text-gray-400">Dimension {index + 1}</div>
                    </div>
                    
                    <div className="p-6 flex-grow flex flex-col gap-6">
                        <div>
                            <h4 className="font-bold text-gray-700 text-sm uppercase mb-2 flex items-center gap-2">
                                <TrendingUp size={14} className="text-green-600" /> Growth Strategy
                            </h4>
                            <p className="text-gray-600 text-sm leading-relaxed bg-gray-50 p-3 rounded border border-gray-100">
                                {strategy.growthStrategy}
                            </p>
                        </div>
                        
                        <div>
                            <h4 className="font-bold text-gray-700 text-sm uppercase mb-2 flex items-center gap-2">
                                <CheckCircle2 size={14} className="text-[#3498db]" /> Lesson Application
                            </h4>
                            <div className="text-gray-700 text-sm">
                                {strategy.lessonApplication}
                            </div>
                        </div>
                    </div>
                </div>
            );
        })}
      </div>
    </div>
  );
};

export default Cel5d;