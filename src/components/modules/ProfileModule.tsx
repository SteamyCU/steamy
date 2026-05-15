import React, { useState } from 'react';
import { User, Mail, CreditCard, Bell, Shield, Key, Zap, CheckCircle2, AlertCircle, LogOut, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { useLanguage } from '../../lib/i18n';

interface ProfileModuleProps {
  theme: 'dark' | 'light';
  onUpgradeClick?: () => void;
}

export const ProfileModule: React.FC<ProfileModuleProps> = ({ theme, onUpgradeClick }) => {
  const { t, language, setLanguage } = useLanguage();
  const [activeTab, setActiveTab] = useState<'general' | 'plan' | 'notifications' | 'security'>('general');

  const textMain = theme === 'dark' ? 'text-[#F5F5F7]' : 'text-[#09090B]';
  const textSec = theme === 'dark' ? 'text-[#8A8A90]' : 'text-[#6E6E76]';
  const borderCol = theme === 'dark' ? 'border-[#26262A]' : 'border-[#E5E5E7]';
  const bgCard = theme === 'dark' ? 'bg-[#141416]' : 'bg-white';
  const bgHover = theme === 'dark' ? 'hover:bg-[#26262A]' : 'hover:bg-[#F4F4F5]';

  return (
    <div className="flex-1 overflow-y-auto p-8 lg:p-12">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto flex flex-col gap-8">
        
        {/* Header del perfil */}
        <div>
          <h2 className={`text-2xl font-bold tracking-tight ${textMain}`}>{t('profile.title', 'Mi Perfil')}</h2>
          <p className={`text-sm mt-1 ${textSec}`}>{t('profile.subtitle', 'Administra tu cuenta y preferencias')}</p>
        </div>

        <nav className="flex items-center space-x-2 border-b border-[#E5E5E7] dark:border-[#26262A] pb-px overflow-x-auto hide-scrollbar">
          {[
            { id: 'general', icon: User, label: t('profile.tab.general', 'General') },
            { id: 'plan', icon: Zap, label: t('profile.tab.plan', 'Plan y Uso') },
            { id: 'notifications', icon: Bell, label: t('profile.tab.notifications', 'Notificaciones') },
            { id: 'security', icon: Shield, label: t('profile.tab.security', 'Seguridad') },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-4 py-3 border-b-2 text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === tab.id 
                  ? 'border-[#7C5CFF] text-[#7C5CFF]' 
                  : `border-transparent text-[#8A8A90] hover:text-[#09090B] dark:hover:text-[#F5F5F7]`
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>

        {/* Contenido principal */}
        <div className="w-full max-w-3xl">
          {activeTab === 'general' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              {/* Avatar section */}
              <div className={`p-6 rounded-2xl border ${borderCol} ${bgCard} flex items-center space-x-6`}>
                <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 border-4 border-white dark:border-[#141416] shadow-lg flex-shrink-0" />
                <div className="flex-1 space-y-3">
                  <div>
                    <h3 className={`text-lg font-semibold ${textMain}`}>{t('profile.avatar.title')}</h3>
                    <p className={`text-sm ${textSec}`}>{t('profile.avatar.desc')}</p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <button className="px-4 py-2 bg-[#7C5CFF] text-white rounded-lg text-sm font-semibold shadow-md shadow-[#7C5CFF]/20 hover:bg-[#6D4EF2] transition-colors">
                      {t('profile.avatar.upload')}
                    </button>
                    <button className={`px-4 py-2 bg-transparent border ${borderCol} rounded-lg text-sm font-semibold hover:bg-black/5 dark:hover:bg-white/5 transition-colors`}>
                      {t('profile.avatar.delete')}
                    </button>
                  </div>
                </div>
              </div>

              {/* Info personal */}
              <div className={`p-6 rounded-2xl border ${borderCol} ${bgCard} space-y-6`}>
                <h3 className={`text-lg font-semibold ${textMain}`}>{t('profile.info.title')}</h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className={`text-xs font-bold uppercase tracking-wide ${textSec}`}>{t('profile.info.username')}</label>
                    <input 
                      type="text" 
                      defaultValue="CreatorPro2026"
                      className={`w-full px-4 py-2.5 rounded-lg border ${borderCol} bg-transparent outline-none focus:border-[#7C5CFF] transition-colors`}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={`text-xs font-bold uppercase tracking-wide ${textSec}`}>{t('profile.info.email')}</label>
                    <input 
                      type="email" 
                      defaultValue="gaosvbc@gmail.com"
                      className={`w-full px-4 py-2.5 rounded-lg border ${borderCol} bg-transparent outline-none focus:border-[#7C5CFF] transition-colors`}
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className={`text-xs font-bold uppercase tracking-wide ${textSec}`}>{t('profile.info.bio')}</label>
                  <textarea 
                    rows={3} 
                    className={`w-full px-4 py-2.5 rounded-lg border ${borderCol} bg-transparent outline-none focus:border-[#7C5CFF] transition-colors resize-none`}
                    placeholder={t('profile.info.bio_placeholder')}
                  ></textarea>
                </div>

                <div className="pt-4 flex justify-end">
                  <button className="px-6 py-2.5 bg-[#7C5CFF] text-white rounded-xl text-sm font-bold shadow-lg shadow-[#7C5CFF]/20 hover:bg-[#6D4EF2] transition-colors">
                    {t('profile.info.save')}
                  </button>
                </div>
              </div>

              {/* Preferencias */}
              <div className={`p-6 rounded-2xl border ${borderCol} ${bgCard} space-y-6`}>
                <h3 className={`text-lg font-semibold ${textMain}`}>{t('profile.preferences', 'Preferencias')}</h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className={`text-xs font-bold uppercase tracking-wide ${textSec}`}>{t('profile.language', 'Idioma de la interfaz')}</label>
                    <div className="relative">
                      <select 
                        value={language}
                        onChange={(e) => setLanguage(e.target.value as any)}
                        className={`w-full px-4 py-2.5 rounded-lg border ${borderCol} bg-transparent outline-none focus:border-[#7C5CFF] transition-colors appearance-none cursor-pointer text-sm`}
                      >
                        <option value="es" className={theme === 'dark' ? 'bg-[#141416]' : 'bg-white'}>Español</option>
                        <option value="en" className={theme === 'dark' ? 'bg-[#141416]' : 'bg-white'}>English</option>
                        <option value="fr" className={theme === 'dark' ? 'bg-[#141416]' : 'bg-white'}>Français</option>
                        <option value="pt" className={theme === 'dark' ? 'bg-[#141416]' : 'bg-white'}>Português</option>
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none">
                        <svg className={`w-4 h-4 ${textSec}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'plan' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              {/* Plan actual */}
              <div className="p-1 rounded-2xl bg-gradient-to-br from-[#7C5CFF]/30 to-[#6D4EF2]/10">
                <div className={`p-6 rounded-2xl ${bgCard} space-y-6 h-full border border-white/5`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className={`text-xl font-bold ${textMain} flex items-center space-x-2`}>
                        <span>{t('profile.starter_plan')}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#7C5CFF]/10 text-[#7C5CFF] uppercase tracking-wider">{t('profile.plan.active')}</span>
                      </h3>
                      <p className={`text-sm ${textSec} mt-1`}>{t('profile.plan.starter_desc')}</p>
                    </div>
                    <div className="text-right">
                      <span className={`text-3xl font-black ${textMain}`}>$15</span>
                      <span className={`text-sm ${textSec}`}>/mes</span>
                    </div>
                  </div>

                  <div className={`grid grid-cols-2 gap-6 pt-6 border-t ${borderCol}`}>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className={textSec}>{t('profile.plan.brands')}</span>
                        <span className={`font-semibold ${textMain}`}>2 / 5</span>
                      </div>
                      <div className="w-full h-2 bg-black/5 dark:bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-[#7C5CFF] rounded-full" style={{ width: '40%' }} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className={textSec}>{t('profile.plan.tokens')}</span>
                        <span className={`font-semibold ${textMain}`}>120 / 500</span>
                      </div>
                      <div className="w-full h-2 bg-black/5 dark:bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-[#7C5CFF] rounded-full" style={{ width: '24%' }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Planes Disponibles via Modal */}
              <div className={`p-8 rounded-3xl border border-[#7C5CFF]/30 bg-gradient-to-r from-[#7C5CFF]/10 to-transparent flex flex-col sm:flex-row items-center justify-between gap-6`}>
                <div>
                   <h3 className={`text-xl font-bold ${textMain} mb-2 flex items-center gap-2`}><Sparkles className="w-5 h-5 text-[#7C5CFF]" /> {t('profile.plan.upgrade_title')}</h3>
                   <p className={`text-sm ${textSec}`}>{t('profile.plan.upgrade_desc')}</p>
                </div>
                <button 
                  onClick={() => onUpgradeClick && onUpgradeClick()}
                  className={`px-8 py-3 bg-[#7C5CFF] text-white rounded-xl text-sm font-bold hover:bg-[#6D4EF2] shadow-lg shadow-[#7C5CFF]/30 transition-all hover:scale-105 active:scale-95 whitespace-nowrap`}
                >
                  {t('profile.plan.view_plans')}
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === 'notifications' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`p-6 rounded-2xl border ${borderCol} ${bgCard} space-y-6`}>
              <h3 className={`text-lg font-semibold ${textMain}`}>{t('profile.notif.title')}</h3>
              <p className={`text-sm ${textSec} mb-6`}>{t('profile.notif.desc')}</p>
              
              <div className="space-y-4">
                {[
                  { title: t('profile.notif.news.title'), desc: t('profile.notif.news.desc'), active: true },
                  { title: t('profile.notif.limits.title'), desc: t('profile.notif.limits.desc'), active: true },
                  { title: t('profile.notif.tips.title'), desc: t('profile.notif.tips.desc'), active: false },
                  { title: t('profile.notif.account.title'), desc: t('profile.notif.account.desc'), active: true },
                ].map((item, idx) => (
                  <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                    <div>
                      <h4 className={`text-sm font-bold ${textMain}`}>{item.title}</h4>
                      <p className={`text-xs ${textSec} mt-0.5`}>{item.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" defaultChecked={item.active} />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none dark:bg-gray-700 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-[#7C5CFF]"></div>
                    </label>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'security' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              <div className={`p-6 rounded-2xl border ${borderCol} ${bgCard} space-y-6`}>
                <h3 className={`text-lg font-semibold ${textMain}`}>{t('profile.security.title')}</h3>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className={`text-xs font-bold uppercase tracking-wide ${textSec}`}>{t('profile.security.current_pass')}</label>
                    <input type="password" placeholder="••••••••" className={`w-full px-4 py-2.5 rounded-lg border ${borderCol} bg-transparent outline-none focus:border-[#7C5CFF] transition-colors`} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                       <label className={`text-xs font-bold uppercase tracking-wide ${textSec}`}>{t('profile.security.new_pass')}</label>
                       <input type="password" placeholder="••••••••" className={`w-full px-4 py-2.5 rounded-lg border ${borderCol} bg-transparent outline-none focus:border-[#7C5CFF] transition-colors`} />
                    </div>
                    <div className="space-y-2">
                       <label className={`text-xs font-bold uppercase tracking-wide ${textSec}`}>{t('profile.security.confirm_pass')}</label>
                       <input type="password" placeholder="••••••••" className={`w-full px-4 py-2.5 rounded-lg border ${borderCol} bg-transparent outline-none focus:border-[#7C5CFF] transition-colors`} />
                    </div>
                  </div>
                  <div className="pt-2">
                    <button className="px-6 py-2.5 bg-[#26262A] dark:bg-white text-white dark:text-black rounded-xl text-sm font-bold shadow-lg hover:scale-105 transition-transform">
                      {t('profile.security.update_btn')}
                    </button>
                  </div>
                </div>
              </div>

              {/* Autenticación en 2 pasos */}
              <div className={`p-6 rounded-2xl border ${borderCol} ${bgCard} flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4`}>
                <div>
                  <h3 className={`text-base font-semibold ${textMain} flex items-center space-x-2`}>
                    <Shield className="w-5 h-5 text-emerald-500" />
                    <span>{t('profile.security.2fa_title')}</span>
                  </h3>
                  <p className={`text-sm ${textSec} mt-1`}>{t('profile.security.2fa_desc')}</p>
                </div>
                <button className={`px-4 py-2 bg-transparent border ${borderCol} rounded-xl text-sm font-bold hover:bg-black/5 dark:hover:bg-white/5 transition-colors whitespace-nowrap`}>
                  {t('profile.security.2fa_btn')}
                </button>
              </div>

              {/* Cierre de sesion en todos dispositivos */}
              <div className={`p-6 rounded-2xl border border-red-500/20 bg-red-500/5`}>
                <h3 className={`text-base font-semibold text-red-600 dark:text-red-400`}>{t('profile.security.logout_all_title')}</h3>
                <p className={`text-sm text-red-600/70 dark:text-red-400/70 mt-1 mb-4`}>{t('profile.security.logout_all_desc')}</p>
                <button className="flex items-center space-x-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 rounded-lg text-sm font-bold transition-colors">
                  <LogOut className="w-4 h-4" />
                  <span>{t('profile.security.logout_all_btn')}</span>
                </button>
              </div>

            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
