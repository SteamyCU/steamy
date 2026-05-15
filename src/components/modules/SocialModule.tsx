import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Calendar as CalendarIcon, Clock, Share2, Facebook, Twitter, Linkedin, Instagram, Video, Send, Loader2, CheckCircle2, Globe, Rss, Play, MessageCircle, BarChart, AtSign, Briefcase, User, MapPin, Hash, Plus, X, Cloud, Pin, Users, CalendarDays, TrendingUp, Filter } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart as RechartsBarChart, Bar, Legend, PieChart, Pie, Cell } from 'recharts';
import { Brand } from '../../types';
import { SocialConnectionCard, SocialNetworkItem } from './SocialConnectionCard';
import { SocialCalendar } from './SocialCalendar';
import { GoogleGenAIProxy } from "../../lib/geminiClient";
import { useLanguage } from '../../lib/i18n';

interface SocialModuleProps {
  theme: 'dark' | 'light';
  brands: Brand[];
  activeBrand?: Brand;
}

interface SocialPost {
  id: string;
  network: 'facebook' | 'twitter' | 'linkedin' | 'instagram' | 'tiktok';
  content: string;
  mediaUrl?: string;
  scheduledTime: Date;
  status: 'draft' | 'scheduled' | 'published';
  author: string;
}

export const SocialModule: React.FC<SocialModuleProps> = ({ theme, brands, activeBrand }) => {
  const { t } = useLanguage();
  const [selectedBrandId, setSelectedBrandId] = useState<string>(activeBrand?.id || brands[0]?.id || '');
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [autoSchedule, setAutoSchedule] = useState(false);
  const [generatedPosts, setGeneratedPosts] = useState<SocialPost[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'calendar' | 'connections' | 'analytics'>('dashboard');
  
  // Analytics sub-tabs
  const [analyticsTab, setAnalyticsTab] = useState<'resumen' | 'comunidad' | 'demografia'>('resumen');
  const [dateRange, setDateRange] = useState('social.analytics.range.last_30_days');
  
  const [insights, setInsights] = useState<any[]>([]);
  const [isLoadingInsights, setIsLoadingInsights] = useState(false);
  
  // Mock Connections State
  const [connections, setConnections] = useState<SocialNetworkItem[]>([
    { id: 'web', name: 'Web', icon: Globe, brandColor: '#7888F0', bgColor: 'bg-[#7888F0]', textColor: 'text-white', iconColor: 'text-[#7888F0]', description: 'Conectar una página web', connected: false },
    { id: 'blog', name: 'Blog', icon: Rss, brandColor: '#91B8B3', bgColor: 'bg-[#91B8B3]', textColor: 'text-white', iconColor: 'text-gray-400', description: 'Conectar un blog', connected: false },
    { id: 'facebook', name: 'Facebook', icon: Facebook, brandColor: '#1877F2', bgColor: 'bg-[#1877F2]', textColor: 'text-white', iconColor: 'text-blue-600', description: 'Conectar una página', connected: false },
    { id: 'instagram', name: 'Instagram', icon: Instagram, brandColor: '#E1306C', bgColor: 'bg-[#E1306C]', textColor: 'text-white', iconColor: 'text-pink-600', description: 'Conectar un perfil', connected: true, username: 'gaosreformas', avatarText: 'GAO' },
    { id: 'threads', name: 'Threads', icon: AtSign, brandColor: '#000000', bgColor: 'bg-black dark:bg-[#1A1A1E]', textColor: 'text-white', iconColor: 'text-current',  description: 'Conectar cuenta', connected: false },
    { id: 'twitter', name: 'X', icon: Twitter, brandColor: '#000000', bgColor: 'bg-[#FFF5D1] dark:bg-[#2A2410]', textColor: 'text-[#85660D] dark:text-[#E0C56E]', iconColor: 'text-current', description: 'Conectar cuenta', connected: false },
    { id: 'bluesky', name: 'Bluesky', icon: Cloud, brandColor: '#1185FE', bgColor: 'bg-[#1185FE]', textColor: 'text-white', iconColor: 'text-blue-500', description: 'Conectar cuenta', connected: false },
    { id: 'linkedin', name: 'LinkedIn', icon: Linkedin, brandColor: '#0A66C2', bgColor: 'bg-[#0A66C2]', textColor: 'text-white', iconColor: 'text-blue-700', description: 'Conectar cuenta 15 días gratis', connected: false },
    { id: 'pinterest', name: 'Pinterest', icon: Pin, brandColor: '#E60023', bgColor: 'bg-[#E60023]', textColor: 'text-white', iconColor: 'text-red-600', description: 'Conectar cuenta', connected: true, username: 'gaosvbc', avatarText: 'P', accountType: 'Cuenta de empresa' },
    { id: 'tiktok_personal', name: 'TikTok (Personal)', icon: Video, brandColor: '#000000', bgColor: 'bg-black dark:bg-[#1A1A1E]', textColor: 'text-white', iconColor: 'text-current', description: 'Conectar cuenta personal', connected: false },
    { id: 'tiktok_business', name: 'TikTok (Business)', icon: Video, brandColor: '#000000', bgColor: 'bg-black dark:bg-[#1A1A1E]', textColor: 'text-white', iconColor: 'text-current', description: 'Conectar cuenta de empresa', connected: true, username: 'gaosreformas', avatarText: 'TK' },
    { id: 'gmb', name: 'Google Business', icon: MapPin, brandColor: '#4285F4', bgColor: 'bg-[#4285F4]', textColor: 'text-white', iconColor: 'text-blue-500', description: 'Conectar perfil', connected: true, username: "Reformas GAO'S VBC", avatarText: 'G' },
    { id: 'youtube', name: 'YouTube', icon: Play, brandColor: '#FF0000', bgColor: 'bg-[#FF0000]', textColor: 'text-white', iconColor: 'text-red-600', description: 'Conectar un canal', connected: false },
  ]);

  const toggleConnection = (id: string, connected: boolean) => {
    setConnections(prev => prev.map(c => c.id === id ? { ...c, connected } : c));
  };


  const fetchInsights = async () => {
    if (!selectedBrand) return;
    setIsLoadingInsights(true);
    // Simulating background worker offloading for heavy metrics processing
    // This avoids blocking the main thread for optimal UX
    try {
      const { generateSmartInsights } = await import('../../services/socialIntegrationService');
      const data = await generateSmartInsights(selectedBrand.name, dateRange);
      setInsights(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingInsights(false);
    }
  };

  React.useEffect(() => {
    if (activeTab === 'analytics') {
      fetchInsights();
    }
  }, [activeTab, analyticsTab, selectedBrandId]);

  const bgMain = theme === 'dark' ? 'bg-[#0A0A0B]' : 'bg-[#F4F4F5]';
  const bgCard = theme === 'dark' ? 'bg-[#141416]' : 'bg-white';
  const borderCol = theme === 'dark' ? 'border-[#26262A]' : 'border-[#E5E5E7]';
  const textMain = theme === 'dark' ? 'text-[#F5F5F7]' : 'text-[#09090B]';
  const textSec = theme === 'dark' ? 'text-[#8A8A90]' : 'text-[#6E6E76]';

  const selectedBrand = brands.find(b => b.id === selectedBrandId);

  const getNetworkIcon = (network: string) => {
    switch (network) {
      case 'facebook': return <Facebook className="w-4 h-4 text-blue-600" />;
      case 'twitter': return <Twitter className="w-4 h-4 text-sky-500" />;
      case 'linkedin': return <Linkedin className="w-4 h-4 text-blue-700" />;
      case 'instagram': return <Instagram className="w-4 h-4 text-pink-600" />;
      case 'tiktok': return <Video className="w-4 h-4 text-black dark:text-white" />;
      default: return <Share2 className="w-4 h-4" />;
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim() || !selectedBrand) return;
    
    setIsGenerating(true);
    
    try {
      const ai = new GoogleGenAIProxy();
      const systemPrompt = `Eres un experto Social Media Manager. El usuario quiere generar posts para sus redes sociales basándose en el siguiente prompt: "${prompt}".
La marca es: ${selectedBrand.name} (${selectedBrand.industry}).
Audiencia: ${selectedBrand.audience}.
Tono sugerido: ${selectedBrand.styleGuide || 'Profesional y atractivo'}.

Debes devolver un JSON con un array de objetos, cada uno representando un post para una red social distinta (linkedin, twitter, instagram, facebook). Genera 2-3 opciones en total.
Formato requerido EXACTO (solo el JSON de un string):
[
  {
    "network": "twitter",
    "content": "string (contenido corto con hashtags)"
  }
]
`;

      const res = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: systemPrompt,
        config: {
          responseMimeType: 'application/json'
        }
      });

      const responseText = res.text();
      let cleanJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      const generatedData = JSON.parse(cleanJson);

      const newPosts: SocialPost[] = generatedData.map((data: any, index: number) => ({
        id: Date.now().toString() + index,
        network: data.network,
        content: data.content,
        status: autoSchedule ? 'scheduled' : 'draft',
        scheduledTime: autoSchedule ? new Date(Date.now() + 86400000 * (index + 1)) : undefined,
        author: 'Gemini AI',
      }));

      setGeneratedPosts(prev => [...newPosts, ...prev]);
      setPrompt('');
    } catch (e: any) {
      alert(t('social.dashboard.error_generating') + e.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const schedulePost = (id: string) => {
    setGeneratedPosts(prev => prev.map(p => p.id === id ? { ...p, status: 'scheduled' } : p));
  };

  const handleDropPost = (postId: string, newDate: Date) => {
    setGeneratedPosts(prev => prev.map(p => 
      p.id === postId ? { ...p, scheduledTime: newDate, status: 'scheduled' as const } : p
    ));
  };

  return (
    <div className={`flex-1 flex flex-col h-full bg-[#0A0A0B] ${theme === 'dark' ? 'text-[#F5F5F7]' : 'text-[#09090B] bg-[#F4F4F5]'}`}>
      {/* Header */}
      <header className={`shrink-0 flex items-center justify-between p-6 border-b ${borderCol} ${bgCard}`}>
        <div className="flex items-center space-x-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#7C5CFF]/20 to-blue-500/20 flex items-center justify-center border border-[#7C5CFF]/30">
            <Share2 className="w-5 h-5 text-[#7C5CFF]" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">{t('social.planner.title')}</h1>
            <p className={`text-sm ${textSec}`}>{t('social.planner.subtitle')}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className={`flex bg-black/5 dark:bg-white/5 p-1 rounded-lg`}>
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${activeTab === 'dashboard' ? 'bg-white dark:bg-[#1A1A1E] shadow-sm' : textSec + ' hover:text-current'}`}
            >
              {t('social.nav.dashboard')}
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${activeTab === 'calendar' ? 'bg-white dark:bg-[#1A1A1E] shadow-sm' : textSec + ' hover:text-current'}`}
            >
              {t('social.nav.calendar')}
            </button>
            <button
              onClick={() => setActiveTab('connections')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${activeTab === 'connections' ? 'bg-white dark:bg-[#1A1A1E] shadow-sm' : textSec + ' hover:text-current'}`}
            >
              {t('social.nav.connections')}
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${activeTab === 'analytics' ? 'bg-white dark:bg-[#1A1A1E] shadow-sm' : textSec + ' hover:text-current'}`}
            >
              {t('social.nav.insights')}
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-6xl mx-auto space-y-6">
          
          {activeTab === 'dashboard' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Creator & Drafts (Left - 7 columns) */}
              <div className="lg:col-span-7 space-y-6">
                <div className={`p-6 rounded-2xl ${bgCard} border ${borderCol} shadow-sm`}>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold flex items-center"><Sparkles className="w-5 h-5 text-[#7C5CFF] mr-2" /> {t('social.dashboard.ai_editor')}</h2>
                    {!activeBrand && (
                      <select
                        value={selectedBrandId}
                        onChange={(e) => setSelectedBrandId(e.target.value)}
                        className={`text-sm bg-black/5 dark:bg-white/5 border-none rounded-lg px-3 py-1.5 ${textMain} focus:ring-1 focus:ring-[#7C5CFF] outline-none`}
                      >
                        {brands.map(b => (
                          <option key={b.id} value={b.id} className="bg-white dark:bg-[#1A1A1E]">{b.name}</option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div className="relative">
                      <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder={t('social.dashboard.placeholder')}
                        className={`w-full min-h-[100px] p-4 pr-12 pb-12 rounded-xl ${bgMain} border ${borderCol} focus:border-[#7C5CFF] focus:ring-1 focus:ring-[#7C5CFF] outline-none transition-all resize-none text-sm`}
                      />
                      
                      <div className="absolute bottom-3 left-4 flex items-center">
                        <label className={`flex items-center space-x-2 cursor-pointer group ${textSec}`}>
                          <div className={`w-8 h-4 rounded-full transition-colors relative ${autoSchedule ? 'bg-[#7C5CFF]' : 'bg-gray-300 dark:bg-gray-600'}`}>
                            <div className={`w-3 h-3 bg-white rounded-full absolute top-0.5 transition-transform ${autoSchedule ? 'translate-x-4' : 'translate-x-0.5'}`} />
                          </div>
                          <span className={`text-xs font-medium group-hover:text-current transition-colors flex items-center`}>
                            <Clock className="w-3 h-3 mr-1" />
                            {t('social.dashboard.auto_schedule')}
                          </span>
                          <input 
                            type="checkbox" 
                            className="hidden" 
                            checked={autoSchedule}
                            onChange={(e) => setAutoSchedule(e.target.checked)}
                          />
                        </label>
                      </div>

                      <button 
                        onClick={handleGenerate}
                        disabled={!prompt.trim() || isGenerating}
                        className={`absolute bottom-3 right-3 px-4 py-1.5 rounded-lg text-sm font-bold flex items-center justify-center transition-all ${isGenerating || !prompt.trim() ? 'bg-black/10 dark:bg-white/10 text-gray-500 cursor-not-allowed' : 'bg-[#7C5CFF] text-white hover:bg-[#6D4EF2]'}`}
                      >
                        {isGenerating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                        {autoSchedule ? t('social.dashboard.schedule') : t('social.dashboard.create')}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Drafts */}
                <div className="space-y-4">
                  <h3 className={`text-sm font-bold uppercase tracking-wider ${textSec}`}>{t('social.dashboard.drafts')}</h3>
                  {generatedPosts.filter(p => p.status === 'draft').map(post => (
                    <motion.div 
                      key={post.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-5 rounded-xl ${bgCard} border ${borderCol} shadow-sm group`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          {getNetworkIcon(post.network)}
                          <span className={`text-sm font-medium capitalize`}>{post.network}</span>
                        </div>
                        <button onClick={() => schedulePost(post.id)} className="px-3 py-1 bg-black/5 hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/10 text-xs font-bold rounded-md flex items-center transition-colors">
                          <CalendarIcon className="w-3 h-3 mr-1.5" /> {t('social.dashboard.schedule')}
                        </button>
                      </div>
                      <div className={`p-0 whitespace-pre-wrap text-sm text-current cursor-text`}>
                        {post.content}
                      </div>
                    </motion.div>
                  ))}
                  {generatedPosts.filter(p => p.status === 'draft').length === 0 && (
                     <div className={`p-8 border-2 border-dashed ${borderCol} rounded-xl flex flex-col items-center justify-center text-center`}>
                       <Sparkles className={`w-6 h-6 ${textSec} mb-2 opacity-50`} />
                       <p className={`text-sm font-medium ${textMain}`}>{t('social.dashboard.no_drafts')}</p>
                     </div>
                  )}
                </div>
              </div>

              {/* Queue Timeline (Right - 5 columns) */}
              <div className="lg:col-span-5 space-y-6">
                <div className={`p-6 rounded-2xl ${bgCard} border ${borderCol} shadow-sm h-full`}>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className={`text-sm font-bold uppercase tracking-wider ${textSec} flex items-center`}>
                      <Clock className="w-4 h-4 mr-2" /> {t('social.dashboard.upcoming')}
                    </h3>
                    <div className="bg-[#7C5CFF]/10 text-[#7C5CFF] px-2 py-0.5 rounded text-xs font-bold">
                       {t('social.dashboard.scheduled_count').replace('{count}', generatedPosts.filter(p => p.status === 'scheduled').length.toString())}
                    </div>
                  </div>
                  
                  <div className="space-y-0 relative before:absolute before:inset-0 before:ml-[1.125rem] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-[#7C5CFF]/20 before:to-transparent">
                    {generatedPosts.filter(p => p.status === 'scheduled').length > 0 ? (
                      generatedPosts.filter(p => p.status === 'scheduled').map((post, idx) => (
                        <div key={post.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active mb-6">
                           <div className="flex items-center justify-center w-9 h-9 rounded-full border-4 border-white dark:border-[#141416] bg-[#7C5CFF]/10 text-[#7C5CFF] shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 relative left-0 md:left-1/2">
                             {getNetworkIcon(post.network)}
                           </div>
                           <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2rem)] p-4 rounded-xl border border-[#7C5CFF]/20 bg-[#7C5CFF]/5 shadow-sm">
                             <div className="flex items-center justify-between mb-1">
                               <span className="text-xs font-bold text-[#7C5CFF]">{t('common.tomorrow')}, 10:00 AM</span>
                             </div>
                             <p className={`text-xs line-clamp-2 ${textMain}`}>{post.content}</p>
                           </div>
                        </div>
                      ))
                    ) : (
                      <div className="pt-4 text-center">
                        <p className={`text-sm ${textSec}`}>{t('social.dashboard.no_upcoming')}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Calendar removed */}
          {activeTab === 'calendar' && (
             <SocialCalendar 
               posts={generatedPosts.filter(p => ['scheduled', 'published'].includes(p.status))} 
               drafts={generatedPosts.filter(p => p.status === 'draft')}
               theme={theme} 
               accentColor={activeBrand?.colors?.primary || '#7C5CFF'} 
               onDropPost={handleDropPost} 
             />
          )}

          {activeTab === 'connections' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">{t('social.connections.title')}</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {connections.map(conn => (
                  <SocialConnectionCard 
                    key={conn.id} 
                    network={conn} 
                    theme={theme} 
                    onToggleConnection={toggleConnection} 
                  />
                ))}
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="space-y-6">
              {/* Top controls: Date selector */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h2 className="text-xl font-bold flex items-center"><BarChart className="w-6 h-6 mr-2 text-[#7C5CFF]" /> {t('social.analytics.title')}</h2>
                
                {/* Global Date Selector */}
                <div className="flex items-center justify-end">
                  <select 
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value)}
                    className={`text-sm ${bgCard} border ${borderCol} rounded-lg px-4 py-2 ${textMain} focus:ring-1 focus:ring-[#7C5CFF] outline-none shadow-sm`}
                  >
                    <option value="social.analytics.range.today">{t('social.analytics.range.today')}</option>
                    <option value="social.analytics.range.last_week">{t('social.analytics.range.last_week')}</option>
                    <option value="social.analytics.range.last_30_days">{t('social.analytics.range.last_30_days')}</option>
                    <option value="social.analytics.range.this_month">{t('social.analytics.range.this_month')}</option>
                    <option value="social.analytics.range.last_month">{t('social.analytics.range.last_month')}</option>
                    <option value="social.analytics.range.this_year">{t('social.analytics.range.this_year')}</option>
                  </select>
                </div>
              </div>

              {/* Sub tabs: Jerarquía de lectura */}
              <div className={`flex items-center border-b ${borderCol} mb-6`}>
                <button 
                  onClick={() => setAnalyticsTab('resumen')}
                  className={`px-6 py-3 text-sm font-bold border-b-2 transition-colors ${analyticsTab === 'resumen' ? 'border-[#7C5CFF] text-[#7C5CFF]' : 'border-transparent text-gray-500 hover:text-current'}`}
                >
                  {t('social.analytics.resumen')}
                </button>
                <button 
                  onClick={() => setAnalyticsTab('comunidad')}
                  className={`px-6 py-3 text-sm font-bold border-b-2 transition-colors ${analyticsTab === 'comunidad' ? 'border-[#7C5CFF] text-[#7C5CFF]' : 'border-transparent text-gray-500 hover:text-current'}`}
                >
                  {t('social.analytics.comunidad')}
                </button>
                <button 
                  onClick={() => setAnalyticsTab('demografia')}
                  className={`px-6 py-3 text-sm font-bold border-b-2 transition-colors ${analyticsTab === 'demografia' ? 'border-[#7C5CFF] text-[#7C5CFF]' : 'border-transparent text-gray-500 hover:text-current'}`}
                >
                  {t('social.analytics.demografia')}
                </button>
              </div>

              {isLoadingInsights ? (
                <div className="flex flex-col items-center justify-center p-12 space-y-4 min-h-[300px]">
                   <Loader2 className="w-8 h-8 animate-spin text-[#7C5CFF]" />
                   <p className={`text-sm ${textSec}`}>{t('social.analytics.analyzing').replace('{tab}', t(`social.analytics.${analyticsTab}`))}</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {analyticsTab === 'resumen' && (
                    <>
                      {/* Tarjetas KPI resumen con colores pastel */}
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`p-5 rounded-2xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 shadow-sm relative overflow-hidden`}>
                          <p className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase mb-1">{t('social.analytics.impressions')}</p>
                          <div className="flex items-end justify-between">
                            <h3 className="text-2xl font-black text-blue-900 dark:text-blue-100">124.5K</h3>
                            <span className="flex items-center text-xs font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 px-2 py-0.5 rounded px-2 py-0.5"><TrendingUp className="w-3 h-3 mr-1" /> 12%</span>
                          </div>
                        </motion.div>
                        
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className={`p-5 rounded-2xl bg-purple-50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-800 shadow-sm relative overflow-hidden`}>
                          <p className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase mb-1">{t('social.analytics.engagement')}</p>
                          <div className="flex items-end justify-between">
                            <h3 className="text-2xl font-black text-purple-900 dark:text-purple-100">4.8%</h3>
                            <span className="flex items-center text-xs font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 px-2 py-0.5 rounded"><TrendingUp className="w-3 h-3 mr-1" /> 1.2%</span>
                          </div>
                        </motion.div>
                        
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className={`p-5 rounded-2xl bg-pink-50 dark:bg-pink-900/20 border border-pink-100 dark:border-pink-800 shadow-sm relative overflow-hidden`}>
                          <p className="text-xs font-bold text-pink-600 dark:text-pink-400 uppercase mb-1">{t('social.analytics.new_followers')}</p>
                          <div className="flex items-end justify-between">
                            <h3 className="text-2xl font-black text-pink-900 dark:text-pink-100">+854</h3>
                            <span className="flex items-center text-xs font-bold text-amber-600 bg-amber-100 dark:bg-amber-900/30 px-2 py-0.5 rounded"><TrendingUp className="w-3 h-3 mr-1 rotate-180" /> -2%</span>
                          </div>
                        </motion.div>
                        
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className={`p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800 shadow-sm relative overflow-hidden`}>
                          <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase mb-1">{t('social.analytics.link_clicks')}</p>
                          <div className="flex items-end justify-between">
                            <h3 className="text-2xl font-black text-emerald-900 dark:text-emerald-100">1,204</h3>
                            <span className="flex items-center text-xs font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 px-2 py-0.5 rounded"><TrendingUp className="w-3 h-3 mr-1" /> 24%</span>
                          </div>
                        </motion.div>
                      </div>

                      {/* Gráficos de evolución temporal */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className={`p-6 rounded-2xl ${bgCard} border ${borderCol} shadow-sm`}>
                           <h3 className="text-sm font-bold uppercase tracking-wider mb-4 flex items-center">{t('social.analytics.evolution')}</h3>
                           <div className="h-64">
                             <ResponsiveContainer width="100%" height="100%">
                               <AreaChart
                                 data={[
                                   { name: t('day.1'), imp: 4000 },
                                   { name: t('day.2'), imp: 3000 },
                                   { name: t('day.3'), imp: 5000 },
                                   { name: t('day.4'), imp: 4500 },
                                   { name: t('day.5'), imp: 6000 },
                                   { name: t('day.6'), imp: 8000 },
                                   { name: t('day.0'), imp: 7500 },
                                 ]}
                                 margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                               >
                                  <defs>
                                    <linearGradient id="colorImp" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4}/>
                                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                                    </linearGradient>
                                  </defs>
                                 <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#333' : '#eee'} vertical={false} />
                                 <XAxis dataKey="name" stroke={theme === 'dark' ? '#888' : '#aaa'} fontSize={12} tickLine={false} axisLine={false} />
                                 <YAxis stroke={theme === 'dark' ? '#888' : '#aaa'} fontSize={12} tickLine={false} axisLine={false} />
                                 <RechartsTooltip contentStyle={{ backgroundColor: theme === 'dark' ? '#1A1A1E' : '#fff', border: 'none', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                 <Area type="monotone" name={t('social.analytics.impressions')} dataKey="imp" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorImp)" />
                               </AreaChart>
                             </ResponsiveContainer>
                           </div>
                        </div>

                        <div className={`p-6 rounded-2xl ${bgCard} border ${borderCol} shadow-sm`}>
                           <h3 className="text-sm font-bold uppercase tracking-wider mb-4 flex items-center">{t('social.analytics.er_by_network')}</h3>
                           <div className="h-64">
                             <ResponsiveContainer width="100%" height="100%">
                               <RechartsBarChart
                                 data={[
                                   { name: 'Instagram', rate: 5.2 },
                                   { name: 'TikTok', rate: 8.4 },
                                   { name: 'LinkedIn', rate: 3.1 },
                                   { name: 'Pinterest', rate: 2.5 },
                                 ]}
                                 margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                               >
                                 <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#333' : '#eee'} vertical={false} />
                                 <XAxis dataKey="name" stroke={theme === 'dark' ? '#888' : '#aaa'} fontSize={12} tickLine={false} axisLine={false} />
                                 <YAxis stroke={theme === 'dark' ? '#888' : '#aaa'} fontSize={12} tickLine={false} axisLine={false} />
                                 <RechartsTooltip cursor={{fill: theme === 'dark' ? '#333' : '#f5f5f5'}} contentStyle={{ backgroundColor: theme === 'dark' ? '#1A1A1E' : '#fff', border: 'none', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                 <Bar name="ER (%)" dataKey="rate" fill="#7C5CFF" radius={[4, 4, 0, 0]}>
                                    {
                                      [5.2, 8.4, 3.1, 2.5].map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={index === 1 ? '#E1306C' : '#7C5CFF'} />
                                      ))
                                    }
                                 </Bar>
                               </RechartsBarChart>
                             </ResponsiveContainer>
                           </div>
                        </div>
                      </div>

                      {/* Tablas detalladas */}
                      <div className={`p-6 rounded-2xl ${bgCard} border ${borderCol} shadow-sm overflow-hidden`}>
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-sm font-bold uppercase tracking-wider">{t('social.analytics.recent_reels')}</h3>
                          <button className="text-xs font-medium text-[#7C5CFF] hover:underline">{t('common.view_all')}</button>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm text-left">
                            <thead className={`text-xs ${textSec} uppercase bg-black/5 dark:bg-white/5`}>
                              <tr>
                                <th className="px-4 py-3 rounded-l-lg">{t('social.analytics.content_table.post')}</th>
                                <th className="px-4 py-3">{t('social.analytics.content_table.date')}</th>
                                <th className="px-4 py-3 text-right">{t('social.analytics.content_table.views')}</th>
                                <th className="px-4 py-3 text-right">{t('social.analytics.content_table.likes')}</th>
                                <th className="px-4 py-3 text-right rounded-r-lg">{t('social.analytics.content_table.comments')}</th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr className="border-b dark:border-white/5 hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                                <td className="px-4 py-3 font-medium flex items-center gap-3">
                                  <div className="w-10 h-10 bg-gray-200 dark:bg-gray-800 rounded-lg flex items-center justify-center shrink-0">
                                    <Video className="w-4 h-4" />
                                  </div>
                                  <span className="line-clamp-1">5 tips para remodelar tu cocina con bajo presupuesto</span>
                                </td>
                                <td className={`px-4 py-3 ${textSec}`}>Ayer, 18:00</td>
                                <td className="px-4 py-3 text-right font-bold">12.4K</td>
                                <td className="px-4 py-3 text-right">842</td>
                                <td className="px-4 py-3 text-right">45</td>
                              </tr>
                              <tr className="border-b dark:border-white/5 hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                                <td className="px-4 py-3 font-medium flex items-center gap-3">
                                  <div className="w-10 h-10 bg-gray-200 dark:bg-gray-800 rounded-lg flex items-center justify-center shrink-0">
                                    <Video className="w-4 h-4" />
                                  </div>
                                  <span className="line-clamp-1">Antes y después: Baño moderno</span>
                                </td>
                                <td className={`px-4 py-3 ${textSec}`}>Hace 3 días</td>
                                <td className="px-4 py-3 text-right font-bold">8.1K</td>
                                <td className="px-4 py-3 text-right">512</td>
                                <td className="px-4 py-3 text-right">22</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </>
                  )}

                  {analyticsTab === 'comunidad' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                       <div className={`p-6 rounded-2xl ${bgCard} border ${borderCol} shadow-sm`}>
                         <h3 className="text-sm font-bold uppercase tracking-wider mb-4 flex items-center">{t('social.analytics.interactions_vs_sentiment')}</h3>
                         <div className="h-64 flex items-center justify-center">
                            <p className={`text-sm ${textSec}`}>Gráfico de dispersión de comunidad (mock)</p>
                         </div>
                       </div>
                       <div className={`p-6 rounded-2xl ${bgCard} border ${borderCol} shadow-sm`}>
                         <h3 className="text-sm font-bold uppercase tracking-wider mb-4 flex items-center">{t('social.analytics.active_times')}</h3>
                         <div className="h-64 flex items-center justify-center">
                            <p className={`text-sm ${textSec}`}>Heatmap de actividad (mock)</p>
                         </div>
                       </div>
                    </div>
                  )}

                  {analyticsTab === 'demografia' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                       <div className={`p-6 rounded-2xl ${bgCard} border ${borderCol} shadow-sm`}>
                         <h3 className="text-sm font-bold uppercase tracking-wider mb-4 flex items-center">{t('social.analytics.age')}</h3>
                           <div className="h-64">
                           <ResponsiveContainer width="100%" height="100%">
                             <RechartsBarChart
                               layout="vertical"
                               data={[
                                 { name: '13-17', val: 5 },
                                 { name: '18-24', val: 20 },
                                 { name: '25-34', val: 45 },
                                 { name: '35-44', val: 20 },
                                 { name: '45-54', val: 8 },
                                 { name: '55+', val: 2 },
                               ]}
                               margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
                             >
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke={theme === 'dark' ? '#333' : '#eee'} />
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" stroke={theme === 'dark' ? '#888' : '#aaa'} fontSize={12} tickLine={false} axisLine={false} />
                                <RechartsTooltip cursor={{fill: theme === 'dark' ? '#333' : '#f5f5f5'}} contentStyle={{ backgroundColor: theme === 'dark' ? '#1A1A1E' : '#fff', border: 'none', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                <Bar dataKey="val" fill="#7C5CFF" radius={[0, 4, 4, 0]} />
                             </RechartsBarChart>
                           </ResponsiveContainer>
                         </div>
                       </div>
                       
                       <div className={`p-6 rounded-2xl ${bgCard} border ${borderCol} shadow-sm`}>
                         <h3 className="text-sm font-bold uppercase tracking-wider mb-4 flex items-center">{t('social.analytics.gender')}</h3>
                         <div className="h-64">
                           <ResponsiveContainer width="100%" height="100%">
                             <PieChart>
                               <Pie
                                 data={[
                                   { name: t('social.analytics.gender.women'), value: 65 },
                                   { name: t('social.analytics.gender.men'), value: 35 },
                                 ]}
                                 cx="50%"
                                 cy="50%"
                                 innerRadius={60}
                                 outerRadius={80}
                                 paddingAngle={5}
                                 dataKey="value"
                               >
                                 <Cell fill="#E1306C" />
                                 <Cell fill="#3B82F6" />
                               </Pie>
                               <RechartsTooltip contentStyle={{ backgroundColor: theme === 'dark' ? '#1A1A1E' : '#fff', border: 'none', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                               <Legend verticalAlign="bottom" height={36}/>
                             </PieChart>
                           </ResponsiveContainer>
                         </div>
                       </div>

                       <div className={`p-6 rounded-2xl ${bgCard} border ${borderCol} shadow-sm`}>
                         <h3 className="text-sm font-bold uppercase tracking-wider mb-4 flex items-center">{t('social.analytics.locations')}</h3>
                         <div className="space-y-4 mt-6">
                            {[
                              { name: 'Madrid, España', p: 32 },
                              { name: 'Barcelona, España', p: 18 },
                              { name: 'Valencia, España', p: 12 },
                              { name: 'Buenos Aires, ARG', p: 8 },
                              { name: 'Sevilla, España', p: 5 },
                            ].map((loc, i) => (
                              <div key={loc.name} className="flex justify-between items-center">
                                <span className="text-sm font-medium">{i+1}. {loc.name}</span>
                                <span className={`text-sm font-bold ${textSec}`}>{loc.p}%</span>
                              </div>
                            ))}
                         </div>
                       </div>
                    </div>
                  )}
                  
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
