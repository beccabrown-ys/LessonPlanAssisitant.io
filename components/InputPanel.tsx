import React, { useRef } from 'react';
import { LessonData, Subject, SectionSelection } from '../types';
import { BookOpen, Hash, GraduationCap, Key, FileText, Upload, Loader2, Library, FolderTree, AlertTriangle } from 'lucide-react';

interface InputPanelProps {
  data: LessonData;
  onChange: (field: keyof LessonData, value: any) => void;
  onGenerate: () => void;
  isLoading: boolean;
}

const InputPanel: React.FC<InputPanelProps> = ({ data, onChange, onGenerate, isLoading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        alert('Please upload a PDF file.');
        return;
      }
      // 10MB Limit
      if (file.size > 10 * 1024 * 1024) {
        alert('File is too large. Please upload a PDF smaller than 10MB.');
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        // Strip the data URL prefix to get raw base64
        const base64 = result.split(',')[1];
        onChange('pdfData', base64);
      };
      reader.readAsDataURL(file);
    } else {
      onChange('pdfData', null);
    }
  };

  const toggleSection = (key: keyof SectionSelection) => {
    onChange('sections', {
      ...data.sections,
      [key]: !data.sections[key]
    });
  };

  return (
    <div className="bg-white p-8 rounded-lg shadow-sm mb-8 grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in border-t-4 border-[#3498db]">
      <div className="md:col-span-1">
        <label htmlFor="topic" className="block font-bold mb-2 text-[#2c3e50] text-sm uppercase flex items-center gap-2">
          <BookOpen size={16} /> 1. Lesson Topic
        </label>
        <input
          type="text"
          id="topic"
          className="w-full p-3 border-2 border-gray-200 rounded-md text-base focus:border-[#3498db] focus:outline-none focus:ring-4 focus:ring-[#3498db]/10 transition-all"
          placeholder="e.g. The Great Depression, Quadratic Formula"
          value={data.topic}
          onChange={(e) => onChange('topic', e.target.value)}
          disabled={isLoading}
        />
      </div>

      <div className="md:col-span-1">
        <label htmlFor="course" className="block font-bold mb-2 text-[#2c3e50] text-sm uppercase flex items-center gap-2">
          <Library size={16} /> 2. Course Name (Optional)
        </label>
        <input
          type="text"
          id="course"
          className="w-full p-3 border-2 border-gray-200 rounded-md text-base focus:border-[#3498db] focus:outline-none focus:ring-4 focus:ring-[#3498db]/10 transition-all"
          placeholder="e.g. AP US History, Honors Biology, Algebra I"
          value={data.course}
          onChange={(e) => onChange('course', e.target.value)}
          disabled={isLoading}
        />
      </div>

      <div>
        <label htmlFor="subject" className="block font-bold mb-2 text-[#2c3e50] text-sm uppercase flex items-center gap-2">
          <Hash size={16} /> 3. Subject Domain
        </label>
        <select
          id="subject"
          className="w-full p-3 border-2 border-gray-200 rounded-md text-base focus:border-[#3498db] focus:outline-none focus:ring-4 focus:ring-[#3498db]/10 transition-all bg-white"
          value={data.subject}
          onChange={(e) => onChange('subject', e.target.value)}
          disabled={isLoading}
        >
          <option value={Subject.Math}>Mathematics</option>
          <option value={Subject.Science}>Science</option>
          <option value={Subject.History}>History / Social Studies</option>
          <option value={Subject.English}>English / Literature</option>
          <option value={Subject.VisualArts}>Visual Arts</option>
          <option value={Subject.Music}>Music / Performing Arts</option>
          <option value={Subject.ForeignLanguage}>Foreign Language</option>
          <option value={Subject.Technology}>Technology / Computer Science</option>
          <option value={Subject.Theology}>Theology / Ethics / Character</option>
        </select>
      </div>

      <div>
        <label htmlFor="grade" className="block font-bold mb-2 text-[#2c3e50] text-sm uppercase flex items-center gap-2">
          <GraduationCap size={16} /> 4. Grade Level
        </label>
        <input
          type="text"
          id="grade"
          className="w-full p-3 border-2 border-gray-200 rounded-md text-base focus:border-[#3498db] focus:outline-none focus:ring-4 focus:ring-[#3498db]/10 transition-all"
          placeholder="e.g. 5th Grade, 11th Grade AP, K-2"
          value={data.grade}
          onChange={(e) => onChange('grade', e.target.value)}
          disabled={isLoading}
        />
      </div>

      <div className="md:col-span-2">
        <label htmlFor="unit" className="block font-bold mb-2 text-[#2c3e50] text-sm uppercase flex items-center gap-2">
            <FolderTree size={16} /> 5. Unit of Study (Optional)
        </label>
        <input
            type="text"
            id="unit"
            className="w-full p-3 border-2 border-gray-200 rounded-md text-base focus:border-[#3498db] focus:outline-none focus:ring-4 focus:ring-[#3498db]/10 transition-all"
            placeholder="e.g. World War II, Functions & Graphs"
            value={data.unit || ''}
            onChange={(e) => onChange('unit', e.target.value)}
            disabled={isLoading}
        />
      </div>

      <div className="md:col-span-2">
        <label htmlFor="keywords" className="block font-bold mb-2 text-[#2c3e50] text-sm uppercase flex items-center gap-2">
          <Key size={16} /> 6. Key Concepts / Vocabulary
        </label>
        <input
          type="text"
          id="keywords"
          className="w-full p-3 border-2 border-gray-200 rounded-md text-base focus:border-[#3498db] focus:outline-none focus:ring-4 focus:ring-[#3498db]/10 transition-all"
          placeholder="Enter 3-4 specific concepts (e.g. 'Stock Market, Unemployment, Dust Bowl')"
          value={data.rawKeywords}
          onChange={(e) => onChange('rawKeywords', e.target.value)}
          disabled={isLoading}
        />
        <div className="text-xs text-gray-500 mt-2 italic flex items-center gap-1">
          Used to build relationships and for the other thinking frameworks.
        </div>
      </div>

      <div className="md:col-span-2">
        <label htmlFor="standard" className="block font-bold mb-2 text-[#2c3e50] text-sm uppercase flex items-center gap-2">
          <FileText size={16} /> 7. Unit Standard / Objective
        </label>
        <textarea
          id="standard"
          rows={2}
          className="w-full p-3 border-2 border-gray-200 rounded-md text-base focus:border-[#3498db] focus:outline-none focus:ring-4 focus:ring-[#3498db]/10 transition-all"
          placeholder="e.g. CCSS.ELA-LITERACY.RL.9-10.3 or 'Students will understand the laws of motion...'"
          value={data.standard}
          onChange={(e) => onChange('standard', e.target.value)}
          disabled={isLoading}
        />
      </div>

      <div className="md:col-span-2">
        <label className="block font-bold mb-2 text-[#2c3e50] text-sm uppercase flex items-center gap-2">
          <Upload size={16} /> 8. Context Material (PDF)
        </label>
        <div className="flex items-center gap-4">
            <button 
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded border border-gray-300 hover:bg-gray-200 transition-colors font-semibold text-sm flex items-center gap-2"
            >
                <Upload size={14} />
                {data.pdfData ? 'Change PDF' : 'Upload PDF'}
            </button>
            <span className={`text-sm italic flex items-center gap-1 ${data.pdfData ? 'text-green-600 font-semibold' : 'text-gray-500'}`}>
                {data.pdfData ? <CheckMark /> : 'No file selected. Optional.'}
                {data.pdfData && 'PDF Loaded'}
            </span>
        </div>
        <input 
            type="file" 
            ref={fileInputRef} 
            accept="application/pdf" 
            className="hidden" 
            onChange={handleFileChange}
        />
        <div className="text-xs text-gray-500 mt-2 italic">
          Upload a textbook chapter, worksheet, or article (Max 10MB) to give the AI context.
        </div>
      </div>

      {/* Checkbox Selection Section */}
      <div className="md:col-span-2 bg-gray-50 p-4 rounded-lg border border-gray-200">
        <label className="block font-bold mb-3 text-[#2c3e50] text-sm uppercase flex items-center gap-2">
          Select Components to Generate:
        </label>
        
        {/* Advisory Warning */}
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-3 mb-4 rounded-r text-sm text-yellow-800 flex items-start gap-2">
            <AlertTriangle size={16} className="mt-0.5 shrink-0" />
            <span>
                <strong>Note:</strong> Selecting all boxes may result in slower generation times. 
                We recommend starting with <strong>Plan & Content</strong> first, then selecting other components as needed. 
                (Unchecking a box will preserve previously generated content).
            </span>
        </div>

        <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-2 cursor-pointer select-none group">
                <input 
                    type="checkbox" 
                    checked={data.sections.plan}
                    onChange={() => toggleSection('plan')}
                    className="hidden"
                    disabled={isLoading}
                />
                <div className={`w-5 h-5 border-2 rounded flex items-center justify-center transition-colors ${data.sections.plan ? 'bg-[#3498db] border-[#3498db]' : 'border-gray-400 bg-white group-hover:border-[#3498db]'}`}>
                    {data.sections.plan && <CheckIcon />}
                </div>
                <span className={data.sections.plan ? 'text-[#2c3e50] font-semibold' : 'text-gray-600'}>
                    Plan & Content
                </span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer select-none group">
                <input 
                    type="checkbox" 
                    checked={data.sections.criticalThinking}
                    onChange={() => toggleSection('criticalThinking')}
                    className="hidden"
                    disabled={isLoading}
                />
                <div className={`w-5 h-5 border-2 rounded flex items-center justify-center transition-colors ${data.sections.criticalThinking ? 'bg-[#3498db] border-[#3498db]' : 'border-gray-400 bg-white group-hover:border-[#3498db]'}`}>
                    {data.sections.criticalThinking && <CheckIcon />}
                </div>
                <span className={data.sections.criticalThinking ? 'text-[#2c3e50] font-semibold' : 'text-gray-600'}>
                    Critical Thinking Activities
                </span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer select-none group">
                <input 
                    type="checkbox" 
                    checked={data.sections.differentiation}
                    onChange={() => toggleSection('differentiation')}
                    className="hidden"
                    disabled={isLoading}
                />
                <div className={`w-5 h-5 border-2 rounded flex items-center justify-center transition-colors ${data.sections.differentiation ? 'bg-[#3498db] border-[#3498db]' : 'border-gray-400 bg-white group-hover:border-[#3498db]'}`}>
                    {data.sections.differentiation && <CheckIcon />}
                </div>
                <span className={data.sections.differentiation ? 'text-[#2c3e50] font-semibold' : 'text-gray-600'}>
                    Differentiation
                </span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer select-none group">
                <input 
                    type="checkbox" 
                    checked={data.sections.cel5d}
                    onChange={() => toggleSection('cel5d')}
                    className="hidden"
                    disabled={isLoading}
                />
                <div className={`w-5 h-5 border-2 rounded flex items-center justify-center transition-colors ${data.sections.cel5d ? 'bg-[#3498db] border-[#3498db]' : 'border-gray-400 bg-white group-hover:border-[#3498db]'}`}>
                    {data.sections.cel5d && <CheckIcon />}
                </div>
                <span className={data.sections.cel5d ? 'text-[#2c3e50] font-semibold' : 'text-gray-600'}>
                    CEL 5D+ Strategies
                </span>
            </label>

             <label className="flex items-center gap-2 cursor-pointer select-none group">
                <input 
                    type="checkbox" 
                    checked={data.sections.christCentered}
                    onChange={() => toggleSection('christCentered')}
                    className="hidden"
                    disabled={isLoading}
                />
                <div className={`w-5 h-5 border-2 rounded flex items-center justify-center transition-colors ${data.sections.christCentered ? 'bg-[#3498db] border-[#3498db]' : 'border-gray-400 bg-white group-hover:border-[#3498db]'}`}>
                    {data.sections.christCentered && <CheckIcon />}
                </div>
                <span className={data.sections.christCentered ? 'text-[#2c3e50] font-semibold' : 'text-gray-600'}>
                    Christ-Centered (PAQ)
                </span>
            </label>
        </div>
      </div>

      <button
        onClick={onGenerate}
        disabled={isLoading}
        className="md:col-span-2 bg-[#3498db] text-white border-none p-4 rounded-md text-lg font-bold cursor-pointer transition-colors hover:bg-[#2980b9] shadow-md active:transform active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2"
      >
        {isLoading ? (
            <>
                <Loader2 className="animate-spin" /> Generating Selected Sections...
            </>
        ) : (
            'Generate Strategy'
        )}
      </button>
    </div>
  );
};

const CheckMark = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
)

const CheckIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
)

export default InputPanel;