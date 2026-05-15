import React, { useState } from 'react';
import { Brand, GeneratedAsset } from '../../types';
import { Sparkles, Layers, ListVideo, AlignLeft, Download, Check, Settings2, PlaySquare, History, ChevronRight, Zap, Target, ArrowRight, Mic, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../../lib/i18n';

interface MultimodalModuleProps {
  activeBrand: Brand | null;
  theme: 'dark' | 'light';
  assets?: GeneratedAsset[];
  addAsset?: (asset: any) => void;
}

export const MultimodalModule: React.FC<MultimodalModuleProps> = ({ activeBrand, theme, assets = [], addAsset }) => {
  const { t } = useLanguage();
  const [idea, setIdea] = useState('');
  const [step, setStep] = useState(1);
  
  const accentColor = activeBrand?.colors?.primary || '#7C5CFF';
  const bgSurface = theme === 'dark' ? 'bg-[#1C1C1F]' : 'bg-white';
  const bgMain = theme === 'dark' ? 'bg-[#0A0A0B]' : 'bg-[#F4F4F5]';
  const borderCol = theme === 'dark' ? 'border-[#26262A]' : 'border-[#E5E5E7]';
  const textMain = theme === 'dark' ? 'text-[#F5F5F7]' : 'text-[#09090B]';
  const textSec = theme === 'dark' ? 'text-[#8A8A90]' : 'text-[#6E6E76]';

  const steps = [
    { id: 1, title: t('multimodal.sidebar.step1_title'), icon: Sparkles, desc: t('multimodal.sidebar.step1_desc') },
    { id: 2, title: t('multimodal.sidebar.step2_title'), icon: AlignLeft, desc: t('multimodal.sidebar.step2_desc') },
    { id: 3, title: t('multimodal.sidebar.step3_title'), icon: Layers, desc: t('multimodal.sidebar.step3_desc') },
    { id: 4, title: t('multimodal.sidebar.step4_title'), icon: ListVideo, desc: t('multimodal.sidebar.step4_desc') },
    { id: 5, title: t('multimodal.sidebar.step5_title'), icon: Download, desc: t('multimodal.sidebar.step5_desc') }
  ];
  
  return (
    <div className="flex-1 flex overflow-hidden">
      
      {/* Sidebar interior (Steps) */}
      <aside className={`w-[280px] flex-shrink-0 border-r ${borderCol} ${bgMain} p-8 hidden xl:flex flex-col`}>
        <div className="flex items-center space-x-3 mb-10">
          <div className="w-10 h-10 rounded-2xl bg-[#7C5CFF]/10 flex items-center justify-center text-[#7C5CFF]">
            <Zap className="w-5 h-5" />
          </div>
          <h3 className={`text-xs font-black uppercase tracking-[0.2em] opacity-40`}>{t('multimodal.sidebar.flow_master')}</h3>
        </div>

        <ul className="space-y-2 relative flex-1">
          {/* Línea conectora */}
          <div className={`absolute left-[19px] top-6 bottom-6 w-0.5 bg-black/5 dark:bg-white/5`} />
          
          {steps.map(s => (
            <li key={s.id} className="relative group">
              <button 
                onClick={() => step >= s.id && setStep(s.id)}
                disabled={step < s.id}
                className={`w-full flex items-center space-x-4 p-3 rounded-2xl transition-all ${
                  step === s.id ? `${bgSurface} border ${borderCol} shadow-lg ring-1 ring-[#7C5CFF]/20` : 'opacity-60'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center relative z-10 border transition-all ${
                  step === s.id ? 'bg-[#7C5CFF] border-[#7C5CFF] text-white shadow-lg shadow-[#7C5CFF]/20' : 
                  step > s.id ? 'bg-emerald-500 border-emerald-500 text-white' : 
                  `bg-transparent ${borderCol} ${textSec}`
                }`}>
                  {step > s.id ? <Check className="w-4 h-4" /> : <s.icon className={`w-4 h-4 ${step === s.id ? 'animate-pulse' : ''}`} />}
                </div>
                <div className="flex flex-col items-start min-w-0">
                  <span className={`text-[10px] uppercase font-black tracking-widest ${step === s.id ? 'text-[#7C5CFF]' : textSec}`}>{s.title}</span>
                  <span className={`text-[11px] font-bold truncate w-full ${textMain}`}>{s.desc}</span>
                </div>
              </button>
            </li>
          ))}
        </ul>

        {activeBrand && (
           <div className={`mt-auto p-5 rounded-[32px] bg-gradient-to-br from-[#7C5CFF]/10 to-transparent border ${borderCol}`}>
              <div className="flex items-center space-x-2 mb-3">
                <Target className="w-4 h-4 text-[#7C5CFF]" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#7C5CFF]">{t('multimodal.sidebar.target_brand')}</span>
              </div>
              <p className="text-[11px] font-bold leading-relaxed">{activeBrand.name}</p>
              <p className={`text-[10px] ${textSec} mt-1 opacity-70`}>{t('multimodal.sidebar.brand_guide_active')}</p>
           </div>
        )}
      </aside>

      {/* Zona Central - Workspace */}
      <div className={`flex-1 flex flex-col h-full overflow-hidden ${bgMain}`}>
         <header className={`h-14 border-b ${borderCol} flex items-center justify-between px-8 bg-white/50 dark:bg-black/20 backdrop-blur-md shrink-0 z-20`}>
            <div className={`text-xs font-bold ${textSec} flex items-center space-x-2`}>
              <span>{activeBrand ? activeBrand.name : 'Global'}</span>
              <span className="opacity-30">›</span>
              <span className={textMain}>{t('nav.multimodal')}</span>
            </div>
            <div className="flex space-x-3">
              <button 
                onClick={() => setStep(prev => Math.min(5, prev + 1))}
                style={{ backgroundColor: step === 5 ? '#10B981' : accentColor }}
                className="px-6 py-2 rounded-xl text-xs font-bold text-white shadow-xl shadow-[#7C5CFF]/20 transition-all hover:scale-105 active:scale-95 flex items-center space-x-2"
              >
                <span>{step === 5 ? t('multimodal.header.finish_project') : t('multimodal.header.next_module')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
         </header>

         {/* Canvas Area */}
         <div className="flex-1 overflow-y-auto flex flex-col items-center custom-scrollbar">
            <AnimatePresence mode="wait">
              {step === 1 ? (
                <motion.div 
                  key="step1"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="w-full max-w-4xl px-8 py-20 flex flex-col items-center"
                >
                  <div className="text-center mb-12">
                    <motion.div 
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="w-20 h-20 bg-gradient-to-tr from-[#7C5CFF] to-[#A855F7] rounded-[32px] flex items-center justify-center text-white shadow-2xl mx-auto mb-8 rotate-3"
                    >
                      <Sparkles className="w-10 h-10" />
                    </motion.div>
                    <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-4 headline-main">{t('multimodal.step1.title')}</h2>
                    <p className={`text-lg md:text-xl font-medium ${textSec} max-w-2xl mx-auto leading-relaxed`}>
                      {t('multimodal.step1.desc')}
                    </p>
                  </div>
                  
                  <div className={`w-full relative rounded-[40px] ${bgSurface} border ${borderCol} overflow-hidden shadow-2xl focus-within:ring-4 focus-within:ring-[#7C5CFF]/10 transition-all`}>
                    <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#7C5CFF] via-[#00C4FA] to-[#7C5CFF] opacity-30 shadow-lg shadow-[#7C5CFF]/20" />
                    
                    <textarea 
                      value={idea}
                      onChange={e => setIdea(e.target.value)}
                      onKeyDown={e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') setStep(2); }}
                      placeholder={t('multimodal.step1.placeholder')}
                      className={`w-full h-48 p-10 bg-transparent outline-none resize-none text-xl md:text-2xl leading-relaxed placeholder:text-[#8A8A90]/30 font-medium`}
                    />
                    
                    <div className={`flex items-center justify-between p-6 border-t ${borderCol} bg-black/5 dark:bg-white/[0.02]`}>
                       <div className="flex items-center space-x-3">
                         <div className="flex -space-x-2">
                           <div className="w-8 h-8 rounded-full border-2 border-white dark:border-[#1C1C1F] bg-blue-500 flex items-center justify-center text-white"><ImageIcon className="w-3.5 h-3.5" /></div>
                           <div className="w-8 h-8 rounded-full border-2 border-white dark:border-[#1C1C1F] bg-emerald-500 flex items-center justify-center text-white"><PlaySquare className="w-3.5 h-3.5" /></div>
                           <div className="w-8 h-8 rounded-full border-2 border-white dark:border-[#1C1C1F] bg-amber-500 flex items-center justify-center text-white"><Mic className="w-3.5 h-3.5" /></div>
                         </div>
                         <span className="text-[10px] font-black uppercase tracking-widest opacity-40">{t('multimodal.step1.engine_enabled')}</span>
                       </div>
                       
                       <button 
                        onClick={() => setStep(2)} 
                        style={{ backgroundColor: accentColor }}
                        className="group relative overflow-hidden px-10 py-4 h-14 rounded-2xl text-white font-black text-sm uppercase tracking-wider transition-all hover:scale-105 active:scale-95 shadow-2xl shadow-[#7C5CFF]/30"
                       >
                         <div className="flex items-center space-x-3 relative z-10">
                           <Sparkles className="w-5 h-5" />
                           <span>{t('multimodal.step1.plan_btn')}</span>
                         </div>
                         <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                       </button>
                    </div>
                  </div>

                  <div className="mt-12 w-full max-w-2xl px-6">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 mb-6 text-center">{t('multimodal.step1.presets')}</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {['Social Reel', 'Cinematic', 'Tutorial', 'Ad Campaign'].map(p => (
                        <button key={p} className={`p-4 rounded-2xl border ${borderCol} ${bgSurface} text-xs font-bold hover:border-[#7C5CFF] hover:text-[#7C5CFF] transition-all shadow-sm hover:shadow-lg hover:-translate-y-1`}>
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="other-steps"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full flex-1 flex flex-col items-center justify-center text-center px-8 py-20"
                >
                   <div className="w-32 h-32 rounded-[40px] bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 flex items-center justify-center mb-10">
                      <PlaySquare className={`w-12 h-12 ${textSec} opacity-30`} />
                   </div>
                   <h2 className="text-3xl font-black tracking-tight mb-4">{t('multimodal.pipeline.executing')}</h2>
                   <p className={`max-w-lg ${textSec} text-lg leading-relaxed font-medium`}>
                     {t('multimodal.pipeline.desc', 'Estás en el paso {step} ({title}). En el motor de producción real, aquí se ensamblarían los activos de imagen, voz y video bajo la batuta del guion maestro.')
                       .replace('{step}', step.toString())
                       .replace('{title}', steps.find(s => s.id === step)?.title || '')}
                   </p>
                   <div className="pt-10 flex space-x-4">
                     <button onClick={() => setStep(1)} className={`px-8 py-3 rounded-2xl border ${borderCol} ${bgSurface} font-bold text-sm hover:border-[#7C5CFF] transition-all`}>
                       {t('multimodal.pipeline.back_btn')}
                     </button>
                     <button onClick={() => setStep(prev => Math.min(5, prev + 1))} className={`px-8 py-3 rounded-2xl bg-[#7C5CFF] text-white font-bold text-sm shadow-xl shadow-[#7C5CFF]/20 hover:scale-105 transition-all`}>
                       {t('multimodal.pipeline.continue_btn')}
                     </button>
                   </div>
                </motion.div>
              )}
            </AnimatePresence>
         </div>
      </div>
      
      {/* Right Sidebar - Recent History */}
      {activeBrand && assets && assets.length > 0 && (
         <aside className={`w-[320px] flex-shrink-0 border-l ${borderCol} ${bgMain} p-8 hidden lg:flex flex-col shrink-0`}>
             <h3 className={`text-[10px] font-black uppercase tracking-[0.2em] opacity-40 mb-8 flex items-center`}>
               <History className="w-4 h-4 mr-2 text-[#7C5CFF]" />
               {t('multimodal.history.title')}
             </h3>
             <div className="flex-1 overflow-y-auto custom-scrollbar space-y-6 pr-1">
                {assets.filter(a => a.module === 'multimodal').slice(-8).reverse().map(asset => (
                   <motion.div 
                    layoutId={asset.id}
                    key={asset.id} 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`group relative p-6 rounded-[32px] ${bgSurface} border ${borderCol} hover:border-[#7C5CFF]/40 shadow-sm hover:shadow-2xl transition-all cursor-pointer`}
                   >
                      <div className="w-12 h-12 rounded-xl bg-[#7C5CFF]/10 flex items-center justify-center text-[#7C5CFF] mb-4 group-hover:scale-110 transition-transform">
                        <Layers className="w-6 h-6" />
                      </div>
                      <p className="text-xs font-bold leading-relaxed mb-1 truncate">{asset.prompt}</p>
                      <p className={`text-[11px] ${textSec} line-clamp-2 italic`}>"{t('multimodal.history.completed')}"</p>
                      <div className="mt-4 flex items-center justify-between">
                        <span className="text-[10px] font-black opacity-30 uppercase tracking-widest">Mastered</span>
                        <div className="flex -space-x-1.5">
                          {[1,2,3].map(i => <div key={i} className={`w-5 h-5 rounded-full border-2 border-white dark:border-[#1C1C1F] bg-current opacity-20`} />)}
                        </div>
                      </div>
                   </motion.div>
                ))}
             </div>
         </aside>
      )}
    </div>
  );
};
