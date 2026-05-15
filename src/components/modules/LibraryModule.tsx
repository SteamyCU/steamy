import React, { useState, useMemo } from 'react';
import { Search, Filter, Image as ImageIcon, Film, Mic, Grid3x3, List } from 'lucide-react';
import { motion } from 'motion/react';
import { GeneratedAsset, Brand } from '../../types';
import { AssetDetailModal } from '../AssetDetailModal';
import { useLanguage } from '../../lib/i18n';

interface LibraryModuleProps {
  brands: Brand[];
  assets: GeneratedAsset[];
  deleteAsset: (id: string) => void;
  onRegenerate: (asset: GeneratedAsset) => void;
  onSelectBrand: (brandId: string) => void;
  theme: 'dark' | 'light';
}

export const LibraryModule: React.FC<LibraryModuleProps> = ({ brands, assets, deleteAsset, onRegenerate, onSelectBrand, theme }) => {
  const { t } = useLanguage();
  const [typeFilter, setTypeFilter] = useState<'all' | 'image' | 'video' | 'audio'>('all');
  const [brandFilter, setBrandFilter] = useState<string>('all'); // 'all' | brandId | 'global'
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [search, setSearch] = useState('');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [selectedAsset, setSelectedAsset] = useState<GeneratedAsset | null>(null);
  
  // Bulk selection
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const brandsById = useMemo(() => {
    const map: Record<string, Brand> = {};
    brands.forEach(b => { map[b.id] = b; });
    return map;
  }, [brands]);

  const filteredAssets = useMemo(() => {
    let list = [...assets];
    if (typeFilter !== 'all') list = list.filter(a => a.type === typeFilter);
    if (brandFilter === 'global') list = list.filter(a => !a.brandId);
    else if (brandFilter !== 'all') list = list.filter(a => a.brandId === brandFilter);

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(a => a.prompt.toLowerCase().includes(q));
    }

    if (dateFilter !== 'all') {
      const now = Date.now();
      const ranges: Record<string, number> = { today: 86400000, week: 604800000, month: 2592000000 };
      const limit = now - ranges[dateFilter];
      list = list.filter(a => new Date(a.createdAt).getTime() >= limit);
    }

    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [assets, typeFilter, brandFilter, dateFilter, search]);

  const selectedBrand = selectedAsset?.brandId ? brandsById[selectedAsset.brandId] : undefined;

  const toggleSelection = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const handleBulkDelete = () => {
    if (confirm(t('library.bulk.delete_confirm', '¿Estás seguro de que quieres eliminar {count} recursos?').replace('{count}', selectedIds.size.toString()))) {
      Array.from(selectedIds).forEach(id => deleteAsset(id));
      setSelectedIds(new Set());
      setSelectionMode(false);
    }
  };

  const Pill = ({ active, onClick, children, icon: Icon }: any) => (
    <button onClick={onClick} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors flex items-center space-x-1.5 ${active ? 'bg-[#7C5CFF] text-white' : 'bg-black/5 dark:bg-white/5 text-[#8A8A90] hover:bg-black/10 dark:hover:bg-white/10'}`}>
      {Icon && <Icon className="w-3 h-3" />}
      <span>{children}</span>
    </button>
  );

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E5E5E7] dark:border-[#26262A]">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-[#09090B] dark:text-[#F5F5F7]">{t('library.title')}</h2>
            <p className="text-sm text-[#8A8A90] mt-1">{t('library.subtitle', '{filtered} de {total} recursos en todas tus marcas').replace('{filtered}', filteredAssets.length.toString()).replace('{total}', assets.length.toString())}</p>
          </div>

          <div className="flex items-center gap-3">
            {selectionMode ? (
              <div className="flex items-center space-x-2 mr-2">
                <span className="text-sm font-bold text-[#7C5CFF]">{t('library.bulk.selected', '{count} seleccionados').replace('{count}', selectedIds.size.toString())}</span>
                <button 
                  onClick={handleBulkDelete}
                  disabled={selectedIds.size === 0}
                  className="px-3 py-1.5 text-xs font-bold text-white bg-red-500 rounded-lg disabled:opacity-50 hover:bg-red-600 transition"
                >
                  {t('library.bulk.delete')}
                </button>
                <button 
                  onClick={() => { setSelectionMode(false); setSelectedIds(new Set()); }}
                  className="px-3 py-1.5 text-xs font-bold text-[#8A8A90] bg-black/5 dark:bg-white/5 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 transition"
                >
                  {t('common.cancel')}
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setSelectionMode(true)}
                className="text-sm font-medium text-[#8A8A90] hover:text-[#09090B] dark:hover:text-[#F5F5F7] px-3 py-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition"
              >
                {t('common.select')}
              </button>
            )}

            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#8A8A90]" />
              <input 
                type="text" 
                value={search} 
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('library.search.placeholder')}
                className="pl-9 pr-4 py-2 w-64 bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-lg text-sm text-[#09090B] dark:text-[#F5F5F7] outline-none focus:border-[#7C5CFF]"
              />
            </div>
            <div className="flex bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-lg p-0.5">
              <button onClick={() => setView('grid')} className={`p-2 rounded-md transition-colors ${view === 'grid' ? 'bg-[#7C5CFF] text-white' : 'text-[#8A8A90]'}`}>
                <Grid3x3 className="w-4 h-4" />
              </button>
              <button onClick={() => setView('list')} className={`p-2 rounded-md transition-colors ${view === 'list' ? 'bg-[#7C5CFF] text-white' : 'text-[#8A8A90]'}`}>
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Filtros */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#8A8A90] mr-1">{t('library.filter.brand')}</span>
            <Pill active={brandFilter === 'all'} onClick={() => setBrandFilter('all')} icon={Filter}>{t('library.filter.all')}</Pill>
            <Pill active={brandFilter === 'global'} onClick={() => setBrandFilter('global')}>{t('library.filter.none')}</Pill>
            {brands.map(b => (
              <button 
                key={b.id} 
                onClick={() => setBrandFilter(b.id)} 
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors flex items-center space-x-1.5 ${brandFilter === b.id ? 'text-white' : 'bg-black/5 dark:bg-white/5 text-[#8A8A90] hover:bg-black/10 dark:hover:bg-white/10'}`}
                style={brandFilter === b.id ? { backgroundColor: b.colors.primary } : {}}
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: b.colors.primary }}></span>
                <span>{b.name}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#8A8A90] mr-1">{t('library.filter.type')}</span>
            <Pill active={typeFilter === 'all'} onClick={() => setTypeFilter('all')} icon={Filter}>{t('library.filter.everyone')}</Pill>
            <Pill active={typeFilter === 'image'} onClick={() => setTypeFilter('image')} icon={ImageIcon}>{t('home.tool.image')}</Pill>
            <Pill active={typeFilter === 'video'} onClick={() => setTypeFilter('video')} icon={Film}>{t('home.tool.video')}</Pill>
            <Pill active={typeFilter === 'audio'} onClick={() => setTypeFilter('audio')} icon={Mic}>{t('home.tool.audio')}</Pill>
            <span className="text-xs font-bold uppercase tracking-wider text-[#8A8A90] ml-4 mr-1">{t('library.filter.date')}</span>
            <Pill active={dateFilter === 'all'} onClick={() => setDateFilter('all')}>{t('library.filter.everything')}</Pill>
            <Pill active={dateFilter === 'today'} onClick={() => setDateFilter('today')}>{t('library.filter.today')}</Pill>
            <Pill active={dateFilter === 'week'} onClick={() => setDateFilter('week')}>{t('library.filter.week')}</Pill>
            <Pill active={dateFilter === 'month'} onClick={() => setDateFilter('month')}>{t('library.filter.month')}</Pill>
          </div>
        </div>

        {/* Contenido */}
        {filteredAssets.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <ImageIcon className="w-12 h-12 text-[#8A8A90] opacity-20 mb-4" />
            <p className="text-[#8A8A90]">{assets.length === 0 ? t('library.empty.none') : t('library.empty.filtered')}</p>
            {(search || typeFilter !== 'all' || dateFilter !== 'all' || brandFilter !== 'all') && (
              <button onClick={() => { setSearch(''); setTypeFilter('all'); setDateFilter('all'); setBrandFilter('all'); }} className="mt-3 text-xs font-bold uppercase tracking-wider text-[#7C5CFF] hover:opacity-70">{t('library.empty.clear')}</button>
            )}
          </div>
        ) : view === 'grid' ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredAssets.map(asset => {
              const TypeIcon = asset.type === 'image' ? ImageIcon : asset.type === 'video' ? Film : Mic;
              const brand = asset.brandId ? brandsById[asset.brandId] : null;
              return (
                <button 
                  key={asset.id} 
                  onClick={(e) => {
                    if (selectionMode) {
                      toggleSelection(asset.id, e);
                    } else {
                      setSelectedAsset(asset);
                    }
                  }} 
                  className={`group relative aspect-square rounded-2xl overflow-hidden border ${selectionMode && selectedIds.has(asset.id) ? 'border-[#7C5CFF] ring-2 ring-[#7C5CFF]' : 'border-[#E5E5E7] dark:border-[#26262A] hover:border-[#7C5CFF]'} bg-white dark:bg-[#141416] hover:shadow-xl transition-all text-left`}
                >
                  {selectionMode && (
                    <div className="absolute top-2 left-2 z-10 w-5 h-5 rounded-md border-2 border-white bg-black/50 flex items-center justify-center">
                      {selectedIds.has(asset.id) && <div className="w-3 h-3 bg-[#7C5CFF] rounded-sm" />}
                    </div>
                  )}
                  {asset.type === 'image' ? (
                    <img src={asset.url} className="w-full h-full object-cover" alt="" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#7C5CFF]/20 to-transparent">
                      <TypeIcon className="w-10 h-10 text-[#7C5CFF]" />
                    </div>
                  )}
                  {brand && (
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider text-white backdrop-blur" style={{ backgroundColor: `${brand.colors.primary}E6` }}>
                      {brand.name}
                    </div>
                  )}
                  <div className="absolute top-2 right-2 px-2 py-0.5 bg-black/70 backdrop-blur rounded text-[9px] font-bold uppercase tracking-wider text-white">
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
              const brand = asset.brandId ? brandsById[asset.brandId] : null;
              return (
                <button 
                  key={asset.id} 
                  onClick={(e) => {
                    if (selectionMode) {
                      toggleSelection(asset.id, e);
                    } else {
                      setSelectedAsset(asset);
                    }
                  }} 
                  className={`w-full flex items-center space-x-4 p-3 rounded-xl border ${selectionMode && selectedIds.has(asset.id) ? 'border-[#7C5CFF] bg-[#7C5CFF]/5' : 'border-[#E5E5E7] dark:border-[#26262A] bg-white dark:bg-[#141416] hover:border-[#7C5CFF]'} transition-all text-left`}
                >
                  {selectionMode && (
                    <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 ${selectedIds.has(asset.id) ? 'border-[#7C5CFF] bg-[#7C5CFF]' : 'border-[#E5E5E7] dark:border-[#26262A] bg-transparent'}`}>
                       {selectedIds.has(asset.id) && <div className="w-2 h-2 bg-white rounded-sm" />}
                    </div>
                  )}
                  <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-black/5 dark:bg-white/5 flex items-center justify-center">
                    {asset.type === 'image' ? (
                      <img src={asset.url} className="w-full h-full object-cover" alt="" />
                    ) : (
                      <TypeIcon className="w-6 h-6 text-[#7C5CFF]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#09090B] dark:text-[#F5F5F7] truncate">{asset.prompt}</p>
                    <div className="flex items-center space-x-3 mt-1">
                      {brand && (
                        <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded text-white" style={{ backgroundColor: brand.colors.primary }}>{brand.name}</span>
                      )}
                      <span className="text-[10px] uppercase font-bold tracking-wider text-[#7C5CFF]">{asset.type}</span>
                      <span className="text-[10px] text-[#8A8A90]">{new Date(asset.createdAt).toLocaleString('es-ES', {day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit'})}</span>
                    </div>
                  </div>
                </button>
              );
            })}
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
