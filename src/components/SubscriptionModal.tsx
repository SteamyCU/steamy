import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CheckCircle2, Sparkles, Zap } from 'lucide-react';
import { useLanguage } from '../lib/i18n';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: 'dark' | 'light';
}

export function SubscriptionModal({ isOpen, onClose, theme }: SubscriptionModalProps) {
  const { t } = useLanguage();
  const [isAnnual, setIsAnnual] = React.useState(false);

  const bgMain = theme === 'dark' ? 'bg-[#0A0A0B]' : 'bg-[#F4F4F5]';
  const bgCard = theme === 'dark' ? 'bg-[#141416]' : 'bg-white';
  const textMain = theme === 'dark' ? 'text-[#F5F5F7]' : 'text-[#09090B]';
  const textSec = theme === 'dark' ? 'text-[#8A8A90]' : 'text-[#6E6E76]';
  const borderCol = theme === 'dark' ? 'border-[#26262A]' : 'border-[#E5E5E7]';

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className={`relative w-full max-w-6xl ${bgMain} border ${borderCol} rounded-3xl shadow-2xl overflow-hidden my-auto`}
        >
          {/* Header */}
          <div className="relative p-8 md:p-12 text-center border-b border-[#7C5CFF]/20 bg-gradient-to-br from-[#7C5CFF]/10 via-transparent to-transparent">
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 p-2 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
            >
              <X className={`w-5 h-5 ${textMain}`} />
            </button>
            <div className="inline-flex items-center justify-center p-3 bg-[#7C5CFF]/20 rounded-2xl mb-6">
               <Sparkles className="w-8 h-8 text-[#7C5CFF]" />
            </div>
            <h2 className={`text-4xl md:text-5xl font-black ${textMain} tracking-tight mb-4`}>{t('pricing.title')}</h2>
            <p className={`text-lg ${textSec} max-w-2xl mx-auto`}>
              {t('pricing.subtitle')}
            </p>
            
            <div className="mt-8 inline-flex bg-black/5 dark:bg-white/5 p-1 rounded-xl items-center text-sm font-medium">
               <button 
                 onClick={() => setIsAnnual(false)}
                 className={`px-8 py-2.5 rounded-lg transition-all ${!isAnnual ? 'bg-white dark:bg-[#1A1A1E] shadow-sm text-current' : textSec + ' hover:text-current'}`}
               >
                 {t('pricing.monthly')}
               </button>
               <button 
                 onClick={() => setIsAnnual(true)}
                 className={`px-8 py-2.5 rounded-lg transition-all flex items-center gap-2 ${isAnnual ? 'bg-white dark:bg-[#1A1A1E] shadow-sm text-current' : textSec + ' hover:text-current'}`}
               >
                 {t('pricing.annual')} <span className="text-[#7C5CFF] font-bold">{t('pricing.discount')}</span>
               </button>
            </div>
          </div>

          {/* Pricing Grid */}
          <div className={`p-8 md:p-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 bg-gradient-to-b from-transparent to-black/5 dark:to-white/5`}>
            {/* Starter Plan */}
            <div className={`p-8 rounded-3xl border ${borderCol} ${bgCard} flex flex-col hover:border-[#7C5CFF]/30 transition-colors shadow-sm`}>
               <div className="mb-6">
                 <h4 className={`text-xl font-bold ${textMain} mb-2`}>Starter</h4>
                 <p className={`text-sm ${textSec} mb-4 min-h-[40px]`}>{t('pricing.plan.starter.desc')}</p>
                 <div className="flex items-baseline gap-1">
                    <span className={`text-4xl font-black ${textMain}`}>${isAnnual ? '12' : '15'}</span>
                    <span className={`text-sm tracking-tight ${textSec}`}>/{t('common.month')}</span>
                 </div>
                 {isAnnual && <p className="text-xs text-emerald-500 font-medium mt-1">{t('pricing.billed_annually', 'Facturado {amount} anualmente').replace('{amount', '$144')}</p>}
               </div>
               <button className={`w-full py-3 mb-8 bg-transparent border border-[#7C5CFF] text-[#7C5CFF] rounded-xl text-sm font-bold hover:bg-[#7C5CFF]/10 transition-colors`}>
                  {t('pricing.current_plan')}
               </button>
               <ul className="space-y-4 mb-8 flex-1">
                 {[
                   <React.Fragment key="s1">{t('pricing.feature.starter.1', 'Gestión de hasta 5 marcas')}</React.Fragment>,
                   <React.Fragment key="s2">{t('pricing.feature.starter.2', '500 Tokens IA mensuales')}</React.Fragment>,
                   t('pricing.feature.starter.3'),
                   t('pricing.feature.starter.4'),
                   t('pricing.feature.starter.5'),
                   t('pricing.feature.starter.6')
                 ].map((l, i) => (
                   <li key={i} className="flex items-start text-sm">
                     <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-3 shrink-0" />
                     <span className={textMain}>{l}</span>
                   </li>
                 ))}
               </ul>
            </div>

            {/* Pro Plan */}
            <div className={`relative p-8 rounded-3xl border ${borderCol} ${bgCard} flex flex-col hover:border-[#7C5CFF]/30 transition-colors shadow-sm`}>
               <div className="mb-6">
                 <h4 className={`text-xl font-bold ${textMain} mb-2`}>Pro</h4>
                 <p className={`text-sm ${textSec} mb-4 min-h-[40px]`}>{t('pricing.plan.pro.desc')}</p>
                 <div className="flex items-baseline gap-1">
                    <span className={`text-4xl font-black ${textMain}`}>${isAnnual ? '23' : '29'}</span>
                    <span className={`text-sm tracking-tight ${textSec}`}>/{t('common.month')}</span>
                 </div>
                 {isAnnual && <p className="text-xs text-emerald-500 font-medium mt-1">{t('pricing.billed_annually').replace('{amount}', '$276')}</p>}
               </div>
               <button className={`w-full py-3 mb-8 bg-[#7C5CFF]/10 text-[#7C5CFF] font-bold rounded-xl text-sm hover:bg-[#7C5CFF]/20 transition-colors`}>
                  {t('pricing.choose_plan').replace('{plan}', 'Pro')}
               </button>
               <ul className="space-y-4 mb-8 flex-1">
                 {[
                   <React.Fragment key="p1">{t('pricing.feature.pro.1')}</React.Fragment>,
                   <React.Fragment key="p2">{t('pricing.feature.pro.2')}</React.Fragment>,
                   t('pricing.feature.pro.3'),
                   t('pricing.feature.pro.4'),
                   t('pricing.feature.pro.5'),
                   t('pricing.feature.pro.6')
                 ].map((l, i) => (
                   <li key={i} className="flex items-start text-sm">
                     <CheckCircle2 className="w-5 h-5 text-[#7C5CFF] mr-3 shrink-0" />
                     <span className={textMain}>{l}</span>
                   </li>
                 ))}
               </ul>
            </div>

            {/* Advanced Plan */}
            <div className={`relative p-8 rounded-3xl border-2 border-[#7C5CFF] bg-gradient-to-b from-white to-[#F9F8FF] dark:from-[#141416] dark:to-[#1A1A24] flex flex-col shadow-2xl shadow-[#7C5CFF]/20 overflow-hidden transform md:scale-105 z-10`}>
               <div className="absolute top-0 right-0 py-2 px-6 bg-[#7C5CFF] text-white text-[11px] font-bold uppercase tracking-widest rounded-bl-2xl flex items-center gap-1 shadow-md">
                 <Zap className="w-3 h-3" /> {t('pricing.recommended')}
               </div>
               <div className="mb-6 mt-2">
                 <h4 className={`text-xl font-bold ${textMain} mb-2 flex items-center gap-2`}>Advanced</h4>
                 <p className={`text-sm ${textSec} mb-4 min-h-[40px]`}>{t('pricing.plan.advanced.desc')}</p>
                 <div className="flex items-baseline gap-1">
                    <span className={`text-4xl font-black ${textMain}`}>${isAnnual ? '36' : '45'}</span>
                    <span className={`text-sm tracking-tight ${textSec}`}>/{t('common.month')}</span>
                 </div>
                 {isAnnual && <p className="text-xs text-emerald-500 font-medium mt-1">{t('pricing.billed_annually').replace('{amount}', '$432')}</p>}
               </div>
               <button className={`w-full py-3 mb-8 bg-[#7C5CFF] text-white rounded-xl text-sm font-bold hover:bg-[#6D4EF2] shadow-lg shadow-[#7C5CFF]/30 transition-all hover:scale-[1.02] active:scale-[0.98]`}>
                  {t('pricing.choose_plan').replace('{plan}', 'Advanced')}
               </button>
               <p className={`text-xs font-bold uppercase tracking-wider text-[#7C5CFF] mb-4`}>{t('pricing.everything_pro')}</p>
               <ul className="space-y-4 mb-4 flex-1">
                 {[
                   <React.Fragment key="a1">{t('pricing.feature.advanced.1')}</React.Fragment>,
                   <React.Fragment key="a2">{t('pricing.feature.advanced.2')}</React.Fragment>,
                   t('pricing.feature.advanced.3'),
                   t('pricing.feature.advanced.4'),
                   t('pricing.feature.advanced.5'),
                   t('pricing.feature.advanced.6')
                 ].map((l, i) => (
                   <li key={i} className="flex items-start text-sm">
                     <CheckCircle2 className="w-5 h-5 text-[#7C5CFF] mr-3 shrink-0" />
                     <span className={textMain}>{l}</span>
                   </li>
                 ))}
               </ul>
            </div>

            {/* Custom Plan */}
            <div className={`p-8 rounded-3xl border border-dashed ${borderCol} ${bgCard} flex flex-col hover:border-black/30 dark:hover:border-white/30 transition-colors shadow-sm`}>
               <div className="mb-6">
                 <h4 className={`text-xl font-bold ${textMain} mb-2`}>{t('pricing.enterprise_custom')}</h4>
                 <p className={`text-sm ${textSec} mb-4 min-h-[40px]`}>{t('pricing.plan.enterprise.desc')}</p>
                 <div className="flex items-baseline gap-1 mt-2">
                    <span className={`text-3xl font-black ${textMain}`}>{t('pricing.custom_price')}</span>
                 </div>
                 {isAnnual && <p className="text-xs text-transparent select-none mt-1">Spacer</p>}
               </div>
               <button className={`w-full py-3 mb-8 bg-black dark:bg-white text-white dark:text-black rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-opacity`}>
                  {t('pricing.contact_sales')}
               </button>
               <p className={`text-xs font-bold uppercase tracking-wider ${textSec} mb-4`}>{t('pricing.exclusive_perks')}</p>
               <ul className="space-y-4 flex-1">
                 {[
                   t('pricing.feature.enterprise.1'),
                   t('pricing.feature.enterprise.2'),
                   t('pricing.feature.enterprise.3'),
                   t('pricing.feature.enterprise.4'),
                   t('pricing.feature.enterprise.5'),
                   t('pricing.feature.enterprise.6')
                 ].map((l, i) => (
                   <li key={i} className="flex items-start text-sm opacity-80">
                     <CheckCircle2 className="w-5 h-5 text-gray-400 dark:text-gray-500 mr-3 shrink-0" />
                     <span className={textMain}>{l}</span>
                   </li>
                 ))}
               </ul>
            </div>
          </div>
          
          <div className={`p-6 border-t ${borderCol} text-center ${textSec} text-sm`}>
            {t('pricing.footer')}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
