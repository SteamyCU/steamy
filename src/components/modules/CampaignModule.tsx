import React, { useState } from 'react';
import { Brand, GeneratedAsset } from '../../types';
import { Sparkles, Loader2, Plus, MessageSquare, Image as ImageIcon, Send, MapPin, Globe, Share2, BarChart3, TrendingUp, History, Copy, Trash2, CheckCircle2, ChevronRight, Layout, Megaphone } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAIProxy } from '../../lib/geminiClient';
import { useLanguage } from '../../lib/i18n';

interface CampaignModuleProps {
  activeBrand: Brand;
  theme: 'dark' | 'light';
}

export const CampaignModule: React.FC<CampaignModuleProps> = ({ activeBrand, theme }) => {
  const { t } = useLanguage();
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [ideas, setIdeas] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const generateIdeas = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const prompt = `Usuario: Negocio de ${activeBrand.strategy?.slogan || activeBrand.name} con estilo ${activeBrand.strategy?.keywords?.join(', ')}. Describe 4 ideas de campaña en redes sociales enfocadas en "${topic}".`;
      let systemInstruction = "Eres un especialista en marketing creativo.";
      const ai = new GoogleGenAIProxy();
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `${systemInstruction}\n\n${prompt}`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: "object",
          properties: {
            ideas: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  titulo: { type: "string" },
                  descripcion: { type: "string" },
                  canalSugerido: { type: "string" }
                },
                required: ["titulo", "descripcion", "canalSugerido"]
              }
            }
          },
          required: ["ideas"]
        }
      });

      if (response && response.text) {
        let cleanJson = response.text.replace(/```json/g, '').replace(/```/g, '').trim();
        const data = JSON.parse(cleanJson);
        setIdeas(data.ideas || []);
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const [loadingPosts, setLoadingPosts] = useState<Record<number, boolean>>({});
  const [generatedPosts, setGeneratedPosts] = useState<Record<number, any>>({});

  const generatePost = async (idea: any, idx: number) => {
    setLoadingPosts(prev => ({ ...prev, [idx]: true }));
    try {
      const prompt = `Usuario: Usa la idea de campaña "${idea.titulo}" para un post de ${idea.canalSugerido} de 150 caracteres, incluye hashtags relevantes en español.`;
      const systemInstruction = "Eres community manager creativo y copywriter profesional de anuncios.";
      
      const ai = new GoogleGenAIProxy();
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `${systemInstruction}\n\n${prompt}`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: "object",
          properties: {
            titulo: { type: "string" },
            descripcion: { type: "string" },
            llamadoAccion: { type: "string" },
            textoPost: { type: "string" },
            imagenSugerida: { type: "string" }
          },
          required: ["titulo", "descripcion", "llamadoAccion", "textoPost", "imagenSugerida"]
        }
      });

      if (response && response.text) {
        let cleanJson = response.text.replace(/```json/g, '').replace(/```/g, '').trim();
        const data = JSON.parse(cleanJson);
        setGeneratedPosts(prev => ({ ...prev, [idx]: data }));
      }
    } catch (e: any) {
      console.error(e);
      alert("Error al generar el post: " + e.message);
    } finally {
      setLoadingPosts(prev => ({ ...prev, [idx]: false }));
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#FAFAFA] dark:bg-[#0A0A0B] overflow-y-auto w-full p-8 custom-scrollbar">
      <div className="max-w-4xl mx-auto w-full space-y-8">
         <motion.div
           initial={{ opacity: 0, y: -20 }}
           animate={{ opacity: 1, y: 0 }}
         >
           <h2 className="text-3xl font-black tracking-tight mb-2 uppercase italic">{t('campaign.studio.title')}</h2>
           <p className="text-[#8A8A90] text-sm font-medium">{t('campaign.studio.desc')}</p>
         </motion.div>

         <div className="bg-white dark:bg-[#141416] p-8 rounded-[32px] border border-[#E5E5E7] dark:border-[#26262A] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.05)] dark:shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)]">
            <div className="space-y-6">
              <div>
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[#8A8A90] mb-3 block">{t('campaign.studio.topic_label')}</label>
                <input 
                  type="text" 
                  value={topic}
                  onChange={e => setTopic(e.target.value)}
                  placeholder={t('campaign.studio.topic_placeholder')}
                  className="w-full bg-[#FAFAFA] dark:bg-[#0A0A0B] border border-[#E5E5E7] dark:border-[#26262A] rounded-2xl px-6 py-4 text-base font-medium focus:border-[#7C5CFF]/60 focus:ring-4 focus:ring-[#7C5CFF]/10 outline-none transition-all text-[#09090B] dark:text-[#F5F5F7] placeholder:opacity-30"
                />
              </div>
              <button
                onClick={generateIdeas}
                disabled={loading || !topic.trim()}
                className="w-full sm:w-auto h-14 bg-[#7C5CFF] hover:bg-[#7C5CFF]/90 disabled:opacity-50 text-white font-black uppercase tracking-widest px-10 rounded-[22px] transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center space-x-3 shadow-xl shadow-[#7C5CFF]/30"
                style={{ backgroundColor: activeBrand.colors.primary }}
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                <span>{t('campaign.studio.generate_btn')}</span>
              </button>
            </div>
            {error && <p className="text-red-500 text-sm mt-4 font-bold uppercase tracking-wider">{error}</p>}
         </div>

         {ideas.length > 0 && (
           <div className="space-y-6">
             <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#8A8A90] opacity-60 px-2">{t('campaign.studio.ideas_title')}</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {ideas.map((idea, idx) => (
                 <motion.div 
                   key={idx}
                   initial={{ opacity: 0, scale: 0.95 }}
                   animate={{ opacity: 1, scale: 1 }}
                   transition={{ delay: idx * 0.1 }}
                   className="bg-white dark:bg-[#141416] p-8 rounded-[32px] border border-[#E5E5E7] dark:border-[#26262A] flex flex-col justify-between shadow-xl hover:shadow-2xl transition-all group"
                 >
                   <div>
                     <span className="text-[10px] font-black px-3 py-1 rounded-full bg-[#7C5CFF]/10 text-[#7C5CFF] mb-4 inline-block uppercase tracking-widest border border-[#7C5CFF]/20">
                       {idea.canalSugerido}
                     </span>
                     <h4 className="font-black text-xl mb-3 text-[#09090B] dark:text-[#F5F5F7] leading-tight">{idea.titulo}</h4>
                     <p className={`text-sm ${theme === 'dark' ? 'text-[#8A8A90]' : 'text-[#6E6E76]'} font-medium leading-relaxed mb-8`}>{idea.descripcion}</p>
                   </div>
                   <button 
                     onClick={() => generatePost(idea, idx)}
                     disabled={loadingPosts[idx]}
                     className="flex items-center gap-2.5 text-[11px] font-black uppercase tracking-widest text-[#7C5CFF] hover:opacity-70 transition-opacity"
                   >
                     {loadingPosts[idx] ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageSquare className="w-4 h-4" />} 
                     {generatedPosts[idx] ? t('campaign.studio.regenerate_post') : t('campaign.studio.generate_post')}
                   </button>

                   {generatedPosts[idx] && (
                     <motion.div 
                       initial={{ opacity: 0, y: 10 }}
                       animate={{ opacity: 1, y: 0 }}
                       className="mt-6 p-6 bg-black/[0.02] dark:bg-white/[0.02] rounded-3xl border border-black/5 dark:border-white/5 space-y-4 relative"
                     >
                       <div className="absolute top-0 right-0 p-4 opacity-10">
                          <Sparkles className="w-12 h-12 text-[#7C5CFF]" />
                       </div>
                       <div>
                          <p className="text-[10px] uppercase font-black tracking-widest text-[#8A8A90] mb-1.5 opacity-60">{t('campaign.studio.hook_label')}</p>
                          <p className="text-sm font-bold text-[#09090B] dark:text-[#F5F5F7]">{generatedPosts[idx].titulo}</p>
                       </div>
                       <div>
                          <p className="text-[10px] uppercase font-black tracking-widest text-[#8A8A90] mb-1.5 opacity-60">{t('campaign.studio.post_text_label')}</p>
                          <p className="text-sm text-[#09090B] dark:text-[#F5F5F7] whitespace-pre-wrap font-medium leading-relaxed">{generatedPosts[idx].textoPost}</p>
                       </div>
                       <div>
                          <p className="text-[10px] uppercase font-black tracking-widest text-[#8A8A90] mb-1.5 opacity-60">{t('campaign.studio.cta_label')}</p>
                          <p className="text-sm font-black text-[#7C5CFF]">{generatedPosts[idx].llamadoAccion}</p>
                       </div>
                       <div className="pt-2">
                          <p className="text-[10px] uppercase font-black tracking-widest text-[#8A8A90] mb-1.5 opacity-60">{t('campaign.studio.suggested_image_label')}</p>
                          <p className="text-xs text-[#8A8A90] italic flex items-center gap-2 font-medium">
                            <ImageIcon className="w-3.5 h-3.5" /> {generatedPosts[idx].imagenSugerida}
                          </p>
                       </div>
                     </motion.div>
                   )}
                 </motion.div>
               ))}
             </div>
           </div>
         )}
      </div>
    </div>
  );
};
