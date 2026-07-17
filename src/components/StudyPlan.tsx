import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, Award, CheckCircle, Circle, ArrowRight, Sparkles, 
  ChevronRight, ChevronDown, ListTodo, Flame, ShieldAlert, Trophy,
  Info, Check, RefreshCw
} from 'lucide-react';
import { StudyDay, StudyTask } from '../types';

export default function StudyPlan() {
  // User Inputs
  const [prepDays, setPrepDays] = useState<'30' | '60' | '90'>('60');
  const [background, setBackground] = useState<'zero' | 'some' | 're'>('zero');
  const [examType, setExamType] = useState<'recruitment' | 'cert'>('recruitment');
  
  // App state
  const [days, setDays] = useState<StudyDay[]>([]);
  const [expandedDay, setExpandedDay] = useState<number | null>(1);
  const [activePhase, setActivePhase] = useState<number>(0);
  const [showMilestonePopup, setShowMilestonePopup] = useState<string | null>(null);

  // Generate customized plan based on selections
  const generatePlan = () => {
    const total = parseInt(prepDays);
    const generated: StudyDay[] = [];

    // Helper to generate tasks for a given subject
    const getTasksForSubject = (dayIndex: number, subject: string): StudyTask[] => {
      if (subject === 'psychology') {
        return [
          { id: `t-${dayIndex}-1`, title: '精读《学前儿童发展心理学》之认知发展', category: '心理学', duration: '1.5小时', isCompleted: false },
          { id: `t-${dayIndex}-2`, title: '背诵注意的发展特点及皮亚杰认知理论', category: '记忆背诵', duration: '1小时', isCompleted: false },
          { id: `t-${dayIndex}-3`, title: '完成心理学相应模块单项选择题30道', category: '模拟练习', duration: '0.5小时', isCompleted: false }
        ];
      } else if (subject === 'pedagogy') {
        return [
          { id: `t-${dayIndex}-1`, title: '梳理《学前教育学》中外教育家代表思想', category: '教育学', duration: '1.5小时', isCompleted: false },
          { id: `t-${dayIndex}-2`, title: '攻克幼儿游戏理论与分类（帕登与皮亚杰）', category: '重难点', duration: '1小时', isCompleted: false },
          { id: `t-${dayIndex}-3`, title: '默写教育家思想口诀与经典游戏说', category: '默写背诵', duration: '0.5小时', isCompleted: false }
        ];
      } else if (subject === 'activity') {
        return [
          { id: `t-${dayIndex}-1`, title: '精读《幼儿园教育活动设计》之教案编写核心', category: '活动设计', duration: '1.5小时', isCompleted: false },
          { id: `t-${dayIndex}-2`, title: '进行健康与语言领域活动设计模板练习', category: '实战提笔', duration: '1小时', isCompleted: false },
          { id: `t-${dayIndex}-3`, title: '分析山香历届优秀教案设计案例2篇', category: '案例赏析', duration: '0.5小时', isCompleted: false }
        ];
      } else if (subject === 'regulations') {
        return [
          { id: `t-${dayIndex}-1`, title: '熟记《3-6岁儿童学习与发展指南》核心表现', category: '法律法规', duration: '1.5小时', isCompleted: false },
          { id: `t-${dayIndex}-2`, title: '梳理《教育指导纲要》八大基本教学原则', category: '规范准则', duration: '1小时', isCompleted: false },
          { id: `t-${dayIndex}-3`, title: '做法规真题，识破法条填空/简答的出题陷阱', category: '真题剖析', duration: '0.5小时', isCompleted: false }
        ];
      } else {
        return [
          { id: `t-${dayIndex}-1`, title: '全真模拟试卷一套（严格计时120分钟）', category: '综合模考', duration: '2小时', isCompleted: false },
          { id: `t-${dayIndex}-2`, title: '整理错题集，重新背诵薄弱环节的口诀', category: '错题整理', duration: '1小时', isCompleted: false },
          { id: `t-${dayIndex}-3`, title: 'AI王牌助教深度答疑：解答模考中模糊点', category: 'AI释疑', duration: '0.5小时', isCompleted: false }
        ];
      }
    };

    // Distribute phases
    // Phase 1: Foundation (Psychology + Pedagogy)
    // Phase 2: Core (Pedagogy + Activity Design)
    // Phase 3: Laws + Domain Practice
    // Phase 4: Mock Tests + Blitz
    const p1Length = Math.floor(total * 0.35); // 10 days for 30d
    const p2Length = Math.floor(total * 0.3);  // 9 days for 30d
    const p3Length = Math.floor(total * 0.2);  // 6 days for 30d
    const p4Length = total - p1Length - p2Length - p3Length; // 5 days for 30d

    for (let i = 1; i <= total; i++) {
      let phaseTitle = '';
      let subject = '';
      if (i <= p1Length) {
        phaseTitle = `概念夯实阶段 (第${i}天)`;
        subject = i % 2 === 0 ? 'psychology' : 'pedagogy';
      } else if (i <= p1Length + p2Length) {
        phaseTitle = `核心突破阶段 (第${i}天)`;
        subject = i % 2 === 0 ? 'pedagogy' : 'activity';
      } else if (i <= p1Length + p2Length + p3Length) {
        phaseTitle = `法典实战阶段 (第${i}天)`;
        subject = 'regulations';
      } else {
        phaseTitle = `极速考前冲刺 (第${i}天)`;
        subject = 'mock';
      }

      generated.push({
        day: i,
        title: phaseTitle,
        tasks: getTasksForSubject(i, subject),
        completed: false,
      });
    }

    setDays(generated);
    setExpandedDay(1);
    localStorage.setItem(`studyPlan_days_${prepDays}_${background}_${examType}`, JSON.stringify(generated));
  };

  // Load or generate on mount or setting change
  useEffect(() => {
    const saved = localStorage.getItem(`studyPlan_days_${prepDays}_${background}_${examType}`);
    if (saved) {
      setDays(JSON.parse(saved));
    } else {
      generatePlan();
    }
  }, [prepDays, background, examType]);

  const saveToStorage = (updatedDays: StudyDay[]) => {
    setDays(updatedDays);
    localStorage.setItem(`studyPlan_days_${prepDays}_${background}_${examType}`, JSON.stringify(updatedDays));
  };

  // Toggle single study task completion
  const handleToggleTask = (dayIndex: number, taskId: string) => {
    const updated = days.map(d => {
      if (d.day === dayIndex) {
        const updatedTasks = d.tasks.map(t => {
          if (t.id === taskId) {
            return { ...t, isCompleted: !t.isCompleted };
          }
          return t;
        });
        const allCompleted = updatedTasks.every(t => t.isCompleted);
        return { ...d, tasks: updatedTasks, completed: allCompleted };
      }
      return d;
    });

    // Check if the whole day got completed just now to trigger congrats popup
    const oldDayCompleted = days.find(d => d.day === dayIndex)?.completed;
    const newDayCompleted = updated.find(d => d.day === dayIndex)?.completed;
    
    if (!oldDayCompleted && newDayCompleted) {
      // Completed a day! Check if it completed a milestone phase
      const completedCount = updated.filter(d => d.completed).length;
      if (completedCount === 1) {
        setShowMilestonePopup('firstDay');
      } else if (completedCount === Math.floor(days.length * 0.35)) {
        setShowMilestonePopup('phase1');
      } else if (completedCount === Math.floor(days.length * 0.65)) {
        setShowMilestonePopup('phase2');
      } else if (completedCount === days.length) {
        setShowMilestonePopup('allDone');
      }
    }

    saveToStorage(updated);
  };

  // Calculate overall progress stats
  const totalTasks = days.reduce((sum, d) => sum + d.tasks.length, 0);
  const completedTasks = days.reduce((sum, d) => sum + d.tasks.filter(t => t.isCompleted).length, 0);
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  
  const totalDays = days.length;
  const completedDays = days.filter(d => d.completed).length;

  // Split days into 4 logical phases for UI
  const p1Len = Math.floor(totalDays * 0.35);
  const p2Len = Math.floor(totalDays * 0.3);
  const p3Len = Math.floor(totalDays * 0.2);

  const getPhaseName = (index: number) => {
    switch (index) {
      case 0: return '第一阶段: 概念夯实 (占35%)';
      case 1: return '第二阶段: 核心主攻 (占30%)';
      case 2: return '第三阶段: 法规指南 (占20%)';
      case 3: return '第四阶段: 考前冲刺 (占15%)';
      default: return '学习阶段';
    }
  };

  const getPhaseDays = (phaseIdx: number) => {
    if (phaseIdx === 0) return days.slice(0, p1Len);
    if (phaseIdx === 1) return days.slice(p1Len, p1Len + p2Len);
    if (phaseIdx === 2) return days.slice(p1Len + p2Len, p1Len + p2Len + p3Len);
    return days.slice(p1Len + p2Len + p3Len);
  };

  const currentPhaseDays = getPhaseDays(activePhase);

  return (
    <div className="max-w-md mx-auto px-4 pb-20 pt-2">
      {/* Selection Control Panel (Collapsible Card) */}
      <div className="bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-white p-5 rounded-3xl border border-emerald-500/10 shadow-xs mb-5">
        <h3 className="text-xs font-bold text-emerald-800 flex items-center gap-1.5 mb-3.5">
          <Sparkles className="w-4 h-4 text-emerald-500 animate-pulse" /> 定制您专属的山香幼考通关计划
        </h3>
        
        <div className="space-y-3.5">
          {/* Days */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">备考时长周期：</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: '30', lbl: '30天极速冲刺' },
                { val: '60', lbl: '60天稳健突破' },
                { val: '90', lbl: '90天精雕细琢' }
              ].map(item => (
                <button
                  key={item.val}
                  onClick={() => setPrepDays(item.val as any)}
                  className={`py-2 px-1 text-[11px] font-semibold rounded-xl border transition-all cursor-pointer ${
                    prepDays === item.val
                      ? 'bg-emerald-500 text-white border-emerald-500 shadow-sm shadow-emerald-500/10'
                      : 'bg-white text-slate-600 border-slate-100 hover:bg-slate-50'
                  }`}
                >
                  {item.lbl}
                </button>
              ))}
            </div>
          </div>

          {/* Background Level */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">您的理论基础强弱：</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: 'zero', lbl: '薄弱/非科班' },
                { val: 'some', lbl: '有零散基础' },
                { val: 're', lbl: '二战备考中' }
              ].map(item => (
                <button
                  key={item.val}
                  onClick={() => setBackground(item.val as any)}
                  className={`py-2 px-1 text-[11px] font-semibold rounded-xl border transition-all cursor-pointer ${
                    background === item.val
                      ? 'bg-emerald-500 text-white border-emerald-500 shadow-sm shadow-emerald-500/10'
                      : 'bg-white text-slate-600 border-slate-100 hover:bg-slate-50'
                  }`}
                >
                  {item.lbl}
                </button>
              ))}
            </div>
          </div>

          {/* Target Exam */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">备考目标：</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { val: 'recruitment', lbl: '幼儿园教师招聘 (招教)' },
                { val: 'cert', lbl: '幼儿园教师资格证 (笔试)' }
              ].map(item => (
                <button
                  key={item.val}
                  onClick={() => setExamType(item.val as any)}
                  className={`py-2 px-2 text-[11px] font-semibold rounded-xl border transition-all cursor-pointer ${
                    examType === item.val
                      ? 'bg-emerald-500 text-white border-emerald-500 shadow-sm shadow-emerald-500/10'
                      : 'bg-white text-slate-600 border-slate-100 hover:bg-slate-50'
                  }`}
                >
                  {item.lbl}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
          <span className="text-[10px] text-slate-400 flex items-center gap-1">
            <Info className="w-3.5 h-3.5" /> 切换选项将自动重置下方进度
          </span>
          <button 
            onClick={() => {
              if (window.confirm("确认要重置并生成全新的学习方案吗？您当前的进度将会被抹去。")) {
                generatePlan();
              }
            }}
            className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 hover:text-emerald-700 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" /> 重置方案
          </button>
        </div>
      </div>

      {/* Progress Ring and Statistics Banner */}
      <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xs mb-5 flex items-center gap-5 relative overflow-hidden">
        {/* Progress Ring Visual */}
        <div className="relative w-20 h-20 shrink-0">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="40"
              cy="40"
              r="34"
              stroke="#f1f5f9"
              strokeWidth="6"
              fill="transparent"
            />
            <motion.circle
              cx="40"
              cy="40"
              r="34"
              stroke="#10b981"
              strokeWidth="6"
              fill="transparent"
              strokeDasharray={2 * Math.PI * 34}
              animate={{ strokeDashoffset: 2 * Math.PI * 34 * (1 - progressPercent / 100) }}
              transition={{ duration: 1 }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-base font-bold text-slate-800 leading-none">{progressPercent}%</span>
            <span className="text-[9px] text-slate-400 mt-1">总完成</span>
          </div>
        </div>

        {/* Text Stats */}
        <div className="flex-1 space-y-1">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">系统学习进度看板</h4>
          <p className="text-sm font-bold text-slate-700 leading-tight">
            已攻克 {completedDays} / {totalDays} 天的核心章节
          </p>
          <div className="flex items-center gap-3 text-xs text-slate-500 pt-1">
            <span className="flex items-center gap-1"><Flame className="w-3.5 h-3.5 text-orange-500 fill-orange-500/10" /> 连续坚持 2天</span>
          </div>
        </div>
      </div>

      {/* Phase Segment Selectors */}
      <div className="flex bg-slate-100 p-1 rounded-2xl mb-4 gap-1">
        {[0, 1, 2, 3].map(idx => {
          const isSelected = activePhase === idx;
          return (
            <button
              key={idx}
              onClick={() => setActivePhase(idx)}
              className={`flex-1 py-2.5 text-[10px] font-bold rounded-xl transition-all cursor-pointer ${
                isSelected 
                  ? 'bg-white text-slate-800 shadow-3xs border border-slate-200/50' 
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              阶段 {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Days Timeline Checklist */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold text-slate-400 px-1 mb-2">
          {getPhaseName(activePhase)}
        </h4>

        {currentPhaseDays.map((dayObj) => {
          const isExpanded = expandedDay === dayObj.day;
          return (
            <div 
              key={dayObj.day} 
              className={`bg-white rounded-2xl border transition-all duration-300 overflow-hidden shadow-3xs ${
                dayObj.completed ? 'border-emerald-500/20 bg-emerald-50/5' : 'border-slate-100 hover:border-slate-200'
              }`}
            >
              {/* Day Header Row */}
              <div 
                onClick={() => setExpandedDay(isExpanded ? null : dayObj.day)}
                className="p-4 flex items-center justify-between cursor-pointer select-none"
              >
                <div className="flex items-center gap-3">
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                    dayObj.completed 
                      ? 'bg-emerald-500 text-white' 
                      : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                  }`}>
                    D{dayObj.day}
                  </span>
                  <div>
                    <h5 className="text-xs font-semibold text-slate-800">{dayObj.title}</h5>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      待办学习模块: {dayObj.tasks[0]?.category || '综合精练'} 等
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {dayObj.completed && (
                    <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                      已通关
                    </span>
                  )}
                  {isExpanded ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                </div>
              </div>

              {/* Day Checklist Details (Accordion) */}
              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden border-t border-slate-50 bg-slate-50/30"
                  >
                    <div className="p-4 space-y-2.5">
                      <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1 mb-1">
                        <ListTodo className="w-3.5 h-3.5" /> 建议每日精耕细作学习单（点击即可打卡）
                      </div>

                      {dayObj.tasks.map((task) => (
                        <div 
                          key={task.id}
                          onClick={() => handleToggleTask(dayObj.day, task.id)}
                          className={`p-3 rounded-xl border flex items-start gap-2.5 transition-all cursor-pointer ${
                            task.isCompleted 
                              ? 'bg-white border-emerald-200 text-slate-400 line-through' 
                              : 'bg-white hover:bg-slate-50 border-slate-100 text-slate-700 hover:border-slate-200'
                          }`}
                        >
                          <button className="shrink-0 mt-0.5 focus:outline-hidden">
                            {task.isCompleted ? (
                              <CheckCircle className="w-4.5 h-4.5 text-emerald-500 fill-emerald-50" />
                            ) : (
                              <Circle className="w-4.5 h-4.5 text-slate-300" />
                            )}
                          </button>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-sm bg-slate-100 text-slate-500 uppercase tracking-wide">
                                {task.category}
                              </span>
                              <span className="text-[9px] text-slate-400">
                                建议 {task.duration}
                              </span>
                            </div>
                            <p className="text-xs font-medium mt-1 leading-normal">
                              {task.title}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Milestone Achieved Congrats Modal */}
      <AnimatePresence>
        {showMilestonePopup && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[32px] p-6 text-center max-w-xs shadow-2xl relative border border-slate-100"
            >
              <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trophy className="w-8 h-8 text-emerald-500 animate-bounce" />
              </div>
              
              <h3 className="text-lg font-bold text-slate-800">
                {showMilestonePopup === 'firstDay' && '解锁首日里程碑！'}
                {showMilestonePopup === 'phase1' && '第一阶段顺利通关！'}
                {showMilestonePopup === 'phase2' && '第二阶段大满贯！'}
                {showMilestonePopup === 'allDone' && '恭喜您完美结课！'}
              </h3>
              
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                {showMilestonePopup === 'firstDay' && '万事开头难！你迈出了通往编制的重要第一步，山香口诀已为您开启，继续加油！'}
                {showMilestonePopup === 'phase1' && '恭喜你！学前儿童心理学和经典先驱史已经烂熟于心。您成功获得了【起跑小达人】荣誉勋章！'}
                {showMilestonePopup === 'phase2' && '太强了！五大领域和游戏理论的核心设计已被你攻破，离上岸又近了一大步！获得【游戏专家】勋章！'}
                {showMilestonePopup === 'allDone' && '完美！你已攻克了所有考点！快去全真模拟大厅挑战高分吧，山香教材已然了然于胸！'}
              </p>

              <button
                onClick={() => setShowMilestonePopup(null)}
                className="mt-5 w-full py-3 bg-emerald-500 text-white rounded-2xl text-xs font-semibold hover:bg-emerald-600 transition-all cursor-pointer shadow-lg shadow-emerald-500/10"
              >
                收下勋章，继续努力
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
