import React, { useState } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { LessonData, Subject, TabId, GeneratedPlan, WorksheetRequest } from './types';
import InputPanel from './components/InputPanel';
import TabNav from './components/TabNav';
import PlanContent from './components/results/PlanContent';
import CriticalThinking from './components/results/CriticalThinking';
import Cel5d from './components/results/Cel5d';
import ChristCentered from './components/results/ChristCentered';
import Differentiation from './components/results/Differentiation';
import ChatSidebar from './components/ChatSidebar';
import WorksheetModal from './components/WorksheetModal';
import { MessageSquare } from 'lucide-react';

// Utility to clean and robustly repair JSON response
const cleanAndParseJSON = (text: string) => {
  // 1. Clean Markdown code blocks
  let cleaned = text.replace(/^```json\s*/g, "").replace(/^```\s*/g, "").replace(/\s*```$/g, "").trim();

  try {
    return JSON.parse(cleaned);
  } catch (e) {
    console.warn("JSON Parse failed, attempting repair of truncated JSON...", e);
    
    // 2. Repair Unclosed String
    const quoteCount = (cleaned.match(/"/g) || []).length - (cleaned.match(/\\"/g) || []).length;
    if (quoteCount % 2 !== 0) {
        cleaned += '"';
    }

    // 3. Balance Braces and Brackets
    const stack: string[] = [];
    let isInsideString = false;
    let isEscaped = false;

    for (let i = 0; i < cleaned.length; i++) {
        const char = cleaned[i];
        
        if (isInsideString) {
            if (char === '"' && !isEscaped) {
                isInsideString = false;
            } else if (char === '\\') {
                isEscaped = !isEscaped;
            } else {
                isEscaped = false;
            }
        } else {
            if (char === '"') {
                isInsideString = true;
            } else if (char === '{') {
                stack.push('}');
            } else if (char === '[') {
                stack.push(']');
            } else if (char === '}' || char === ']') {
                if (stack.length > 0 && stack[stack.length - 1] === char) {
                    stack.pop();
                }
            }
        }
    }

    while (stack.length > 0) {
        cleaned += stack.pop();
    }

    try {
        const repaired = JSON.parse(cleaned);
        return repaired;
    } catch (e2) {
        console.error("Failed to repair JSON:", cleaned);
        throw e2; 
    }
  }
};

const App: React.FC = () => {
  const [data, setData] = useState<LessonData>({
    topic: '',
    unit: '',
    course: '',
    subject: Subject.Math,
    grade: '',
    rawKeywords: '',
    keywords: ['Core Concept', 'Related Factor', 'Outcome'],
    standard: '',
    pdfData: null,
    generatedPlan: null,
    sections: {
      plan: true,
      criticalThinking: true,
      cel5d: true,
      christCentered: true,
      differentiation: true,
    },
  });

  const [activeTab, setActiveTab] = useState<TabId>('plan');
  const [hasGenerated, setHasGenerated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  
  // Worksheet State
  const [isWorksheetOpen, setIsWorksheetOpen] = useState(false);
  const [worksheetContent, setWorksheetContent] = useState<string | null>(null);
  const [isWorksheetLoading, setIsWorksheetLoading] = useState(false);

  const handleInputChange = (field: keyof LessonData, value: any) => {
    setData((prev) => ({ ...prev, [field]: value }));
  };

  // --- WORKSHEET GENERATION HANDLER ---
  const handleCreateWorksheet = async (request: WorksheetRequest) => {
    setIsWorksheetOpen(true);
    setWorksheetContent(null);
    setIsWorksheetLoading(true);

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const systemPrompt = `
        You are an expert educational designer. Create a professional, printable student worksheet in HTML format.
        
        CONTEXT:
        Lesson: ${data.topic}
        Grade: ${data.grade}
        Course: ${data.course}
        
        REQUEST:
        Create a worksheet for: "${request.title}"
        Type: ${request.type}
        Data to use: ${JSON.stringify(request.data)}

        REQUIREMENTS:
        1. Use clean, black-and-white styling suitable for printing.
        2. Include a standard header (Name, Date, Period/Block).
        3. Include a clear Title and Directions.
        4. If it's a Vocabulary worksheet, create a matching section, fill-in-the-blank, or space for definitions.
        5. If it's an Activity, provide space for student answers, graphic organizers (using CSS borders), or reflection steps.
        6. If it's an Activity, provide space for student answers, graphic organizers (using CSS borders), or reflection steps.
        6. If it's a Reading, format the text clearly with comprehension questions following.
        7. DO NOT include markdown code blocks (like \`\`\`html). Just return the raw HTML body content (divs, tables, etc) to be injected into a container.
        8. Use simple CSS classes or inline styles for borders, spacing, and layout.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { role: 'user', parts: [{ text: "Generate the HTML worksheet now." }] },
            config: {
                systemInstruction: systemPrompt,
            }
        });

        let html = response.text || "Error generating content.";
        // Strip markdown if present
        html = html.replace(/^```html\s*/g, "").replace(/^```\s*/g, "").replace(/\s*```$/g, "").trim();
        
        setWorksheetContent(html);

    } catch (error) {
        console.error("Worksheet Gen Error:", error);
        setWorksheetContent("<p>Sorry, there was an error generating the worksheet.</p>");
    } finally {
        setIsWorksheetLoading(false);
    }
  };

  // --- MAIN GENERATION HANDLER ---
  const handleGenerate = async () => {
    if (!data.topic.trim()) {
      alert("Please enter a topic.");
      return;
    }

    if (!Object.values(data.sections).some(v => v)) {
        alert("Please select at least one component to generate.");
        return;
    }

    setIsLoading(true);

    try {
        let keys = data.rawKeywords
        .split(/,|;/)
        .map((k) => k.trim())
        .filter((k) => k.length > 0);

        if (keys.length < 2) {
            keys = ['Core Concept', 'Related Factor', 'Outcome'];
        }
        while (keys.length < 3) {
            keys.push(`Concept ${keys.length + 1}`);
        }

        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        let systemPrompt = `You are an expert curriculum designer and master teacher familiar with the CEL 5D+ Instructional Framework and Annie Gallagher's PAQ method. 
        Create a detailed, high-quality lesson plan for a ${data.grade} grade ${data.subject} class on the topic: "${data.topic}".
        ${data.course ? `The specific course is: "${data.course}". Tailor the complexity and depth to this specific course level.` : ''}
        ${data.unit ? `This lesson is part of the unit: "${data.unit}".` : ''}
        Use the provided keywords, standard, and PDF context (if available) to inform the content.
        
        GLOBAL INSTRUCTION: Ensure that all sections (Plan, Critical Thinking, CEL 5D+, Christ-Centered) are cohesive and integrated. 
        - The Critical Thinking activities should rely on the Instructional Content.
        - The CEL 5D+ strategies should reference the specific Activities generated in the Plan.
        - The Christ-Centered integration should tie directly to the specific topic and activities of the lesson, not just general spiritual concepts.
        - The Differentiation strategies should modify the specific activities generated in the Plan.
        
        CRITICAL: You must generate a COMPLETE JSON response containing ONLY the sections requested below. Do NOT return empty arrays or null values for requested sections.
        `;

        const schemaProperties: any = {};
        const requiredFields: string[] = [];

        if (data.sections.plan) {
            systemPrompt += `
            1. PLAN & CONTENT:
            - Objectives (SWBAT): Clear, measurable learning goals.
            - Essential Questions: Generate 1-3 provocative, open-ended questions that drive inquiry.
            - Vocabulary: A list of key terms with definitions.
            - Materials: A specific list of physical or digital resources needed (e.g., "Index cards," "Projector," "Worksheet A").
            - Lesson Outline: A step-by-step timeline (Warm-up, Main Activity, Closure).
            - Instructional Content: A detailed summary of the information to be shared (lecture/discussion notes). Chunk the information into paragraphs under important headings. Format this using clean HTML tags (<h3> for headings, <p> for paragraphs, <ul>/<li> for lists) to chunk information. Include 2-3 URLs to reputable sources (.edu, .gov, or major organizations).
            - Activity Procedure: Detailed, step-by-step instructions on how to run the main activity listed in the outline.
            `;
            schemaProperties.objectives = { type: Type.ARRAY, items: { type: Type.STRING } };
            schemaProperties.essentialQuestions = { type: Type.ARRAY, items: { type: Type.STRING } };
            schemaProperties.vocabulary = {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        term: { type: Type.STRING },
                        definition: { type: Type.STRING }
                    }
                }
            };
            schemaProperties.materials = { type: Type.ARRAY, items: { type: Type.STRING } };
            schemaProperties.outline = {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        description: { type: Type.STRING },
                        duration: { type: Type.STRING }
                    }
                }
            };
            schemaProperties.lectureContent = { type: Type.STRING, description: "Detailed content notes with HTML tags (<h3>, <p>, <ul>)." };
            schemaProperties.activitySteps = { type: Type.ARRAY, items: { type: Type.STRING }, description: "Detailed activity instructions." };
            
            requiredFields.push('objectives', 'essentialQuestions', 'vocabulary', 'materials', 'outline', 'lectureContent', 'activitySteps');
        }

        if (data.sections.criticalThinking) {
            systemPrompt += `
            2. CRITICAL THINKING & ACTIVITIES:
            Generate EXACTLY 4 distinct critical thinking activities using strategies like SCAMPER, Six Thinking Hats, Bloom's Taxonomy, Pose/Pause/Pounce, or 5Ws+H.
            For EACH activity, include a full step-by-step procedure and specific teacher questions.
            Ensure these activities use the content from the Plan section.
            `;
            schemaProperties.criticalThinkingActivities = {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        level: { type: Type.STRING },
                        strategy: { type: Type.STRING },
                        summary: { type: Type.STRING },
                        procedure: { type: Type.ARRAY, items: { type: Type.STRING } },
                        teacherQuestions: { type: Type.ARRAY, items: { type: Type.STRING } }
                    }
                }
            };
            requiredFields.push('criticalThinkingActivities');
        }

        if (data.sections.differentiation) {
            systemPrompt += `
            3. DIFFERENTIATION:
            - Extension Activities: 2-3 detailed ideas.
            - ELL Support: Specific strategies/scaffolds.
            - Modifications: 2-3 specific modifications.
            
            * STRICT WEB LINK GUIDELINES:
            1. REPUTABLE SOURCES ONLY: Prioritize .edu, .gov, established organizations (PBS, National Geographic), or recognized language learning platforms.
            2. ENDURING CONTENT: Favor "Topic Pages" or "Category Pages" (e.g., History.com/topics/wwii) that are less likely to break than specific articles.
            3. CONTENT TYPE: Clearly label the link type in the text, e.g., "[Video]", "[Article]", "[Interactive]".
            4. APPROPRIATENESS: Ensure content is suitable for the specified Grade Level.
            5. STABILITY: If a specific deep link is risky or likely to change, use a high-quality Google Search URL (e.g., 'https://www.google.com/search?q=Khan+Academy+Algebra+Basics').
            6. FALLBACK: If no suitable link can be found, it is okay to provide no link. If you believe a search would be helpful, you may provide a generic Google Search URL, but prioritize quality over quantity.
            `;
            schemaProperties.differentiationStrategy = {
                type: Type.OBJECT,
                properties: {
                    extensionActivities: { type: Type.ARRAY, items: { type: Type.STRING } },
                    extensionResources: { type: Type.ARRAY, items: { type: Type.STRING } },
                    ellSupport: { type: Type.ARRAY, items: { type: Type.STRING } },
                    ellResources: { type: Type.ARRAY, items: { type: Type.STRING } },
                    modifications: { type: Type.ARRAY, items: { type: Type.STRING } },
                    modificationResources: { type: Type.ARRAY, items: { type: Type.STRING } }
                }
            };
            requiredFields.push('differentiationStrategy');
        }

        if (data.sections.cel5d) {
            systemPrompt += `
            4. CEL 5D+ FRAMEWORK (Proficient to Distinguished):
            Generate EXACTLY 6 specific strategies, one for EACH dimension of the 5D+ Rubric:
            - Purpose
            - Student Engagement
            - Curriculum & Pedagogy
            - Assessment for Student Learning
            - Classroom Environment & Culture
            - Professional Collaboration & Communication
            
            For EACH dimension, provide a "Growth Strategy" (Proficient -> Distinguished) focusing on student ownership/leadership.
            CRITICAL: The "Lesson Application" for each dimension MUST EXPLICITLY REFERENCE specific activities or content generated in the Plan.
            `;
            schemaProperties.cel5dStrategies = {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        dimension: { type: Type.STRING },
                        growthStrategy: { type: Type.STRING },
                        lessonApplication: { type: Type.STRING }
                    }
                }
            };
            requiredFields.push('cel5dStrategies');
        }

        if (data.sections.christCentered) {
            systemPrompt += `
            5. CHRIST-CENTERED INTEGRATION (Annie Gallagher's PAQ Method):
            - Biblical Foundation: Key verse text.
            - Verse Reference: The citation (e.g. "John 3:16", "Proverbs 3:5-6").
            - Biblical Passages: 2-3 additional scripture references tying content to Biblical themes.
            - Teacher Guidance: Summary for guiding students toward biblical truths.
            - Student Search Tips: Prompts for student self-discovery of truths.
            - Essential Questions: 1-3 questions (Biblical lens).
            - Learning Outcomes: Faith integration outcomes.
            - Assessments: Evidence of faith learning.
            - Related Philosophies: Comparisons to relevant religions/philosophies.
            - PAQ Strategy (Purpose, Assumptions, Questions).
            `;
            schemaProperties.christCenteredStrategy = {
                type: Type.OBJECT,
                properties: {
                    verse: { type: Type.STRING },
                    verseReference: { type: Type.STRING },
                    biblicalPassages: { type: Type.ARRAY, items: { type: Type.STRING } },
                    teacherGuidance: { type: Type.STRING },
                    studentSearchTips: { type: Type.ARRAY, items: { type: Type.STRING } },
                    essentialQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
                    learningOutcomes: { type: Type.ARRAY, items: { type: Type.STRING } },
                    assessments: { type: Type.ARRAY, items: { type: Type.STRING } },
                    relatedPhilosophies: { type: Type.ARRAY, items: { type: Type.STRING } },
                    purpose: { type: Type.ARRAY, items: { type: Type.STRING } },
                    assumptions: { type: Type.ARRAY, items: { type: Type.STRING } },
                    questions: { type: Type.ARRAY, items: { type: Type.STRING } }
                }
            };
            requiredFields.push('christCenteredStrategy');
        }

        let userPrompt = `
        Topic: ${data.topic}
        Course: ${data.course || 'General'}
        Subject: ${data.subject}
        Grade: ${data.grade}
        Keywords: ${keys.join(', ')}
        Standard: ${data.standard || 'None provided'}
        `;

        if (!data.sections.plan && data.generatedPlan) {
            userPrompt += `
            IMPORTANT CONTEXT: Use the following EXISTING LESSON PLAN as the foundation.
            Objectives: ${data.generatedPlan.objectives?.join('; ')}
            Essential Questions: ${data.generatedPlan.essentialQuestions?.join('; ')}
            Outline: ${data.generatedPlan.outline?.map(o => `${o.title} (${o.duration}): ${o.description}`).join('; ')}
            Instructional Content Summary: ${data.generatedPlan.lectureContent}
            Activity Steps: ${data.generatedPlan.activitySteps?.join('; ')}
            `;
        }

        const parts: any[] = [{ text: userPrompt }];

        if (data.pdfData) {
            parts.push({
                inlineData: {
                    mimeType: 'application/pdf',
                    data: data.pdfData
                }
            });
        }

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { role: 'user', parts: parts },
            config: {
                systemInstruction: systemPrompt,
                maxOutputTokens: 8192,
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: schemaProperties,
                    required: requiredFields
                }
            }
        });

        let generatedJson;
        if (response.text) {
            generatedJson = cleanAndParseJSON(response.text);
        } else {
            throw new Error("Empty response from AI");
        }

        setData((prev) => {
            const oldPlan = prev.generatedPlan || {};
            const newPlan: any = { ...oldPlan };

            if (data.sections.plan) {
                Object.assign(newPlan, {
                    objectives: generatedJson.objectives,
                    essentialQuestions: generatedJson.essentialQuestions,
                    vocabulary: generatedJson.vocabulary,
                    materials: generatedJson.materials,
                    outline: generatedJson.outline,
                    lectureContent: generatedJson.lectureContent,
                    activitySteps: generatedJson.activitySteps,
                });
            }
            if (data.sections.criticalThinking) newPlan.criticalThinkingActivities = generatedJson.criticalThinkingActivities;
            if (data.sections.differentiation) newPlan.differentiationStrategy = generatedJson.differentiationStrategy;
            if (data.sections.cel5d) newPlan.cel5dStrategies = generatedJson.cel5dStrategies;
            if (data.sections.christCentered) newPlan.christCenteredStrategy = generatedJson.christCenteredStrategy;

            return { 
                ...prev, 
                keywords: keys,
                generatedPlan: newPlan as GeneratedPlan
            };
        });

        setHasGenerated(true);
        if (data.sections.plan) setActiveTab('plan');
        else if (data.sections.criticalThinking) setActiveTab('questioning');
        else if (data.sections.differentiation) setActiveTab('differentiation');
        else if (data.sections.cel5d) setActiveTab('5d');
        else if (data.sections.christCentered) setActiveTab('cci');

    } catch (error) {
        console.error("Error generating lesson plan:", error);
        alert("Failed to generate complete lesson plan. The AI response may have been truncated due to length. Please check the tabs for partial content or try generating fewer sections at a time.");
    } finally {
        setIsLoading(false);
    }
  };

  // --- GENERATE MORE CRITICAL THINKING HANDLER ---
  const handleGenerateMoreCriticalThinking = async (selectedStrategies: string[]) => {
    if (!data.generatedPlan) return;
    setIsLoading(true);

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const systemPrompt = `
        You are an expert teacher. Based on the provided lesson context, generate NEW critical thinking activities specifically for the requested strategies.
        
        LESSON CONTEXT:
        Topic: ${data.topic}
        Grade: ${data.grade}
        Objectives: ${data.generatedPlan.objectives?.join('; ')}
        Content Summary: ${data.generatedPlan.lectureContent}

        REQUESTED STRATEGIES: ${selectedStrategies.join(', ')}

        OUTPUT:
        Generate a JSON object with a single field "criticalThinkingActivities" containing an array of activity objects.
        For each requested strategy, provide 1 high-quality activity.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { role: 'user', parts: [{ text: "Generate additional activities." }] },
            config: {
                systemInstruction: systemPrompt,
                maxOutputTokens: 4000,
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        criticalThinkingActivities: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    title: { type: Type.STRING },
                                    level: { type: Type.STRING },
                                    strategy: { type: Type.STRING },
                                    summary: { type: Type.STRING },
                                    procedure: { type: Type.ARRAY, items: { type: Type.STRING } },
                                    teacherQuestions: { type: Type.ARRAY, items: { type: Type.STRING } }
                                }
                            }
                        }
                    }
                }
            }
        });

        if (response.text) {
            const result = cleanAndParseJSON(response.text);
            const newActivities = result.criticalThinkingActivities || [];
            
            setData(prev => ({
                ...prev,
                generatedPlan: {
                    ...prev.generatedPlan!,
                    criticalThinkingActivities: [
                        ...(prev.generatedPlan?.criticalThinkingActivities || []),
                        ...newActivities
                    ]
                }
            }));
        }

    } catch (e) {
        console.error("Error generating more activities:", e);
        alert("Failed to generate additional activities.");
    } finally {
        setIsLoading(false);
    }
  };

  const renderContent = () => {
    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
                <div className="w-16 h-16 border-4 border-[#3498db] border-t-transparent rounded-full animate-spin mb-4"></div>
                <h3 className="text-xl text-[#2c3e50] font-semibold">Generating Your Content</h3>
                <p className="text-sm text-gray-500 mt-2 max-w-md text-center">
                    Using AI to craft detailed strategies and activities...
                </p>
            </div>
        )
    }

    if (!hasGenerated) {
      return (
        <div className="text-center text-gray-400 py-12">
          <p className="text-xl">Enter lesson details above and click "Generate Strategy" to begin.</p>
        </div>
      );
    }

    switch (activeTab) {
      case 'plan':
        return <PlanContent data={data} onCreateWorksheet={handleCreateWorksheet} />;
      case 'questioning':
        return <CriticalThinking data={data} onGenerateMore={handleGenerateMoreCriticalThinking} onCreateWorksheet={handleCreateWorksheet} />;
      case 'differentiation':
        return <Differentiation data={data} onCreateWorksheet={handleCreateWorksheet} />;
      case '5d':
        return <Cel5d data={data} />;
      case 'cci':
        return <ChristCentered data={data} onCreateWorksheet={handleCreateWorksheet} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f6fa] text-[#2c3e50] font-sans pb-12 relative">
      <header className="bg-[#2c3e50] text-white p-8 text-center border-b-[5px] border-[#3498db] shadow-md relative">
        <h1 className="m-0 text-3xl font-light">Lesson Strategy Integrator</h1>
        <div className="text-[#bdc3c7] text-sm mt-2 uppercase tracking-widest font-semibold">
          Effective Questioning • Content Outline • PAQ • CEL 5D+
        </div>
        <button 
            onClick={() => setIsChatOpen(true)}
            className="absolute right-6 top-8 bg-[#3498db] hover:bg-[#2980b9] text-white px-4 py-2 rounded-full flex items-center gap-2 shadow-lg transition-transform hover:scale-105"
            title="Ask AI Assistant"
        >
            <MessageSquare size={20} />
            <span className="hidden md:inline font-bold">AI Chat</span>
        </button>
      </header>

      <main className="max-w-[1200px] mx-auto mt-8 px-4">
        <InputPanel 
            data={data} 
            onChange={handleInputChange} 
            onGenerate={handleGenerate} 
            isLoading={isLoading}
        />

        <TabNav 
            activeTab={activeTab} 
            onSwitch={setActiveTab} 
            disabled={!hasGenerated || isLoading} 
        />

        <div id="results">
            {renderContent()}
        </div>
      </main>

      <ChatSidebar 
        isOpen={isChatOpen} 
        onClose={() => setIsChatOpen(false)} 
        lessonData={data} 
      />

      <WorksheetModal 
        isOpen={isWorksheetOpen} 
        onClose={() => setIsWorksheetOpen(false)} 
        content={worksheetContent}
        isLoading={isWorksheetLoading}
      />

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-slide-up {
          animation: slideUp 0.4s ease-out forwards;
        }
        .animate-fade-in {
            animation: fadeIn 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;