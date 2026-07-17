import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Check, AlertCircle, RefreshCw, Star, ArrowLeft, ArrowRight,
  Bookmark, BookmarkCheck, Brain, BookOpen, Palette, Scale, ChevronRight
} from 'lucide-react';
import { Flashcard } from '../types';

const defaultCards: Flashcard[] = [
  {
    id: 'f1',
    category: '心理学',
    front: '幼儿具体形象思维（3-6岁）有哪些核心特征？',
    back: '1. 自我中心性（只能从自己角度看问题，如三山实验）。\n2. 泛灵论（万物有灵，如玩具会疼）。\n3. 不可逆性（思维无法逆转）。\n4. 缺乏守恒（高杯矮杯水量无法判定）。',
    mnemonic: '“自我泛灵不可逆，守恒缺乏未成立”',
    importance: 'high'
  },
  {
    id: 'f2',
    category: '教育学',
    front: '陈鹤琴“活教育”的三大核心思想是什么？',
    back: '1. 目的论：做人，做中国人，做现代中国人。\n2. 课程论：大自然、大社会都是活教材。五指活动（健康、社会、科学、艺术、文学）。\n3. 方法论：做中教，做中学，做中求进步。',
    mnemonic: '“活教做中求，五指融自然”',
    importance: 'high'
  },
  {
    id: 'f3',
    category: '心理学',
    front: '感知觉客观规律在幼儿园教学中有哪些具体应用？',
    back: '1. 强度律：声音洪亮，板书醒目。\n2. 差异律：背景与对象明显，如红笔批改。\n3. 对比律：大小先后对比。\n4. 活动律：多用动态或活动教具。\n5. 协同律：眼耳口手并用。',
    mnemonic: '“强差对比，活动协同”',
    importance: 'medium'
  },
  {
    id: 'f4',
    category: '教育学',
    front: '福禄贝尔（幼稚园之父）的主要教育贡献是什么？',
    back: '1. 1840年创办世界第一所命名为“幼儿园”的机构。\n2. 创制了第一套系统教具“恩物”（Spielgabe）。\n3. 极度推崇游戏，认为游戏是幼儿期的神圣表现。\n4. 倡导顺应自然的教育原则。',
    mnemonic: '“福爸爸创园造恩物，神圣游戏顺自然”',
    importance: 'high'
  },
  {
    id: 'f5',
    category: '政策法规',
    front: '《3-6岁儿童学习与发展指南》四大核心原则是什么？',
    back: '1. 关注幼儿学习与发展的整体性。\n2. 尊重幼儿发展的个体差异（允许有自己的速度和节奏）。\n3. 理解幼儿的学习方式和特点（在直接经验、游戏和日常活动中）。\n4. 重视幼儿的学习品质（好奇心、专注、抗挫力）。',
    mnemonic: '“整体差异定速度，直接经验游品质”',
    importance: 'high'
  },
  {
    id: 'f6',
    category: '教育学',
    front: '蒙台梭利“感官大师”核心教育主张有哪些？',
    back: '1. 创办“儿童之家”，进行感官训练。\n2. 吸收性心智：幼儿具有惊人的自我学习和吸纳外部世界的能力。\n3. 敏感期理论：抓住语言、秩序等感官敏感期。\n4. 教师定位：导师，是环境的准备者、观察者和引导者。',
    mnemonic: '“儿童之家敏期现，感官导师吸心田”',
    importance: 'high'
  },
  {
    id: 'f7',
    category: '活动设计',
    front: '拟定活动（教学）目标时需遵循什么规则？',
    back: '1. 包含三维目标：认知、情感、技能。\n2. 主体必须一致：一律以“幼儿”作为主体（幼儿能说出/幼儿能体验...）。\n3. 行为动词具体可测：避免大而空的词（如“培养”），多用“画出、说出、折出、讲述”。',
    mnemonic: '“知情技三维一体，幼儿主体词具体”',
    importance: 'high'
  },
  {
    id: 'f8',
    category: '心理学',
    front: '幼儿情绪发展的典型特点有哪些？',
    back: '1. 易冲动：常被某种强烈情感所支配。\n2. 不稳定：喜怒无常，随境转移。\n3. 易外露：所有的快乐悲伤全写在脸上。\n4. 易感染：情绪会共鸣，一个哭全班哭。',
    mnemonic: '“冲动不稳写脸上，感染全班泪汪汪”',
    importance: 'medium'
  }
];

