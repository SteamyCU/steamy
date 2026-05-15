import React, { useState, useEffect } from 'react';
import { Brand, GeneratedAsset } from '../../types';
import { Sparkles, Film, Settings2, ChevronDown, Layers, PlaySquare, Image as ImageIcon, Loader2, Play, Pause, Download, History, X, Wand2, Type, LayoutGrid } from 'lucide-react';
import { GoogleGenAIProxy } from "../../lib/geminiClient";
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../../lib/i18n';

interface VideoModuleProps {
  activeBrand: Brand | null;
  theme: 'dark' | 'light';
  assets?: GeneratedAsset[];
  addAsset?: (asset: any) => void;
  pendingRegeneration?: GeneratedAsset | null;
  onRegenerationConsumed?: () => void;
}

export const VideoModule: React.FC<VideoModuleProps> = ({ 
  activeBrand, theme, assets = [], addAsset, pendingRegeneration, onRegenerationConsumed 
}) => {
  const { language, t } = useLanguage();
  const [prompt, setPrompt] = useState('');
  const [mode, setMode] = useState<'quick' | 'advanced'>('quick');
  const [toolMode, setToolMode] = useState<'storyboard' | 'animate' | 'edit'>('storyboard');
  const [format, setFormat] = useState('16:9');
  const [duration, setDuration] = useState<4 | 8 | 15>(8);
  
  // Generation States
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0); 
  const [frames, setFrames] = useState<string[]>([]);
  
  // Player States
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentFrameIndex, setCurrentFrameIndex] = useState(0);

  const accentColor = activeBrand?.colors?.primary || '#7C5CFF';
  const bgSurface = theme === 'dark' ? 'bg-[#1C1C1F]' : 'bg-white';
  const bgMain = theme === 'dark' ? 'bg-[#0A0A0B]' : 'bg-[#F4F4F5]';
  const borderCol = theme === 'dark' ? 'border-[#26262A]' : 'border-[#E5E5E7]';
  const textMain = theme === 'dark' ? 'text-[#F5F5F7]' : 'text-[#09090B]';
  const textSec = theme === 'dark' ? 'text-[#8A8A90]' : 'text-[#6E6E76]';

  // Reaction to regeneration request
  useEffect(() => {
    if (pendingRegeneration && (pendingRegeneration.module === 'video' || pendingRegeneration.type === 'video')) {
      setPrompt(pendingRegeneration.prompt);
      if (pendingRegeneration.config) {
        if (pendingRegeneration.config.toolMode) setToolMode(pendingRegeneration.config.toolMode as any);
        if (pendingRegeneration.config.format) setFormat(pendingRegeneration.config.format as any);
        if (pendingRegeneration.config.duration) setDuration(pendingRegeneration.config.duration as any);
      }
      onRegenerationConsumed?.();
    }
  }, [pendingRegeneration, onRegenerationConsumed]);

  // Player Loop
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && frames.length > 0) {
      interval = setInterval(() => {
        setCurrentFrameIndex(prev => (prev + 1) % frames.length);
      }, 1500);
    }
    return () => clearInterval(interval);
  }, [isPlaying, frames]);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      return;
    }

    setIsGenerating(true);
    setFrames([]);
    setCurrentFrameIndex(0);
    setIsPlaying(false);
    
    try {
      const ai = new GoogleGenAIProxy();
      const totalFrames = 6;
      const newFrames: string[] = [];

      for (let i = 1; i <= totalFrames; i++) {
        setGenerationProgress(i);
        
        const languageContext = `[Respond generating explicitly texts within the image in the language code: ${language}]`;
        const effectivePrompt = activeBrand?.styleGuide 
           ? `${activeBrand.styleGuide} Frame ${i} of ${totalFrames}, continuing the cinematic scene: ${prompt} ${languageContext}`
           : `Frame ${i} of ${totalFrames}, continuing the cinematic scene: ${prompt} ${languageContext}`;

        const res = await ai.models.generateImages({
          model: 'gemini-2.5-flash-image',
          prompt: effectivePrompt,
          config: {
            aspectRatio: format === '16:9' ? '16:9' : format === '9:16' ? '9:16' : '1:1',
          }
        });

        const base64Image = res.generatedImages[0].image.imageBytes;
        if (base64Image) {
          const imgUrl = `data:image/jpeg;base64,${base64Image}`;
          newFrames.push(imgUrl);
          setFrames([...newFrames]);
        }
      }

      setIsPlaying(true); 

      if (addAsset) {
        addAsset({
          brandId: activeBrand?.id || null,
          type: 'video',
          url: newFrames[0], 
          prompt,
          module: 'video',
          config: { format, frames: newFrames }
        });
      }
    } catch (e) {
      console.error("Video Generation Error", e);
    } finally {
      setIsGenerating(false);
      setGenerationProgress(0);
    }
  };

  return (
    <div className="flex-1 flex overflow-hidden">
      {/* Main Workspace */}
      <div className={`flex-1 flex flex-col h-full overflow-hidden border-r ${borderCol} ${bgMain}`}>
        <header className={`h-14 border-b ${borderCol} flex items-center justify-between px-8 bg-white/50 dark:bg-black/20 backdrop-blur-md shrink-0 z-20`}>
          <div className="flex items-center space-x-3">
             <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#7C5CFF]/10 text-[#7C5CFF]">
               <Film className="w-4 h-4" />
             </div>
             <div className="flex flex-col">
               <span className={`text-xs font-bold tracking-tight ${textMain}`}>Video Studio</span>
               <span className={`text-[10px] ${textSec}`}>{activeBrand ? activeBrand.name : t('video.studio.director')}</span>
             </div>
          </div>
          <div className="flex items-center space-x-1">
             <button 
              onClick={() => setMode(mode === 'advanced' ? 'quick' : 'advanced')}
              className={`p-2 rounded-lg transition-colors ${mode === 'advanced' ? 'bg-gradient-to-tr from-[#7C5CFF] to-[#A855F7] text-white shadow-lg shadow-[#7C5CFF]/30' : `${textSec} hover:bg-black/5 dark:hover:bg-white/5`}`}
            >
              <Settings2 className="w-4 h-4" />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto flex flex-col relative custom-scrollbar">
          <div className="flex-1 w-full max-w-5xl mx-auto px-8 py-10 flex flex-col">
            
            {/* Tool Selector Tab */}
            <div className="flex justify-center mb-10">
              <div className="inline-flex items-center p-1.5 rounded-2xl bg-black/5 dark:bg-white/5 backdrop-blur-xl border border-black/5 dark:border-white/5">
                {[
                  { id: 'storyboard', label: t('video.studio.storyboard'), icon: LayoutGrid },
                  { id: 'animate', label: t('video.studio.animate'), icon: Wand2 },
                  { id: 'edit', label: t('video.studio.edit'), icon: Film }
                ].map(tool => (
                  <button
                    key={tool.id}
                    onClick={() => setToolMode(tool.id as any)}
                    className={`flex items-center space-x-2 px-6 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all ${
                      toolMode === tool.id 
                        ? 'bg-white dark:bg-[#26262A] text-[#7C5CFF] shadow-xl shadow-black/10 scale-105' 
                        : `${textSec} hover:text-current`
                    }`}
                  >
                    <tool.icon className="w-3.5 h-3.5" />
                    <span>{tool.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 flex flex-col items-center">
              <AnimatePresence mode="wait">
                {frames.length > 0 || isGenerating ? (
                   <motion.div 
                    key="player-view"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full aspect-[16/10] rounded-[48px] bg-black border border-white/10 shadow-[0_48px_96px_-16px_rgba(0,0,0,0.5)] relative overflow-hidden group mb-12"
                   >
                     {/* Cinematic Backdrop Glow */}
                     <div className="absolute -inset-10 bg-gradient-to-tr from-[#7C5CFF]/20 via-transparent to-emerald-500/10 blur-[80px] opacity-30 group-hover:opacity-50 transition-opacity" />
                     {isGenerating ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-xl z-30">
                           <div className="relative mb-8">
                              <motion.div 
                                animate={{ rotate: 360, scale: [1, 1.1, 1] }}
                                transition={{ 
                                  rotate: { repeat: Infinity, duration: 3, ease: "linear" },
                                  scale: { repeat: Infinity, duration: 2 }
                                }}
                                className="w-20 h-20 rounded-full border-4 border-white/5 border-t-[#7C5CFF] shadow-[0_0_40px_rgba(124,92,255,0.3)]"
                              />
                              <div className="absolute inset-0 flex items-center justify-center">
                                <Film className="w-6 h-6 text-[#7C5CFF]" />
                              </div>
                           </div>
                           <p className="text-white font-black uppercase tracking-[0.3em] text-[10px] mb-3">{t('video.studio.generating')}</p>
                           <div className="w-48 h-1 bg-white/10 rounded-full overflow-hidden">
                             <motion.div 
                               initial={{ width: 0 }}
                               animate={{ width: `${(generationProgress / 6) * 100}%` }}
                               className="h-full bg-gradient-to-r from-[#7C5CFF] to-[#A855F7]"
                             />
                           </div>
                           <p className="text-[#8A8A90] text-[10px] mt-4 font-bold uppercase tracking-widest">{t('video.studio.frame_of').replace('{current}', generationProgress.toString()).replace('{total}', '6')}</p>
                        </div>
                     ) : (
                        <AnimatePresence mode="wait">
                          <motion.img 
                            key={currentFrameIndex}
                            src={frames[currentFrameIndex]} 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.6 }}
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                        </AnimatePresence>
                     )}

                     {/* Overlay Controls */}
                     {!isGenerating && (
                        <div className="absolute inset-x-0 bottom-0 p-10 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-4 group-hover:translate-y-0">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-6">
                              <button 
                                onClick={() => setIsPlaying(!isPlaying)}
                                className="w-16 h-16 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-2xl border border-white/20 flex items-center justify-center text-white transition-all transform active:scale-90 shadow-2xl"
                              >
                                {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
                              </button>
                              <div className="flex gap-2.5">
                                {frames.map((_, idx) => (
                                  <div 
                                    key={idx} 
                                    onClick={() => setCurrentFrameIndex(idx)}
                                    className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${idx === currentFrameIndex ? 'w-8 bg-[#7C5CFF]' : 'w-2 bg-white/30 hover:bg-white/50'}`} 
                                  />
                                ))}
                              </div>
                            </div>
                            
                            <div className="flex space-x-3">
                              <button 
                                onClick={() => handleGenerate()}
                                className="px-6 py-3 rounded-2xl bg-[#7C5CFF] text-white text-xs font-black uppercase tracking-widest transition-all transform hover:scale-105 active:scale-95 shadow-xl shadow-[#7C5CFF]/30 flex items-center space-x-2"
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>{t('common.regenerate')}</span>
                              </button>
                              <button className="w-12 h-12 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-2xl border border-white/20 text-white flex items-center justify-center transition-all group/dl">
                                <Download className="w-5 h-5 group-hover/dl:translate-y-0.5 transition-transform" />
                              </button>
                            </div>
                          </div>
                        </div>
                     )}
                   </motion.div>
                ) : (
                  <motion.div 
                    key="empty-view"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="w-full aspect-[16/10] rounded-[48px] border-2 border-dashed border-black/10 dark:border-white/10 flex flex-col items-center justify-center text-center mb-12 group cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-all"
                  >
                    <div className="w-24 h-24 rounded-[32px] bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 flex items-center justify-center mb-8 group-hover:scale-110 transition-all duration-500">
                      <PlaySquare className="w-10 h-10 opacity-20 group-hover:opacity-60 group-hover:text-[#7C5CFF]" />
                    </div>
                    <p className="text-base font-bold tracking-tight opacity-40 uppercase tracking-[0.2em]">{t('video.studio.cinematic_prompt')}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Input Area */}
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="w-full z-10"
              >
                <div className={`relative rounded-[40px] border ${borderCol} ${bgSurface} shadow-[0_32px_64px_-16px_rgba(0,0,0,0.15)] dark:shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] focus-within:ring-2 focus-within:ring-[#7C5CFF]/30 transition-all overflow-hidden`}>
                   <div className="flex items-center px-8 py-5 border-b border-black/5 dark:border-white/5 bg-black/[0.01] dark:bg-white/[0.01]">
                    <div className="w-6 h-6 rounded-lg bg-[#7C5CFF]/10 flex items-center justify-center mr-3">
                      <Type className="w-3 h-3 text-[#7C5CFF]" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">{t('video.studio.script_editor', 'Video Script Editor')}</span>
                  </div>

                  <div className="flex min-h-[160px]">
                    {toolMode !== 'storyboard' && (
                      <div className={`w-48 border-r ${borderCol} flex flex-col items-center justify-center p-6 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-all group shrink-0`}>
                         <div className="w-14 h-14 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 flex items-center justify-center mb-3 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
                           <ImageIcon className={`w-6 h-6 ${textSec} group-hover:text-[#7C5CFF] transition-colors`} />
                         </div>
                         <span className="text-[10px] font-black uppercase tracking-widest opacity-40 text-center">{t('common.load_reference', 'Cargar Referencia')}</span>
                      </div>
                    )}
                    <textarea 
                      value={prompt}
                      onChange={e => setPrompt(e.target.value)}
                      onKeyDown={e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') handleGenerate(); }}
                      placeholder={toolMode === 'storyboard' ? t('video.studio.storyboard_placeholder') : t('video.studio.edit_placeholder')}
                      className={`flex-1 p-8 bg-transparent outline-none focus:ring-0 resize-none text-lg font-medium placeholder:text-[#8A8A90]/30 leading-relaxed font-sans`}
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-between p-6 bg-black/[0.03] dark:bg-white/[0.03] gap-4">
                    <div className="flex items-center gap-2">
                       <div className={`px-4 py-2.5 rounded-2xl text-[10px] font-black bg-white dark:bg-[#1C1C1F] border ${borderCol} flex items-center space-x-3 shadow-sm`}>
                         <span className="opacity-30">4K ULTRA HD</span>
                         <div className="w-px h-4 bg-black/10 dark:bg-white/10" />
                         <span className="text-[#7C5CFF]">{format}</span>
                       </div>
                       <div className={`px-4 py-2.5 rounded-2xl text-[10px] font-black bg-white dark:bg-[#1C1C1F] border ${borderCol} shadow-sm uppercase tracking-widest`}>
                         {t('video.studio.duration_clip').replace('{duration}', duration.toString())}
                       </div>
                       {activeBrand && (
                        <div className="hidden sm:flex items-center space-x-2 px-4 py-2.5 text-[10px] font-black text-[#7C5CFF] uppercase tracking-widest">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>{t('video.studio.visual_id', 'Brand Visual ID')}</span>
                        </div>
                       )}
                    </div>

                    <button 
                      disabled={isGenerating || (toolMode !== 'storyboard' && true) || !prompt.trim()} 
                      onClick={handleGenerate} 
                      className="group relative h-14 w-full sm:w-auto px-10 rounded-[22px] text-white font-black uppercase tracking-[0.2em] text-[11px] transition-all transform hover:scale-105 active:scale-90 disabled:opacity-30 disabled:scale-100 disabled:cursor-not-allowed shadow-xl shadow-[#7C5CFF]/30"
                      style={{ backgroundColor: accentColor }}
                    >
                      <div className="flex items-center justify-center space-x-3 relative z-10">
                        {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <PlaySquare className="w-5 h-5" />}
                        <span>{t('video.studio.generate_btn')}</span>
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 -translate-x-full group-hover:translate-y-0 transition-transform duration-1000" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Drawer - Settings */}
      <AnimatePresence>
        {mode === 'advanced' && (
          <motion.aside 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className={`fixed top-0 right-0 h-full w-[360px] bg-white/90 dark:bg-[#1C1C1F]/10 backdrop-blur-2xl border-l ${borderCol} z-[100] shadow-2xl flex flex-col`}
          >
            <div className={`h-14 border-b ${borderCol} flex items-center justify-between px-6 bg-white/80 dark:bg-black/20 backdrop-blur-xl shrink-0`}>
              <h3 className="font-bold flex items-center space-x-3 text-sm">
                <Settings2 className="w-4 h-4 text-[#7C5CFF]" />
                <span>{t('video.settings.camera')}</span>
              </h3>
              <button 
                onClick={() => setMode('quick')}
                className={`p-2 rounded-lg ${textSec} hover:bg-black/5 dark:hover:bg-white/5 transition-colors`}
              >
                <ChevronDown className="w-5 h-5 rotate-270" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">{t('video.settings.aspect')}</label>
                <div className="grid grid-cols-3 gap-2">
                  {['16:9', '9:16', '1:1'].map(f => (
                    <button 
                      key={f}
                      onClick={() => setFormat(f)}
                      className={`py-3 rounded-xl border text-[11px] font-bold transition-all ${
                        format === f 
                          ? 'border-[#7C5CFF] bg-[#7C5CFF]/10 text-[#7C5CFF] shadow-lg shadow-[#7C5CFF]/10' 
                          : `${borderCol} ${textSec} hover:bg-black/5 dark:hover:bg-white/5`
                      }`}
                    >
                      {f === '16:9' ? t('video.settings.aspect.cine') : f === '9:16' ? t('video.settings.aspect.mobile') : t('video.settings.aspect.square')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                 <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">{t('video.settings.motion')}</label>
                 <div className={`p-1.5 rounded-2xl border ${borderCol} bg-black/5 dark:bg-white/5 space-y-1`}>
                   {[
  { id: 'dolly', label: t('video.settings.motion.dolly') },
  { id: 'travelling', label: t('video.settings.motion.travelling') },
  { id: 'handheld', label: t('video.settings.motion.handheld') },
  { id: 'static', label: t('video.settings.motion.static') }
].map(move => (
                      <button 
                        key={move.id}
                        className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                          move.id === 'dolly' ? 'bg-white dark:bg-[#26262A] text-[#7C5CFF] shadow-lg' : `${textSec} hover:text-current`
                        }`}
                      >
                        {move.label}
                      </button>
                   ))}
                 </div>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">{t('video.settings.duration')}</label>
                <div className="grid grid-cols-3 gap-2">
                  {[4, 8, 15].map(d => (
                    <button 
                      key={d}
                      onClick={() => setDuration(d as any)}
                      className={`py-3 rounded-xl border text-[11px] font-bold transition-all ${
                        duration === d 
                          ? 'border-[#7C5CFF] bg-[#7C5CFF]/10 text-[#7C5CFF] shadow-lg shadow-[#7C5CFF]/10' 
                          : `${borderCol} ${textSec} hover:bg-black/5 dark:hover:bg-white/5`
                      }`}
                    >
                      {d}s
                    </button>
                  ))}
                </div>
              </div>

              {activeBrand && (
                <div className="p-5 rounded-3xl bg-[#7C5CFF]/10 border border-[#7C5CFF]/20">
                  <div className="flex items-center space-x-2 mb-2">
                    <Sparkles className="w-4 h-4 text-[#7C5CFF]" />
                    <span className="text-xs font-bold text-[#7C5CFF]">{t('video.settings.visual_id')}</span>
                  </div>
                  <p className="text-[11px] leading-relaxed opacity-70">
                    {t('video.settings.visual_id_desc').replace('Brand Kit.', `Brand Kit de ${activeBrand.name}.`)}
                  </p>
                </div>
              )}
            </div>

            <div className={`p-6 border-t ${borderCol} bg-black/5 dark:bg-white/5`}>
              <button 
                onClick={() => setMode('quick')}
                style={{ backgroundColor: accentColor }}
                className="w-full py-4 rounded-2xl text-white font-bold text-sm shadow-xl hover:scale-105 active:scale-95 transition-all"
              >
                {t('common.apply')}
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Right Sidebar - Recent Clips */}
      {activeBrand && assets && assets.length > 0 && (
        <aside className={`w-[300px] flex-shrink-0 border-l ${borderCol} ${bgMain} p-6 hidden lg:flex flex-col z-10 shrink-0`}>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 flex items-center">
              <History className="w-4 h-4 mr-2" />
              {t('common.recent')}
            </h3>
          </div>
          
          <div className="flex-1 overflow-y-auto space-y-5 custom-scrollbar pr-1">
             {assets.filter(a => a.module === 'video').slice(-10).reverse().map(asset => (
                <motion.div 
                  layoutId={asset.id}
                  key={asset.id} 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`group relative aspect-[4/5] rounded-[32px] overflow-hidden border ${borderCol} hover:border-[#7C5CFF]/40 shadow-sm hover:shadow-2xl transition-all cursor-pointer`}
                >
                   <div className={`p-4 rounded-3xl overflow-hidden border ${borderCol} bg-black/5 dark:bg-white/5 group-hover:bg-white dark:group-hover:bg-[#26262A] transition-all`}>
                      <img src={asset.url} className="w-full aspect-video object-cover rounded-2xl mb-3 opacity-80 group-hover:opacity-100 transition-opacity" />
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-[#7C5CFF] mb-1">{t('video.studio.storyboard_clip')}</p>
                        <p className={`text-[11px] font-medium line-clamp-2 italic tracking-tight opacity-90 ${textMain}`}>"{asset.prompt}"</p>
                      </div>
                   </div>
                   <div className="absolute top-8 right-8 w-10 h-10 rounded-full bg-[#7C5CFF] text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all transform scale-50 group-hover:scale-100 shadow-xl shadow-[#7C5CFF]/40">
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                   </div>
                </motion.div>
             ))}
          </div>
        </aside>
      )}
    </div>
  );
};
