import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, Brain, Scale, Palette, ChevronRight, ChevronDown, 
  Search, Sparkles, HelpCircle, Star, AlertCircle, CheckCircle2, 
  HelpCircle as QuestionIcon, RefreshCw, AlertTriangle
} from 'lucide-react';
import { KnowledgeNode, QuizQuestion } from '../types';
import { knowledgeTree } from '../data/knowledgeTree';

interface KnowledgeMapProps {
  onMarkMastered: (id: string, mastered: boolean) => void;
  masteredNodes: string[];
}

export default function KnowledgeMap({ onMarkMastered, masteredNodes }: KnowledgeMapProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<string>('all'); // 'all', 'psychology', 'pedagogy', 'activity', 'regulations'
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    psychology: true,
    pedagogy: true,
    activity: true,
    regulations: true
  });
  const [selectedNode, setSelectedNode] = useState<KnowledgeNode | null>(null);
  const [modalTab, setModalTab] = useState<'study' | 'ai-explain' | 'quiz'>('study');
  
  // AI State
  const [aiExplainLoading, setAiExplainLoading] = useState(false);
  const [aiExplainResult, setAiExplainResult] = useState<string>('');
  
  const [aiQuizLoading, setAiQuizLoading] = useState(false);
  const [aiQuizQuestion, setAiQuizQuestion] = useState<QuizQuestion | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Auto expand nodes on search
  useEffect(() => {
    if (searchTerm) {
      const expandAll = (nodes: KnowledgeNode[]): Record<string, boolean> => {
        let res: Record<string, boolean> = {};
        const traverse = (node: KnowledgeNode) => {
          if (node.children) {
            res[node.id] = true;
            node.children.forEach(traverse);
          }
        };
        nodes.forEach(traverse);
        return res;
      };
      setExpandedNodes(expandAll(knowledgeTree));
    }
  }, [searchTerm]);

  const toggleExpand = (id: string) => {
    setExpandedNodes(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Filter and search tree
  const filterTree = (nodes: KnowledgeNode[]): KnowledgeNode[] => {
    return nodes
      .map(node => {
        const matchesSearch = 
          node.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (node.summary && node.summary.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (node.detail && node.detail.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (node.mnemonic && node.mnemonic.toLowerCase().includes(searchTerm.toLowerCase()));

        // Category filter (only for level 0)
        const matchesCategory = activeTab === 'all' || node.id === activeTab;

        if (node.children) {
          const filteredChildren = filterTree(node.children);
          if (filteredChildren.length > 0 || (matchesSearch && (activeTab === 'all' || node.id.startsWith(activeTab) || activeTab === 'all'))) {
            return { ...node, children: filteredChildren };
          }
        }

        if (matchesSearch) {
          return node;
        }
        return null;
      })
      .filter((n): n is KnowledgeNode => n !== null);
  };

  const currentTree = filterTree(knowledgeTree).filter(n => activeTab === 'all' || n.id === activeTab);

  const getModuleIcon = (id: string) => {
    switch (id) {
      case 'psychology': return <Brain className="w-5 h-5 text-emerald-500" />;
      case 'pedagogy': return <BookOpen className="w-5 h-5 text-indigo-500" />;
      case 'activity': return <Palette className="w-5 h-5 text-amber-500" />;
      case 'regulations': return <Scale className="w-5 h-5 text-rose-500" />;
      default: return <BookOpen className="w-5 h-5 text-teal-500" />;
    }
  };

  // Handle Dynamic Explain
  const handleAIExplain = async (node: KnowledgeNode) => {
    setAiExplainLoading(true);
    setAiExplainResult('');
    try {
      const response = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: node.label,
          category: node.id,
          level: node.children ? '大类' : '核心考点'
        }),
      });
      const data = await response.json();
      if (data.error) {
        setAiExplainResult(`**获取解析失败**：${data.error}`);
      } else {
        setAiExplainResult(data.content);
      }
    } catch (e) {
      setAiExplainResult('**网络请求失败**，请确保您的 GEMINI_API_KEY 配置正确。');
    } finally {
      setAiExplainLoading(false);
    }
  };

  // Handle Dynamic Quiz
  const handleAIQuiz = async (node: KnowledgeNode) => {
    setAiQuizLoading(true);
    setAiQuizQuestion(null);
    setSelectedAnswer(null);
    setQuizSubmitted(false);
    try {
      const response = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: node.label,
          category: node.id
        }),
      });
      const data = await response.json();
      if (data.error) {
        alert(`获取试题失败: ${data.error}`);
      } else {
        setAiQuizQuestion({
          id: Math.random().toString(),
          question: data.question,
          options: data.options,
          answer: data.answer,
          explanation: data.explanation,
          topic: node.label
        });
      }
    } catch (e) {
      alert('出题请求失败，请稍后重试。');
    } finally {
      setAiQuizLoading(false);
    }
  };

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'hard': return 'bg-rose-50 text-rose-600 border-rose-100';
      case 'medium': return 'bg-amber-50 text-amber-600 border-amber-100';
      default: return 'bg-emerald-50 text-emerald-600 border-emerald-100';
    }
  };

  const getDifficultyLabel = (diff: string) => {
    switch (diff) {
      case 'hard': return '较难';
      case 'medium': return '中等';
      default: return '简单';
    }
  };

  const renderNode = (node: KnowledgeNode, depth = 0) => {
    const isExpanded = !!expandedNodes[node.id];
    const hasChildren = node.children && node.children.length > 0;
    const isMastered = masteredNodes.includes(node.id);

    return (
      <div key={node.id} className="w-full">
        {/* Node Row */}
        <div 
          className={`flex items-center justify-between p-3.5 my-1.5 rounded-2xl border transition-all duration-300 ${
            hasChildren 
              ? 'bg-white/80 hover:bg-white border-slate-100 shadow-xs' 
              : 'bg-emerald-50/20 hover:bg-emerald-50/45 border-emerald-500/10 hover:border-emerald-500/20 shadow-xs'
          } ${isMastered ? 'bg-emerald-50/40 border-emerald-500/30' : ''}`}
          style={{ marginLeft: `${depth * 14}px` }}
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            {hasChildren ? (
              <button 
                onClick={() => toggleExpand(node.id)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 transition-colors"
              >
                {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            ) : (
              <span className="w-6 h-6 flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              </span>
            )}

            {depth === 0 && getModuleIcon(node.id)}

            <button 
              onClick={() => {
                setSelectedNode(node);
                setModalTab('study');
                setAiExplainResult('');
                setAiQuizQuestion(null);
                setQuizSubmitted(false);
              }}
              className="text-left font-medium text-slate-800 hover:text-emerald-600 focus:outline-hidden truncate transition-colors cursor-pointer"
            >
              {node.label}
            </button>

            {node.importance === 'high' && (
              <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-rose-50 text-rose-500 border border-rose-100 flex items-center gap-0.5">
                <Star className="w-2.5 h-2.5 fill-rose-500" /> 高频考点
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!hasChildren && (
              <button
                onClick={() => onMarkMastered(node.id, !isMastered)}
                className={`flex items-center justify-center p-1.5 rounded-xl border transition-all cursor-pointer ${
                  isMastered 
                    ? 'bg-emerald-500 text-white border-emerald-500' 
                    : 'bg-slate-50 text-slate-400 border-slate-200 hover:text-emerald-500 hover:border-emerald-300'
                }`}
                title={isMastered ? "标记为未掌握" : "标记为已掌握"}
              >
                <CheckCircle2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Child Nodes */}
        <AnimatePresence initial={false}>
          {hasChildren && isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="overflow-hidden border-l border-slate-100 ml-4 pl-1"
            >
              {node.children!.map(child => renderNode(child, depth + 1))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const rootModules = [
    { id: 'all', label: '全部' },
    { id: 'psychology', label: '心理学' },
    { id: 'pedagogy', label: '学前教育学' },
    { id: 'activity', label: '活动设计' },
    { id: 'regulations', label: '政策法规' },
  ];

  return (
    <div className="max-w-md mx-auto px-4 pb-20 pt-2">
      {/* Search Header */}
      <div className="relative mb-4">
        <input
          type="text"
          placeholder="搜索考点、口诀或人物（如皮亚杰）"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-white/90 border border-slate-200 text-slate-800 placeholder:text-slate-400 text-sm rounded-2xl py-3.5 pl-11 pr-4 focus:outline-hidden focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-all shadow-xs"
        />
        <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
        {searchTerm && (
          <button 
            onClick={() => setSearchTerm('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 bg-slate-100 px-2 py-1 rounded-lg"
          >
            清除
          </button>
        )}
      </div>

      {/* Module Tabs */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-3 mb-2 -mx-4 px-4">
        {rootModules.map(m => (
          <button
            key={m.id}
            onClick={() => setActiveTab(m.id)}
            className={`px-4 py-2 text-xs font-medium rounded-full whitespace-nowrap transition-all duration-300 cursor-pointer border ${
              activeTab === m.id
                ? 'bg-emerald-500 text-white border-emerald-500 shadow-md shadow-emerald-500/15'
                : 'bg-white text-slate-600 border-slate-100 hover:bg-slate-50'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Tree Render Container */}
      <div className="space-y-1">
        {currentTree.length > 0 ? (
          currentTree.map(node => renderNode(node))
        ) : (
          <div className="bg-white rounded-3xl p-8 text-center border border-slate-100 shadow-sm mt-4">
            <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-2.5" />
            <h3 className="text-slate-700 font-medium text-sm">未找到相关考点</h3>
            <p className="text-slate-400 text-xs mt-1">换个词搜搜看，或者在上方切换到全部板块</p>
          </div>
        )}
      </div>

      {/* Leaf Node Details Pop-up Modal */}
      <AnimatePresence>
        {selectedNode && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-xs">
            {/* Backdrop click */}
            <div className="absolute inset-0" onClick={() => setSelectedNode(null)} />
            
            {/* Modal Body */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="relative w-full max-w-md bg-white rounded-t-[32px] shadow-2xl overflow-hidden max-h-[85vh] flex flex-col z-10 border-t border-slate-100"
            >
              {/* Drag Handle Bar */}
              <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto my-3" onClick={() => setSelectedNode(null)} />

              {/* Modal Header */}
              <div className="px-5 pb-3">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getDifficultyColor(selectedNode.difficulty || 'easy')}`}>
                    难度: {getDifficultyLabel(selectedNode.difficulty || 'easy')}
                  </span>
                  {selectedNode.importance === 'high' && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-500 border border-rose-100">
                      高频核心点
                    </span>
                  )}
                  {masteredNodes.includes(selectedNode.id) && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center gap-0.5">
                      <CheckCircle2 className="w-3 h-3 text-emerald-500" /> 已掌握
                    </span>
                  )}
                </div>
                <h2 className="text-lg font-bold text-slate-800">{selectedNode.label}</h2>
              </div>

              {/* Modal Tabs Navigation */}
              <div className="flex border-b border-slate-100 px-5">
                <button
                  onClick={() => setModalTab('study')}
                  className={`flex-1 py-3 text-xs font-semibold text-center border-b-2 transition-all cursor-pointer ${
                    modalTab === 'study'
                      ? 'border-emerald-500 text-emerald-600'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  山香精讲大纲
                </button>
                <button
                  onClick={() => {
                    setModalTab('ai-explain');
                    if (!aiExplainResult) handleAIExplain(selectedNode);
                  }}
                  className={`flex-1 py-3 text-xs font-semibold text-center border-b-2 transition-all flex items-center justify-center gap-1 cursor-pointer ${
                    modalTab === 'ai-explain'
                      ? 'border-emerald-500 text-emerald-600'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-500" /> AI深度辅导
                </button>
                <button
                  onClick={() => {
                    setModalTab('quiz');
                    if (!aiQuizQuestion) handleAIQuiz(selectedNode);
                  }}
                  className={`flex-1 py-3 text-xs font-semibold text-center border-b-2 transition-all flex items-center justify-center gap-1 cursor-pointer ${
                    modalTab === 'quiz'
                      ? 'border-emerald-500 text-emerald-600'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <QuestionIcon className="w-3.5 h-3.5 text-indigo-500" /> AI真题练习
                </button>
              </div>

              {/* Modal Content Scroll Area */}
              <div className="p-5 overflow-y-auto flex-1 space-y-4 text-slate-700 text-sm leading-relaxed max-h-[50vh]">
                
                {/* Tab: 山香精讲大纲 */}
                {modalTab === 'study' && (
                  <div className="space-y-4">
                    {/* Summary */}
                    <div className="p-4 bg-emerald-50/20 rounded-2xl border border-emerald-500/5">
                      <h4 className="text-xs font-bold text-emerald-600 mb-1">【本考点核心要点】</h4>
                      <p className="text-xs text-slate-600">{selectedNode.summary || '暂无概述，可点击右侧AI助手获取深入精讲大纲'}</p>
                    </div>

                    {/* Mnemonic formula */}
                    {selectedNode.mnemonic && (
                      <div className="p-4 bg-amber-50/30 rounded-2xl border border-amber-500/10 relative overflow-hidden">
                        <div className="absolute right-0 top-0 w-16 h-16 bg-amber-500/5 rounded-bl-full pointer-events-none flex items-center justify-center">
                          <Star className="w-5 h-5 text-amber-500/20" />
                        </div>
                        <h4 className="text-xs font-bold text-amber-600 mb-1">【山香独创记忆口诀】</h4>
                        <p className="text-sm font-bold text-slate-800 tracking-wide my-1 text-center bg-white/70 py-1.5 rounded-lg border border-amber-500/10 shadow-3xs">{selectedNode.mnemonic}</p>
                      </div>
                    )}

                    {/* Detail explanation */}
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 mb-1.5">【详细解读】</h4>
                      <div className="text-xs text-slate-600 whitespace-pre-line space-y-1.5 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                        {selectedNode.detail || '本大类包含多个子考点，请向下展开查看具体知识叶子节点，获得极其详细的高频考点剖析和复习指南。'}
                      </div>
                    </div>

                    {/* Footer buttons inside Modal */}
                    {!selectedNode.children && (
                      <div className="flex gap-2.5 pt-2">
                        <button
                          onClick={() => {
                            const isMastered = masteredNodes.includes(selectedNode.id);
                            onMarkMastered(selectedNode.id, !isMastered);
                          }}
                          className={`flex-1 py-3.5 rounded-2xl font-semibold text-xs flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
                            masteredNodes.includes(selectedNode.id)
                              ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                              : 'bg-emerald-500 text-white border-emerald-500 hover:bg-emerald-600 shadow-lg shadow-emerald-500/10'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          {masteredNodes.includes(selectedNode.id) ? '已掌握这个考点' : '标记为已掌握'}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Tab: AI深度辅导 */}
                {modalTab === 'ai-explain' && (
                  <div className="space-y-4">
                    {aiExplainLoading ? (
                      <div className="flex flex-col items-center justify-center py-10 space-y-3">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
                          className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full"
                        />
                        <p className="text-xs text-slate-400 animate-pulse">山香王牌AI助教正在为您梳理知识框架...</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {aiExplainResult ? (
                          <div className="prose prose-slate prose-sm max-w-none text-xs leading-relaxed text-slate-600 bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3">
                            {/* Simple manual formatting of markdown responses */}
                            {aiExplainResult.split('\n\n').map((para, i) => {
                              if (para.startsWith('1.') || para.startsWith('2.') || para.startsWith('3.') || para.startsWith('4.') || para.startsWith('【')) {
                                return (
                                  <div key={i} className="my-2.5 p-3 rounded-xl bg-white border border-slate-100 shadow-3xs">
                                    <p className="font-semibold text-slate-800">{para}</p>
                                  </div>
                                );
                              }
                              return <p key={i}>{para}</p>;
                            })}
                          </div>
                        ) : (
                          <p className="text-center text-xs text-slate-400 py-6">未生成辅导大纲</p>
                        )}

                        <button
                          onClick={() => handleAIExplain(selectedNode)}
                          className="w-full py-3 border border-emerald-500/30 text-emerald-600 bg-emerald-50/40 rounded-2xl hover:bg-emerald-50 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" /> 重新生成AI通俗精讲
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Tab: AI真题练习 */}
                {modalTab === 'quiz' && (
                  <div className="space-y-4">
                    {aiQuizLoading ? (
                      <div className="flex flex-col items-center justify-center py-10 space-y-3">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
                          className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full"
                        />
                        <p className="text-xs text-slate-400 animate-pulse">命题专家正在结合山香大纲命制考题...</p>
                      </div>
                    ) : aiQuizQuestion ? (
                      <div className="space-y-4">
                        {/* Question Content */}
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                          <span className="inline-block px-2 py-0.5 text-[9px] font-bold rounded bg-indigo-50 text-indigo-600 mb-2">
                            [单选题]
                          </span>
                          <p className="text-xs font-medium text-slate-800 leading-relaxed">{aiQuizQuestion.question}</p>
                        </div>

                        {/* Options */}
                        <div className="space-y-2">
                          {aiQuizQuestion.options.map((opt, idx) => {
                            const optionLetter = ['A', 'B', 'C', 'D'][idx];
                            const isSelected = selectedAnswer === optionLetter;
                            const isCorrect = optionLetter === aiQuizQuestion.answer;

                            let optionStyle = 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50';
                            if (quizSubmitted) {
                              if (isCorrect) {
                                optionStyle = 'border-emerald-500 bg-emerald-50 text-emerald-700 font-medium';
                              } else if (isSelected) {
                                optionStyle = 'border-rose-500 bg-rose-50 text-rose-700';
                              } else {
                                optionStyle = 'border-slate-100 bg-white text-slate-300 opacity-60';
                              }
                            } else if (isSelected) {
                              optionStyle = 'border-indigo-500 bg-indigo-50/50 text-indigo-700 font-medium';
                            }

                            return (
                              <button
                                key={idx}
                                disabled={quizSubmitted}
                                onClick={() => setSelectedAnswer(optionLetter)}
                                className={`w-full text-left p-3.5 rounded-xl border text-xs transition-all flex items-start gap-2 cursor-pointer ${optionStyle}`}
                              >
                                <span className={`w-5 h-5 shrink-0 rounded-full flex items-center justify-center border text-[10px] font-bold ${
                                  isSelected ? 'bg-indigo-500 text-white border-indigo-500' : 'border-slate-200 text-slate-500'
                                }`}>
                                  {optionLetter}
                                </span>
                                <span className="leading-relaxed">{opt}</span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Action Buttons */}
                        {!quizSubmitted ? (
                          <button
                            onClick={() => {
                              if (!selectedAnswer) {
                                alert('请先选择一个选项！');
                                return;
                              }
                              setQuizSubmitted(true);
                            }}
                            className="w-full py-3.5 bg-indigo-500 text-white rounded-2xl font-semibold text-xs hover:bg-indigo-600 transition-all cursor-pointer shadow-md shadow-indigo-500/10"
                          >
                            提交答案
                          </button>
                        ) : (
                          <div className="space-y-4">
                            {/* Correction Indicator */}
                            <div className={`p-4 rounded-2xl flex items-start gap-3 border ${
                              selectedAnswer === aiQuizQuestion.answer
                                ? 'bg-emerald-50/50 border-emerald-100 text-emerald-800'
                                : 'bg-rose-50/50 border-rose-100 text-rose-800'
                            }`}>
                              {selectedAnswer === aiQuizQuestion.answer ? (
                                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                              ) : (
                                <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                              )}
                              <div>
                                <h5 className="font-bold text-xs">
                                  {selectedAnswer === aiQuizQuestion.answer ? '回答正确！非常棒！' : '回答错误，再接再厉！'}
                                </h5>
                                <p className="text-[11px] mt-1 leading-relaxed opacity-90">
                                  您的选项是 {selectedAnswer}，正确答案是 <span className="font-bold text-emerald-600">{aiQuizQuestion.answer}</span>。
                                </p>
                              </div>
                            </div>

                            {/* Explanation Card */}
                            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                              <h5 className="font-bold text-xs text-slate-700 mb-1.5 flex items-center gap-1.5">
                                <HelpCircle className="w-4 h-4 text-slate-400" /> 名师深度解析
                              </h5>
                              <p className="text-[11px] text-slate-600 leading-relaxed whitespace-pre-line">{aiQuizQuestion.explanation}</p>
                            </div>

                            {/* Regenerate Question */}
                            <button
                              onClick={() => handleAIQuiz(selectedNode)}
                              className="w-full py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl font-semibold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <RefreshCw className="w-3.5 h-3.5" /> 换一题练习
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-center text-xs text-slate-400 py-6">未能获取题目数据</p>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
