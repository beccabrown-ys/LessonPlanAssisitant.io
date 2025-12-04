import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Chat } from "@google/genai";
import { X, Send, MessageSquare, Bot, User, Loader2, Sparkles } from 'lucide-react';
import { LessonData } from '../types';

interface ChatSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  lessonData: LessonData;
}

interface Message {
  role: 'user' | 'model';
  text: string;
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({ isOpen, onClose, lessonData }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'Hello! I am your Lesson Assistant. I have context on your current lesson plan. How can I help you refine or expand it?' }
  ]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // We keep the chat instance in a ref so it persists across renders
  const chatSessionRef = useRef<Chat | null>(null);
  const prevPlanRef = useRef<string>('');

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Initialize or Re-initialize chat when the plan changes significantly
  useEffect(() => {
    // We serialize the plan to check if it changed and to inject into context
    const planString = JSON.stringify(lessonData.generatedPlan);
    
    // If the plan exists and has changed (or chat isn't init), setup the session
    if (lessonData.generatedPlan && planString !== prevPlanRef.current) {
        initializeChat(lessonData);
        prevPlanRef.current = planString;
    }
  }, [lessonData.generatedPlan]);

  const initializeChat = (data: LessonData) => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Construct a context-heavy system prompt
    const context = `
    You are a helpful Teaching Assistant collaborating with a teacher.
    
    CURRENT LESSON CONTEXT:
    Topic: ${data.topic}
    Grade: ${data.grade}
    Subject: ${data.subject}
    Standard: ${data.standard}
    
    CURRENT GENERATED PLAN DETAILS:
    ${JSON.stringify(data.generatedPlan, null, 2)}
    
    YOUR ROLE:
    1. Help the teacher refine, expand, or fix specific parts of this lesson.
    2. If the teacher asks to "rewrite the objectives", use the objectives in the provided JSON as your starting point.
    3. Be concise, practical, and encouraging.
    4. Format your responses with simple markdown (bolding, lists) for readability.
    `;

    chatSessionRef.current = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: context,
      },
    });
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    
    // If no session exists (e.g. no plan generated yet), init one with basic context
    if (!chatSessionRef.current) {
        initializeChat(lessonData);
    }

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsSending(true);

    try {
      const response = await chatSessionRef.current!.sendMessage({ message: userMsg });
      const text = response.text;
      setMessages(prev => [...prev, { role: 'model', text: text }]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, { role: 'model', text: "I'm sorry, I encountered an error connecting to the AI. Please try again." }]);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Overlay for mobile/when open to close by clicking outside */}
      {isOpen && (
        <div 
            className="fixed inset-0 bg-black/20 z-40"
            onClick={onClose}
        />
      )}

      {/* Sidebar Panel */}
      <div className={`fixed right-0 top-0 h-full w-[400px] bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        
        {/* Header */}
        <div className="bg-[#2c3e50] p-4 text-white flex justify-between items-center shadow-md">
            <div className="flex items-center gap-2">
                <Sparkles className="text-[#f1c40f]" size={20} />
                <h3 className="font-bold text-lg">AI Assistant</h3>
            </div>
            <button onClick={onClose} className="hover:bg-white/10 p-1 rounded transition-colors">
                <X size={24} />
            </button>
        </div>

        {/* Info Banner */}
        {!lessonData.generatedPlan && (
            <div className="bg-blue-50 p-3 text-xs text-blue-800 text-center border-b border-blue-100">
                Generate a strategy first to give the AI context!
            </div>
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((msg, idx) => (
                <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    {/* Avatar */}
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-[#3498db] text-white' : 'bg-[#16a085] text-white'}`}>
                        {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                    </div>
                    
                    {/* Bubble */}
                    <div className={`p-3 rounded-lg text-sm max-w-[85%] shadow-sm whitespace-pre-wrap ${msg.role === 'user' ? 'bg-white border border-gray-200 text-gray-800 rounded-tr-none' : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none'}`}>
                        {msg.text}
                    </div>
                </div>
            ))}
            {isSending && (
                <div className="flex gap-3">
                     <div className="w-8 h-8 rounded-full bg-[#16a085] text-white flex items-center justify-center shrink-0">
                        <Bot size={16} />
                    </div>
                    <div className="bg-white p-3 rounded-lg rounded-tl-none border border-gray-200 shadow-sm">
                        <Loader2 className="animate-spin text-gray-400" size={16} />
                    </div>
                </div>
            )}
            <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-gray-200">
            <div className="relative">
                <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask to refine the plan..."
                    rows={2}
                    className="w-full pl-4 pr-12 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3498db] focus:border-transparent resize-none text-sm"
                    disabled={isSending}
                />
                <button
                    onClick={handleSend}
                    disabled={!input.trim() || isSending}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-[#3498db] text-white rounded-md hover:bg-[#2980b9] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    <Send size={16} />
                </button>
            </div>
            <p className="text-[10px] text-gray-400 text-center mt-2">
                AI can make mistakes. Review generated content.
            </p>
        </div>

      </div>
    </>
  );
};

export default ChatSidebar;