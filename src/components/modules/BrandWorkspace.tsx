import React, { useState, useMemo } from 'react';
import { Brand, GeneratedAsset, BrandId } from '../../types';
import { ImageModule } from './ImageModule';
import { VideoModule } from './VideoModule';
import { AudioModule } from './AudioModule';
import { MultimodalModule } from './MultimodalModule';
import { CampaignModule } from './CampaignModule';
import { ProductModule } from './ProductModule';
import { SocialModule } from './SocialModule';
import { BrandManager } from './BrandManager';
import { 
  Image as ImageIcon, Film, Mic, Sparkles, LayoutGrid, History, 
  Settings2, Edit3, ArrowLeft, Download, Trash2, Play, Search, Filter, Grid3x3, List, Calendar, ChevronDown, LayoutDashboard, BarChart3, TrendingUp
} from 'lucide-react';
import { AssetDetailModal } from '../AssetDetailModal';
import { useLanguage } from '../../lib/i18n';

interface BrandWorkspaceProps {
  brand: Brand;
  brands: Brand[];
  setBrands: (brands: Brand[]) => void;
  activeTab: string;
  onChangeTab: (tab: any) => void;
  onClose: () => void;
  assets: GeneratedAsset[];
  addAsset: (asset: any) => void;
  deleteAsset: (id: string) => void;
  theme: 'dark' | 'light';
  pendingRegeneration: GeneratedAsset | null;
  onRegenerationConsumed: () => void;
  onRegenerate: (asset: GeneratedAsset) => void;
  setActiveBrandId: (id: string | null) => void;
}

