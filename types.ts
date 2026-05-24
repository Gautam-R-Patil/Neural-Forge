
export enum AppView {
  LANDING = 'LANDING',
  DASHBOARD = 'DASHBOARD',
  SYNTHESIZER = 'SYNTHESIZER',
  TRAINING = 'TRAINING',
  AB_TEST = 'AB_TEST'
}

export interface TrainingLog {
  id: string;
  message: string;
  type: 'info' | 'success' | 'process';
  timestamp: number;
}

export interface UploadedFile {
  name: string;
  size: string;
  type: string;
  content: string; // The actual text content of the file
}

export enum ModelType {
  LLAMA_3_8B = 'Llama 3.1 8B (Smart Choice)',
  DEEPSEEK_CODER = 'DeepSeek Coder V2',
  MISTRAL_NEMO = 'Mistral NeMo 12B',
  GEMINI_FLASH = 'Gemini 2.0 Flash Exp'
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isSpecialist?: boolean; // True if from the "Neural" model
}

export type RefinedDataType = 'adversarial' | 'vision_fact' | 'text_extraction' | 'hybrid' | 'agent';

export interface RefinedDataItem {
  id: string;
  type: RefinedDataType;
  instruction: string; // The "Question" derived from messages
  response: string;    // The "Answer" derived from messages
  context_snippet: string; // Where it came from
  meta: {
    source_file: string;
    confidence: number;
    detected_element?: string; // e.g. "Bar Chart 2"
  };
  // Official Fine-Tuning Format
  messages?: Array<{
    role: string;
    content: string;
  }>;
}
