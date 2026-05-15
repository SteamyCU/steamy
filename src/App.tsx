import React, { useState, useEffect } from 'react';
import { 
  Home, Building2, Image as ImageIcon, Film, Mic, Sparkles, 
  Library, History, Settings, Sun, Moon, Palette, ArrowLeft, LayoutGrid, LayoutDashboard, BarChart, Globe, Share2, Target, Package
} from 'lucide-react';
import { ModuleType, Brand, GeneratedAsset } from './types';
import { useLanguage } from './lib/i18n';
import { ImageModule } from './components/modules/ImageModule';
import { HomeModule } from './components/modules/HomeModule';
import { BrandManager } from './components/modules/BrandManager';
import { VideoModule } from './components/modules/VideoModule';
import { AudioModule } from './components/modules/AudioModule';
import { MultimodalModule } from './components/modules/MultimodalModule';
import { BrandWorkspace } from './components/modules/BrandWorkspace';
import { LibraryModule } from './components/modules/LibraryModule';
import { ActivityModule } from './components/modules/ActivityModule';
import { SettingsModule } from './components/modules/SettingsModule';
import { ProfileModule } from './components/modules/ProfileModule';
import { SocialModule } from './components/modules/SocialModule';

import { SubscriptionModal } from './components/SubscriptionModal';

