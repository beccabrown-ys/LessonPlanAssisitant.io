import React from 'react';
import { LessonData, WorksheetRequest } from '../../types';
import { TrendingUp, Globe, LifeBuoy, ExternalLink, FilePlus, Youtube, Search, AlertTriangle } from 'lucide-react';

interface DifferentiationProps {
  data: LessonData;
  onCreateWorksheet: (req: WorksheetRequest) => void;
}

// Helper component to scan text for URLs and render them as clickable links
const LinkifiedText: React.FC<{ text: string }> = ({ text }) => {
  // Regex to capture URLs (http or https)
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  
  // Split the text by the regex. Capturing groups in split are included in the result array.
  const parts = text.split(urlRegex);

  return (
    <span className="text-gray-700">
      {parts.map((part, i) => {
        if (part.match(urlRegex)) {
          const isYoutube = part.includes('youtube.com') || part.includes('youtu.be');
          const isGoogleSearch = part.includes('google.com/search');
          
          let linkText = part;
          let LinkIcon = ExternalLink;
          let colorClass = "text-blue-600";
          
          if (isYoutube) {
             LinkIcon = Youtube;
             colorClass = "text-red-600";
             if (part.includes('results?search_query')) {
                 linkText = "Find Video on YouTube";
             } else {
                 linkText = "Watch Video";
             }
          } else if (isGoogleSearch) {
              LinkIcon = Search;
              colorClass = "text-blue-600";
              linkText = "Find Resource on Google";
          } else {
              // Direct URL Handling
              try {
                  const url = new URL(part);
                  const hostname = url.hostname.replace('www.', '');
                  // If concise hostname, show it, otherwise generic
                  if (hostname.length < 30) {
                      linkText = `Visit ${hostname}`;
                  } else {
                      linkText = "Open Resource";
                  }
              } catch (e) {
                  linkText = "Open Link";
              }
          }

          return (
            <a
              key={i}
              href={part}
              target="_blank"
              rel="noopener noreferrer"
              className={`hover:underline break-all font-medium inline-flex items-center gap-1 ${colorClass}`}
            >
              <LinkIcon size={14} />
              {linkText}
            </a>
          );
        }
        return <span key={i} dangerouslySetInnerHTML={{ __html: part }} />;
      })}
    </span>
  );
};

const Differentiation: React.FC<DifferentiationProps> = ({ data, onCreateWorksheet }) => {
  const strategy = data.generatedPlan?.differentiationStrategy;

  if (!strategy) {
    return (
        <div className="text-center p-8 text-gray-500 italic">
            No differentiation strategy generated. Please check the "Differentiation" box and click Generate.
        </div>
    );
  }

  // Safe defaults
  const extension = strategy.extensionActivities || [];
  const extensionRes = strategy.extensionResources || [];
  const ell = strategy.ellSupport || [];
  const ellRes = strategy.ellResources || [];
  const modifications = strategy.modifications || [];
  const modRes = strategy.modificationResources || [];

  const renderSection = (
      title: string, 
      activities: string[], 
      resources: string[], 
      Icon: React.ElementType, 
      colorClass: string,
      borderColor: string,
      type: 'activity' | 'vocabulary' | 'reading'
    ) => (
    <div className={`bg-white rounded-lg shadow-sm border-l-[6px] p-6`} style={{ borderLeftColor: borderColor }}>
        <div className="flex justify-between items-start mb-4">
            <h3 className={`text-xl font-bold flex items-center gap-2`} style={{ color: borderColor }}>
                <Icon size={24} /> {title}
            </h3>
            <button 
                onClick={() => onCreateWorksheet({ title: `${title} Worksheet`, type, data: activities })}
                className="text-xs text-gray-500 hover:text-[#3498db] flex items-center gap-1 px-2 py-1 rounded hover:bg-gray-100 transition-colors"
                title="Create Worksheet"
            >
                <FilePlus size={16} /> Create Worksheet
            </button>
        </div>
        
        <ul className="space-y-3 mb-6">
            {activities.length > 0 ? activities.map((item, i) => (
                <li key={i} className="flex gap-3 text-gray-700">
                    <span className="font-bold mt-1" style={{ color: borderColor }}>•</span>
                    {/* Render activity text with potential links too */}
                    <div className="flex-1">
                         <LinkifiedText text={item} />
                    </div>
                </li>
            )) : <li className="italic text-gray-500">No activities generated.</li>}
        </ul>

        {resources.length > 0 && (
            <div className="mt-4 bg-gray-50 p-4 rounded border border-gray-100">
                <h4 className="font-bold text-gray-600 text-sm uppercase mb-2 flex items-center gap-2">
                    <ExternalLink size={14} /> Helpful Resources & Videos
                </h4>
                <ul className="space-y-2">
                    {resources.map((res, i) => (
                        <li key={i} className="text-sm flex gap-2 items-start">
                             <span className="text-blue-400 mt-1">•</span>
                             <div className="flex-1">
                                <LinkifiedText text={res} />
                             </div>
                        </li>
                    ))}
                </ul>
            </div>
        )}
    </div>
  );

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Teacher Warning Disclaimer */}
      <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded-md flex items-start gap-3">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <div className="text-sm">
             <strong>Teacher Notice:</strong> AI-generated links may change or expire. Please review all external content for availability and appropriateness before classroom use.
          </div>
      </div>

      <p className="text-gray-600 mb-4">
        Strategies to support all learners, ensuring access to rigorous content through scaffolding and extensions.
      </p>

      {renderSection("Extension (Above Grade Level / Gifted)", extension, extensionRes, TrendingUp, "text-[#9b59b6]", "#9b59b6", 'activity')}
      {renderSection("ELL Support (English Language Learners)", ell, ellRes, Globe, "text-[#16a085]", "#16a085", 'vocabulary')}
      {renderSection("Remediation & Modifications (Below Grade Level)", modifications, modRes, LifeBuoy, "text-[#e67e22]", "#e67e22", 'activity')}
    </div>
  );
};

export default Differentiation;