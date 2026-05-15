import React, { useState, useRef, useEffect } from 'react';
import { Brand, GeneratedAsset } from '../../types';
import { Sparkles, Mic, Settings2, Play, Volume2, Save, ChevronDown, Layers, Loader2, Square, History, Download, Trash2, Wand2, Music, Type } from 'lucide-react';
import { GoogleGenAIProxy } from '../../lib/geminiClient';
import { Modality } from '@google/genai';
import { useLanguage } from '../../lib/i18n';
import { motion, AnimatePresence } from 'motion/react';

interface AudioModuleProps {
  activeBrand: Brand | null;
  theme: 'dark' | 'light';
  assets?: GeneratedAsset[];
  addAsset?: (asset: any) => void;
  pendingRegeneration?: GeneratedAsset | null;
  onRegenerationConsumed?: () => void;
}

export const AudioModule: React.FC<AudioModuleProps> = ({ 
  activeBrand, theme, assets = [], addAsset, pendingRegeneration, onRegenerationConsumed 
}) => {
  const { language, t } = useLanguage();
  const [text, setText] = useState('');
  const [mode, setMode] = useState<'quick' | 'advanced'>('quick');
  
  // Audio state
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [waveform, setWaveform] = useState<number[]>([]);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  
  // Settings state
  const [selectedVoice, setSelectedVoice] = useState(activeBrand?.audio?.preferredVoiceId || 'Aoede');
  const [selectedAccent, setSelectedAccent] = useState(activeBrand?.audio?.accent || 'Castellano Neutro');
  const [speed, setSpeed] = useState(1.0);
  const [stability, setStability] = useState(75);
  const [emotionalIntensity, setEmotionalIntensity] = useState(50);
  
  const accentColor = activeBrand?.colors?.primary || '#7C5CFF';

  // Reaction to regeneration request
  useEffect(() => {
    if (pendingRegeneration && (pendingRegeneration.module === 'audio' || pendingRegeneration.type === 'audio')) {
      setText(pendingRegeneration.prompt);
      if (pendingRegeneration.config) {
        if (pendingRegeneration.config.voice) setSelectedVoice(pendingRegeneration.config.voice as any);
        if (pendingRegeneration.config.accent) setSelectedAccent(pendingRegeneration.config.accent as any);
        if (pendingRegeneration.config.speed) setSpeed(pendingRegeneration.config.speed as any);
      }
      onRegenerationConsumed?.();
    }
  }, [pendingRegeneration, onRegenerationConsumed]);

  useEffect(() => {
    if (activeBrand?.audio?.preferredVoiceId) {
      setSelectedVoice(activeBrand.audio.preferredVoiceId);
    }
  }, [activeBrand]);

  const bgSurface = theme === 'dark' ? 'bg-[#1C1C1F]' : 'bg-white';
  const bgMain = theme === 'dark' ? 'bg-[#0A0A0B]' : 'bg-[#F4F4F5]';
  const borderCol = theme === 'dark' ? 'border-[#26262A]' : 'border-[#E5E5E7]';
  const textMain = theme === 'dark' ? 'text-[#F5F5F7]' : 'text-[#09090B]';
  const textSec = theme === 'dark' ? 'text-[#8A8A90]' : 'text-[#6E6E76]';
  
  const insertTag = (tag: string) => {
    setText(prev => prev + ` [${tag}] `);
  };

  const handleGenerateAudio = async () => {
    if (!text.trim()) {
      return;
    }
    
    stopPlayback();
    setIsGenerating(true);
    setAudioBlob(null);
    setWaveform([]);

    try {
      const ai = new GoogleGenAIProxy();
      
      const supportedVoices = ['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr', 'Aoede'];
      let voiceName = 'Aoede'; 
      if (supportedVoices.includes(selectedVoice)) voiceName = selectedVoice;
      else if (selectedVoice === 'Neural-A') voiceName = 'Aoede';
      else if (selectedVoice === 'Neural-B') voiceName = 'Puck';

      const voiceTone = activeBrand?.audio?.voiceTone || "profesional";
      
      const promptText = `Say with a natural ${voiceTone} tone and respect the performance tags in brackets. Spoken language: ${language}. Text: ${text}`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [{ parts: [{ text: promptText }] }],
        config: {
          responseModalalities: [Modality.AUDIO],
          speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: voiceName as 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr' | 'Aoede' },
              },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        const binary = atob(base64Audio);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        
        const numChannels = 1;
        const sampleRate = 24000;
        const pcmData = new Int16Array(bytes.buffer);
        
        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        }
        const ctx = audioContextRef.current;
        
        const audioBuffer = ctx.createBuffer(numChannels, pcmData.length, sampleRate);
        const floatData = audioBuffer.getChannelData(0);
        for (let i = 0; i < pcmData.length; i++) {
          floatData[i] = pcmData[i] / 32768.0;
        }

        // Calculate visual waveform (60 bars)
        const bars = 60;
        const sampleSize = Math.floor(floatData.length / bars);
        const wave: number[] = [];
        for (let i = 0; i < bars; i++) {
          let max = 0;
          const offset = i * sampleSize;
          for (let j = 0; j < sampleSize && (offset + j) < floatData.length; j++) {
            const abs = Math.abs(floatData[offset + j]);
            if (abs > max) max = abs;
          }
          wave.push(Math.max(0.05, max)); // Min height 5%
        }
        
        const highestPos = Math.max(...wave);
        const normalizedWave = wave.map(w => (w / highestPos) * 100);
        setWaveform(normalizedWave);

        const wavBlob = encodeWAV(floatData, sampleRate);
        setAudioBlob(wavBlob);
        
        playAudioBuffer(audioBuffer);
        
        if (addAsset) {
          const wavFileUrl = URL.createObjectURL(wavBlob);
          addAsset({
            brandId: activeBrand?.id || null,
            type: 'audio',
            url: wavFileUrl,
            prompt: text,
            module: 'audio',
            config: { voice: voiceName, tone: voiceTone }
          });
        }
      }
    } catch (e) {
      console.error("TTS Error", e);
    } finally {
      setIsGenerating(false);
    }
  };

  const playAudioBuffer = (buffer: AudioBuffer) => {
    if (!audioContextRef.current) return;
    const ctx = audioContextRef.current;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = speed;
    source.connect(ctx.destination);
    source.onended = () => {
      setIsPlaying(false);
      audioSourceRef.current = null;
    };
    audioSourceRef.current = source;
    source.start(0);
    setIsPlaying(true);
  };

  const stopPlayback = () => {
    if (audioSourceRef.current) {
      audioSourceRef.current.stop();
      audioSourceRef.current.disconnect();
      audioSourceRef.current = null;
    }
    setIsPlaying(false);
  };

  const togglePlay = async () => {
    if (isPlaying) {
      stopPlayback();
    } else if (audioBlob && audioContextRef.current) {
      const arrayBuffer = await audioBlob.arrayBuffer();
      try {
        const buffer = await audioContextRef.current.decodeAudioData(arrayBuffer);
        playAudioBuffer(buffer);
      } catch(e) {
        console.error(e);
      }
    }
  };

  const encodeWAV = (samples: Float32Array, sampleRate: number): Blob => {
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);
    
    const writeString = (v: DataView, offset: number, string: string) => {
      for (let i = 0; i < string.length; i++) {
        v.setUint8(offset + i, string.charCodeAt(i));
      }
    };
    
    writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + samples.length * 2, true);
    writeString(view, 8, 'WAVE');
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(view, 36, 'data');
    view.setUint32(40, samples.length * 2, true);
    
    let offset = 44;
    for (let i = 0; i < samples.length; i++, offset += 2) {
      let s = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }
    
    return new Blob([buffer], { type: 'audio/wav' });
  };

  const handleDownload = () => {
    if (!audioBlob) return;
    const url = URL.createObjectURL(audioBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audio-${Date.now()}.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 flex overflow-hidden">
      {/* Main Workspace */}
      <div className={`flex-1 flex flex-col h-full overflow-hidden border-r ${borderCol} ${bgMain}`}>
        <header className={`h-14 border-b ${borderCol} flex items-center justify-between px-8 bg-white/50 dark:bg-black/20 backdrop-blur-md shrink-0 z-20`}>
          <div className="flex items-center space-x-3">
             <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#7C5CFF]/10 text-[#7C5CFF]">
               <Mic className="w-4 h-4" />
             </div>
             <div className="flex flex-col">
               <span className={`text-xs font-bold tracking-tight ${textMain}`}>Audio Studio</span>
               <span className={`text-[10px] ${textSec}`}>{activeBrand ? activeBrand.name : t('audio.studio.global_voice')}</span>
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
          <div className="flex-1 w-full max-w-4xl mx-auto px-8 py-10 flex flex-col">
            
            <AnimatePresence mode="wait">
              {audioBlob ? (
                <motion.div 
                  key="player"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="w-full flex-1 flex flex-col justify-center mb-10"
                >
                  <div className={`relative p-8 md:p-12 rounded-[48px] ${bgSurface} border ${borderCol} shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] dark:shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] overflow-hidden group`}>
                    {/* Background glows */}
                    <div className="absolute -top-24 -left-24 w-96 h-96 bg-[#7C5CFF]/10 blur-[140px] rounded-full group-hover:bg-[#7C5CFF]/15 transition-colors" />
                    <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-emerald-500/10 blur-[140px] rounded-full group-hover:bg-emerald-500/15 transition-colors" />
                    
                    <div className="relative z-10 flex flex-col items-center">
                      <div className="w-full flex flex-col md:flex-row items-center justify-between gap-6 mb-12">
                        <div className="flex items-center space-x-5">
                          <div className="w-14 h-14 rounded-2xl bg-black/5 dark:bg-white/5 flex items-center justify-center border border-black/5 dark:border-white/5">
                            <Music className="w-7 h-7 text-[#7C5CFF]" />
                          </div>
                          <div className="text-center md:text-left">
                            <h4 className="text-xl font-bold tracking-tight mb-1">{t('audio.studio.generated_audio')}</h4>
                            <div className="flex items-center space-x-2">
                              <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold bg-[#7C5CFF]/10 text-[#7C5CFF] border border-[#7C5CFF]/10 uppercase`}>{selectedVoice}</span>
                              <span className={`text-[10px] ${textSec} font-medium`}>• {selectedAccent}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex space-x-2">
                          <button 
                            onClick={handleDownload}
                            className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl ${bgSurface} border ${borderCol} text-[11px] font-bold hover:bg-black/5 dark:hover:bg-white/5 transition-all shadow-sm hover:shadow-md group`}
                          >
                            <Download className="w-3.5 h-3.5 group-hover:translate-y-0.5 transition-transform" />
                            <span>{t('common.download')}</span>
                          </button>
                        </div>
                      </div>

                      <div className="w-full mb-12">
                        <div className="flex items-end gap-[5px] h-40 w-full px-4">
                          {waveform.map((h, i) => (
                            <motion.div 
                              key={i} 
                              initial={{ height: '8%' }}
                              animate={{ 
                                height: isPlaying ? `${h}%` : `${Math.max(8, h * 0.4)}%`,
                                backgroundColor: isPlaying ? accentColor : (theme === 'dark' ? '#3F3F46' : '#E5E7EB')
                              }}
                              transition={{ 
                                type: 'spring',
                                damping: 15,
                                stiffness: 200,
                                delay: i * 0.008 
                              }}
                              className="flex-1 rounded-full opacity-80"
                            />
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center space-x-8">
                        <button 
                          onClick={togglePlay}
                          className="group relative w-24 h-24 rounded-full flex items-center justify-center text-white shadow-2xl transition-all transform hover:scale-110 active:scale-90"
                        >
                          <div 
                            className="absolute inset-0 rounded-full blur-[20px] opacity-40 group-hover:opacity-60 transition-opacity"
                            style={{ backgroundColor: accentColor }}
                          />
                          <div 
                            className="absolute inset-0 rounded-full bg-gradient-to-tr border-4 border-white/20"
                            style={{ 
                              background: `linear-gradient(135deg, ${accentColor}, ${accentColor}CC)` 
                            }}
                          />
                          <div className="relative z-10">
                            {isPlaying ? <Square className="w-8 h-8 fill-current" /> : <Play className="w-10 h-10 fill-current ml-1" />}
                          </div>
                        </button>
                        
                        <button 
                          onClick={() => { setAudioBlob(null); setWaveform([]); stopPlayback(); }}
                          className={`w-14 h-14 rounded-2xl ${bgSurface} border ${borderCol} flex items-center justify-center hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/30 transition-all text-current shadow-lg group`}
                        >
                          <Trash2 className="w-5 h-5 opacity-40 group-hover:opacity-100" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : isGenerating ? (
                <motion.div 
                  key="generating"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-1 flex flex-col items-center justify-center min-h-[400px] mb-10"
                >
                  <div className="relative mb-10">
                    <motion.div 
                      animate={{ 
                        scale: [1, 1.4, 1], 
                        opacity: [0.1, 0.3, 0.1],
                        rotate: 360
                      }}
                      transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                      className="absolute -inset-10 rounded-full border-2 border-dashed border-[#7C5CFF]/20"
                    />
                    <motion.div 
                      animate={{ scale: [1, 1.1, 1], opacity: [0.2, 0.5, 0.2] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="absolute inset-0 rounded-full bg-[#7C5CFF]/20 blur-[40px]"
                    />
                    <div className={`w-32 h-32 rounded-[40px] ${bgSurface} border border-[#7C5CFF]/30 flex items-center justify-center relative z-10 shadow-3xl`}>
                      <Loader2 className="w-12 h-12 text-[#7C5CFF] animate-spin" />
                    </div>
                  </div>
                  <h3 className="text-2xl font-black tracking-tighter mb-3 uppercase italic">{t('audio.studio.generating')}</h3>
                  <p className={`text-sm ${textSec} font-medium max-w-[240px] text-center leading-relaxed`}>{t('audio.studio.generating_desc')}</p>
                </motion.div>
              ) : (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex-1 flex flex-col items-center justify-center min-h-[400px] text-center mb-10"
                >
                  <div className="w-28 h-28 rounded-[48px] bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 flex items-center justify-center mb-10 group cursor-pointer hover:bg-[#7C5CFF]/5 hover:border-[#7C5CFF]/20 transition-all">
                    <Volume2 className="w-12 h-12 opacity-15 group-hover:opacity-40 group-hover:text-[#7C5CFF] transition-all" />
                  </div>
                  <h3 className="text-3xl font-black tracking-tighter mb-4 uppercase">{t('audio.studio.empty_title')}</h3>
                  <p className={`text-base ${textSec} max-w-sm font-medium leading-relaxed opacity-60`}>
                    {t('audio.studio.empty_desc')}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="w-full z-20"
            >
              <div className={`relative rounded-[40px] border ${borderCol} ${bgSurface} shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] dark:shadow-[0_32px_64px_-16px_rgba(0,0,0,0.4)] focus-within:ring-2 focus-within:ring-[#7C5CFF]/30 transition-all overflow-hidden`}>
                <div className="flex items-center justify-between px-8 py-5 border-b border-black/5 dark:border-white/5 bg-black/[0.01] dark:bg-white/[0.01]">
                  <div className="flex items-center">
                    <div className="w-6 h-6 rounded-lg bg-[#7C5CFF]/10 flex items-center justify-center mr-3">
                      <Type className="w-3 h-3 text-[#7C5CFF]" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">{t('audio.studio.script_editor')}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="hidden sm:flex items-center space-x-2">
                       <span className="text-[10px] font-bold opacity-30">AI ASSISTANT</span>
                       <div className="w-1 h-1 rounded-full bg-[#7C5CFF]" />
                    </div>
                  </div>
                </div>
                
                <textarea 
                  value={text}
                  onChange={e => setText(e.target.value)}
                  onKeyDown={e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') handleGenerateAudio(); }}
                  placeholder={t('audio.studio.placeholder')}
                  className="w-full min-h-[180px] p-8 bg-transparent outline-none resize-none text-lg font-medium placeholder:text-[#8A8A90]/30 leading-relaxed font-sans"
                />
                
                <div className="flex flex-col sm:flex-row items-center justify-between p-6 bg-black/[0.03] dark:bg-white/[0.03] gap-4">
                  <div className="flex items-center flex-wrap gap-2 justify-center sm:justify-start">
                    {['audio.studio.tag_pause', 'audio.studio.tag_emphasis', 'audio.studio.tag_sigh', 'audio.studio.tag_laugh'].map(key => (
                      <button 
                        key={key}
                        onClick={() => insertTag(t(key))}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${bgSurface} border ${borderCol} hover:border-[#7C5CFF]/40 hover:bg-[#7C5CFF]/5 shadow-sm active:scale-95`}
                      >
                        [{t(key)}]
                      </button>
                    ))}
                    <div className="w-px h-6 bg-black/10 dark:bg-white/10 mx-2 hidden sm:block" />
                    <button 
                      onClick={() => setMode('advanced')}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${bgSurface} border ${borderCol} ${textSec} hover:text-[#7C5CFF] hover:border-[#7C5CFF]/20 shadow-sm active:scale-95`}
                    >
                      <Wand2 className="w-3.5 h-3.5" />
                      <span>{selectedVoice}</span>
                    </button>
                  </div>

                  <button 
                    disabled={isGenerating || !text.trim()} 
                    onClick={handleGenerateAudio} 
                    className="group relative w-full sm:w-auto h-14 px-10 rounded-[22px] text-white font-black uppercase tracking-widest text-[11px] transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:scale-100 shadow-xl shadow-[#7C5CFF]/30"
                    style={{ backgroundColor: accentColor }}
                  >
                    <div className="flex items-center justify-center space-x-3 relative z-10">
                      {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                      <span>{t('audio.studio.generate_btn')}</span>
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                  </button>
                </div>
              </div>
            </motion.div>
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
            className={`fixed top-0 right-0 h-full w-[360px] bg-white/90 dark:bg-[#1C1C1F]/90 backdrop-blur-2xl border-l ${borderCol} z-[100] shadow-2xl flex flex-col`}
          >
            <div className={`h-14 border-b ${borderCol} flex items-center justify-between px-6 shrink-0`}>
              <h3 className="font-bold flex items-center space-x-2 text-sm">
                <Settings2 className="w-4 h-4 text-[#7C5CFF]" />
                <span>{t('audio.settings.voice_config')}</span>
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
                <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">{t('audio.settings.voice_id')}</label>
                <div className={`p-5 rounded-2xl border ${borderCol} bg-black/5 dark:bg-white/5 space-y-4`}>
                   <div className="flex items-center space-x-4">
                     <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#7C5CFF] to-[#A855F7] shadow-xl shadow-[#7C5CFF]/20" />
                     <div className="flex-1">
                       <select 
                         value={selectedVoice} 
                         onChange={(e) => setSelectedVoice(e.target.value)}
                         className="w-full bg-transparent font-bold text-sm outline-none cursor-pointer appearance-none"
                       >
                         {['Aoede', 'Zephyr', 'Charon', 'Kore', 'Puck', 'Fenrir'].map(v => (
                           <option key={v} value={v}>{v}</option>
                         ))}
                       </select>
                       <p className="text-[10px] text-[#7C5CFF] font-bold uppercase mt-0.5">{t('audio.settings.voice_neutral')}</p>
                     </div>
                   </div>
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">{t('audio.settings.location')}</label>
                <select 
                  value={selectedAccent}
                  onChange={e => setSelectedAccent(e.target.value)}
                  className={`w-full bg-black/5 dark:bg-white/5 border ${borderCol} rounded-2xl p-4 outline-none text-sm font-medium transition-all focus:border-[#7C5CFF]`}
                >
                   {[
                     { id: 'castellano', label: t('audio.settings.accent.castellano') },
                     { id: 'latino', label: t('audio.settings.accent.latino') },
                     { id: 'mexicano', label: t('audio.settings.accent.mexicano') },
                     { id: 'colombiano', label: t('audio.settings.accent.colombiano') },
                     { id: 'argentino', label: t('audio.settings.accent.argentino') }
                   ].map(a => (
                     <option key={a.id} value={a.label}>{a.label}</option>
                   ))}
                </select>
              </div>

              <div className="space-y-10 pt-4">
                {[
                  { label: t('audio.settings.speed'), value: speed, min: 0.5, max: 2, step: 0.1, set: (v: any) => setSpeed(v), unit: 'x' },
                  { label: t('audio.settings.stability'), value: stability, min: 0, max: 100, step: 1, set: (v: any) => setStability(v), unit: '%' },
                  { label: t('audio.settings.emotion'), value: emotionalIntensity, min: 0, max: 100, step: 1, set: (v: any) => setEmotionalIntensity(v), unit: '%' }
                ].map(slider => (
                  <div key={slider.label} className="space-y-4">
                    <div className="flex justify-between items-end">
                      <span className="text-sm font-bold">{slider.label}</span>
                      <span className="text-xs font-mono opacity-50">{slider.value}{slider.unit}</span>
                    </div>
                    <div className="relative h-2 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
                      <div 
                        className="absolute top-0 left-0 h-full bg-[#7C5CFF] rounded-full transition-all"
                        style={{ width: `${((slider.value - slider.min) / (slider.max - slider.min)) * 100}%` }}
                      />
                      <input 
                        type="range" min={slider.min} max={slider.max} step={slider.step}
                        value={slider.value} onChange={e => slider.set(parseFloat(e.target.value))}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {activeBrand && (
                <div className="p-5 rounded-2xl bg-[#7C5CFF]/10 border border-[#7C5CFF]/20">
                  <div className="flex items-center space-x-2 mb-2">
                    <Sparkles className="w-4 h-4 text-[#7C5CFF]" />
                    <span className="text-xs font-bold text-[#7C5CFF]">{t('audio.settings.brand_sync')}</span>
                  </div>
                  <p className="text-[11px] leading-relaxed opacity-70">
                    {t('audio.settings.brand_sync_desc').replace('la marca seleccionada', activeBrand.name)}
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

      {/* Right Sidebar - Recent History */}
      {activeBrand && assets && assets.length > 0 && (
        <aside className={`w-[300px] flex-shrink-0 border-l ${borderCol} ${bgSurface} p-6 hidden lg:flex flex-col z-10`}>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 flex items-center">
              <History className="w-4 h-4 mr-2" />
              {t('common.recent')}
            </h3>
          </div>
          
          <div className="flex-1 overflow-y-auto space-y-4 custom-scrollbar pr-1">
            {assets.filter(a => a.module === 'audio').slice(-10).reverse().map(asset => (
              <motion.div 
                layoutId={asset.id}
                key={asset.id} 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`group p-4 rounded-2xl ${bgSurface} border ${borderCol} hover:border-[#7C5CFF]/40 transition-all cursor-pointer relative shadow-sm hover:shadow-xl`}
              >
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-[#7C5CFF]/10 flex items-center justify-center text-[#7C5CFF]">
                    <Mic className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider opacity-40">{t('audio.studio.audio_clip')}</p>
                    <p className="text-[11px] font-semibold truncate capitalize">{(asset.config as any)?.voice || t('audio.studio.voice_ia')}</p>
                  </div>
                </div>
                
                <p className={`text-[11px] ${textSec} line-clamp-2 mb-4 leading-relaxed italic`}>"{asset.prompt}"</p>
                
                <div className="flex items-center justify-between">
                   <button 
                    onClick={() => {
                      const audio = new Audio(asset.url);
                      audio.play();
                    }}
                    className={`p-2 rounded-lg ${bgMain} border ${borderCol} hover:bg-[#7C5CFF]/10 hover:border-[#7C5CFF]/30 transition-all`}
                   >
                     <Play className="w-3.5 h-3.5 fill-current" />
                   </button>
                   <button 
                    onClick={() => {
                      const a = document.createElement('a'); 
                      a.href=asset.url; 
                      a.download=`locucion-${asset.id}.wav`; 
                      a.click()
                    }}
                    className={`p-2 rounded-lg ${bgMain} border ${borderCol} hover:bg-emerald-500/10 hover:border-emerald-500/30 transition-all`}
                   >
                     <Download className="w-3.5 h-3.5" />
                   </button>
                </div>
              </motion.div>
            ))}
          </div>
        </aside>
      )}
    </div>
  );
};
