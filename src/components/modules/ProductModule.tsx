import React, { useState } from 'react';
import { Brand } from '../../types';
import { Box, Plus, Search, Tag, Settings2, Trash2 } from 'lucide-react';
import { GoogleGenAIProxy } from '../../lib/geminiClient';
import { useLanguage } from '../../lib/i18n';

interface ProductModuleProps {
  activeBrand: Brand;
  theme: 'dark' | 'light';
}

export const ProductModule: React.FC<ProductModuleProps> = ({ activeBrand, theme }) => {
  const { t } = useLanguage();
  const [products, setProducts] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newUrl, setNewUrl] = useState('');
  const [newProductName, setNewProductName] = useState('');
  const [newProductDesc, setNewProductDesc] = useState('');
  
  const [shootProduct, setShootProduct] = useState<any>(null);
  const [shootStyle, setShootStyle] = useState('estudio minimalista');
  const [shootLoading, setShootLoading] = useState(false);
  const [shootResult, setShootResult] = useState('');

  const saveProduct = () => {
    if (!newProductName) return;
    setProducts([...products, { id: Date.now(), name: newProductName, description: newProductDesc }]);
    setShowAdd(false);
    setNewProductName('');
    setNewProductDesc('');
  };

  const generatePhotoshoot = async () => {
    if (!shootProduct) return;
    setShootLoading(true);
    setShootResult('');
    try {
      const prompt = `Fotografía publicitaria de producto: ${shootProduct.name}. Estilo: ${shootStyle}. ${shootProduct.description}. Detalles de marca: Colores ${activeBrand.colors.primary}, ${activeBrand.colors.secondary}. Vibe: ${activeBrand.strategy?.keywords?.join(', ')}. Alta calidad, realista, 4k.`;
      
      const ai = new GoogleGenAIProxy();
      const response = await ai.models.generateImages({
        model: 'gemini-2.5-flash-image',
        prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '1:1',
          personGeneration: 'ALLOW_ADULT' 
        }
      });
      
      if (response && response.generatedImages && response.generatedImages.length > 0) {
        const generatedImageBytes = response.generatedImages[0].image.imageBytes;
        setShootResult(`data:image/jpeg;base64,${generatedImageBytes}`);
      }
    } catch (e: any) {
      alert("Error en photoshoot: " + e.message);
    } finally {
      setShootLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#FAFAFA] dark:bg-[#0A0A0B] overflow-hidden w-full p-8 custom-scrollbar">
      <div className="max-w-6xl mx-auto w-full h-full flex flex-col space-y-6">
         <div className="flex items-center justify-between">
           <div>
             <h2 className="text-3xl font-light tracking-tight mb-2">{t('product.title')}</h2>
             <p className="text-[#8A8A90] text-sm">{t('product.subtitle')}</p>
           </div>
           {!showAdd && (
             <button 
               onClick={() => setShowAdd(true)}
               className="px-4 py-2 bg-[#09090B] dark:bg-white text-white dark:text-[#09090B] rounded-xl text-sm font-bold flex items-center gap-2 hover:opacity-80 transition-opacity"
               style={{ backgroundColor: activeBrand.colors.primary, color: '#fff' }}
             >
               <Plus className="w-4 h-4 text-white" /> {t('product.add_btn')}
             </button>
           )}
         </div>

         <div className="flex-1 min-h-0 bg-white dark:bg-[#141416] p-8 rounded-3xl border border-[#E5E5E7] dark:border-[#26262A] shadow-sm flex flex-col overflow-y-auto custom-scrollbar">
            {products.length === 0 && !showAdd ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center">
                <Box className="w-16 h-16 text-[#8A8A90] opacity-20 mb-4" />
                <h3 className="text-xl font-bold mb-2">{t('product.empty_title')}</h3>
                <p className="text-[#8A8A90] text-sm max-w-sm mb-6">{t('product.empty_desc')}</p>
                <button 
                  onClick={() => setShowAdd(true)}
                  className="px-6 py-3 bg-[#09090B] dark:bg-white text-white dark:text-[#09090B] rounded-xl text-sm font-bold flex items-center gap-2 hover:opacity-80 transition-opacity"
                  style={{ backgroundColor: activeBrand.colors.primary, color: '#fff' }}
                >
                  <Plus className="w-4 h-4 text-white" /> {t('product.start_adding')}
                </button>
              </div>
            ) : showAdd ? (
              <div className="max-w-2xl mx-auto w-full py-8">
                <h3 className="text-lg font-bold mb-6">{t('product.modal.add_title')}</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-widest text-[#8A8A90] mb-2 block">{t('product.modal.import_url')}</label>
                    <div className="flex items-center gap-2">
                       <input 
                         type="text" 
                         value={newUrl}
                         onChange={e => setNewUrl(e.target.value)}
                         placeholder={t('product.modal.import_placeholder')}
                         className="flex-1 bg-[#FAFAFA] dark:bg-[#0A0A0B] border border-[#E5E5E7] dark:border-[#26262A] rounded-xl px-4 py-3 text-sm focus:border-blue-500 outline-none transition-colors text-[#09090B] dark:text-[#F5F5F7]"
                       />
                       <button className="px-6 py-3 bg-blue-500 text-white rounded-xl text-sm font-bold">{t('product.modal.extract_btn')}</button>
                    </div>
                  </div>
                  <div className="flex items-center my-4">
                     <div className="flex-1 h-px bg-[#E5E5E7] dark:bg-[#26262A]"></div>
                     <span className="px-4 text-xs font-bold text-[#8A8A90] uppercase">{t('product.modal.or')}</span>
                     <div className="flex-1 h-px bg-[#E5E5E7] dark:bg-[#26262A]"></div>
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-widest text-[#8A8A90] mb-2 block">{t('product.modal.add_manually')}</label>
                    <input 
                       value={newProductName}
                       onChange={e => setNewProductName(e.target.value)}
                       placeholder={t('product.modal.name_placeholder')}
                       className="w-full bg-[#FAFAFA] dark:bg-[#0A0A0B] border border-[#E5E5E7] dark:border-[#26262A] rounded-xl px-4 py-3 text-sm focus:border-blue-500 outline-none transition-colors text-[#09090B] dark:text-[#F5F5F7] mb-4"
                    />
                    <textarea 
                       value={newProductDesc}
                       onChange={e => setNewProductDesc(e.target.value)}
                       placeholder={t('product.modal.desc_placeholder')}
                       rows={4}
                       className="w-full bg-[#FAFAFA] dark:bg-[#0A0A0B] border border-[#E5E5E7] dark:border-[#26262A] rounded-xl px-4 py-3 text-sm focus:border-blue-500 outline-none transition-colors custom-scrollbar text-[#09090B] dark:text-[#F5F5F7]"
                    />
                  </div>
                  <div className="flex justify-end gap-3 mt-6">
                    <button onClick={() => setShowAdd(false)} className="px-6 py-3 border border-[#E5E5E7] dark:border-[#26262A] text-[#09090B] dark:text-[#F5F5F7] rounded-xl text-sm font-bold">{t('common.cancel')}</button>
                    <button onClick={saveProduct} className="px-6 py-3 bg-[#09090B] dark:bg-white text-white dark:text-[#09090B] rounded-xl text-sm font-bold">{t('product.modal.save_btn')}</button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map(p => (
                  <div key={p.id} className="bg-white dark:bg-[#141416] p-6 rounded-2xl border border-[#E5E5E7] dark:border-[#26262A] shadow-sm flex flex-col justify-between">
                     <div>
                       <div className="w-full h-40 bg-black/5 dark:bg-white/5 rounded-xl mb-4 flex items-center justify-center relative overflow-hidden group">
                           <Box className="w-8 h-8 text-[#8A8A90] opacity-50" />
                       </div>
                       <h4 className="font-bold text-lg mb-1">{p.name}</h4>
                       <p className="text-sm text-[#8A8A90] line-clamp-2 mb-4">{p.description}</p>
                     </div>
                     <div className="flex gap-2">
                       <button onClick={() => setShootProduct(p)} className="flex-1 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-xs font-bold uppercase tracking-wider py-2 rounded text-[#09090B] dark:text-[#F5F5F7] transition-colors">
                         {t('product.card.photoshoot_btn')}
                       </button>
                     </div>
                  </div>
                ))}
              </div>
            )}
         </div>
      </div>

      {shootProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
           <div className="bg-white dark:bg-[#141416] w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row">
              <div className="w-full md:w-1/2 p-6 border-b md:border-b-0 md:border-r border-[#E5E5E7] dark:border-[#26262A] flex flex-col">
                 <h3 className="text-xl font-bold mb-1">{t('product.shoot.title')}</h3>
                 <p className="text-[#8A8A90] text-xs mb-6">{t('product.shoot.desc', 'Genera imágenes para {name}').replace('{name}', shootProduct.name)}</p>
                 
                 <div className="space-y-4 flex-1">
                    <div>
                      <label className="text-xs font-bold uppercase tracking-widest text-[#8A8A90] mb-2 block">{t('product.shoot.style_label')}</label>
                      <select 
                        value={shootStyle}
                        onChange={e => setShootStyle(e.target.value)}
                        className="w-full bg-[#FAFAFA] dark:bg-[#0A0A0B] border border-[#E5E5E7] dark:border-[#26262A] rounded-xl px-4 py-3 text-sm focus:border-blue-500 outline-none transition-colors text-[#09090B] dark:text-[#F5F5F7]"
                      >
                         <option value="estudio minimalista">{t('product.shoot.style_minimal')}</option>
                         <option value="lifestyle urbano">{t('product.shoot.style_lifestyle')}</option>
                         <option value="naturaleza y luz solar">{t('product.shoot.style_nature')}</option>
                         <option value="color pop vibrante">{t('product.shoot.style_pop')}</option>
                      </select>
                    </div>
                 </div>

                 <div className="flex justify-end gap-2 mt-6">
                    <button onClick={() => setShootProduct(null)} className="px-4 py-2 border border-[#E5E5E7] dark:border-[#26262A] rounded-lg text-xs font-bold">{t('common.cancel')}</button>
                    <button 
                      onClick={generatePhotoshoot}
                      disabled={shootLoading}
                      className="px-4 py-2 bg-blue-500 text-white rounded-lg text-xs font-bold flex items-center gap-2 disabled:opacity-50"
                    >
                      {shootLoading ? t('product.shoot.generating') : t('image.studio.generate_btn')}
                    </button>
                 </div>
              </div>
              <div className="w-full md:w-1/2 bg-[#FAFAFA] dark:bg-[#0A0A0B] p-6 flex flex-col items-center justify-center min-h-[300px]">
                 {shootLoading ? (
                   <div className="flex flex-col items-center justify-center text-blue-500">
                     <span className="animate-spin text-4xl mb-4">✨</span>
                     <p className="text-sm font-bold animate-pulse">{t('product.shoot.preparing_set')}</p>
                   </div>
                 ) : shootResult ? (
                   <img src={shootResult} className="w-full aspect-square object-cover rounded-2xl shadow-lg" alt="Photoshoot Result" />
                 ) : (
                   <div className="flex flex-col items-center justify-center opacity-30">
                     <Box className="w-12 h-12 mb-2" />
                     <p className="text-xs font-bold uppercase">{t('product.shoot.preview')}</p>
                   </div>
                 )}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
