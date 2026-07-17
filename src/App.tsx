import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Network, CalendarRange, Bookmark, Award, GraduationCap, 
  Sparkles, RefreshCw, BookOpen, Brain, CheckCircle
} from 'lucide-react';
import KnowledgeMap from './components/KnowledgeMap';
import StudyPlan from './components/StudyPlan';
import Flashcards from './components/Flashcards';
import QuizPanel from './components/QuizPanel';

export default function App() {
  const [activeTab, setActiveTab] = useState<'network' | 'plan' | 'cards' | 'quiz'>('network');
  const [masteredNodes, setMasteredNodes] = useState<string[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Load mastered nodes from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('shanxiang_mastered_nodes');
    if (saved) {
      try {
        setMasteredNodes(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse mastered nodes from localStorage');
      }
    }
  }, []);

  // Save mastered nodes to localStorage
  const handleMarkMastered = (id: string, mastered: boolean) => {
    let updated: string[];
    if (mastered) {
      updated = [...masteredNodes, id];
    } else {
      updated = masteredNodes.filter(nodeId => nodeId !== id);
    }
    setMasteredNodes(updated);
    localStorage.setItem('shanxiang_mastered_nodes', JSON.stringify(updated));
  };

  const handleResetProgress = () => {
    if (window.confirm('您确定要重置所有的学习进度和已掌握标记吗？此操作无法撤销。')) {
      setIsRefreshing(true);
      setMasteredNodes([]);
      localStorage.removeItem('shanxiang_mastered_nodes');
      // Clean up study plan as well
      localStorage.removeItem('studyPlan_days_30_zero_recruitment');
      localStorage.removeItem('studyPlan_days_60_zero_recruitment');
      localStorage.removeItem('studyPlan_days_90_zero_recruitment');
      localStorage.removeItem('studyPlan_days_30_some_recruitment');
      localStorage.removeItem('studyPlan_days_60_some_recruitment');
      localStorage.removeItem('studyPlan_days_90_some_recruitment');
      localStorage.removeItem('studyPlan_days_30_re_recruitment');
      localStorage.removeItem('studyPlan_days_60_re_recruitment');
      localStorage.removeItem('studyPlan_days_90_re_recruitment');
      
      setTimeout(() => {
        setIsRefreshing(false);
        window.location.reload();
      }, 600);
    }
  };

  const renderActiveComponent = () => {
    switch (activeTab) {
      case 'network':
        return <KnowledgeMap masteredNodes={masteredNodes} onMarkMastered={handleMarkMastered} />;
      case 'plan':
        return <StudyPlan />;
      case 'cards':
        return <Flashcards />;
      case 'quiz':
        return <QuizPanel />;
    }
  };

  const getHeaderTitle = () => {
    switch (activeTab) {
      case 'network': return '层级知识网络';
      case 'plan': return '定制学习方案';
      case 'cards': return '高频背诵卡片';
      case 'quiz': return '模拟题库特训';
    }
  };

  const getHeaderSub = () => {
    switch (activeTab) {
      case 'network': return '按山香大纲层层剥茧、逐步细化学习';
      case 'plan': return '专属您的高效备考时间管理方案';
      case 'cards': return '科学主动召回，强化记忆口诀';
      case 'quiz': return '无限真题与AI专项突击练习';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex justify-center items-start text-slate-800 font-sans">
      
      {/* Smartphone Container Interface */}
      <div id="app-container" className="w-full max-w-md min-h-screen bg-white flex flex-col justify-between shadow-2xl relative border-x border-slate-100 overflow-hidden">
        
        {/* Top Header Banner */}
        <header className="sticky top-0 bg-white/95 backdrop-blur-md z-40 px-5 pt-5 pb-3 border-b border-slate-100/80 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              <span className="text-[9px] font-extrabold tracking-wider text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full uppercase">
                山香高分通关版
              </span>
            </div>
            <h1 className="text-xl font-black text-slate-800 tracking-tight mt-1 flex items-center gap-1.5">
              {getHeaderTitle()}
            </h1>
            <p className="text-[10px] text-slate-400 mt-0.5">{getHeaderSub()}</p>
          </div>

          <button 
            onClick={handleResetProgress}
            className="p-2 rounded-xl text-slate-400 hover:text-emerald-500 hover:bg-emerald-50/50 transition-all cursor-pointer border border-transparent hover:border-emerald-500/10"
            title="重置所有备考进度"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </header>

        {/* Content Router Space */}
        <main className="flex-1 overflow-y-auto bg-slate-50/30">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              {renderActiveComponent()}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Dynamic Bottom Mobile Navigation TabBar */}
        <nav className="sticky bottom-0 bg-white/95 backdrop-blur-md border-t border-slate-100/80 px-4 py-2.5 grid grid-cols-4 gap-1 z-40 shadow-lg">
          {[
            { id: 'network', icon: <Network className="w-4.5 h-4.5" />, label: '知识网络' },
            { id: 'plan', icon: <CalendarRange className="w-4.5 h-4.5" />, label: '学习方案' },
            { id: 'cards', icon: <Bookmark className="w-4.5 h-4.5" />, label: '背诵卡片' },
            { id: 'quiz', icon: <GraduationCap className="w-4.5 h-4.5" />, label: '模拟测评' },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className="flex flex-col items-center justify-center py-1 rounded-2xl relative transition-all duration-300 group cursor-pointer focus:outline-hidden"
              >
                {isActive && (
                  <motion.div
                    layoutId="active-tab-indicator"
                    className="absolute inset-0 bg-emerald-500/10 rounded-2xl -z-10"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <span className={`transition-all duration-200 ${
                  isActive ? 'text-emerald-500 scale-110' : 'text-slate-400 group-hover:text-slate-600'
                }`}>
                  {tab.icon}
                </span>
                <span className={`text-[10px] font-bold mt-1.5 tracking-tight transition-all duration-200 ${
                  isActive ? 'text-emerald-600 scale-102' : 'text-slate-400 group-hover:text-slate-500'
                }`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>

      </div>
    </div>
  );
}