const PRELOADED_BRANDS: Brand[] = [
  {
    id: 'gaos',
    name: 'Gaos Reforma',
    industry: 'Reforma y diseño interior premium',
    description: 'Empresa especializada en interiorismo y diseño arquitectónico.',
    audience: 'Clientes de alto poder adquisitivo',
    values: ['Elegancia', 'Calidad', 'Minimalismo'],
    logo: '',
    colors: { primary: '#8B2E2E', secondary: '#2D1414', accent: '#FFFFFF', extra: ['#333333'] },
    typography: { headings: 'Bebas Neue', body: 'Montserrat' },
    contact: { email: 'contacto@gaosreforma.es', phone: '+34 600 000 000', website: 'https://gaosreforma.es', address: 'Calle Serrano 12, Madrid' },
    social: { instagram: '@gaosreforma', linkedin: 'gaos-reforma', pinterest: 'gaosreforma' },
    legal: { taxId: 'B-12345678', legalName: 'Gaos Reforma S.L.' },
    market: { regions: ['Madrid', 'Marbella', 'Ibiza'], languages: ['Español', 'Inglés'], businessHours: 'L-V 9:00 - 19:00' },
    strategy: { hashtags: ['#interiorismopremium', '#reformaslujo', '#gaosreforma'], keywords: ['interiorismo', 'reformas', 'arquitectura', 'lujo'], slogan: 'Redefiniendo el espacio.', competitors: ['Estudio A-cero', 'Batavia'] },
    team: { manager: 'Laura Gómez', managerEmail: 'laura@creatorstudiopro.com' },
    styleGuide: 'Estilo premium y sofisticado, iluminación cálida profesional, composición elegante y minimalista, estética de revista de diseño interior de lujo, calidad 4K ultra detallada.',
    moodboard: [],
    audio: { language: 'es-ES', preferredVoiceId: 'Aoede', accent: 'castellano neutro', voiceTone: 'elegante, cercana', musicStyle: 'ambiental cinemática', bpm: 90 },
    stats: { images: 0, videos: 0, audios: 0 },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'topaquete',
    name: 'ToPaquete Logística',
    industry: 'Envíos internacionales Cuba-España',
    description: 'Soluciones rápidas de paquetería transoceánica.',
    audience: 'Familias cubanas y españoles con lazos en el exterior',
    values: ['Confiabilidad', 'Rapidez', 'Cercanía'],
    logo: '',
    colors: { primary: '#1B4B72', secondary: '#E8253A', accent: '#FFD700', extra: ['#FFFFFF'] },
    typography: { headings: 'Anton', body: 'Inter' },
    contact: { email: 'hola@topaquete.com', phone: '+34 611 111 111', website: 'https://topaquete.com', address: 'Las Palmas de Gran Canaria' },
    social: { facebook: 'ToPaquete Oficial', instagram: '@topaquete', tiktok: '@topaquete_es' },
    legal: { taxId: 'B-87654321', legalName: 'ToPaquete Express S.L.' },
    market: { regions: ['España', 'Cuba'], languages: ['Español'], businessHours: 'L-S 08:00 - 20:00' },
    strategy: { hashtags: ['#enviosacuba', '#topaquete', '#logistica'], keywords: ['envíos', 'cuba', 'paquetería', 'rápido'], slogan: 'Tu paquete, siempre a tiempo.', competitors: ['Cuballama', 'Supermarket23'] },
    team: { manager: 'Carlos Díaz', managerEmail: 'carlos@creatorstudiopro.com' },
    styleGuide: 'Estilo vibrante y tropical, ambiente caribeño lleno de vida, iluminación soleada intensa, composición dinámica y emocional, sensación de rapidez y confianza, calidad 4K fotorrealista.',
    moodboard: [],
    audio: { language: 'es-ES', preferredVoiceId: 'Puck', accent: 'cubano suave', voiceTone: 'enérgico, cercano', musicStyle: 'tropical, upbeat', bpm: 120 },
    stats: { images: 0, videos: 0, audios: 0 },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

export default function App() {
  const { t, language, setLanguage } = useLanguage();
  const [activeModule, setActiveModule] = useState<ModuleType>('home');
  const [activeBrandId, setActiveBrandId] = useState<string | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [brands, setBrands] = useState<Brand[]>(() => {
    try {
      const saved = localStorage.getItem('cs_brands');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.warn('Error parsing brands from localStorage', e);
    }
    return PRELOADED_BRANDS;
  });

  const [assets, setAssets] = useState<GeneratedAsset[]>(() => {
    try { 
      const parsed = JSON.parse(localStorage.getItem('cs_assets') || '[]'); 
      return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
  });

  const [pendingRegeneration, setPendingRegeneration] = useState<GeneratedAsset | null>(null);
  const [showSubscription, setShowSubscription] = useState(false);

  useEffect(() => {
    // Guardar solo los últimos 200 para no saturar localStorage
    const trimmed = assets.slice(-200);
    try { localStorage.setItem('cs_assets', JSON.stringify(trimmed)); }
    catch (e) { console.warn('localStorage lleno, considerar migrar a IndexedDB'); }
  }, [assets]);

  const addAsset = (asset: Omit<GeneratedAsset, 'id' | 'createdAt'>) => {
    const newAsset: GeneratedAsset = {
      ...asset,
      id: Date.now().toString() + Math.random().toString(36).substring(2, 8),
      createdAt: new Date().toISOString()
    };
    setAssets(prev => [...prev, newAsset]);

    if (asset.brandId) {
      setBrands(prev => prev.map(b => {
        if (b.id !== asset.brandId) return b;
        const stats = { ...b.stats };
        if (asset.type === 'image') stats.images = (stats.images || 0) + 1;
        if (asset.type === 'video') stats.videos = (stats.videos || 0) + 1;
        if (asset.type === 'audio') stats.audios = (stats.audios || 0) + 1;
        return { ...b, stats };
      }));
    }
    return newAsset;
  };

  const deleteAsset = (id: string) => setAssets(prev => prev.filter(a => a.id !== id));

  const clearAllData = () => {
    setAssets([]);
    setBrands([]);
    setActiveBrandId(null);
    setActiveModule('home');
    try {
      localStorage.removeItem('cs_assets');
      localStorage.removeItem('cs_brands');
    } catch {}
  };

  const handleRegenerate = (asset: GeneratedAsset) => {
    setPendingRegeneration(asset);
    // Si el asset tiene marca, asegurar que esté activa
    if (asset.brandId && asset.brandId !== activeBrandId) {
      setActiveBrandId(asset.brandId);
      setActiveModule('brand-workspace');
      setBrandTab(asset.module as any);
    } else {
      setActiveModule(asset.module as ModuleType);
    }
  };

  useEffect(() => {
    localStorage.setItem('cs_brands', JSON.stringify(brands));
  }, [brands]);

  useEffect(() => {
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [theme]);

  const activeBrand = brands.find(b => b.id === activeBrandId) || null;

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const [brandTab, setBrandTab] = useState<'overview' | 'campaigns' | 'products' | 'image' | 'video' | 'audio' | 'multimodal' | 'gallery' | 'history' | 'kit'>('overview');

  // Colors
  const bgMain = theme === 'dark' ? 'bg-[#0A0A0B]' : 'bg-[#F4F4F5]';
  const bgSurface = theme === 'dark' ? 'bg-[#141416]' : 'bg-white';
  const borderCol = theme === 'dark' ? 'border-[#26262A]' : 'border-[#E5E5E7]';
  const textMain = theme === 'dark' ? 'text-[#F5F5F7]' : 'text-[#09090B]';
  const textSec = theme === 'dark' ? 'text-[#8A8A90]' : 'text-[#6E6E76]';
  
  // Dynamic accent based on brand
  const accentBase = activeBrand?.colors.primary || (theme === 'dark' ? '#7C5CFF' : '#6D4EF2');
  const accentColor = accentBase;
  const accentClass = !activeBrand ? (theme === 'dark' ? 'text-[#7C5CFF]' : 'text-[#6D4EF2]') : '';
  const bgAccentClass = !activeBrand ? (theme === 'dark' ? 'bg-[#7C5CFF]' : 'bg-[#6D4EF2]') : '';

  const handleNavClick = (id: string) => {
    if (activeBrandId) {
      if (['overview', 'campaigns', 'products', 'image', 'video', 'audio', 'multimodal', 'gallery', 'history', 'kit'].includes(id)) {
        setBrandTab(id as any);
        setActiveModule('brand-workspace');
      } else {
        // Si el usuario hace click en Inicio o Marcas, tal vez quiera salir del workspace
        if (id === 'home' || id === 'brands') {
           setActiveBrandId(null);
        }
        setActiveModule(id as any);
      }
    } else {
      setActiveModule(id as any);
    }
  };

  const NavItem = ({ icon: Icon, label, id, color }: { icon: any, label: string, id: string, color?: string }) => {
    const active = (activeModule === id && !activeBrandId) || (activeModule === 'brand-workspace' && brandTab === id);
    
    return (
      <button
        onClick={() => handleNavClick(id)}
        className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl transition-all font-medium text-sm
          ${active 
            ? activeBrandId 
              ? `text-white shadow-md` 
              : `${bgAccentClass} text-white shadow-md shadow-[#7C5CFF]/20` 
            : `${textSec} hover:${bgSurface} hover:${textMain}`}`}
        style={active && activeBrandId ? { backgroundColor: accentColor } : {}}
      >
        <Icon className={`w-5 h-5 ${!active && color ? color : ''}`} />
        <span>{label}</span>
      </button>
    );
  };

  return (
    <div className={`min-h-screen ${bgMain} ${textMain} font-sans flex selection:bg-[#7C5CFF]/30 transition-colors duration-300`}>
      {/* Sidebar - Ancho fijo ~250px */}
      <aside className={`w-[250px] flex-shrink-0 border-r ${borderCol} ${bgSurface} flex flex-col transition-colors duration-300 z-50 shadow-sm`}>
        {/* Header / Logo */}
        <div className="p-6 flex flex-col space-y-4">
          {!activeBrand ? (
            <div className="flex items-center space-x-3">
              <div 
                className={`w-8 h-8 rounded-lg ${bgAccentClass} flex items-center justify-center shadow-lg shrink-0`}
                style={!bgAccentClass ? { backgroundColor: accentColor } : {}}
              >
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-lg tracking-tight truncate">Creator Studio</span>
            </div>
          ) : (
            <div className="flex flex-col space-y-4">
              <div className="flex items-center justify-between">
                <button 
                   onClick={() => { setActiveBrandId(null); setActiveModule('home'); }}
                   className={`flex items-center space-x-2 text-xs font-bold uppercase tracking-widest ${textSec} hover:${textMain} transition-colors`}
                >
                  <ArrowLeft className="w-3 h-3" />
                  <span>{t('common.back', 'VOLVER')}</span>
                </button>
              </div>
              <div className="flex items-center space-x-3 p-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5">
                {activeBrand.logo ? (
                  <img src={activeBrand.logo} className="w-10 h-10 rounded-xl object-cover shadow-sm border border-white/20" />
                ) : (
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md" style={{ backgroundColor: activeBrand.colors.primary }}>
                    <span className="text-sm font-bold text-white uppercase">{activeBrand.name.substring(0,2)}</span>
                  </div>
                )}
                <div className="flex flex-col truncate">
                  <span className="font-bold text-sm truncate">{activeBrand.name}</span>
                  <span className="text-[10px] text-[#8A8A90] truncate uppercase font-medium">{activeBrand.industry}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto custom-scrollbar">
          {!activeBrand ? (
            <>
              <NavItem icon={Home} label={t('nav.home')} id="home" />
              <NavItem icon={Building2} label={t('nav.brands')} id="brands" />
              <NavItem icon={Share2} label={t('nav.social')} id="social" />
              <div className={`my-4 border-t ${borderCol}`} />
              <NavItem icon={Library} label={t('nav.library')} id="library" />
              <NavItem icon={History} label={t('nav.activity')} id="history" />
              <NavItem icon={Settings} label={t('nav.settings')} id="settings" />
            </>
          ) : (
            <>
              <h3 className="px-4 py-2 text-[10px] font-bold text-[#8A8A90] uppercase tracking-wider">{t('nav.title.workspace')}</h3>
              <NavItem icon={LayoutDashboard} label={t('nav.overview')} id="overview" />
              <NavItem icon={Target} label={t('nav.campaigns')} id="campaigns" />
              <NavItem icon={Package} label={t('nav.products')} id="products" />
              <NavItem icon={ImageIcon} label={t('nav.image')} id="image" />
              <NavItem icon={Film} label={t('nav.video')} id="video" />
              <NavItem icon={Mic} label={t('nav.audio')} id="audio" />
              <NavItem icon={Sparkles} label={t('nav.multimodal')} id="multimodal" />
              
              <h3 className="px-4 py-2 mt-4 text-[10px] font-bold text-[#8A8A90] uppercase tracking-wider">{t('nav.title.archive')}</h3>
              <NavItem icon={LayoutGrid} label={t('nav.gallery')} id="gallery" />
              <NavItem icon={History} label={t('nav.activity_history')} id="history" />
              
              <h3 className="px-4 py-2 mt-4 text-[10px] font-bold text-[#8A8A90] uppercase tracking-wider">{t('nav.title.manage')}</h3>
              <NavItem icon={Palette} label={t('nav.brand_kit')} id="kit" />
              <NavItem icon={Settings} label={t('nav.settings')} id="settings" />
            </>
          )}
        </nav>

        {/* Brand Selector Mini (Only shown if NOT in a brand workspace or for quick switching) */}
        <div className={`p-4 border-t ${borderCol} space-y-4`}>
          {!activeBrand && (
            <div className="relative group">
              <div className="flex items-center space-x-3 p-3 rounded-2xl bg-black/5 hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/10 transition cursor-pointer border border-transparent hover:border-[#7C5CFF]/20">
                <div className="w-8 h-8 rounded-lg bg-gray-200 dark:bg-gray-800 flex items-center justify-center overflow-hidden flex-shrink-0 shadow-inner">
                  <Palette className={`w-4 h-4 ${textSec}`} />
                </div>
                <div className="flex flex-col flex-1 truncate">
                  <span className="text-[10px] font-bold text-[#8A8A90] uppercase tracking-tighter">{t('home.modal.choose')}</span>
                  <span className="text-xs font-semibold truncate" style={{ color: accentColor }}>{t('common.select')}</span>
                </div>
              </div>

              {/* Dropdown menu */}
              <div className="absolute bottom-full left-0 w-full mb-2 bg-white dark:bg-[#1C1C1F] border border-[#E5E5E7] dark:border-[#26262A] rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 overflow-hidden transform scale-95 group-hover:scale-100 origin-bottom">
                 <div className="p-3 border-b border-[#E5E5E7] dark:border-[#26262A] bg-black/5 dark:bg-white/5">
                   <span className="text-[10px] font-bold text-[#8A8A90] uppercase">{t('home.section.brands')}</span>
                 </div>
                 {brands.length > 0 ? (
                   <div className="max-h-60 overflow-y-auto custom-scrollbar">
                      {brands.map(b => (
                        <button
                          key={b.id}
                          onClick={() => { setActiveBrandId(b.id); setActiveModule('brand-workspace'); setBrandTab('overview'); }}
                          className={`w-full text-left p-3 hover:bg-black/5 dark:hover:bg-white/5 flex items-center space-x-3 transition-colors`}
                          style={activeBrandId === b.id ? { backgroundColor: `${b.colors?.primary}1A`, color: b.colors?.primary } : { color: textMain }}
                        >
                           {b.logo ? (
                             <img src={b.logo} className="w-8 h-8 rounded-lg object-cover shadow-sm border border-white/10" />
                           ) : (
                             <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 shadow-sm" style={{ backgroundColor: b.colors?.primary }}>
                               <span className="text-[10px] font-bold text-white uppercase">{b.name.substring(0,2)}</span>
                             </div>
                           )}
                           <div className="flex flex-col truncate">
                              <span className="text-sm font-bold truncate leading-tight">{b.name}</span>
                              <span className="text-[10px] text-[#8A8A90] truncate font-medium">{b.industry}</span>
                           </div>
                        </button>
                      ))}
                   </div>
                 ) : (
                   <div className="p-6 text-center text-xs text-[#8A8A90]">{t('home.modal.no_brands')}</div>
                 )}
                 <button 
                   onClick={() => { setActiveModule('brands'); }}
                   className={`w-full p-4 text-xs font-bold ${accentClass} hover:bg-black/5 dark:hover:bg-white/5 border-t border-[#E5E5E7] dark:border-[#26262A] text-center tracking-widest uppercase transition-colors`}
                    style={!accentClass ? { color: accentColor } : {}}
                 >
                   {t('home.brands.manage')}
                 </button>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-4">
            <button 
              onClick={() => setShowSubscription(true)}
              className="w-full flex items-center justify-center space-x-2 py-2 px-3 bg-gradient-to-r from-purple-500/10 to-blue-500/10 hover:from-purple-500/20 hover:to-blue-500/20 border border-[#7C5CFF]/20 rounded-xl transition-all group"
            >
              <Sparkles className="w-4 h-4 text-[#7C5CFF] group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold bg-gradient-to-r from-purple-500 to-blue-500 bg-clip-text text-transparent">{t('common.upgrade_plan', 'Mejorar Plan')}</span>
            </button>
            <div className="flex items-center justify-between">
              <div 
                className="flex items-center space-x-2 group relative cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => { setActiveBrandId(null); setActiveModule('profile'); }}
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 border-2 border-white dark:border-black" />
              <div className="flex flex-col">
                   <span className="text-xs font-medium">{t('profile.pro_user')}</span>
                   <span className={`text-[10px] font-semibold uppercase ${textSec}`}>{t('profile.starter_plan')}</span>
                </div>
              </div>
              <button onClick={toggleTheme} className={`p-2 rounded-lg hover:${bgSurface} ${textSec} transition-colors`}>
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative z-0">
        {activeModule === 'home' && <HomeModule activeBrand={activeBrand} onNavigate={setActiveModule} brands={brands} onSelectBrand={setActiveBrandId} assets={assets} />}
        {activeModule === 'image' && <ImageModule activeBrand={activeBrand} theme={theme} addAsset={addAsset} assets={assets.filter(a => a.module === 'image')} pendingRegeneration={pendingRegeneration} onRegenerationConsumed={() => setPendingRegeneration(null)} />}
        {activeModule === 'video' && <VideoModule activeBrand={activeBrand} theme={theme} addAsset={addAsset} assets={assets.filter(a => a.module === 'video')} pendingRegeneration={pendingRegeneration} onRegenerationConsumed={() => setPendingRegeneration(null)} />}
        {activeModule === 'audio' && <AudioModule activeBrand={activeBrand} theme={theme} addAsset={addAsset} assets={assets.filter(a => a.module === 'audio')} pendingRegeneration={pendingRegeneration} onRegenerationConsumed={() => setPendingRegeneration(null)} />}
        {activeModule === 'multimodal' && <MultimodalModule activeBrand={activeBrand} theme={theme} addAsset={addAsset} assets={assets.filter(a => a.module === 'multimodal')} />}
        {activeModule === 'brands' && <BrandManager brands={brands} setBrands={setBrands} activeBrandId={activeBrandId} setActiveBrandId={setActiveBrandId} onNavigate={setActiveModule} />}
        {activeModule === 'brand-workspace' && activeBrand && (
          <BrandWorkspace 
            brand={activeBrand} 
            brands={brands}
            setBrands={setBrands}
            activeTab={brandTab} 
            onChangeTab={setBrandTab}
            onClose={() => { setActiveBrandId(null); setActiveModule('home'); }}
            assets={assets.filter(a => a.brandId === activeBrand.id)}
            addAsset={addAsset}
            deleteAsset={deleteAsset}
            theme={theme}
            pendingRegeneration={pendingRegeneration}
            onRegenerationConsumed={() => setPendingRegeneration(null)}
            onRegenerate={handleRegenerate}
            setActiveBrandId={setActiveBrandId}
          />
        )}
        
        {/* Placeholder for others */}
        {activeModule === 'library' && (
          <LibraryModule 
            brands={brands} 
            assets={assets} 
            deleteAsset={deleteAsset} 
            onRegenerate={handleRegenerate}
            onSelectBrand={(id) => { setActiveBrandId(id); setActiveModule('brand-workspace'); }}
            theme={theme}
          />
        )}
        {activeModule === 'history' && (
          <ActivityModule 
            brands={brands} 
            assets={assets} 
            deleteAsset={deleteAsset} 
            onRegenerate={handleRegenerate}
            theme={theme}
          />
        )}
        {activeModule === 'settings' && (
          <SettingsModule 
            theme={theme} 
            toggleTheme={toggleTheme} 
            brands={brands} 
            setBrands={setBrands}
            assets={assets}
            clearAllData={clearAllData}
          />
        )}
        {activeModule === 'profile' && (
          <ProfileModule theme={theme} onUpgradeClick={() => setShowSubscription(true)} />
        )}
        {activeModule === 'social' && (
          <SocialModule theme={theme} brands={brands} />
        )}
      </main>

      <SubscriptionModal 
        isOpen={showSubscription} 
        onClose={() => setShowSubscription(false)} 
        theme={theme} 
      />
    </div>
  );
}