export const BrandWorkspace: React.FC<BrandWorkspaceProps> = ({ 
  brand, brands, setBrands, activeTab, onChangeTab, onClose, assets, addAsset, deleteAsset, theme, pendingRegeneration, onRegenerationConsumed, onRegenerate, setActiveBrandId 
}) => {
  const { t, formatDate } = useLanguage();
  
  const bgMain = theme === 'dark' ? 'bg-[#0A0A0B]' : 'bg-[#F4F4F5]';
  const textMain = theme === 'dark' ? 'text-[#F5F5F7]' : 'text-[#09090B]';
  const borderCol = theme === 'dark' ? 'border-[#26262A]' : 'border-[#E5E5E7]';
  const textSec = theme === 'dark' ? 'text-[#8A8A90]' : 'text-[#6E6E76]';

  const [galleryFilter, setGalleryFilter] = useState<'all' | 'image' | 'video' | 'audio'>('all');
  const [galleryDateFilter, setGalleryDateFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [gallerySearch, setGallerySearch] = useState('');
  const [galleryView, setGalleryView] = useState<'grid' | 'list'>('grid');
  const [selectedAsset, setSelectedAsset] = useState<GeneratedAsset | null>(null);

  // Filtrado memoizado
  const filteredAssets = useMemo(() => {
    let list = [...assets];
    if (galleryFilter !== 'all') list = list.filter(a => a.type === galleryFilter);
    if (gallerySearch.trim()) {
      const q = gallerySearch.toLowerCase();
      list = list.filter(a => a.prompt.toLowerCase().includes(q));
    }
    if (galleryDateFilter !== 'all') {
      const now = Date.now();
      const ranges = { today: 86400000, week: 604800000, month: 2592000000 };
      const limit = now - ranges[galleryDateFilter];
      list = list.filter(a => new Date(a.createdAt).getTime() >= limit);
    }
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [assets, galleryFilter, galleryDateFilter, gallerySearch]);

  return (
    <div className={`flex flex-col h-full w-full ${bgMain} ${textMain} overflow-hidden`}>
      {/* Header Minimalista - Navegación Principal */}
      <div className={`h-16 px-4 md:px-8 border-b ${borderCol} flex items-center justify-between shrink-0 bg-white/80 dark:bg-[#141416]/80 backdrop-blur-md z-10 relative`}>
        <div className="flex flex-1 items-center space-x-6 overflow-hidden">
          {/* Brand Identity & Back */}
          <div className="flex items-center space-x-3 pr-6 border-r border-[#E5E5E7] dark:border-[#26262A] shrink-0">
             <button onClick={onClose} className="p-2 -ml-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors group">
               <ArrowLeft className="w-4 h-4 text-[#8A8A90] group-hover:text-current" />
             </button>
             {brand.logo ? (
               <img src={brand.logo} className="w-6 h-6 rounded border border-black/10 dark:border-white/10 object-cover bg-white" alt="Logo" />
             ) : (
               <div className="w-6 h-6 rounded bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10" />
             )}
             <span className="font-bold text-sm tracking-tight truncate max-w-[120px] hidden sm:block">{brand.name}</span>
          </div>

          {/* Spacer */}
          <div className="flex-1" />
        </div>

        {/* Right Actions */}
        <div className="flex items-center space-x-6 pl-4 shrink-0">
           <div className="flex flex-col items-end hidden lg:flex">
             <span className="text-[10px] font-bold text-[#8A8A90] uppercase leading-none">{t('workspace.stats.assets')}</span>
             <span className="text-sm font-bold">{assets.length}</span>
           </div>
           <button 
             onClick={() => onChangeTab('kit')}
             className={`flex items-center space-x-2 text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-sm border border-transparent
               ${activeTab === 'kit' ? 'bg-[#09090B] text-white dark:bg-white dark:text-[#09090B]' : 'bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-[#8A8A90] hover:text-[#09090B] dark:hover:text-[#F5F5F7]'}`}
           >
             <Settings2 className="w-3.5 h-3.5" />
             <span className="hidden sm:inline">BRAND KIT</span>
           </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden relative flex flex-col">
        {activeTab === 'overview' && (
          <div className="p-8 h-full overflow-y-auto custom-scrollbar">
             <div className="max-w-6xl mx-auto space-y-8">
                {/* Greeting & Stats */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                   <div>
                     <h2 className="text-3xl font-light tracking-tight mb-2">{t('workspace.overview.welcome')} <span className="font-bold" style={{color: brand.colors.primary}}>{brand.name}</span></h2>
                     <p className={textSec}>{t('workspace.overview.subtitle')}</p>
                     
                     {brand.social && Object.entries(brand.social).some(([k,v]) => !!v) && (
                       <div className="flex flex-wrap items-center gap-2 mt-4">
                         {Object.entries(brand.social).map(([network, handleVal]) => {
                           const handle = handleVal as string;
                           if (!handle) return null;
                           return (
                             <a key={network} href={handle.startsWith('http') ? handle : `https://${network}.com/${handle.replace('@', '')}`} target="_blank" rel="noreferrer" className="text-xs font-bold px-3 py-1.5 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-[#09090B] dark:text-[#F5F5F7] transition-all capitalize flex items-center gap-1.5 border border-transparent hover:border-[#E5E5E7] dark:hover:border-[#26262A]">
                               {network}
                             </a>
                           );
                         })}
                       </div>
                     )}
                   </div>
                   
                   <div className="flex items-center gap-4">
                     <div className="bg-white dark:bg-[#141416] p-4 rounded-2xl border border-[#E5E5E7] dark:border-[#26262A] flex items-center gap-4 shadow-sm">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center bg-[#7C5CFF]/10 text-[#7C5CFF]">
                          <BarChart3 className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-xs font-bold uppercase tracking-widest text-[#8A8A90]">{t('workspace.stats.total')}</p>
                          <p className="text-2xl font-bold">{assets.length} <span className="text-sm font-medium text-[#8A8A90] normal-case">{t('workspace.stats.unit')}</span></p>
                        </div>
                     </div>
                   </div>
                </div>

                {/* Brand Kit Data Snapshot */}
                {(brand.strategy?.slogan || (brand.strategy?.hashtags && brand.strategy.hashtags.length > 0) || (brand.market?.regions && brand.market.regions.length > 0)) && (
                  <div className="bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] p-6 rounded-3xl shadow-sm flex flex-col md:flex-row gap-6 items-start md:items-center justify-between relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-black/5 dark:from-white/5 to-transparent rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                    <div className="flex-1 relative z-10">
                       <h3 className="text-xs font-bold uppercase tracking-widest text-[#8A8A90] mb-2">{t('brand.slogan_label')}</h3>
                       <p className="text-2xl font-bold text-[#09090B] dark:text-[#F5F5F7] italic leading-tight">
                         {brand.strategy?.slogan ? `"${brand.strategy.slogan}"` : t('brand.no_slogan')}
                       </p>
                    </div>
                    
                    <div className="flex-1 flex flex-col md:items-end gap-3 relative z-10">
                       
                       {brand.strategy?.hashtags && brand.strategy.hashtags.length > 0 && (
                         <div className="flex flex-col md:items-end">
                           <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#8A8A90] mb-1.5">{t('brand.hashtags_label')}</h3>
                           <div className="flex flex-wrap md:justify-end gap-1.5">
                             {brand.strategy.hashtags.map((tag, i) => (
                               <span key={i} onClick={() => navigator.clipboard.writeText(tag)} className="px-2 py-1 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 rounded cursor-pointer text-xs font-semibold text-[#09090B] dark:text-[#F5F5F7] transition-colors">
                                 {tag}
                               </span>
                             ))}
                           </div>
                         </div>
                       )}

                       {brand.market?.regions && brand.market.regions.length > 0 && (
                         <div className="flex flex-col md:items-end w-full">
                           <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#8A8A90] mb-1.5">{t('brand.markets_label')}</h3>
                           <p className="text-sm font-semibold text-[#8A8A90] dark:text-[#6E6E76] text-right">{brand.market.regions.join(' • ')}</p>
                         </div>
                       )}
                    </div>
                  </div>
                )}

                {/* Quick Actions / Generators */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                   <button onClick={() => onChangeTab('image')} className="group relative overflow-hidden rounded-3xl p-6 bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] hover:border-blue-500 hover:shadow-xl transition-all text-left flex flex-col h-full">
                     <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-blue-500/20 transition-all" />
                     <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center mb-6 shrink-0">
                       <ImageIcon className="w-6 h-6" />
                     </div>
                     <div className="flex-1">
                       <h3 className="text-xl font-bold mb-2">{t('workspace.nav.images')}</h3>
                       <p className="text-sm text-[#8A8A90] font-medium leading-relaxed">{t('workspace.image_desc')}</p>
                     </div>
                     
                     <div className="mt-6 flex items-center gap-3">
                       <span className="text-sm font-bold text-blue-500">{t('common.create_now')}</span>
                       <ArrowLeft className="w-4 h-4 text-blue-500 rotate-180 group-hover:translate-x-1 transition-transform" />
                     </div>
                   </button>

                   <button onClick={() => onChangeTab('video')} className="group relative overflow-hidden rounded-3xl p-6 bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] hover:border-emerald-500 hover:shadow-xl transition-all text-left flex flex-col h-full">
                     <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-emerald-500/20 transition-all" />
                     <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-6 shrink-0">
                       <Film className="w-6 h-6" />
                     </div>
                     <div className="flex-1">
                       <h3 className="text-xl font-bold mb-2">{t('workspace.nav.videos')}</h3>
                       <p className="text-sm text-[#8A8A90] font-medium leading-relaxed">{t('workspace.video_desc')}</p>
                     </div>
                     
                     <div className="mt-6 flex items-center gap-3">
                       <span className="text-sm font-bold text-emerald-500">{t('common.create_now')}</span>
                       <ArrowLeft className="w-4 h-4 text-emerald-500 rotate-180 group-hover:translate-x-1 transition-transform" />
                     </div>
                   </button>

                   <button onClick={() => onChangeTab('audio')} className="group relative overflow-hidden rounded-3xl p-6 bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] hover:border-amber-500 hover:shadow-xl transition-all text-left flex flex-col h-full">
                     <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-amber-500/20 transition-all" />
                     <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center mb-6 shrink-0">
                       <Mic className="w-6 h-6" />
                     </div>
                     <div className="flex-1">
                       <h3 className="text-xl font-bold mb-2">{t('workspace.nav.audio')}</h3>
                       <p className="text-sm text-[#8A8A90] font-medium leading-relaxed">{t('workspace.audio_desc')}</p>
                     </div>
                     
                     <div className="mt-6 flex items-center gap-3">
                       <span className="text-sm font-bold text-amber-500">{t('common.create_now')}</span>
                       <ArrowLeft className="w-4 h-4 text-amber-500 rotate-180 group-hover:translate-x-1 transition-transform" />
                     </div>
                   </button>

                   <button onClick={() => onChangeTab('multimodal')} className="group relative overflow-hidden rounded-3xl p-6 bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] hover:border-[#7C5CFF] hover:shadow-xl transition-all text-left flex flex-col h-full">
                     <div className="absolute top-0 right-0 w-32 h-32 bg-[#7C5CFF]/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-[#7C5CFF]/20 transition-all" />
                     <div className="w-12 h-12 rounded-xl bg-[#7C5CFF]/10 text-[#7C5CFF] flex items-center justify-center mb-6 shrink-0">
                       <Sparkles className="w-6 h-6" />
                     </div>
                     <div className="flex-1">
                       <h3 className="text-xl font-bold mb-2">{t('workspace.nav.multimodal')}</h3>
                       <p className="text-sm text-[#8A8A90] font-medium leading-relaxed">{t('workspace.multimodal_desc')}</p>
                     </div>
                     
                     <div className="mt-6 flex items-center gap-3">
                       <span className="text-sm font-bold text-[#7C5CFF]">{t('common.create_now')}</span>
                       <ArrowLeft className="w-4 h-4 text-[#7C5CFF] rotate-180 group-hover:translate-x-1 transition-transform" />
                     </div>
                   </button>
                </div>

                {/* Recientes y Brand Stats */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                   <div className="lg:col-span-2">
                     <div className="flex items-center justify-between mb-4">
                       <h3 className="text-sm font-bold uppercase tracking-wider text-[#8A8A90]">{t('workspace.overview.recent')}</h3>
                       <button onClick={() => onChangeTab('gallery')} className="text-xs font-semibold text-[#7C5CFF] hover:opacity-70">{t('common.view_all')}</button>
                     </div>
                     
                     {assets.length > 0 ? (
                       <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                         {[...assets].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 6).map(asset => {
                           const TypeIcon = asset.type === 'image' ? ImageIcon : asset.type === 'video' ? Film : Mic;
                           return (
                             <button key={asset.id} onClick={() => setSelectedAsset(asset)} className="group relative aspect-square rounded-2xl overflow-hidden border border-[#E5E5E7] dark:border-[#26262A] bg-white dark:bg-[#141416] hover:border-[#7C5CFF] hover:shadow-lg transition-all text-left">
                               {asset.type === 'image' ? (
                                 <img src={asset.url} className="w-full h-full object-cover" alt="" />
                               ) : (
                                 <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#7C5CFF]/10 to-transparent">
                                   <TypeIcon className="w-8 h-8 text-[#7C5CFF]" />
                                 </div>
                               )}
                               <div className="absolute top-2 left-2 px-2 py-0.5 bg-black/70 backdrop-blur rounded text-[9px] font-bold uppercase tracking-wider text-white">
                                 {asset.type}
                               </div>
                             </button>
                           );
                         })}
                       </div>
                     ) : (
                       <div className="h-48 border-2 border-dashed border-[#E5E5E7] dark:border-[#26262A] rounded-3xl flex flex-col items-center justify-center text-center p-6">
                         <Sparkles className="w-8 h-8 text-[#8A8A90] opacity-30 mb-3" />
                         <p className="text-sm font-medium text-[#8A8A90]">{t('workspace.overview.no_assets')}</p>
                       </div>
                     )}
                   </div>

                   <div>
                     <h3 className="text-sm font-bold uppercase tracking-wider text-[#8A8A90] mb-4">{t('workspace.overview.brand_health')}</h3>
                     <div className="bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-3xl p-6 shadow-sm">
                        
                        <div className="space-y-4 mb-6">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#8A8A90]">{t('common.images')}</span>
                            <span className="text-sm font-bold">{assets.filter(a => a.type === 'image').length}</span>
                          </div>
                          <div className="w-full h-1.5 bg-black/5 dark:bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-500" style={{width: `${Math.min(100, (assets.filter(a => a.type === 'image').length / Math.max(1, assets.length)) * 100)}%`}} />
                          </div>

                          <div className="flex items-center justify-between mt-4">
                            <span className="text-xs font-semibold text-[#8A8A90]">{t('common.videos')}</span>
                            <span className="text-sm font-bold">{assets.filter(a => a.type === 'video').length}</span>
                          </div>
                          <div className="w-full h-1.5 bg-black/5 dark:bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500" style={{width: `${Math.min(100, (assets.filter(a => a.type === 'video').length / Math.max(1, assets.length)) * 100)}%`}} />
                          </div>

                          <div className="flex items-center justify-between mt-4">
                            <span className="text-xs font-semibold text-[#8A8A90]">{t('common.audios')}</span>
                            <span className="text-sm font-bold">{assets.filter(a => a.type === 'audio').length}</span>
                          </div>
                          <div className="w-full h-1.5 bg-black/5 dark:bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-amber-500" style={{width: `${Math.min(100, (assets.filter(a => a.type === 'audio').length / Math.max(1, assets.length)) * 100)}%`}} />
                          </div>
                        </div>

                        <button onClick={() => onChangeTab('kit')} className="w-full py-3 rounded-xl border border-[#E5E5E7] dark:border-[#26262A] text-xs font-bold uppercase tracking-widest hover:border-[#7C5CFF] hover:text-[#7C5CFF] transition-all flex items-center justify-center gap-2">
                           <Settings2 className="w-4 h-4" /> {t('workspace.brand_kit.config')}
                        </button>
                     </div>
                   </div>
                </div>
             </div>
          </div>
        )}

        {['image', 'video', 'audio', 'multimodal', 'campaigns', 'products'].includes(activeTab) && (
          <div className="flex-1 min-h-0 overflow-hidden">
            {activeTab === 'image' && <ImageModule activeBrand={brand} theme={theme} addAsset={addAsset} assets={assets.filter(a => a.module === 'image')} pendingRegeneration={pendingRegeneration} onRegenerationConsumed={onRegenerationConsumed} />}
            {activeTab === 'video' && <VideoModule activeBrand={brand} theme={theme} addAsset={addAsset} assets={assets.filter(a => a.module === 'video')} pendingRegeneration={pendingRegeneration} onRegenerationConsumed={onRegenerationConsumed} />}
            {activeTab === 'audio' && <AudioModule activeBrand={brand} theme={theme} addAsset={addAsset} assets={assets.filter(a => a.module === 'audio')} pendingRegeneration={pendingRegeneration} onRegenerationConsumed={onRegenerationConsumed} />}
            {activeTab === 'multimodal' && <MultimodalModule activeBrand={brand} theme={theme} addAsset={addAsset} assets={assets.filter(a => a.module === 'multimodal')} />}
            {activeTab === 'campaigns' && <CampaignModule activeBrand={brand} theme={theme} />}
            {activeTab === 'products' && <ProductModule activeBrand={brand} theme={theme} />}
          </div>
        )}
        
        {/* Recents Widget */}
        {['image', 'video', 'audio', 'multimodal'].includes(activeTab) && assets.filter(a => a.module === activeTab).length > 0 && (
          <div className="shrink-0 p-6 bg-white dark:bg-[#141416] border-t border-[#E5E5E7] dark:border-[#26262A]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#8A8A90]">Recientes en {brand.name}</h3>
              <button onClick={() => onChangeTab('gallery')} className="text-xs font-medium text-[#7C5CFF] hover:opacity-70">
                Ver toda la galería →
              </button>
            </div>
            <div className="flex space-x-3 overflow-x-auto pb-2">
              {[...assets]
                .filter(a => a.module === activeTab)
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .slice(0, 8)
                .map(asset => {
                  const TypeIcon = asset.type === 'image' ? ImageIcon : asset.type === 'video' ? Film : Mic;
                  return (
                    <button 
                      key={asset.id} 
                      onClick={() => setSelectedAsset(asset)} 
                      className="w-32 h-32 flex-shrink-0 rounded-xl overflow-hidden border border-[#E5E5E7] dark:border-[#26262A] bg-white dark:bg-[#141416] hover:border-[#7C5CFF] transition-all relative group"
                      title={asset.prompt}
                    >
                      {asset.type === 'image' ? (
                        <img src={asset.url} className="w-full h-full object-cover" alt="" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#7C5CFF]/20 to-transparent">
                          <TypeIcon className="w-8 h-8 text-[#7C5CFF]" />
                        </div>
                      )}
                      <div className="absolute inset-x-0 bottom-0 p-1.5 bg-gradient-to-t from-black/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                        <p className="text-[10px] text-white line-clamp-2 text-left">{asset.prompt}</p>
                      </div>
                    </button>
                  );
                })}
            </div>
          </div>
        )}

        {activeTab === 'kit' && (
          <div className="flex-1 w-full h-full min-h-0 overflow-hidden flex flex-col">
             <BrandManager brands={brands} setBrands={setBrands} activeBrandId={brand.id} setActiveBrandId={setActiveBrandId} onNavigate={() => onChangeTab('overview')} mode="edit" />
          </div>
        )}

        {/* Gallery */}
        {activeTab === 'gallery' && (
          <div className="p-8 h-full overflow-y-auto custom-scrollbar">
            <div className="space-y-6">
              {/* Header de filtros */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E5E5E7] dark:border-[#26262A]">
                <div>
                  <h2 className="text-2xl font-bold">{t('workspace.gallery.title')}</h2>
                  <p className="text-sm text-[#8A8A90] mt-1">{t('workspace.gallery.summary', '{current} of {total} assets').replace('{current}', filteredAssets.length.toString()).replace('{total}', assets.length.toString())}</p>
                </div>
                
                {/* Buscador + vista */}
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#8A8A90]" />
                    <input 
                      type="text" 
                      value={gallerySearch} 
                      onChange={(e) => setGallerySearch(e.target.value)}
                      placeholder={t('workspace.gallery.search_placeholder')}
                      className="pl-9 pr-4 py-2 w-64 bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-lg text-sm text-[#09090B] dark:text-[#F5F5F7] outline-none focus:border-[#7C5CFF]"
                    />
                  </div>
                  <div className="flex bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-lg p-0.5">
                    <button onClick={() => setGalleryView('grid')} className={`p-2 rounded-md transition-colors ${galleryView === 'grid' ? 'bg-[#7C5CFF] text-white' : 'text-[#8A8A90]'}`}>
                      <Grid3x3 className="w-4 h-4" />
                    </button>
                    <button onClick={() => setGalleryView('list')} className={`p-2 rounded-md transition-colors ${galleryView === 'list' ? 'bg-[#7C5CFF] text-white' : 'text-[#8A8A90]'}`}>
                      <List className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
              
              {/* Pills de filtros */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#8A8A90] mr-1">{t('workspace.gallery.filter_type')}</span>
                {[{id: 'all', label: t('workspace.gallery.filter_all'), icon: Filter}, {id: 'image', label: t('common.image'), icon: ImageIcon}, {id: 'video', label: t('common.video'), icon: Film}, {id: 'audio', label: t('common.audio'), icon: Mic}].map(f => {
                  const Icon = f.icon;
                  return (
                    <button key={f.id} onClick={() => setGalleryFilter(f.id as any)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors flex items-center space-x-1.5 ${galleryFilter === f.id ? 'bg-[#7C5CFF] text-white' : 'bg-black/5 dark:bg-white/5 text-[#8A8A90] hover:bg-black/10 dark:hover:bg-white/10'}`}>
                      <Icon className="w-3 h-3" />
                      <span>{f.label}</span>
                    </button>
                  );
                })}
                
                <span className="text-xs font-bold uppercase tracking-wider text-[#8A8A90] ml-4 mr-1">{t('workspace.gallery.filter_date')}</span>
                {[{id: 'all', label: t('workspace.gallery.date_all')}, {id: 'today', label: t('workspace.gallery.date_today')}, {id: 'week', label: t('workspace.gallery.date_week')}, {id: 'month', label: t('workspace.gallery.date_month')}].map(f => (
                  <button key={f.id} onClick={() => setGalleryDateFilter(f.id as any)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${galleryDateFilter === f.id ? 'bg-[#7C5CFF] text-white' : 'bg-black/5 dark:bg-white/5 text-[#8A8A90] hover:bg-black/10 dark:hover:bg-white/10'}`}>
                    {f.label}
                  </button>
                ))}
              </div>
              
              {/* Contenido */}
              {filteredAssets.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 text-center">
                  <ImageIcon className="w-12 h-12 text-[#8A8A90] opacity-20 mb-4" />
                  <p className="text-[#8A8A90]">{assets.length === 0 ? t('workspace.gallery.empty') : t('workspace.gallery.no_results')}</p>
                  {(gallerySearch || galleryFilter !== 'all' || galleryDateFilter !== 'all') && (
                    <button onClick={() => { setGallerySearch(''); setGalleryFilter('all'); setGalleryDateFilter('all'); }} className="mt-3 text-xs font-bold uppercase tracking-wider text-[#7C5CFF] hover:opacity-70">
                      {t('workspace.gallery.clear_filters')}
                    </button>
                  )}
                </div>
              ) : galleryView === 'grid' ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {filteredAssets.map(asset => {
                    const TypeIcon = asset.type === 'image' ? ImageIcon : asset.type === 'video' ? Film : Mic;
                    return (
                      <button 
                        key={asset.id} 
                        onClick={() => setSelectedAsset(asset)} 
                        className="group relative aspect-square rounded-2xl overflow-hidden border border-[#E5E5E7] dark:border-[#26262A] bg-white dark:bg-[#141416] hover:border-[#7C5CFF] hover:shadow-xl transition-all text-left"
                      >
                        {asset.type === 'image' ? (
                          <img src={asset.url} className="w-full h-full object-cover" alt="" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#7C5CFF]/20 to-transparent">
                            <TypeIcon className="w-10 h-10 text-[#7C5CFF]" />
                          </div>
                        )}
                        <div className="absolute top-2 left-2 px-2 py-0.5 bg-black/70 backdrop-blur rounded text-[9px] font-bold uppercase tracking-wider text-white">
                          {asset.type}
                        </div>
                        <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/90 via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                          <p className="text-xs text-white line-clamp-2">{asset.prompt}</p>
                          <p className="text-[10px] text-white/60 mt-1">{new Date(asset.createdAt).toLocaleDateString('es-ES', {day:'2-digit', month:'short'})}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredAssets.map(asset => {
                    const TypeIcon = asset.type === 'image' ? ImageIcon : asset.type === 'video' ? Film : Mic;
                    return (
                      <button 
                        key={asset.id} 
                        onClick={() => setSelectedAsset(asset)}
                        className="w-full flex items-center p-3 gap-4 bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-xl hover:border-[#7C5CFF] transition-all group text-left"
                      >
                        <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-black/5">
                          {asset.type === 'image' || asset.type === 'video' ? (
                            <img src={asset.url} className="w-full h-full object-cover" alt="" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Mic className="w-6 h-6 text-[#7C5CFF]" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[#09090B] dark:text-[#F5F5F7] truncate">{asset.prompt}</p>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-[10px] font-bold uppercase tracking-tighter text-[#7C5CFF]">{asset.type}</span>
                            <span className="text-[10px] text-[#8A8A90]">{new Date(asset.createdAt).toLocaleString()}</span>
                          </div>
                        </div>
                        <ChevronDown className="w-4 h-4 text-[#8A8A90] -rotate-90 opacity-0 group-hover:opacity-100 transition-all mr-2" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* History */}
        {activeTab === 'history' && (
           <div className="p-8 h-full overflow-y-auto custom-scrollbar">
              <header className="mb-10">
                <h2 className="text-3xl font-light tracking-tight mb-2">{t('workspace.history.title')} <span className="font-bold" style={{ color: brand.colors.primary }}>{brand.name}</span></h2>
                <p className={textSec}>{t('workspace.history.subtitle')}</p>
              </header>

              <div className="relative border-l border-black/10 dark:border-white/10 ml-4 pb-12">
                 {assets.length > 0 ? [...assets].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((asset, idx) => (
                   <div 
                     key={asset.id} 
                     className="mb-10 ml-8 relative group cursor-pointer" 
                     onClick={() => setSelectedAsset(asset)}
                   >
                      <div className="absolute -left-[41px] top-0 w-6 h-6 rounded-full border-4 border-white dark:border-[#0A0A0B] flex items-center justify-center shadow-sm" style={{ backgroundColor: brand.colors.primary }}>
                        {asset.type === 'image' ? <ImageIcon className="w-2.5 h-2.5 text-white" /> : asset.type === 'video' ? <Film className="w-2.5 h-2.5 text-white" /> : <Mic className="w-2.5 h-2.5 text-white" />}
                      </div>
                      
                      <div className={`p-4 rounded-2xl border ${borderCol} bg-white dark:bg-[#141416] hover:shadow-md transition-all max-w-2xl`}>
                        <div className="flex items-center justify-between mb-3">
                           <span className="text-[10px] font-bold text-[#8A8A90] uppercase tracking-widest">{formatDate(asset.createdAt)}</span>
                           <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-tighter ${asset.type === 'image' ? 'bg-blue-500/10 text-blue-500' : asset.type === 'video' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
                             {asset.type}
                           </span>
                        </div>
                        <div className="flex space-x-4">
                           <div className="w-20 h-20 rounded-xl overflow-hidden bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 shrink-0">
                              {asset.type === 'image' || asset.type === 'video' ? (
                                <img src={asset.url} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                   <Mic className="w-6 h-6 text-[#7C5CFF]" />
                                </div>
                              )}
                           </div>
                           <div className="flex-1">
                              <p className="text-sm font-medium leading-relaxed italic opacity-80 mb-2">"{asset.prompt}"</p>
                              <div className="flex space-x-3">
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const a = document.createElement('a');
                                    a.href = asset.url;
                                    a.download = `${asset.type}-${asset.id}.${asset.type === 'image' ? 'png' : asset.type === 'video' ? 'mp4' : 'wav'}`;
                                    a.click();
                                  }}
                                  className="text-[10px] font-bold uppercase transition-colors hover:opacity-70"
                                  style={{ color: brand.colors.primary }}
                                >
                                  {t('common.download')}
                                </button>
                                <button 
                                  onClick={(e) => { e.stopPropagation(); if(confirm(t('common.confirm_delete'))) deleteAsset(asset.id); }}
                                  className="text-[10px] font-bold uppercase transition-colors text-[#8A8A90] hover:text-red-500"
                                >
                                  {t('common.delete')}
                                </button>
                              </div>
                           </div>
                        </div>
                      </div>
                   </div>
                 )) : (
                    <div className="flex flex-col items-center justify-center py-24 text-center mt-8">
                       <History className={`w-12 h-12 ${textSec} opacity-20 mb-4`} />
                       <p className={textSec}>{t('workspace.history.empty')}</p>
                    </div>
                 )}
              </div>
           </div>
        )}
      </div>

      <AssetDetailModal 
        asset={selectedAsset} 
        brand={brand} 
        onClose={() => setSelectedAsset(null)} 
        onDelete={deleteAsset}
        onRegenerate={onRegenerate}
      />
    </div>
  );
};
