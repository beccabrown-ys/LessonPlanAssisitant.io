import React from 'react';
import { TabId } from '../types';
import { Layout, BrainCircuit, CheckSquare, Cross, Split } from 'lucide-react';

interface TabNavProps {
  activeTab: TabId;
  onSwitch: (tab: TabId) => void;
  disabled: boolean;
}

const TabNav: React.FC<TabNavProps> = ({ activeTab, onSwitch, disabled }) => {
  const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: 'plan', label: 'Plan & Content', icon: <Layout size={18} /> },
    { id: 'questioning', label: 'Critical Thinking', icon: <BrainCircuit size={18} /> },
    { id: 'differentiation', label: 'Differentiated Learning', icon: <Split size={18} /> },
    { id: '5d', label: 'CEL 5D+ Framework', icon: <CheckSquare size={18} /> },
    { id: 'cci', label: 'Christ-Centered (PAQ)', icon: <Cross size={18} /> },
  ];

  return (
    <div className="flex gap-2 mb-6 border-b-2 border-gray-200 pb-2 overflow-x-auto">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onSwitch(tab.id)}
          disabled={disabled}
          className={`
            flex items-center gap-2 px-5 py-3 text-base font-semibold rounded-md transition-all whitespace-nowrap
            ${
              activeTab === tab.id
                ? 'text-[#3498db] bg-[#ebf5fb] border-b-4 border-[#3498db]'
                : 'text-gray-500 hover:bg-gray-100 hover:text-[#3498db]'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
        >
          {tab.icon}
          {tab.label}
        </button>
      ))}
    </div>
  );
};

export default TabNav;