export enum Subject {
  Math = 'math',
  Science = 'science',
  History = 'history',
  English = 'english',
  Music = 'music',
  ForeignLanguage = 'language',
  Technology = 'tech',
  VisualArts = 'arts',
  Theology = 'theology',
}

export enum GradeLevel {
  Elementary = 'elem',
  Middle = 'middle',
  High = 'high',
}

export interface VocabularyItem {
  term: string;
  definition: string;
}

export interface OutlineStep {
  title: string;
  description: string;
  duration: string;
}

export interface CriticalThinkingActivity {
  title: string;
  level: string; // e.g. "Analysis", "Creativity", "Evaluation"
  strategy: string; // e.g. "SCAMPER", "Six Thinking Hats", "Pose, Pause, Pounce"
  summary: string;
  procedure: string[];
  teacherQuestions: string[];
}

export interface Cel5dStrategy {
  dimension: string; // e.g. "Purpose", "Student Engagement"
  growthStrategy: string; // How to move from Proficient to Distinguished
  lessonApplication: string; // Specific activity/direction for this lesson
}

export interface ChristCenteredStrategy {
  verse: string;
  verseReference?: string; // e.g. "John 3:16"
  biblicalPassages: string[];
  teacherGuidance: string;
  studentSearchTips: string[];
  essentialQuestions: string[];
  learningOutcomes: string[];
  assessments: string[];
  purpose: string[];
  assumptions: string[];
  questions: string[];
  relatedPhilosophies: string[];
}

export interface DifferentiationStrategy {
  extensionActivities: string[];
  extensionResources: string[];
  ellSupport: string[];
  ellResources: string[];
  modifications: string[];
  modificationResources: string[];
}

export interface GeneratedPlan {
  objectives: string[];
  essentialQuestions: string[];
  vocabulary: VocabularyItem[];
  materials: string[]; // New field for resources
  outline: OutlineStep[];
  lectureContent: string;
  activitySteps: string[];
  criticalThinkingActivities?: CriticalThinkingActivity[];
  cel5dStrategies?: Cel5dStrategy[];
  christCenteredStrategy?: ChristCenteredStrategy;
  differentiationStrategy?: DifferentiationStrategy;
}

export interface SectionSelection {
  plan: boolean;
  criticalThinking: boolean;
  cel5d: boolean;
  christCentered: boolean;
  differentiation: boolean;
}

export interface LessonData {
  topic: string;
  unit?: string;
  course: string; // New field
  subject: Subject;
  grade: string;
  rawKeywords: string;
  keywords: string[];
  standard: string;
  pdfData: string | null; // base64 string
  generatedPlan: GeneratedPlan | null;
  sections: SectionSelection;
}

export interface WorksheetRequest {
  title: string;
  type: 'vocabulary' | 'activity' | 'assessment' | 'reading' | 'generic';
  data: any; // Context data for the AI
}

export type TabId = 'plan' | 'questioning' | '5d' | 'cci' | 'differentiation';