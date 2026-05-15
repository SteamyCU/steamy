import React, { useRef } from 'react';
import { Sun, Moon, Download, Upload, Trash2, Database, Palette, Info, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';
import { Brand, GeneratedAsset } from '../../types';
import { useLanguage } from '../../lib/i18n';

interface SettingsModuleProps {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  brands: Brand[];
  setBrands: (brands: Brand[]) => void;
  assets: GeneratedAsset[];
  clearAllData: () => void;
}

export const SettingsModule: React.FC<SettingsModuleProps> = ({ theme, toggleTheme, brands, setBrands, assets, clearAllData }) => {
  const importInputRef = useRef<HTMLInputElement>(null);
  const { t } = useLanguage();

  const exportBrandKits = () => {
    const data = JSON.stringify(brands, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `brand-kits-${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importBrandKits = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (!Array.isArray(data)) throw new Error(t('settings.import.format_error'));
        const valid = data.filter(b => b.id && b.name && b.colors);
        if (valid.length === 0) throw new Error(t('settings.import.no_brands_error'));

        if (confirm(t('settings.import.confirm', '¿Importar {count} marca(s)? Las marcas con el mismo ID serán reemplazadas.').replace('{count}', valid.length.toString()))) {
          const ids = new Set(valid.map(b => b.id));
          const merged = [...brands.filter(b => !ids.has(b.id)), ...valid];
          setBrands(merged);
          alert(t('settings.import.success', 'Se importaron {count} marca(s).').replace('{count}', valid.length.toString()));
        }
      } catch (err: any) {
        alert(t('settings.import.error', 'Error importando: {message}').replace('{message}', err.message));
      }
    };
    reader.readAsText(file);
    if (importInputRef.current) importInputRef.current.value = '';
  };

  const handleClearData = () => {
    if (!confirm(t('settings.clear_data.confirm_1', '⚠️ Esto eliminará {brands} marca(s) y {assets} recurso(s) generado(s). Esta acción NO se puede deshacer. ¿Continuar?').replace('{brands}', brands.length.toString()).replace('{assets}', assets.length.toString()))) return;
    if (!confirm(t('settings.clear_data.confirm_2'))) return;
    
    clearAllData();
    alert(t('settings.clear_data.success'));
  };

  const Section = ({ title, icon: Icon, children }: any) => (
    <div className="bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-2xl p-6 space-y-4">
      <div className="flex items-center space-x-3 pb-3 border-b border-[#E5E5E7] dark:border-[#26262A]">
        <Icon className="w-5 h-5 text-[#7C5CFF]" />
        <h3 className="text-lg font-bold text-[#09090B] dark:text-[#F5F5F7]">{title}</h3>
      </div>
      {children}
    </div>
  );

  const Row = ({ label, description, children }: any) => (
    <div className="flex items-start justify-between gap-4 py-2">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-[#09090B] dark:text-[#F5F5F7]">{label}</p>
        {description && <p className="text-xs text-[#8A8A90] mt-0.5">{description}</p>}
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  );

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto space-y-6">
        <div className="pb-4 border-b border-[#E5E5E7] dark:border-[#26262A]">
          <h2 className="text-3xl font-bold tracking-tight text-[#09090B] dark:text-[#F5F5F7]">{t('settings.title', 'Ajustes')}</h2>
          <p className="text-sm text-[#8A8A90] mt-1">{t('settings.subtitle', 'Configuración general de Creator Studio Pro')}</p>
        </div>

        <Section title={t('settings.appearance', 'Apariencia')} icon={Palette}>
          <Row label={t('settings.theme_label', 'Tema')} description={t('settings.theme_desc', 'Modo claro u oscuro de la interfaz')}>
            <button 
              onClick={toggleTheme} 
              className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-sm text-[#09090B] dark:text-[#F5F5F7] font-medium"
            >
              {theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              <span>{theme === 'dark' ? t('settings.dark', 'Oscuro') : t('settings.light', 'Claro')}</span>
            </button>
          </Row>
        </Section>

        <Section title={t('settings.data', 'Datos')} icon={Database}>
          <Row label={t('settings.export_label', 'Exportar Brand Kits')} description={t('settings.export_desc', 'Descarga todas tus marcas como archivo JSON')}>
            <button 
              onClick={exportBrandKits} 
              className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-[#7C5CFF]/10 hover:bg-[#7C5CFF]/20 text-[#7C5CFF] text-sm font-medium"
            >
              <Download className="w-4 h-4" />
              <span>{t('settings.export_btn', 'Exportar ({count})').replace('{count}', brands.length.toString())}</span>
            </button>
          </Row>

          <Row label={t('settings.import_label', 'Importar Brand Kits')} description={t('settings.import_desc', 'Restaura marcas desde un archivo JSON exportado anteriormente')}>
            <input ref={importInputRef} type="file" accept=".json,application/json" onChange={importBrandKits} className="hidden" />
            <button 
              onClick={() => importInputRef.current?.click()} 
              className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-sm text-[#09090B] dark:text-[#F5F5F7] font-medium"
            >
              <Upload className="w-4 h-4" />
              <span>{t('settings.import_btn')}</span>
            </button>
          </Row>

          <div className="pt-4 mt-4 border-t border-[#E5E5E7] dark:border-[#26262A]">
            <div className="flex items-start space-x-3 p-4 rounded-xl bg-red-500/5 border border-red-500/20">
              <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-bold text-red-500">{t('settings.danger_zone', 'Zona peligrosa')}</p>
                <p className="text-xs text-[#8A8A90] mt-1">{t('settings.clear_data_desc', 'Eliminar todos los datos borrará marcas, recursos generados, galería e historial. Esta acción no se puede deshacer.')}</p>
                <button 
                  onClick={handleClearData} 
                  className="mt-3 flex items-center space-x-2 px-3 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white text-sm font-bold"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{t('settings.clear_data_btn', 'Eliminar todos los datos')}</span>
                </button>
              </div>
            </div>
          </div>
        </Section>

        <Section title={t('settings.info', 'Información')} icon={Info}>
          <div className="space-y-2 text-sm">
            <Row label={t('settings.info_brands', 'Marcas registradas')}>
              <span className="text-[#8A8A90]">{brands.length}</span>
            </Row>
            <Row label={t('settings.info_assets', 'Recursos generados')}>
              <span className="text-[#8A8A90]">{assets.length}</span>
            </Row>
            <Row label={t('settings.info_storage', 'Almacenamiento')}>
              <span className="text-[#8A8A90]">{t('settings.storage_local', 'localStorage del navegador')}</span>
            </Row>
            <Row label={t('settings.info_version', 'Versión')}>
              <span className="text-[#8A8A90]">Creator Studio Pro · v0.9</span>
            </Row>
          </div>
        </Section>
      </motion.div>
    </div>
  );
};
