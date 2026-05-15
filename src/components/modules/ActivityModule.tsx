import React, { useState, useMemo } from 'react';
import { Image as ImageIcon, Film, Mic, RotateCw, Filter } from 'lucide-react';
import { motion } from 'motion/react';
import { GeneratedAsset, Brand } from '../../types';
import { AssetDetailModal } from '../AssetDetailModal';
import { useLanguage } from '../../lib/i18n';

interface ActivityModuleProps {
  brands: Brand[];
  assets: GeneratedAsset[];
  deleteAsset: (id: string) => void;
  onRegenerate: (asset: GeneratedAsset) => void;
  theme: 'dark' | 'light';
}

export const ActivityModule: React.FC<ActivityModuleProps> = ({ brands, assets, deleteAsset, onRegenerate, theme }) => {
  const { t, language } = useLanguage();
  const [brandFilter, setBrandFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'image' | 'video' | 'audio'>('all');
  const [selectedAsset, setSelectedAsset] = useState<GeneratedAsset | null>(null);

  const brandsById = useMemo(() => {
    const map: Record<string, Brand> = {};
    brands.forEach(b => { map[b.id] = b; });
    return map;
  }, [brands]);

  const filtered = useMemo(() => {
    let list = [...assets];
    if (brandFilter === 'global') list = list.filter(a => !a.brandId);
    else if (brandFilter !== 'all') list = list.filter(a => a.brandId === brandFilter);
    if (typeFilter !== 'all') list = list.filter(a => a.type === typeFilter);
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [assets, brandFilter, typeFilter]);

  // Agrupar por día
  const grouped = useMemo(() => {
    const groups: Record<string, GeneratedAsset[]> = {};
    filtered.forEach(asset => {
      const d = new Date(asset.createdAt);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(today.getDate() - 1);
      
      let key;
      if (d.toDateString() === today.toDateString()) key = t('activity.day.today');
      else if (d.toDateString() === yesterday.toDateString()) key = t('activity.day.yesterday');
      else key = d.toLocaleDateString(language === 'es' ? 'es-ES' : 'en-US', { day: '2-digit', month: 'long', year: 'numeric' });
      
      if (!groups[key]) groups[key] = [];
      groups[key].push(asset);
    });
    return groups;
  }, [filtered]);

  const Pill = ({ active, onClick, children, color, icon: Icon }: any) => (
    <button 
      onClick={onClick} 
      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors flex items-center space-x-1.5 ${active ? 'text-white' : 'bg-black/5 dark:bg-white/5 text-[#8A8A90] hover:bg-black/10 dark:hover:bg-white/10'}`}
      style={active && color ? { backgroundColor: color } : (active ? { backgroundColor: '#7C5CFF' } : {})}
    >
      {Icon && <Icon className="w-3 h-3" />}
      <span>{children}</span>
    </button>
  );

  const selectedBrand = selectedAsset?.brandId ? brandsById[selectedAsset.brandId] : undefined;

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-6">
        <div className="pb-4 border-b border-[#E5E5E7] dark:border-[#26262A]">
          <h2 className="text-3xl font-bold tracking-tight text-[#09090B] dark:text-[#F5F5F7]">{t('activity.title')}</h2>
          <p className="text-sm text-[#8A8A90] mt-1">{t('activity.subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#8A8A90] mr-1">{t('library.filter.brand')}</span>
          <Pill active={brandFilter === 'all'} onClick={() => setBrandFilter('all')} icon={Filter}>{t('library.filter.all')}</Pill>
          <Pill active={brandFilter === 'global'} onClick={() => setBrandFilter('global')}>{t('library.filter.none')}</Pill>
          {brands.map(b => (
            <Pill key={b.id} active={brandFilter === b.id} onClick={() => setBrandFilter(b.id)} color={b.colors.primary}>{b.name}</Pill>
          ))}
          <span className="text-xs font-bold uppercase tracking-wider text-[#8A8A90] ml-4 mr-1">{t('library.filter.type')}</span>
          <Pill active={typeFilter === 'all'} onClick={() => setTypeFilter('all')}>{t('library.filter.everyone')}</Pill>
          <Pill active={typeFilter === 'image'} onClick={() => setTypeFilter('image')} icon={ImageIcon}>{t('home.tool.image')}</Pill>
          <Pill active={typeFilter === 'video'} onClick={() => setTypeFilter('video')} icon={Film}>{t('home.tool.video')}</Pill>
          <Pill active={typeFilter === 'audio'} onClick={() => setTypeFilter('audio')} icon={Mic}>{t('home.tool.audio')}</Pill>
        </div>

        {Object.keys(grouped).length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <p className="text-[#8A8A90]">{t('activity.empty')}</p>
          </div>
        ) : (
          <div className="space-y-8">
            {(Object.entries(grouped) as [string, GeneratedAsset[]][]).map(([day, dayAssets]) => (
              <div key={day}>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#8A8A90] mb-3 sticky top-0 bg-white dark:bg-[#0A0A0B] py-2 z-10">{day}</h3>
                <div className="relative border-l border-black/10 dark:border-white/10 ml-4 space-y-4 pb-2">
                  {dayAssets.map(asset => {
                    const brand = asset.brandId ? brandsById[asset.brandId] : null;
                    const Icon = asset.type === 'image' ? ImageIcon : asset.type === 'video' ? Film : Mic;
                    return (
                      <div 
                        key={asset.id}
                        onClick={() => setSelectedAsset(asset)}
                        className="ml-8 relative group cursor-pointer"
                      >
                        <div className="absolute -left-[41px] top-2 w-6 h-6 rounded-full border-4 border-white dark:border-[#0A0A0B] flex items-center justify-center" style={{ backgroundColor: brand?.colors.primary || '#7C5CFF' }}>
                          <Icon className="w-2.5 h-2.5 text-white" />
                        </div>
                        <div className="p-4 rounded-xl border border-[#E5E5E7] dark:border-[#26262A] bg-white dark:bg-[#141416] hover:border-[#7C5CFF] transition-all flex items-center space-x-4">
                          <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-black/5 dark:bg-white/5 flex items-center justify-center">
                            {asset.type === 'image' ? (
                              <img src={asset.url} className="w-full h-full object-cover" alt="" />
                            ) : (
                              <Icon className="w-6 h-6 text-[#7C5CFF]" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="text-[10px] uppercase font-bold tracking-wider text-[#7C5CFF]">{asset.type}</span>
                              {brand && (
                                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded text-white" style={{ backgroundColor: brand.colors.primary }}>{brand.name}</span>
                              )}
                              <span className="text-[10px] text-[#8A8A90]">{new Date(asset.createdAt).toLocaleTimeString(language === 'es' ? 'es-ES' : 'en-US', {hour:'2-digit', minute:'2-digit'})}</span>
                            </div>
                            <p className="text-sm text-[#09090B] dark:text-[#F5F5F7] truncate italic">"{asset.prompt}"</p>
                          </div>
                          <button 
                            onClick={(e) => { e.stopPropagation(); onRegenerate(asset); }} 
                            className="opacity-0 group-hover:opacity-100 transition-opacity p-2 rounded-lg bg-[#7C5CFF]/10 hover:bg-[#7C5CFF]/20 text-[#7C5CFF]"
                            title={t('activity.repeat_action')}
                          >
                            <RotateCw className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
      <AssetDetailModal 
        asset={selectedAsset} 
        brand={selectedBrand} 
        onClose={() => setSelectedAsset(null)} 
        onDelete={deleteAsset} 
        onRegenerate={onRegenerate} 
      />
    </div>
  );
};
