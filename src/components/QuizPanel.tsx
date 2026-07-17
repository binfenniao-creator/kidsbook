import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, CheckCircle2, AlertTriangle, HelpCircle, Trophy, RefreshCw, 
  BookOpen, Star, HelpCircle as QuestionIcon, GraduationCap, ChevronRight,
  Brain, FileText, Send
} from 'lucide-react';
import { QuizQuestion } from '../types';

// Preset high-quality Shanxiang past-paper style questions
const presetQuestions: QuizQuestion[] = [
  {
    id: 'p1',
    topic: '皮亚杰认知发展理论',
    question: '在皮亚杰的“三山实验”中，幼儿总是根据自己看到的景色来选择图片，而无法理解玩偶从另一边看到的景色。这反映了该年龄段幼儿思维的（ ）特点。',
    options: [
      '自我中心性',
      '万物有灵论 (泛灵论)',
      '思维的不可逆性',
      '缺乏守恒感'
    ],
    answer: 'A',
    explanation: '正确答案是 A。\n皮亚杰的三山实验是考查“自我中心性”最为经典的实验。自我中心是指儿童只能从自己的角度去认识世界，认为别人的观点和视角与自己完全一致。而“万物有灵”（泛灵论）是认为无生命的物体也有生命；“不可逆性”是无法反向思考；“守恒缺乏”是不能理解物体改变外观后其量不变。'
  },
  {
    id: 'p2',
    topic: '外国教育家思想',
    question: '被世界誉为“幼儿园之父”，创制了第一套系统教具“恩物”（Spielgabe）的教育家是（ ）。',
    options: [
      '夸美纽斯',
      '蒙台梭利',
      '福禄贝尔',
      '赫尔巴特'
    ],
    answer: 'C',
    explanation: '正确答案是 C。\n福禄贝尔是德国著名的教育家，被誉为“幼儿园之父”。他于1840年创办了世界上第一所命名为“幼儿园”的机构，并专门为幼儿设计了恩物教具，极力倡导游戏对于儿童心理发展的重要价值。夸美纽斯创写了世界上第一部幼教专著《母育学校》，蒙台梭利创办了“儿童之家”。'
  },
  {
    id: 'p3',
    topic: '幼儿游戏理论分类',
    question: '小班幼儿在区域活动中，往往喜欢玩相同的玩具，在同一空间内，但彼此没有语言交往和共同游戏目的。按照帕登的游戏社会性分类，这属于（ ）。',
    options: [
      '独自游戏',
      '平行游戏',
      '联合游戏',
      '合作游戏'
    ],
    answer: 'B',
    explanation: '正确答案是 B。\n平行游戏通常发生在3-4岁（小班时期），幼儿玩着相似或相同的玩具，空间距离很近，但各玩各的，没有合作或语言交流，教师常可以用平行游戏法来介入引导。独自游戏是个体独立玩耍，不理会别人；联合游戏是一起玩并开始有简单交流，但没有统一分工和共同目的；合作游戏则有明确的分工、目标与规则（大班常见）。'
  },
  {
    id: 'p4',
    topic: '中国先驱教育家',
    question: '陈鹤琴倡导的“活教育”课程论主张中，提出大自然、大社会都是活教材，并创设了将健康、社会、科学、艺术、文学五个领域有机整合的课程体系。这一体系被称为（ ）。',
    options: [
      '生活课程',
      '五指活动',
      '行为课程',
      '恩物活动'
    ],
    answer: 'B',
    explanation: '正确答案是 B。\n陈鹤琴先生提出了著名的“五指活动”课程。他认为，幼稚园的课程就像人的五个手指一样，虽然有区分（健康、社会、科学、艺术、文学），但它们是长在一只手掌上的有机整体，不能割裂，必须互相贯通和整合。“行为课程”是张雪门提出的。'
  }
];