export default function Flashcards() {
  const [cards, setCards] = useState<Flashcard[]>(defaultCards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [filterMode, setFilterMode] = useState<'all' | 'need-review' | 'mastered'>('all');
  
  // Track review records in state (save review status for each card id)
  const [reviewStatus, setReviewStatus] = useState<Record<string, 'need-review' | 'mastered'>>({});

  // Filter cards based on selection
  const filteredCards = cards.filter(card => {
    if (filterMode === 'all') return true;
    return reviewStatus[card.id] === filterMode;
  });

  const currentCard = filteredCards[currentIndex];

  const handleMarkStatus = (status: 'need-review' | 'mastered') => {
    if (!currentCard) return;
    setReviewStatus(prev => ({ ...prev, [currentCard.id]: status }));
    
    // Auto advance after slight delay
    setTimeout(() => {
      setIsFlipped(false);
      if (currentIndex < filteredCards.length - 1) {
        setCurrentIndex(prev => prev + 1);
      } else {
        // Loop back or stay
        setCurrentIndex(0);
      }
    }, 250);
  };

  const handleNext = () => {
    setIsFlipped(false);
    if (currentIndex < filteredCards.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  const handlePrev = () => {
    setIsFlipped(false);
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    } else {
      setCurrentIndex(filteredCards.length - 1);
    }
  };

  const handleResetReview = () => {
    setReviewStatus({});
    setCurrentIndex(0);
    setIsFlipped(false);
    setFilterMode('all');
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case '心理学': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case '教育学': return 'bg-indigo-50 text-indigo-600 border-indigo-100';
      case '活动设计': return 'bg-amber-50 text-amber-600 border-amber-100';
      default: return 'bg-rose-50 text-rose-600 border-rose-100';
    }
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case '心理学': return <Brain className="w-3.5 h-3.5" />;
      case '教育学': return <BookOpen className="w-3.5 h-3.5" />;
      case '活动设计': return <Palette className="w-3.5 h-3.5" />;
      default: return <Scale className="w-3.5 h-3.5" />;
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 pb-20 pt-2 flex flex-col min-h-[75vh]">
      {/* Category Tabs */}
      <div className="flex bg-slate-100 p-1 rounded-2xl mb-4 gap-1">
        {[
          { mode: 'all', lbl: '全部高频卡' },
          { mode: 'need-review', lbl: '需复习' },
          { mode: 'mastered', lbl: '已记下' }
        ].map(item => (
          <button
            key={item.mode}
            onClick={() => {
              setFilterMode(item.mode as any);
              setCurrentIndex(0);
              setIsFlipped(false);
            }}
            className={`flex-1 py-2 text-[10px] font-bold rounded-xl transition-all cursor-pointer ${
              filterMode === item.mode 
                ? 'bg-white text-slate-800 shadow-3xs border border-slate-200/50' 
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            {item.lbl} ({
              item.mode === 'all' ? cards.length :
              item.mode === 'need-review' ? Object.values(reviewStatus).filter(s => s === 'need-review').length :
              Object.values(reviewStatus).filter(s => s === 'mastered').length
            })
          </button>
        ))}
      </div>

      {filteredCards.length > 0 && currentCard ? (
        <div className="flex-1 flex flex-col justify-between">
          
          {/* Card Counter */}
          <div className="text-center text-xs text-slate-400 font-medium mb-3">
            第 {currentIndex + 1} / {filteredCards.length} 张卡片
          </div>

          {/* Card Flip Container with 3D Perspective */}
          <div 
            onClick={() => setIsFlipped(!isFlipped)}
            className="w-full aspect-13/16 cursor-pointer relative"
            style={{ perspective: '1000px' }}
          >
            <motion.div
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              transition={{ duration: 0.5, ease: 'easeInOut' }}
              style={{ transformStyle: 'preserve-3d' }}
              className="w-full h-full relative rounded-[32px] shadow-lg border border-slate-100"
            >
              {/* CARD FRONT */}
              <div 
                className="absolute inset-0 bg-white rounded-[32px] p-6 flex flex-col justify-between backface-hidden"
                style={{ backfaceVisibility: 'hidden' }}
              >
                {/* Header info */}
                <div className="flex items-center justify-between">
                  <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full border flex items-center gap-1 ${getCategoryColor(currentCard.category)}`}>
                    {getCategoryIcon(currentCard.category)} {currentCard.category}
                  </span>
                  
                  {currentCard.importance === 'high' && (
                    <span className="text-[9px] font-bold text-rose-500 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100">
                      高频必背
                    </span>
                  )}
                </div>

                {/* Main Content */}
                <div className="my-auto text-center px-4">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-500 block mb-2">
                    ACTIVE RECALL • 考点提问
                  </span>
                  <h3 className="text-base font-bold text-slate-800 leading-relaxed">
                    {currentCard.front}
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-6 animate-bounce">
                    点击卡片翻面看口诀与答案 👆
                  </p>
                </div>

                {/* Footer status */}
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-medium border-t border-slate-50 pt-3">
                  <span>山香《教育理论基础》核心考点</span>
                  <span className="flex items-center gap-1">
                    {reviewStatus[currentCard.id] === 'mastered' ? (
                      <span className="text-emerald-500 font-semibold flex items-center gap-0.5">已背过 ✔</span>
                    ) : reviewStatus[currentCard.id] === 'need-review' ? (
                      <span className="text-rose-400 font-semibold flex items-center gap-0.5">需要再复习 ✖</span>
                    ) : '未复习'}
                  </span>
                </div>
              </div>

              {/* CARD BACK */}
              <div 
                className="absolute inset-0 bg-gradient-to-br from-slate-50 to-emerald-50/5 rounded-[32px] p-6 flex flex-col justify-between backface-hidden overflow-y-auto"
                style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
              >
                {/* Header info */}
                <div className="flex items-center justify-between">
                  <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full border flex items-center gap-1 ${getCategoryColor(currentCard.category)}`}>
                    {getCategoryIcon(currentCard.category)} {currentCard.category}
                  </span>
                  <span className="text-[9px] font-semibold text-emerald-600 bg-emerald-50/80 px-2 py-0.5 rounded-md border border-emerald-100/50">
                    考点详解
                  </span>
                </div>

                {/* Back content */}
                <div className="my-auto space-y-4">
                  {/* Detailed explanation points */}
                  <div className="bg-white p-4 rounded-2xl border border-slate-100/50 shadow-3xs max-h-[160px] overflow-y-auto text-xs text-slate-600 whitespace-pre-line leading-relaxed">
                    {currentCard.back}
                  </div>

                  {/* Slogan formula */}
                  {currentCard.mnemonic && (
                    <div className="p-3.5 bg-amber-50/50 rounded-2xl border border-amber-200/30 text-center relative overflow-hidden">
                      <span className="absolute right-1 bottom-1"><Star className="w-4 h-4 text-amber-500/10 fill-amber-500/5" /></span>
                      <h4 className="text-[10px] font-extrabold text-amber-600 mb-1 flex items-center justify-center gap-1">
                        <Sparkles className="w-3 h-3" /> 山香王牌记忆口诀
                      </h4>
                      <p className="text-xs font-bold text-slate-800 tracking-wide bg-white/70 py-1 rounded-lg">
                        {currentCard.mnemonic}
                      </p>
                    </div>
                  )}
                </div>

                {/* Card flipped footer */}
                <div className="text-[10px] text-slate-400 font-medium border-t border-slate-100 pt-3 text-center">
                  再次点击即可翻回正面
                </div>
              </div>

            </motion.div>
          </div>

          {/* Action rating buttons */}
          <div className="grid grid-cols-2 gap-3 mt-6">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleMarkStatus('need-review');
              }}
              className="py-3.5 bg-rose-50 hover:bg-rose-100/70 border border-rose-100 text-rose-500 rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-3xs"
            >
              <AlertCircle className="w-4 h-4" /> 模糊/需复习
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleMarkStatus('mastered');
              }}
              className="py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/10"
            >
              <Check className="w-4 h-4" /> 记住了，斩杀卡
            </button>
          </div>

          {/* Manual swiping navigation */}
          <div className="flex items-center justify-between px-2 mt-4 text-slate-400">
            <button 
              onClick={handlePrev}
              className="p-2 rounded-xl bg-white border border-slate-100 hover:bg-slate-50 transition-colors cursor-pointer text-xs flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" /> 上一卡
            </button>
            <button 
              onClick={handleNext}
              className="p-2 rounded-xl bg-white border border-slate-100 hover:bg-slate-50 transition-colors cursor-pointer text-xs flex items-center gap-1"
            >
              下一卡 <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      ) : (
        <div className="flex-1 bg-white rounded-3xl p-8 border border-slate-100 shadow-sm text-center flex flex-col justify-center items-center">
          <BookmarkCheck className="w-14 h-14 text-emerald-400 mb-3" />
          <h3 className="text-base font-bold text-slate-800">当前没有符合筛选的卡片</h3>
          <p className="text-xs text-slate-400 mt-2 max-w-xs leading-relaxed">
            您可以点击“需复习”或“已记下”查看各自归类，或者点击下方一键重置所有卡片状态。
          </p>
          <button
            onClick={handleResetReview}
            className="mt-6 px-6 py-3 bg-emerald-500 text-white rounded-2xl font-semibold text-xs hover:bg-emerald-600 transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-500/10"
          >
            <RefreshCw className="w-4 h-4" /> 重置所有卡片进度
          </button>
        </div>
      )}
    </div>
  );
}
