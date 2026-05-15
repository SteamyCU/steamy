import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Download, RotateCw, Copy, Trash2, Image as ImageIcon, Film, Mic, Calendar, Tag, Settings as SettingsIcon } from 'lucide-react';
import { GeneratedAsset, Brand } from '../types';
import { useLanguage } from '../lib/i18n';

interface AssetDetailModalProps {
  asset: GeneratedAsset | null;
  brand?: Brand;
  onClose: () => void;
  onDelete: (id: string) => void;
  onRegenerate: (asset: GeneratedAsset) => void;
}

export const AssetDetailModal: React.FC<AssetDetailModalProps> = ({ asset, brand, onClose, onDelete, onRegenerate }) => {
  const { t, language } = useLanguage();
  if (!asset) return null;

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = asset.url;
    const ext = asset.type === 'image' ? 'png' : asset.type === 'video' ? 'mp4' : asset.type === 'audio' ? 'wav' : 'png';
    a.download = `${asset.type}-${asset.id.slice(0, 8)}.${ext}`;
    a.click();
  };

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(asset.prompt).then(() => {
      // feedback visual sutil
      const btn = document.getElementById('copy-prompt-btn');
      if (btn) {
        const original = btn.textContent;
        btn.textContent = t('asset.modal.copied');
        setTimeout(() => { if (btn) btn.textContent = original; }, 1200);
      }
    });
  };

  const formattedDate = new Date(asset.createdAt).toLocaleString(language === 'es' ? 'es-ES' : language === 'pt' ? 'pt-BR' : language === 'fr' ? 'fr-FR' : 'en-US', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  const TypeIcon = asset.type === 'image' ? ImageIcon : asset.type === 'video' ? Film : Mic;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="bg-white dark:bg-[#141416] rounded-3xl border border-[#E5E5E7] dark:border-[#26262A] max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col md:flex-row shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Preview lateral */}
          <div className="md:w-2/3 bg-black/95 flex items-center justify-center min-h-[300px] md:min-h-[600px] relative">
            {asset.type === 'image' && (
              <img src={asset.url} className="max-w-full max-h-full object-contain" alt="" />
            )}
            {asset.type === 'audio' && (
              <div className="w-full p-12 flex flex-col items-center justify-center">
                <Mic className="w-20 h-20 text-white/30 mb-6" />
                <audio controls src={asset.url} className="w-full max-w-md" />
              </div>
            )}
            {asset.type === 'video' && (
              <video controls src={asset.url} className="max-w-full max-h-full" />
            )}
            {asset.type === 'multimodal' && (
              <div className="w-full p-12 flex flex-col items-center justify-center text-white/60">
                <Film className="w-20 h-20 mb-4" />
                <span className="text-sm">{t('asset.modal.multimodal_item')}</span>
              </div>
            )}
            <button onClick={onClose} className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 backdrop-blur hover:bg-white/20 text-white flex items-center justify-center transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Info lateral */}
          <div className="md:w-1/3 flex flex-col overflow-y-auto">
            <div className="p-6 border-b border-[#E5E5E7] dark:border-[#26262A]">
              <div className="flex items-center space-x-2 mb-3">
                <TypeIcon className="w-4 h-4 text-[#7C5CFF]" />
                <span className="text-xs font-bold uppercase tracking-widest text-[#7C5CFF]">
                  {asset.type === 'image' ? t('nav.image') : asset.type === 'video' ? t('nav.video') : asset.type === 'audio' ? t('nav.audio') : t('nav.multimodal')}
                </span>
                {brand && (
                  <span className="ml-auto px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider text-white" style={{ backgroundColor: brand.colors.primary }}>
                    {brand.name}
                  </span>
                )}
              </div>
              <p className="text-sm text-[#09090B] dark:text-[#F5F5F7] leading-relaxed italic">"{asset.prompt}"</p>
              <button id="copy-prompt-btn" onClick={handleCopyPrompt} className="mt-3 text-[10px] font-bold uppercase tracking-wider text-[#7C5CFF] hover:opacity-70 flex items-center space-x-1.5">
                <Copy className="w-3 h-3" />
                <span>{t('asset.modal.copy_prompt')}</span>
              </button>
            </div>

            <div className="p-6 space-y-4 flex-1">
              <div className="flex items-start space-x-3">
                <Calendar className="w-4 h-4 text-[#8A8A90] mt-0.5" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#8A8A90]">{t('asset.modal.created_at')}</p>
                  <p className="text-sm text-[#09090B] dark:text-[#F5F5F7]">{formattedDate}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Tag className="w-4 h-4 text-[#8A8A90] mt-0.5" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#8A8A90]">{t('asset.modal.module')}</p>
                  <p className="text-sm text-[#09090B] dark:text-[#F5F5F7] capitalize">{asset.module}</p>
                </div>
              </div>

              {asset.config && Object.keys(asset.config).length > 0 && (
                <div className="flex items-start space-x-3">
                  <SettingsIcon className="w-4 h-4 text-[#8A8A90] mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#8A8A90] mb-1.5">{t('asset.modal.configuration')}</p>
                    <div className="space-y-1">
                      {Object.entries(asset.config).map(([k, v]) => (
                        <div key={k} className="flex justify-between text-xs">
                          <span className="text-[#8A8A90] capitalize">{k}</span>
                          <span className="text-[#09090B] dark:text-[#F5F5F7] font-medium truncate ml-2">{String(v).slice(0, 30)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-[#E5E5E7] dark:border-[#26262A] space-y-2">
              <button onClick={() => { onRegenerate(asset); onClose(); }} className="w-full py-3 bg-[#7C5CFF] hover:bg-[#6D4EF2] text-white rounded-xl font-bold flex items-center justify-center space-x-2 transition-colors">
                <RotateCw className="w-4 h-4" />
                <span>{t('asset.modal.regenerate')}</span>
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={handleDownload} className="py-2.5 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 rounded-xl font-medium text-sm flex items-center justify-center space-x-2 text-[#09090B] dark:text-[#F5F5F7] transition-colors">
                  <Download className="w-4 h-4" />
                  <span>{t('asset.modal.download')}</span>
                </button>
                <button onClick={() => { if(confirm(t('asset.modal.delete_confirm'))) { onDelete(asset.id); onClose(); }}} className="py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl font-medium text-sm flex items-center justify-center space-x-2 transition-colors">
                  <Trash2 className="w-4 h-4" />
                  <span>{t('profile.logout.delete')}</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
