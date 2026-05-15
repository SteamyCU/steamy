import React, { useState } from 'react';
import { ModuleType, Brand, GeneratedAsset } from '../../types';
import { Image as ImageIcon, Film, Mic, Sparkles, Plus, PlaySquare, Folder, Activity, ChevronRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../../lib/i18n';

interface HomeModuleProps {
  activeBrand: Brand | null;
  onNavigate: (module: ModuleType) => void;
  brands: Brand[];
  onSelectBrand: (id: string) => void;
  assets: GeneratedAsset[];
}

export const HomeModule: React.FC<HomeModuleProps> = ({ activeBrand, onNavigate, brands, onSelectBrand, assets }) => {
  const { t } = useLanguage();
  const [pendingModule, setPendingModule] = useState<ModuleType | null>(null);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? t('home.greeting.morning', 'Buenos días') : hour < 20 ? t('home.greeting.afternoon', 'Buenas tardes') : t('home.greeting.evening', 'Buenas noches');

  const thisWeekCount = assets.filter(a => (Date.now() - new Date(a.createdAt).getTime()) < 604800000).length;
  
  const recentAssets = [...assets].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 8);

  const handleModuleClick = (modId: ModuleType) => {
    if (activeBrand) {
      onNavigate(modId);
    } else {
      setPendingModule(modId);
    }
  };

  const handleBrandSelectForModule = (brandId: string) => {
    if (brandId !== 'none') {
      onSelectBrand(brandId);
    } else {
      onSelectBrand(''); // Clear active brand effectively assuming '' is handled or logic handles it 
    }
    if (pendingModule) onNavigate(pendingModule);
    setPendingModule(null);
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 md:p-12 relative">
      {/* Active Brand Indicator */}
      {activeBrand && (
        <div className="mb-8 flex items-center justify-between bg-[#7C5CFF]/10 border border-[#7C5CFF]/20 rounded-2xl p-4">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shadow-md" style={{ background: activeBrand.colors.primary }}>
              {activeBrand.name.substring(0,2).toUpperCase()}
            </div>
            <div>
              <p className="text-xs text-[#7C5CFF] uppercase font-bold tracking-wider">{t('home.brands.active', 'Marca activa')}</p>
              <p className="text-sm font-semibold text-[#09090B] dark:text-[#F5F5F7]">{activeBrand.name}</p>
            </div>
          </div>
          <button onClick={() => onNavigate('brand-workspace')} className="text-sm bg-white dark:bg-[#141416] px-4 py-2 rounded-xl shadow-sm text-[#7C5CFF] border border-[#E5E5E7] dark:border-[#26262A] font-semibold hover:scale-105 transition-transform">
            {t('home.brands.workspace', 'Ir al Workspace')}
          </button>
        </div>
      )}

      <header className="mb-10">
        <h1 className="text-4xl font-bold tracking-tight mb-3 text-[#09090B] dark:text-[#F5F5F7]">{greeting}, {t('home.greeting.creator', 'Creador')}</h1>
        <p className="text-[#8A8A90] font-medium text-lg">{t('home.subtitle', 'Tu espacio de trabajo creativo.')}</p>
      </header>

      {/* Global Stats */}
      <section className="mb-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-2xl p-6 flex flex-col justify-between">
           <div className="flex justify-between items-start mb-4">
             <div className="p-3 bg-blue-500/10 text-blue-500 rounded-xl"><Folder className="w-5 h-5" /></div>
             <span className="text-4xl font-bold text-[#09090B] dark:text-[#F5F5F7]">{brands.length}</span>
           </div>
           <p className="text-xs font-bold uppercase tracking-wider text-[#8A8A90]">{t('home.stats.brands', 'Marcas activas')}</p>
        </div>
        <div className="bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-2xl p-6 flex flex-col justify-between">
           <div className="flex justify-between items-start mb-4">
             <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl"><PlaySquare className="w-5 h-5" /></div>
             <span className="text-4xl font-bold text-[#09090B] dark:text-[#F5F5F7]">{assets.length}</span>
           </div>
           <p className="text-xs font-bold uppercase tracking-wider text-[#8A8A90]">{t('home.stats.assets', 'Recursos generados')}</p>
        </div>
        <div className="bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-2xl p-6 flex flex-col justify-between">
           <div className="flex justify-between items-start mb-4">
             <div className="p-3 bg-purple-500/10 text-purple-500 rounded-xl"><Activity className="w-5 h-5" /></div>
             <span className="text-4xl font-bold text-[#09090B] dark:text-[#F5F5F7]">{thisWeekCount}</span>
           </div>
           <p className="text-xs font-bold uppercase tracking-wider text-[#8A8A90]">{t('home.stats.weekly', 'Generados esta semana')}</p>
        </div>
      </section>

      {/* Bloque 1 - Crear */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#8A8A90]">{t('home.section.create', 'Crear Nuevo')}</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { id: 'image', icon: ImageIcon, title: t('home.tool.image', 'Imagen'), desc: t('home.tool.image_desc', 'Crear e iterar imágenes promocionales'), color: 'bg-blue-500/10 text-blue-500' },
            { id: 'video', icon: Film, title: t('home.tool.video', 'Video'), desc: t('home.tool.video_desc', 'Generar animaciones y clips cortos'), color: 'bg-emerald-500/10 text-emerald-500' },
            { id: 'audio', icon: Mic, title: t('home.tool.audio', 'Audio'), desc: t('home.tool.audio_desc', 'Sintetizar voces y música'), color: 'bg-amber-500/10 text-amber-500' },
            { id: 'multimodal', icon: Sparkles, title: t('home.tool.multimodal', 'Multimodal'), desc: t('home.tool.multimodal_desc', 'Campañas orquestadas'), color: 'bg-purple-500/10 text-purple-500' }
          ].map(mod => (
            <button 
              key={mod.id}
              onClick={() => handleModuleClick(mod.id as ModuleType)}
              className="bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-2xl p-6 text-left hover:border-[#7C5CFF]/50 hover:shadow-xl hover:-translate-y-1 transition-all group"
            >
               <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 ${mod.color}`}>
                 <mod.icon className="w-6 h-6" />
               </div>
               <h3 className="text-lg font-bold mb-2 text-[#09090B] dark:text-[#F5F5F7]">{mod.title}</h3>
               <p className="text-sm text-[#6E6E76] dark:text-[#8A8A90] leading-relaxed">{mod.desc}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Bloque 2 - Actividad Reciente */}
      {recentAssets.length > 0 && (
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#8A8A90]">{t('home.section.recent', 'Actividad Reciente')}</h2>
            <button onClick={() => onNavigate('history')} className="text-sm font-bold text-[#7C5CFF] hover:opacity-80 flex items-center space-x-1">
               <span>{t('home.section.view_history', 'Ver historial completo')}</span><ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
             {recentAssets.map(asset => {
                const brand = brands.find(b => b.id === asset.brandId);
                const isImg = asset.type === "image";
                const TypeIcon = asset.type === "video" ? Film : Mic;
                return (
                  <div key={asset.id} className="relative aspect-square rounded-xl overflow-hidden bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 group cursor-pointer" onClick={() => onNavigate('library')}>
                     {isImg ? (
                        <img src={asset.url} className="w-full h-full object-cover" alt="" />
                     ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#7C5CFF]/20 to-transparent">
                           <TypeIcon className="w-8 h-8 text-[#7C5CFF]" />
                        </div>
                     )}
                     {brand && (
                       <div className="absolute top-2 left-2 w-3 h-3 rounded-full border border-white dark:border-[#141416]" style={{ backgroundColor: brand.colors.primary }} title={brand.name} />
                     )}
                     <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 flex items-end transition-opacity">
                        <span className="text-white text-[10px] font-bold line-clamp-1">{asset.type}</span>
                     </div>
                  </div>
                );
             })}
          </div>
        </section>
      )}

      {/* Bloque 3 - Marcas */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#8A8A90]">{t('home.section.brands', 'Tus marcas')}</h2>
          <button 
            onClick={() => onNavigate('brands')}
            className="flex items-center space-x-2 text-sm font-semibold text-[#7C5CFF] hover:text-[#6D4EF2]"
          >
            <Plus className="w-4 h-4" />
            <span>{t('home.brands.new', 'NUEVA MARCA')}</span>
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {brands.map(b => (
             <div 
               key={b.id} 
               onClick={() => {
                 onSelectBrand(b.id);
                 onNavigate('brand-workspace');
               }}
               className="h-[200px] relative group bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-2xl p-6 overflow-hidden flex flex-col items-center justify-center cursor-pointer hover:border-[#7C5CFF]"
             >
                <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity" style={{ background: `linear-gradient(135deg, ${b.colors?.primary}, ${b.colors?.secondary})`}} />
                
                <div className="relative z-10 flex-1 flex flex-col items-center justify-center w-full">
                  {b.logo ? (
                    <img src={b.logo} alt={b.name} className="max-w-full max-h-16 object-contain rounded-lg drop-shadow-md mb-2" />
                  ) : (
                    <div className="w-16 h-16 rounded-full flex items-center justify-center border-4 border-white/50 shadow-lg mb-2" style={{ background: b.colors?.primary }}>
                      <span className="text-white text-2xl font-bold uppercase">{b.name.substring(0,2)}</span>
                    </div>
                  )}
                  <h3 className="text-xl font-bold text-[#09090B] dark:text-[#F5F5F7] truncate w-full text-center">{b.name}</h3>
                  <p className="text-xs text-[#6E6E76] dark:text-[#8A8A90] uppercase tracking-wider mt-1 w-full text-center truncate">{b.industry}</p>
                </div>
                
                <div className="relative z-10 flex space-x-2 justify-center mt-2">
                  <span className="w-4 h-4 rounded-full shadow-sm border border-black/10 dark:border-white/10" style={{ background: b.colors?.primary }} title="Color Primario" />
                  <span className="w-4 h-4 rounded-full shadow-sm border border-black/10 dark:border-white/10" style={{ background: b.colors?.secondary }} title="Color Secundario" />
                  <span className="w-4 h-4 rounded-full shadow-sm border border-black/10 dark:border-white/10" style={{ background: b.colors?.accent }} title="Color de Acento" />
                </div>
             </div>
           ))}

           <button 
              onClick={() => onNavigate('brands')}
              className="h-[200px] border-2 border-dashed border-[#E5E5E7] dark:border-[#26262A] rounded-2xl flex flex-col items-center justify-center text-[#8A8A90] hover:border-[#7C5CFF] hover:text-[#7C5CFF] transition-colors"
           >
             <div className="w-12 h-12 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center mb-4">
               <Plus className="w-6 h-6" />
             </div>
             <span className="font-semibold text-sm">{t('home.brands.configure_new', 'Configurar nueva marca')}</span>
           </button>
        </div>
      </section>

      {/* Brand Selection Modal */}
      <AnimatePresence>
        {pendingModule && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-3xl p-8 max-w-lg w-full relative shadow-2xl"
            >
              <button 
                onClick={() => setPendingModule(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 transition-colors text-[#8A8A90]"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-[#7C5CFF]/10 text-[#7C5CFF] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-bold text-[#09090B] dark:text-[#F5F5F7]">{t('home.modal.choose', 'Elige una marca')}</h2>
                <p className="text-[#8A8A90] mt-2 text-sm">{t('home.modal.choose_desc', 'Selecciona una marca para aplicar sus estilos a tus creaciones, o continúa sin marca.')}</p>
              </div>

              <div className="space-y-3 max-h-[40vh] overflow-y-auto custom-scrollbar pr-2">
                {brands.map(b => (
                  <button 
                    key={b.id}
                    onClick={() => handleBrandSelectForModule(b.id)}
                    className="w-full flex items-center space-x-4 p-4 rounded-xl border border-[#E5E5E7] dark:border-[#26262A] hover:border-[#7C5CFF] transition-all text-left bg-black/5 dark:bg-white/5"
                  >
                    <div className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold text-xl" style={{ background: b.colors.primary }}>
                       {b.name.substring(0,2).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-bold text-[#09090B] dark:text-[#F5F5F7]">{b.name}</h4>
                      <p className="text-xs text-[#8A8A90] mt-1">{b.industry}</p>
                    </div>
                  </button>
                ))}
                {brands.length === 0 && (
                  <div className="text-center py-6">
                    <p className="text-[#8A8A90] text-sm mb-4">{t('home.modal.no_brands', 'Aún no has creado ninguna marca.')}</p>
                    <button 
                      onClick={() => { setPendingModule(null); onNavigate('brands'); }}
                      className="px-6 py-2 bg-[#7C5CFF] text-white rounded-xl text-sm font-bold shadow-md hover:scale-105 transition-transform"
                    >
                      {t('home.modal.setup_first', '+ Configurar primera marca')}
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-6 pt-6 border-t border-[#E5E5E7] dark:border-[#26262A]">
                 <button 
                   onClick={() => handleBrandSelectForModule('none')}
                   className="w-full py-3 rounded-xl border border-[#E5E5E7] dark:border-[#26262A] text-sm font-bold text-[#8A8A90] hover:text-[#7C5CFF] hover:bg-[#7C5CFF]/5 transition-all text-center"
                 >
                   {t('home.modal.continue_without', 'Continuar sin marca')}
                 </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