export default function QuizPanel() {
  const [activeSubTab, setActiveSubTab] = useState<'preset' | 'ai-quiz'>('preset');
  
  // Preset Quiz States
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [completedPreset, setCompletedPreset] = useState(false);

  // AI Quiz Generation States
  const [selectedTopic, setSelectedTopic] = useState('皮亚杰认知发展理论');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiQuestion, setAiQuestion] = useState<QuizQuestion | null>(null);
  const [aiSelectedOpt, setAiSelectedOpt] = useState<string | null>(null);
  const [aiSubmitted, setAiSubmitted] = useState(false);

  // AI Question Generation Topics list
  const aiTopics = [
    '皮亚杰认知发展阶段论',
    '注意的发展特点',
    '直觉行动思维与具体形象思维',
    '陈鹤琴的“五指活动”与活教育',
    '福禄贝尔与蒙台梭利教具贡献',
    '游戏的社会性分类（平行与合作）',
    '教师在游戏中的交叉介入指导',
    '《3-6岁儿童学习与发展指南》核心原则',
    '幼小衔接与去小学化原则',
    '幼儿依恋类型及其特征'
  ];

  // Preset Handlers
  const handleAnswerPreset = (opt: string) => {
    if (submitted) return;
    setSelectedOpt(opt);
  };

  const handleSubmitPreset = () => {
    if (!selectedOpt) return;
    const isCorrect = selectedOpt === presetQuestions[currentIdx].answer;
    if (isCorrect) {
      setScore(prev => prev + 1);
    }
    setSubmitted(true);
  };

  const handleNextPreset = () => {
    setSelectedOpt(null);
    setSubmitted(false);
    if (currentIdx < presetQuestions.length - 1) {
      setCurrentIdx(prev => prev + 1);
    } else {
      setCompletedPreset(true);
    }
  };

  const handleRestartPreset = () => {
    setCurrentIdx(0);
    setSelectedOpt(null);
    setSubmitted(false);
    setScore(0);
    setCompletedPreset(false);
  };

  // AI Quiz Generation Handler
  const handleGenerateAIQuestion = async () => {
    setAiLoading(true);
    setAiQuestion(null);
    setAiSelectedOpt(null);
    setAiSubmitted(false);
    try {
      const response = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: selectedTopic,
          category: '真题训练'
        }),
      });
      const data = await response.json();
      if (data.error) {
        alert(`AI出题失败：${data.error}`);
      } else {
        setAiQuestion({
          id: Math.random().toString(),
          question: data.question,
          options: data.options,
          answer: data.answer,
          explanation: data.explanation,
          topic: selectedTopic
        });
      }
    } catch (e) {
      alert('网络异常，请确认 GEMINI_API_KEY 并在服务器端调试日志。');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 pb-20 pt-2 flex flex-col min-h-[75vh]">
      {/* Selector of SubTabs */}
      <div className="flex bg-slate-100 p-1 rounded-2xl mb-4 gap-1">
        <button
          onClick={() => setActiveSubTab('preset')}
          className={`flex-1 py-2.5 text-[10px] font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeSubTab === 'preset'
              ? 'bg-white text-slate-800 shadow-3xs border border-slate-200/50'
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <FileText className="w-3.5 h-3.5" /> 历年高频真题模考
        </button>
        <button
          onClick={() => {
            setActiveSubTab('ai-quiz');
            if (!aiQuestion) handleGenerateAIQuestion();
          }}
          className={`flex-1 py-2.5 text-[10px] font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeSubTab === 'ai-quiz'
              ? 'bg-white text-slate-800 shadow-3xs border border-slate-200/50'
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-emerald-500 animate-pulse" /> AI专项特训出题
        </button>
      </div>

      {/* SubTab Content 1: PRESET SHANXIANG QUESTIONS */}
      {activeSubTab === 'preset' && (
        <div className="flex-1 flex flex-col justify-between">
          {!completedPreset ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
                <span>山香考点：{presetQuestions[currentIdx].topic}</span>
                <span>试题 {currentIdx + 1} / {presetQuestions.length}</span>
              </div>

              {/* Question Text */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                <span className="inline-block bg-emerald-50 text-emerald-600 px-2 py-0.5 text-[9px] font-extrabold rounded-md border border-emerald-100 mb-2">
                  真题原题
                </span>
                <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                  {presetQuestions[currentIdx].question}
                </p>
              </div>

              {/* Options */}
              <div className="space-y-2.5">
                {presetQuestions[currentIdx].options.map((opt, idx) => {
                  const optionLetter = ['A', 'B', 'C', 'D'][idx];
                  const isSelected = selectedOpt === optionLetter;
                  const isCorrect = optionLetter === presetQuestions[currentIdx].answer;

                  let optClass = 'border-slate-100 bg-white hover:bg-slate-50/50 text-slate-700 hover:border-slate-200';
                  if (submitted) {
                    if (isCorrect) {
                      optClass = 'border-emerald-500 bg-emerald-50 text-emerald-700 font-bold';
                    } else if (isSelected) {
                      optClass = 'border-rose-500 bg-rose-50 text-rose-700';
                    } else {
                      optClass = 'border-slate-100 bg-white text-slate-300 opacity-60';
                    }
                  } else if (isSelected) {
                    optClass = 'border-emerald-500 bg-emerald-50/50 text-emerald-700 font-semibold';
                  }

                  return (
                    <button
                      key={idx}
                      disabled={submitted}
                      onClick={() => handleAnswerPreset(optionLetter)}
                      className={`w-full text-left p-3.5 rounded-2xl border text-xs transition-all flex items-start gap-3 cursor-pointer ${optClass}`}
                    >
                      <span className={`w-5 h-5 shrink-0 rounded-full flex items-center justify-center border text-[10px] font-extrabold ${
                        isSelected ? 'bg-emerald-500 text-white border-emerald-500' : 'border-slate-200 text-slate-500'
                      }`}>
                        {optionLetter}
                      </span>
                      <span className="leading-relaxed">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {/* Confirm or Next action button */}
              {!submitted ? (
                <button
                  onClick={handleSubmitPreset}
                  disabled={!selectedOpt}
                  className={`w-full py-4 rounded-2xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 shadow-md ${
                    selectedOpt 
                      ? 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-emerald-500/10 cursor-pointer' 
                      : 'bg-slate-100 text-slate-400 border-slate-100 cursor-not-allowed shadow-none'
                  }`}
                >
                  确认提交
                </button>
              ) : (
                <div className="space-y-4">
                  {/* Explanation card */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 mt-2">
                    <h5 className="font-bold text-xs text-slate-700 mb-1.5 flex items-center gap-1">
                      <GraduationCap className="w-4 h-4 text-emerald-500" /> 山香教材名师解析
                    </h5>
                    <p className="text-[11px] text-slate-600 leading-relaxed whitespace-pre-line">
                      {presetQuestions[currentIdx].explanation}
                    </p>
                  </div>

                  <button
                    onClick={handleNextPreset}
                    className="w-full py-4 bg-emerald-500 text-white rounded-2xl font-bold text-xs hover:bg-emerald-600 transition-all cursor-pointer shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-1.5"
                  >
                    下一题 <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm text-center flex flex-col items-center justify-center my-auto">
              <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mb-4">
                <Trophy className="w-8 h-8 text-emerald-500 animate-bounce" />
              </div>
              <h3 className="text-base font-bold text-slate-800">高频真题测试通关！</h3>
              <p className="text-xs text-slate-400 mt-2 max-w-xs leading-relaxed">
                您答对的试题数为 <span className="font-bold text-emerald-500 text-sm">{score}</span> / {presetQuestions.length} 道。正确率为 {Math.round((score / presetQuestions.length) * 100)}%。
              </p>
              
              <div className="mt-5 p-4 bg-emerald-50/20 rounded-2xl border border-emerald-500/10 text-xs text-slate-600 max-w-xs leading-relaxed">
                【上岸寄语】: “读书是开拓脑筋的犁，而山香口诀是冲过考试的箭。” 你的基础已经初步建立，接下来可以挑战右侧的AI专项无限刷题！
              </div>

              <button
                onClick={handleRestartPreset}
                className="mt-6 w-full py-3.5 bg-emerald-500 text-white rounded-2xl font-semibold text-xs hover:bg-emerald-600 transition-all cursor-pointer shadow-md shadow-emerald-500/10 flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" /> 再做一遍
              </button>
            </div>
          )}
        </div>
      )}

      {/* SubTab Content 2: AI DYNAMIC QUESTION GENERATION */}
      {activeSubTab === 'ai-quiz' && (
        <div className="flex-1 flex flex-col">
          {/* Theme selection scroll bar */}
          <div className="mb-3">
            <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">
              ① 第一步：选择您目前比较薄弱的考点大类：
            </label>
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {aiTopics.map((topic, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedTopic(topic)}
                  className={`px-3 py-2 text-[10px] font-bold rounded-xl whitespace-nowrap border transition-all cursor-pointer ${
                    selectedTopic === topic
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                      : 'bg-white border-slate-100 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-100/50 my-2 pt-2 flex-1 flex flex-col justify-between">
            {aiLoading ? (
              <div className="flex flex-col items-center justify-center py-16 space-y-3 my-auto">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
                  className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full"
                />
                <p className="text-xs text-slate-400 animate-pulse text-center">
                  山香命题AI正在结合您选择的考点，<br/>命制一道真实的、结合教学场景的选择题...
                </p>
              </div>
            ) : aiQuestion ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
                  <span className="flex items-center gap-1"><Brain className="w-3.5 h-3.5 text-indigo-500" /> 薄弱攻坚: {aiQuestion.topic}</span>
                  <span className="text-[10px] text-indigo-600 font-semibold px-2 py-0.5 rounded-full bg-indigo-50">AI出题</span>
                </div>

                {/* AI Question content */}
                <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-100">
                  <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                    {aiQuestion.question}
                  </p>
                </div>

                {/* Options list */}
                <div className="space-y-2.5">
                  {aiQuestion.options.map((opt, idx) => {
                    const optionLetter = ['A', 'B', 'C', 'D'][idx];
                    const isSelected = aiSelectedOpt === optionLetter;
                    const isCorrect = optionLetter === aiQuestion.answer;

                    let optClass = 'border-slate-100 bg-white hover:bg-slate-50 text-slate-700 hover:border-slate-200';
                    if (aiSubmitted) {
                      if (isCorrect) {
                        optClass = 'border-emerald-500 bg-emerald-50 text-emerald-700 font-bold';
                      } else if (isSelected) {
                        optClass = 'border-rose-500 bg-rose-50 text-rose-700';
                      } else {
                        optClass = 'border-slate-100 bg-white text-slate-300 opacity-60';
                      }
                    } else if (isSelected) {
                      optClass = 'border-indigo-500 bg-indigo-50/50 text-indigo-700 font-semibold';
                    }

                    return (
                      <button
                        key={idx}
                        disabled={aiSubmitted}
                        onClick={() => setAiSelectedOpt(optionLetter)}
                        className={`w-full text-left p-3.5 rounded-2xl border text-xs transition-all flex items-start gap-3 cursor-pointer ${optClass}`}
                      >
                        <span className={`w-5 h-5 shrink-0 rounded-full flex items-center justify-center border text-[10px] font-extrabold ${
                          isSelected ? 'bg-indigo-500 text-white border-indigo-500' : 'border-slate-200 text-slate-500'
                        }`}>
                          {optionLetter}
                        </span>
                        <span className="leading-relaxed">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Confirm / Refresh Actions */}
                {!aiSubmitted ? (
                  <button
                    onClick={() => {
                      if (!aiSelectedOpt) return;
                      setAiSubmitted(true);
                    }}
                    disabled={!aiSelectedOpt}
                    className={`w-full py-3.5 rounded-2xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 shadow-md ${
                      aiSelectedOpt 
                        ? 'bg-indigo-500 text-white hover:bg-indigo-600 shadow-indigo-500/10 cursor-pointer' 
                        : 'bg-slate-100 text-slate-400 border-slate-100 cursor-not-allowed shadow-none'
                    }`}
                  >
                    提交答案
                  </button>
                ) : (
                  <div className="space-y-4">
                    {/* Feedback alert */}
                    <div className={`p-4 rounded-2xl flex items-start gap-3 border ${
                      aiSelectedOpt === aiQuestion.answer
                        ? 'bg-emerald-50/50 border-emerald-100 text-emerald-800'
                        : 'bg-rose-50/50 border-rose-100 text-rose-800'
                    }`}>
                      {aiSelectedOpt === aiQuestion.answer ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <h5 className="font-bold text-xs">
                          {aiSelectedOpt === aiQuestion.answer ? '回答正确！' : '回答错误！'}
                        </h5>
                        <p className="text-[11px] mt-1 opacity-90">
                          正确答案是 <span className="font-bold text-emerald-600">{aiQuestion.answer}</span>，这题考查了考生对“{aiQuestion.topic}”在实际情境下的理解。
                        </p>
                      </div>
                    </div>

                    {/* AI explanation points */}
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <h5 className="font-bold text-xs text-slate-700 mb-1.5 flex items-center gap-1.5">
                        <QuestionIcon className="w-4 h-4 text-indigo-500" /> 命题专家深度解析
                      </h5>
                      <p className="text-[11px] text-slate-600 leading-relaxed whitespace-pre-line">
                        {aiQuestion.explanation}
                      </p>
                    </div>

                    <button
                      onClick={handleGenerateAIQuestion}
                      className="w-full py-4 bg-indigo-500 text-white rounded-2xl font-bold text-xs hover:bg-indigo-600 transition-all cursor-pointer shadow-lg shadow-indigo-500/10 flex items-center justify-center gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> 下一题：专项特训继续
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-10 my-auto">
                <p className="text-xs text-slate-400 mb-4">请点击下方按钮，开始生成专属的高频考点特训选择题。</p>
                <button
                  onClick={handleGenerateAIQuestion}
                  className="px-6 py-3.5 bg-indigo-500 text-white rounded-2xl text-xs font-bold hover:bg-indigo-600 transition-all cursor-pointer shadow-lg shadow-indigo-500/10 flex items-center gap-1.5 mx-auto"
                >
                  <RefreshCw className="w-4 h-4" /> 命制第一道AI特训选择题
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
