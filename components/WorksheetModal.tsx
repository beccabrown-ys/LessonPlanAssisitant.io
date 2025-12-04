import React from 'react';
import { X, Printer, Download, Loader2, FileText } from 'lucide-react';

interface WorksheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  content: string | null;
  isLoading: boolean;
}

const WorksheetModal: React.FC<WorksheetModalProps> = ({ isOpen, onClose, content, isLoading }) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    if (!content) return;
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Student Worksheet</title>
            <style>
              body { font-family: 'Segoe UI', sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; color: #000; }
              .header { border-bottom: 2px solid #000; padding-bottom: 20px; margin-bottom: 30px; }
              .header-row { display: flex; justify-content: space-between; margin-bottom: 15px; }
              .field { border-bottom: 1px solid #000; width: 200px; display: inline-block; }
              h1 { text-align: center; margin-bottom: 10px; font-size: 24px; text-transform: uppercase; }
              h2 { font-size: 18px; margin-top: 20px; margin-bottom: 10px; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
              p, li { line-height: 1.6; margin-bottom: 10px; }
              .box { border: 1px solid #000; height: 100px; margin: 20px 0; }
              .lines { border-bottom: 1px solid #ccc; height: 30px; margin-bottom: 10px; }
              @media print {
                body { padding: 0; }
                button { display: none; }
              }
            </style>
          </head>
          <body>
            ${content}
            <script>
              window.onload = function() { window.print(); }
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white w-full max-w-4xl h-[90vh] rounded-xl shadow-2xl flex flex-col animate-fade-in">
        
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-200 bg-gray-50 rounded-t-xl">
          <div className="flex items-center gap-3">
            <div className="bg-[#3498db] p-2 rounded text-white">
                <FileText size={20} />
            </div>
            <div>
                <h3 className="font-bold text-[#2c3e50] text-lg">Student Worksheet Generator</h3>
                <p className="text-xs text-gray-500">Preview Mode</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors text-gray-500">
            <X size={24} />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 bg-gray-100">
            {isLoading ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-500">
                    <Loader2 className="animate-spin mb-4 text-[#3498db]" size={48} />
                    <p className="text-lg font-semibold">Designing Worksheet...</p>
                    <p className="text-sm">AI is formatting questions, organizers, and layout.</p>
                </div>
            ) : content ? (
                <div className="bg-white shadow-lg p-12 min-h-[800px] mx-auto max-w-[800px] border border-gray-200" id="worksheet-preview">
                    <div dangerouslySetInnerHTML={{ __html: content }} />
                </div>
            ) : (
                <div className="h-full flex items-center justify-center text-gray-400">
                    <p>No content generated.</p>
                </div>
            )}
        </div>

        {/* Footer / Actions */}
        <div className="p-4 border-t border-gray-200 bg-white rounded-b-xl flex justify-end gap-3">
          <button 
            onClick={onClose} 
            className="px-4 py-2 text-gray-600 font-semibold hover:bg-gray-100 rounded-md transition-colors"
          >
            Close
          </button>
          <button 
            onClick={handlePrint}
            disabled={!content || isLoading}
            className="px-6 py-2 bg-[#2c3e50] text-white font-bold rounded-md hover:bg-[#34495e] flex items-center gap-2 shadow-sm disabled:opacity-50 transition-all active:scale-95"
          >
            <Printer size={18} /> Print / Download PDF
          </button>
        </div>
      </div>
    </div>
  );
};

export default WorksheetModal;