export interface KnowledgeNode {
  id: string;
  label: string;
  importance: 'high' | 'medium' | 'low'; // 考频
  difficulty: 'hard' | 'medium' | 'easy'; // 难度
  mnemonic?: string; // 记忆口诀
  summary?: string; // 核心要点
  detail?: string; // 详细解读
  children?: KnowledgeNode[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  answer: string; // "A" | "B" | "C" | "D"
  explanation: string;
  topic?: string;
}

export interface StudyTask {
  id: string;
  title: string;
  category: string;
  duration: string; // e.g., "2小时"
  isCompleted: boolean;
  notes?: string;
}

export interface StudyDay {
  day: number;
  title: string;
  tasks: StudyTask[];
  completed: boolean;
}

export interface Flashcard {
  id: string;
  front: string; // 考点/术语
  back: string; // 释义与口诀
  category: string;
  mnemonic?: string;
  importance: 'high' | 'medium' | 'low';
}
