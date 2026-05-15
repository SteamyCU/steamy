import React, { useState, useRef } from 'react';
import { Brand, FormatId, IMAGE_FORMATS, GeneratedAsset } from '../../types';
import { Sparkles, Image as ImageIcon, Settings2, Layers, ChevronDown, Upload, Loader2, Download, Trash2, PlusCircle, Wand2, Crop, Eraser, Type, X, History, LayoutTemplate, Plus, Minus } from 'lucide-react';
import { GoogleGenAIProxy } from "../../lib/geminiClient";
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../../lib/i18n';

declare global {
  interface Window {
    aistudio?: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

interface ImageModuleProps {
  activeBrand: Brand | null;
  theme: 'dark' | 'light';
  assets?: GeneratedAsset[];
  addAsset?: (asset: any) => void;
  pendingRegeneration?: GeneratedAsset | null;
  onRegenerationConsumed?: () => void;
}

type ToolMode = 'generate' | 'enhance' | 'edit' | 'remove' | 'text' | 'carousel';

export const ImageModule: React.FC<ImageModuleProps> = ({ 
  activeBrand, theme, assets = [], addAsset, pendingRegeneration, onRegenerationConsumed 
}) => {
  const { t, language } = useLanguage();
  const [showConfig, setShowConfig] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [mode, setMode] = useState<'quick' | 'advanced'>('quick');
  const [activeFormat, setActiveFormat] = useState<FormatId>('9:16');
  const [toolMode, setToolMode] = useState<ToolMode>('generate');
  const [carouselSlides, setCarouselSlides] = useState(5);
  
  // States from previous version
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [uploadedPreviews, setUploadedPreviews] = useState<string[]>([]);
  const [resultImageUrls, setResultImageUrls] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [error, setError] = useState<string | null>(null);
  
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  React.useEffect(() => {
    let isMounted = true;
    if (toolMode === 'generate' && activeBrand && suggestions.length === 0 && !loadingSuggestions) {
      const getSuggestions = async () => {
        setLoadingSuggestions(true);
        try {
          const ai = new GoogleGenAIProxy();
          const p = `Genera 3 ideas creativas de imágenes promocionales basándote en la marca: "${activeBrand.name}", Sector: ${activeBrand.industry}, Vibes: ${activeBrand.strategy?.keywords?.join(', ') || 'dinámico'}. Responde en JSON con la forma { "ideas": [{ "titulo": "Corta", "descripcion": "Una frase", "prompt": "el texto completo del prompt fotográfico" }] }. Debe estar en este idioma: ${language}.`;
          const res = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: p,
            config: { responseMimeType: 'application/json' }
          });
          if (isMounted && res.text) {
             const data = JSON.parse(res.text);
             setSuggestions(data.ideas || []);
          }
        } catch(e) {
          console.error("Error al generar sugerencias", e);
        } finally {
          if (isMounted) setLoadingSuggestions(false);
        }
      };
      getSuggestions();
    }
    return () => { isMounted = false; };
  }, [toolMode, activeBrand, language]);
  
  // Brush/Canvas states for removing objects
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasMask, setHasMask] = useState(false);
  const [imgWidth, setImgWidth] = useState(500);

  // Expanded image state
  const [expandedImage, setExpandedImage] = useState<string | null>(null);

  // Add Text states
  const [textContent, setTextContent] = useState('Mi Marca');
  const [textX, setTextX] = useState(50);
  const [textY, setTextY] = useState(50);
  const [textSize, setTextSize] = useState(15);
  const [textColor, setTextColor] = useState('#FFFFFF');
  const [textFont, setTextFont] = useState('Inter');
  const [textBold, setTextBold] = useState(true);

  // Reaction to regeneration request
  React.useEffect(() => {
    if (pendingRegeneration && pendingRegeneration.module === 'image') {
      setPrompt(pendingRegeneration.prompt);
      if (pendingRegeneration.config) {
        if (pendingRegeneration.config.toolMode) setToolMode(pendingRegeneration.config.toolMode as any);
        if (pendingRegeneration.config.activeFormat) setActiveFormat(pendingRegeneration.config.activeFormat as any);
      }
      onRegenerationConsumed?.();
    }
  }, [pendingRegeneration, onRegenerationConsumed]);
  const [textItalic, setTextItalic] = useState(false);
  const [textRotation, setTextRotation] = useState(0);

  // Edit specific states
  const [editBrightness, setEditBrightness] = useState(100);
  const [editContrast, setEditContrast] = useState(100);
  const [editSaturation, setEditSaturation] = useState(100);
  const [editImgRotation, setEditImgRotation] = useState(0);

  const applyEditToImage = () => {
    if (!imgRef.current) return;
    const canvas = document.createElement('canvas');
    const rad = (editImgRotation * Math.PI) / 180;
    
    const cw = imgRef.current.naturalWidth;
    const ch = imgRef.current.naturalHeight;
    const absCos = Math.abs(Math.cos(rad));
    const absSin = Math.abs(Math.sin(rad));
    
    canvas.width = cw * absCos + ch * absSin;
    canvas.height = cw * absSin + ch * absCos;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(rad);
    ctx.filter = `brightness(${editBrightness}%) contrast(${editContrast}%) saturate(${editSaturation}%)`;
    ctx.drawImage(imgRef.current, -cw / 2, -ch / 2, cw, ch);
    
    const resultUrl = canvas.toDataURL('image/png', 1.0);
    setResultImageUrls([resultUrl]);
    
    if (addAsset) {
      addAsset({
        brandId: activeBrand?.id || null,
        type: 'image',
        url: resultUrl,
        prompt: `Edición (B:${editBrightness}%, C:${editContrast}%, S:${editSaturation}%, R:${editImgRotation}°)`,
        module: 'image',
        config: { toolMode: 'edit' }
      });
    }
  };

  const applyTextToImage = () => {
    if (!imgRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = imgRef.current.clientWidth;
    canvas.height = imgRef.current.clientHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw background image scaled to preview
    ctx.drawImage(imgRef.current, 0, 0, canvas.width, canvas.height);

    // Draw text
    const posX = (textX / 100) * canvas.width;
    const posY = (textY / 100) * canvas.height;
    const fStyle = textItalic ? 'italic' : 'normal';
    const fWeight = textBold ? 'bold' : 'normal';
    // size is percentage of canvas width roughly
    const fSize = (textSize / 100) * canvas.width;
    
    ctx.font = `${fStyle} ${fWeight} ${fSize}px ${textFont}, sans-serif`;
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.save();
    ctx.translate(posX, posY);
    ctx.rotate((textRotation * Math.PI) / 180);
    // Draw text with shadow for better visibility
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 10;
    ctx.fillText(textContent, 0, 0);
    ctx.restore();

    const resultUrl = canvas.toDataURL('image/png', 1.0);
    setResultImageUrls([resultUrl]);
    
    if (addAsset) {
      addAsset({
        brandId: activeBrand?.id || null,
        type: 'image',
        url: resultUrl,
        prompt: `Texto aplicado: "${textContent}" en ${textFont}`,
        module: 'image',
        config: { format: 'original', toolMode: 'text' }
      });
    }
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  const bgSurface = theme === 'dark' ? 'bg-[#141416]' : 'bg-white';
  const borderCol = theme === 'dark' ? 'border-[#26262A]' : 'border-[#E5E5E7]';
  const textSec = theme === 'dark' ? 'text-[#8A8A90]' : 'text-[#6E6E76]';
  const textMain = theme === 'dark' ? 'text-[#F5F5F7]' : 'text-[#09090B]';

  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (filesArray: File[]) => {
    const limit = toolMode === 'enhance' ? 15 : 1;
    
    const newTotal = uploadedFiles.length + filesArray.length;
    
    if (newTotal > limit) {
      setError(`Límite total: ${limit} imagen${limit > 1 ? 'es' : ''}.`);
      if (limit - uploadedFiles.length <= 0) return;
    }

    const allowedFiles = filesArray.slice(0, Math.max(0, limit - uploadedFiles.length));
    
    setUploadedFiles(prev => [...prev, ...allowedFiles]);
    
    const readPromises = allowedFiles.map((file: File) => {
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });
    });

    Promise.all(readPromises).then(newPreviews => {
      setUploadedPreviews(prev => [...prev, ...newPreviews]);
    });

    setResultImageUrls([]);
    setError(null);
    setHasMask(false);
    clearCanvas();
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(Array.from(e.target.files));
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files) as File[];
      handleFiles(files.filter(f => f.type.startsWith('image/')));
    }
  };

  const initCanvas = () => {
    if (canvasRef.current && imgRef.current) {
      canvasRef.current.width = imgRef.current.clientWidth;
      canvasRef.current.height = imgRef.current.clientHeight;
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.5)'; // Tailwind red-500 @ 50%
        ctx.lineWidth = Math.max(10, imgRef.current.clientWidth / 20); // Dynamic brush size
      }
    }
  };

  const startDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.beginPath();
    ctx.moveTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
    setIsDrawing(true);
  };

  const draw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.lineTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if(isDrawing) setHasMask(true);
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      setHasMask(false);
    }
  };

  const handleDownload = (url: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = `generado-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const processAI = async () => {
    setIsProcessing(true);
    setError(null);
    try {
      if (!prompt.trim() && (toolMode === 'generate' || toolMode === 'carousel')) throw new Error("Por favor, ingresa un prompt.");
      
      // Quitamos la comprobación de aistudio para que funcione de manera gratuita en pruebas
      
      const ai = new GoogleGenAIProxy();
      const model = 'gemini-2.5-flash-image';
      
      if (toolMode === 'generate' || toolMode === 'carousel') {
        const languageContext = `[Respond generating prompt texts or explicit text within the image in the language code: ${language}]`;
        const effectivePrompt = activeBrand 
          ? `${activeBrand.styleGuide} CONCEPTO: ${prompt} ${languageContext}` 
          : `${prompt} ${languageContext}`;
        
        const totalVariantes = toolMode === 'carousel' ? carouselSlides : 3; 
        setProgress({ current: 0, total: totalVariantes });
        
        let safeFormat = activeFormat;
        // Transformar formatos no soportados por Gemini a los más cercanos
        if (activeFormat === '4:5' || activeFormat === '2:3' as any) safeFormat = '3:4' as any;
        
        const results: string[] = [];
        for (let i = 0; i < totalVariantes; i++) {
          const slidePrompt = toolMode === 'carousel'
            ? `${effectivePrompt} [Imagen de Carrusel, Slide ${i+1} de ${totalVariantes}]`
            : `${effectivePrompt} [Variación ${i+1}]`;

          const res = await ai.models.generateContent({
            model,
            contents: { parts: [{ text: slidePrompt }] },
            config: { 
              imageConfig: { 
                aspectRatio: safeFormat as any
              } 
            }
          });
          
          let foundImage = false;
          // Buscar el inlineData en las partes devueltas
          for (const part of res.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
              const data = part.inlineData;
              results.push(`data:${data.mimeType || 'image/png'};base64,${data.data}`);
              foundImage = true;
              break;
            }
          }
          if (!foundImage) {
            console.warn("No se encontró imagen en la respuesta para la variante", i+1, res);
          }
          
          setProgress(prev => ({ ...prev, current: i + 1 }));
        }
        
        if (results.length === 0) throw new Error("No se pudo generar la imagen. Intenta modificar el prompt.");
        
        setResultImageUrls(results);
        
        if (addAsset) {
          results.forEach((url, i) => {
            const slidePrompt = toolMode === 'carousel' ? `${effectivePrompt} (Slide ${i+1})` : effectivePrompt;
            addAsset({
               brandId: activeBrand?.id || null,
               type: 'image',
               url,
               prompt: slidePrompt,
               module: 'image',
               config: { format: safeFormat, toolMode }
            });
          });
        }
      } else if (toolMode === 'remove') {
        if (uploadedPreviews.length === 0) throw new Error("Sube una imagen primero.");
        if (!hasMask && !prompt.trim()) throw new Error("Por favor, marca el objeto en la imagen o descríbelo en el campo de texto.");

        let base64Data = uploadedPreviews[0].split(',')[1];
        let mimeType = uploadedPreviews[0].split(';')[0].split(':')[1];
        
        // Combine image and mask seamlessly if mask exists
        if (hasMask && imgRef.current && canvasRef.current) {
          const compCanvas = document.createElement('canvas');
          compCanvas.width = imgRef.current.naturalWidth;
          compCanvas.height = imgRef.current.naturalHeight;
          const ctx = compCanvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(imgRef.current, 0, 0);
            ctx.drawImage(canvasRef.current, 0, 0, compCanvas.width, compCanvas.height);
            const compositeDataUrl = compCanvas.toDataURL('image/jpeg', 0.9);
            base64Data = compositeDataUrl.split(',')[1];
            mimeType = 'image/jpeg';
          }
        }

        setProgress({ current: 0, total: 1 });
        
        const res = await ai.models.generateContent({
          model,
          contents: { parts: [
             { inlineData: { data: base64Data, mimeType } },
             { text: prompt.trim() ? `Remove this object from the image: ${prompt}. Leave the background completely clean, natural and seamless.` : "Remove the section exactly where it is highlighted with the red brush stroke. Reconstruct the background behind it naturally and seamlessly." }
          ]}
        });
        
        let foundImage = false;
        const results: string[] = [];
        for (const part of res.candidates?.[0]?.content?.parts || []) {
          if (part.inlineData) {
            const data = part.inlineData;
            results.push(`data:${data.mimeType || 'image/png'};base64,${data.data}`);
            foundImage = true;
            break;
          }
        }
        
        if (!foundImage) throw new Error("Falló la edición. Intenta siendo más específico o usando la brocha.");
        setProgress({ current: 1, total: 1 });
        setResultImageUrls(results);
        
        if (addAsset) {
          results.forEach(url => {
            addAsset({
              brandId: activeBrand?.id || null,
              type: 'image',
              url,
              prompt: prompt.trim() || 'Quitar objeto (con máscara)',
              module: 'image',
              config: { toolMode: 'remove' }
            });
          });
        }
        
      } else if (toolMode === 'enhance') {
        if (uploadedPreviews.length === 0) throw new Error("Sube una imagen primero.");
        
        setProgress({ current: 0, total: uploadedPreviews.length });
        const results: string[] = [];
        
        for (let i = 0; i < uploadedPreviews.length; i++) {
          const base64Data = uploadedPreviews[i].split(',')[1];
          const mimeType = uploadedPreviews[i].split(';')[0].split(':')[1];
          
          const res = await ai.models.generateContent({
            model,
            contents: { parts: [
               { inlineData: { data: base64Data, mimeType } },
               { text: "Enhance this image, make it higher quality, sharper, and better lighting. Output a restored/enhanced version." }
            ]}
          });
          
          let foundImage = false;
          for (const part of res.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
              const data = part.inlineData;
              results.push(`data:${data.mimeType || 'image/png'};base64,${data.data}`);
              foundImage = true;
              break;
            }
          }
          
          if (!foundImage) {
            console.warn("No se encontró imagen mejorada en la respuesta para la imagen", i+1, res);
            results.push(uploadedPreviews[i]); // fallback a la original si no hay mejora
          }
          
          setProgress(prev => ({ ...prev, current: i + 1 }));
        }
        
        setResultImageUrls(results);
        
        if (addAsset) {
          results.forEach(url => {
            addAsset({
              brandId: activeBrand?.id || null,
              type: 'image',
              url,
              prompt: 'Mejorar calidad de imagen',
              module: 'image',
              config: { toolMode: 'enhance' }
            });
          });
        }
      } else {
        if (uploadedFiles.length === 0) throw new Error("Sube una imagen primero.");
        // Simulated process for other modes
        setTimeout(() => {
          setResultImageUrls(uploadedPreviews);
          setIsProcessing(false);
        }, 2000);
        return;
      }
    } catch (err: any) {
      console.error("Gemini API Error:", err);
      // Solo mostramos el error técnico en lugar de lanzar la ventana de pago
      setError(err.message || "Error al procesar con IA. (Asegúrate de no exceder los límites de prueba)");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex-1 flex overflow-hidden relative">
      
      {/* Zona Central - Workspace */}
      <div className={`flex-1 flex flex-col h-full overflow-hidden border-r ${borderCol}`}>
         {/* Breadcrumb Header */}
         <header className={`h-14 border-b ${borderCol} flex items-center justify-between px-8`}>
            <div className="flex items-center space-x-6">
              <span className={`text-xs font-medium tracking-wide ${textSec}`}>
                {activeBrand ? activeBrand.name : 'Global'} <span className="mx-2 opacity-50">/</span> <span className="text-current">Imagen</span>
              </span>
            </div>
            <button 
              onClick={() => setShowConfig(s => !s)} 
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${showConfig ? 'bg-black/5 dark:bg-white/5 text-current' : `${textSec} hover:bg-black/5 dark:hover:bg-white/5`}`}
            >
              <Settings2 className="w-3.5 h-3.5" />
              <span>{t('image.studio.config')}</span>
            </button>
         </header>

         {/* Canvas Area */}
         <div 
            className="flex-1 overflow-y-auto flex flex-col items-center relative"
            style={{
              backgroundImage: theme === 'dark' 
                ? 'radial-gradient(rgba(255, 255, 255, 0.05) 1.5px, transparent 1.5px)' 
                : 'radial-gradient(rgba(0, 0, 0, 0.05) 1.5px, transparent 1.5px)',
              backgroundSize: '28px 28px',
              backgroundColor: theme === 'dark' ? '#0A0A0C' : '#FAFAFA'
            }}
         >


            <div className="w-full max-w-3xl px-8 pb-12 flex flex-col items-center">
            
            {error && (
              <div className="w-full p-4 mb-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-semibold flex items-center justify-between shadow-lg backdrop-blur-md">
                <span>{error}</span>
                <button onClick={() => setError(null)} className="hover:opacity-70 p-1 bg-red-500/20 rounded-full"><Trash2 className="w-4 h-4"/></button>
              </div>
            )}

            <div className="w-full max-w-3xl mb-12 mt-8">
              <div className="relative rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#141416] focus-within:border-[#7C5CFF]/40 transition-colors">
                
                {/* Textarea protagonista */}
                <textarea 
                  value={prompt}
                  onChange={e => setPrompt(e.target.value)}
                  onKeyDown={e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') processAI(); }}
                  placeholder={
                    toolMode === 'generate' ? t('image.studio.placeholder.generate') : 
                    toolMode === 'carousel' ? t('image.studio.placeholder.carousel') : 
                    toolMode === 'enhance' ? t('image.studio.placeholder.enhance') :
                    toolMode === 'edit' ? t('image.studio.placeholder.edit') :
                    toolMode === 'remove' ? t('image.studio.placeholder.remove') :
                    t('image.studio.placeholder.default')
                  }
                  className="w-full min-h-[140px] p-5 bg-transparent outline-none resize-none text-base placeholder:text-gray-400 dark:placeholder:text-gray-600 leading-relaxed"
                />
                
                {/* Toolbar interno: herramientas + selector formato + generar */}
                <div className="flex items-center justify-between gap-2 px-3 py-2.5 border-t border-black/5 dark:border-white/5">
                  
                  {/* Herramientas a la izquierda — iconos discretos */}
                  <div className="flex items-center gap-0.5">
                    {[
                      { id: 'generate', label: t('image.tool.generate', 'Crear con IA'), icon: Sparkles },
                      { id: 'carousel', label: t('image.tool.carousel', 'Carruseles'), icon: LayoutTemplate },
                      { id: 'enhance', label: t('image.tool.enhance', 'Mejorar calidad'), icon: Wand2 },
                      { id: 'edit', label: t('image.tool.edit', 'Editar'), icon: Crop },
                      { id: 'remove', label: t('image.tool.remove', 'Quitar objetos'), icon: Eraser },
                      { id: 'text', label: t('image.tool.text', 'Añadir texto'), icon: Type },
                    ].map(tObj => (
                      <button 
                        key={tObj.id}
                        onClick={() => { 
                          const newMode = tObj.id as ToolMode;
                          setToolMode(newMode); 
                          setResultImageUrls([]); 
                          setUploadedPreviews([]); 
                          setUploadedFiles([]); 
                          setError(null); 
                          if (newMode === 'carousel') setActiveFormat('1:1');
                        }}
                        title={tObj.label}
                        className={`p-2 rounded-lg transition-colors ${toolMode === tObj.id ? 'bg-black/5 dark:bg-white/10 text-current' : `${textSec} hover:bg-black/5 dark:hover:bg-white/5 hover:text-current`}`}
                      >
                        <tObj.icon className="w-4 h-4" />
                      </button>
                    ))}
                    
                    {/* Selector de formato como dropdown sutil */}
                    <React.Fragment>
                      <div className="w-px h-5 bg-black/10 dark:bg-white/10 mx-1.5"></div>
                      
                      <button 
                        onClick={() => setShowConfig(true)}
                        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium ${textSec} hover:bg-black/5 dark:hover:bg-white/5 hover:text-current transition-colors`}
                      >
                        <span>{activeFormat}</span>
                        <ChevronDown className="w-3 h-3 opacity-60" />
                      </button>
                    </React.Fragment>
                    
                    {activeBrand && (
                      <span className="ml-2 px-2 py-1 rounded-md bg-[#7C5CFF]/10 text-[#7C5CFF] text-[11px] font-medium flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        {activeBrand.name}
                      </span>
                    )}
                  </div>
                  
                  {/* Botón Generar a la derecha */}
                  <button 
                    disabled={isProcessing || (!prompt.trim() && (toolMode === 'generate' || toolMode === 'carousel'))} 
                    onClick={processAI} 
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#7C5CFF] text-white text-sm font-semibold hover:bg-[#6D4EF2] disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-sm shadow-[#7C5CFF]/20"
                  >
                    {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                    <span>{(toolMode === 'generate' || toolMode === 'carousel') ? t('image.studio.generate_btn') : t('image.studio.apply_btn')}</span>
                    {!isProcessing && (
                      <span className="hidden sm:inline-flex items-center justify-center text-[10px] opacity-70 px-1.5 py-0.5 rounded bg-white/20">⌘↵</span>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {(toolMode !== 'generate' && uploadedPreviews.length === 0) && (
              <div 
                onClick={() => fileInputRef.current?.click()} 
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                className={`w-full h-48 mb-8 rounded-3xl flex flex-col items-center justify-center cursor-pointer bg-white dark:bg-[#1A1A1E] border-2 border-dashed ${isDragging ? 'border-[#7C5CFF] bg-[#7C5CFF]/5' : 'border-black/5 dark:border-white/5'} shadow-xl shadow-black/5 dark:shadow-black/20 group hover:border-[#7C5CFF]/50 transition-all`}
              >
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-all ${isDragging ? 'scale-110 bg-[#7C5CFF]/10 text-[#7C5CFF]' : 'bg-black/5 dark:bg-white/5 text-gray-400 group-hover:scale-110 group-hover:bg-[#7C5CFF]/10 group-hover:text-[#7C5CFF]'}`}>
                  <Upload className="w-8 h-8" />
                </div>
                <p className={`font-bold transition-colors ${isDragging ? 'text-[#7C5CFF]' : 'text-gray-700 dark:text-gray-200'}`}>
                  {isDragging ? t('image.studio.upload.drop') : t('image.studio.upload.drag')}
                </p>
                <p className="text-xs text-gray-400 mt-1">{t('image.studio.upload.hint', 'Soporta alta resolución (JPG, PNG, WebP). Modo: {mode}').replace('{mode}', toolMode)}</p>
              </div>
            )}

            {(toolMode !== 'generate' && uploadedPreviews.length > 0) && (
              <React.Fragment>
              {toolMode === 'text' && uploadedPreviews.length === 1 ? (
                <div className="w-full mb-8 flex flex-col items-center">
                   <div className="relative inline-block border-4 border-white/50 dark:border-white/10 rounded-2xl overflow-hidden shadow-2xl">
                     <img 
                       ref={imgRef} 
                       src={uploadedPreviews[0]} 
                       alt="To edit" 
                       className="max-w-full max-h-[60vh] block object-contain select-none" 
                       onLoad={e => { initCanvas(); setImgWidth(e.currentTarget.clientWidth); }}
                     />
                     <div className="absolute inset-0 overflow-hidden pointer-events-none">
                       <div 
                         className="absolute origin-center whitespace-nowrap drop-shadow-md transition-all"
                         style={{
                           left: `${textX}%`,
                           top: `${textY}%`,
                           transform: `translate(-50%, -50%) rotate(${textRotation}deg)`,
                           fontSize: `${(textSize / 100) * imgWidth}px`, 
                           color: textColor,
                           fontFamily: textFont,
                           fontWeight: textBold ? 'bold' : 'normal',
                           fontStyle: textItalic ? 'italic' : 'normal',
                         }}
                       >
                         {textContent}
                       </div>
                     </div>
                   </div>
                   <div className="flex space-x-4 mt-8">
                      <button onClick={applyTextToImage} className={`px-6 py-3 bg-[#7C5CFF] text-white rounded-xl shadow-lg shadow-[#7C5CFF]/30 text-sm font-semibold hover:bg-[#6D4EF2] flex items-center gap-2 transition-all`}>
                         <Sparkles className="w-4 h-4" /> {t('image.studio.apply_btn')}
                      </button>
                      <button onClick={() => {setUploadedPreviews([]); setUploadedFiles([]);}} className={`px-6 py-3 bg-white dark:bg-[#1A1A1E] border border-black/5 dark:border-white/5 rounded-xl shadow-lg text-sm font-semibold hover:bg-gray-50 flex items-center gap-2 transition-all text-red-500`}>
                         <Trash2 className="w-4 h-4" /> Cambiar
                      </button>
                   </div>
                </div>
              ) : toolMode === 'edit' && uploadedPreviews.length === 1 ? (
                <div className="w-full mb-8 flex flex-col items-center">
                   <div className="relative inline-block border-4 border-white/50 dark:border-white/10 rounded-2xl overflow-hidden shadow-2xl">
                     <img 
                       ref={imgRef} 
                       src={uploadedPreviews[0]} 
                       alt="To edit" 
                       className="max-w-full max-h-[60vh] block object-contain select-none transition-all" 
                       style={{
                         rotate: `${editImgRotation}deg`,
                         filter: `brightness(${editBrightness}%) contrast(${editContrast}%) saturate(${editSaturation}%)`
                       }}
                     />
                   </div>
                   <div className="flex space-x-4 mt-8">
                      <button onClick={applyEditToImage} className={`px-6 py-3 bg-[#7C5CFF] text-white rounded-xl shadow-lg shadow-[#7C5CFF]/30 text-sm font-semibold hover:bg-[#6D4EF2] flex items-center gap-2 transition-all`}>
                         <Sparkles className="w-4 h-4" /> Aplicar
                      </button>
                      <button onClick={() => {setUploadedPreviews([]); setUploadedFiles([]);}} className={`px-6 py-3 bg-white dark:bg-[#1A1A1E] border border-black/5 dark:border-white/5 rounded-xl shadow-lg text-sm font-semibold hover:bg-gray-50 flex items-center gap-2 transition-all text-red-500`}>
                         <Trash2 className="w-4 h-4" /> Cambiar
                      </button>
                   </div>
                </div>
              ) : toolMode === 'remove' && uploadedPreviews.length === 1 ? (
                <div className="w-full mb-8 flex flex-col items-center">
                   <div className="relative inline-block border-4 border-white/50 dark:border-white/10 rounded-2xl overflow-hidden cursor-crosshair shadow-2xl">
                     <img 
                       ref={imgRef} 
                       src={uploadedPreviews[0]} 
                       alt="To edit" 
                       className="max-w-full max-h-[60vh] block object-contain pointer-events-none" 
                       onLoad={initCanvas} 
                     />
                     <canvas 
                       ref={canvasRef} 
                       className="absolute top-0 left-0 touch-none"
                       onPointerDown={startDrawing}
                       onPointerMove={draw}
                       onPointerUp={stopDrawing}
                       onPointerLeave={stopDrawing}
                     />
                   </div>
                   <div className="flex space-x-4 mt-8">
                      <button onClick={clearCanvas} className={`px-6 py-3 bg-white dark:bg-[#1A1A1E] border border-black/5 dark:border-white/5 rounded-xl shadow-lg text-sm font-semibold hover:bg-gray-50 flex items-center gap-2 transition-all`}>
                         <Eraser className="w-4 h-4" /> {t('image.studio.canvas.clean_brush')}
                      </button>
                      <button onClick={() => {setUploadedPreviews([]); setUploadedFiles([]); clearCanvas();}} className={`px-6 py-3 bg-white dark:bg-[#1A1A1E] border border-black/5 dark:border-white/5 rounded-xl shadow-lg text-sm font-semibold hover:bg-gray-50 flex items-center gap-2 transition-all text-red-500`}>
                         <Trash2 className="w-4 h-4" /> Cambiar
                      </button>
                   </div>
                </div>
              ) : (
                <div className="w-full mb-8">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                    {uploadedPreviews.map((p, i) => (
                      <div key={i} className="relative group rounded-2xl overflow-hidden shadow-xl border border-black/5 dark:border-white/5">
                        <img src={p} className="w-full h-40 object-cover" alt="Upload preview" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <button 
                            onClick={() => {
                              setUploadedPreviews(prev => prev.filter((_, idx) => idx !== i));
                              setUploadedFiles(prev => prev.filter((_, idx) => idx !== i));
                            }} 
                            className="p-3 bg-red-500 text-white rounded-full hover:scale-110 transition-transform shadow-lg"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    ))}
                    
                    {/* Botón para añadir más (solo si no llegó al límite) */}
                    {uploadedPreviews.length < (toolMode === 'enhance' ? 15 : 1) && (
                      <button 
                        onClick={() => fileInputRef.current?.click()} 
                        onDragOver={onDragOver}
                        onDragLeave={onDragLeave}
                        onDrop={onDrop}
                        className={`h-40 rounded-2xl border-2 border-dashed ${isDragging ? 'border-[#7C5CFF] bg-[#7C5CFF]/5 text-[#7C5CFF]' : `${borderCol} ${textSec}`} hover:border-[#7C5CFF] hover:bg-[#7C5CFF]/5 hover:text-[#7C5CFF] transition-all flex flex-col items-center justify-center group`}
                      >
                         <PlusCircle className={`w-8 h-8 mb-2 transition-transform ${isDragging ? 'scale-110' : 'group-hover:scale-110'}`} />
                         <span className="font-bold text-xs uppercase tracking-widest">{isDragging ? t('common.drop_here') : t('common.add')}</span>
                      </button>
                    )}
                  </div>
                  {/* Opciones globales para el grid de fotos */}
                  <div className="flex items-center justify-between">
                    <button onClick={() => {setUploadedPreviews([]); setUploadedFiles([])}} className={`text-xs uppercase tracking-widest font-bold ${textSec} hover:text-red-500 transition-colors`}>
                       {t('image.studio.canvas.clear_all')}
                    </button>
                    
                    {toolMode === 'enhance' && uploadedPreviews.length > 0 && (
                      <button 
                        disabled={isProcessing} 
                        onClick={processAI} 
                        className="px-6 py-2.5 font-bold rounded-xl bg-[#7C5CFF] text-white hover:bg-[#6D4EF2] shadow-lg shadow-[#7C5CFF]/30 transition-all flex items-center space-x-2 disabled:opacity-50 hover:scale-105 active:scale-95"
                      >
                        {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                        <span>✨ {t('image.studio.canvas.enhance_btn', 'Mejorar {count} {label}').replace('{count}', uploadedPreviews.length.toString()).replace('{label}', uploadedPreviews.length === 1 ? t('image.studio.canvas.image') : t('image.studio.canvas.images'))}</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
              </React.Fragment>
            )}
            
            <div className={`w-full relative min-h-[400px] flex-1 flex flex-col`}>
              <AnimatePresence mode="wait">
                {isProcessing ? (
                  <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="absolute inset-0 flex flex-col items-center justify-center gap-6 z-10 w-full bg-white/50 dark:bg-black/50 backdrop-blur-md rounded-3xl border border-black/5 dark:border-white/5 shadow-2xl">
                    <div className="relative">
                       <div className="w-20 h-20 border-4 border-[#7C5CFF]/20 rounded-full animate-ping absolute inset-0"></div>
                       <div className="w-20 h-20 bg-white dark:bg-[#1A1A1E] rounded-full shadow-xl flex items-center justify-center relative z-10">
                         <Sparkles className="w-8 h-8 text-[#7C5CFF] animate-pulse" />
                       </div>
                    </div>
                    <div className="text-center w-64 max-w-full">
                      <p className="font-bold uppercase tracking-[0.2em] text-[10px] mb-4 text-gray-500">{t('image.studio.processing')}</p>
                      <div className={`w-full h-1.5 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden`}>
                         <div 
                           className="h-full bg-gradient-to-r from-[#7C5CFF] to-[#00C4FA] transition-all duration-300" 
                           style={{ width: `${(progress.current / progress.total) * 100}%` }}
                         />
                      </div>
                    </div>
                  </motion.div>
                ) : resultImageUrls.length > 0 ? (
                  <motion.div 
                    initial={{opacity:0, y: 20}} animate={{opacity:1, y: 0}}
                    className={`grid gap-8 w-full p-8 content-start rounded-3xl bg-white dark:bg-[#1A1A1E] border border-black/5 dark:border-white/5 shadow-2xl shadow-black/5 ${resultImageUrls.length === 1 ? 'grid-cols-1 max-w-2xl mx-auto' : resultImageUrls.length === 3 ? 'grid-cols-1 md:grid-cols-3' : resultImageUrls.length > 4 ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5' : 'grid-cols-2 lg:grid-cols-4'}`}
                  >
                    {resultImageUrls.map((url, i) => (
                      <div key={i} className={`group relative rounded-2xl overflow-hidden shadow-lg bg-gray-100 dark:bg-black border border-black/5 dark:border-white/10`}>
                        <img src={url} alt="Result" className="w-full h-full object-contain transition-transform group-hover:scale-105" />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                          <button onClick={() => handleDownload(url)} className="p-4 rounded-full bg-white text-black hover:scale-110 transition-all shadow-xl title='Descargar'"><Download className="w-5 h-5" /></button>
                          <button onClick={() => setExpandedImage(url)} className="p-4 rounded-full bg-white/20 text-white backdrop-blur-md hover:scale-110 transition-all border border-white/20" title='Aumentar'><PlusCircle className="w-5 h-5" /></button>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                ) : !isProcessing && resultImageUrls.length === 0 && uploadedPreviews.length === 0 ? (
                  (toolMode === 'generate') ? (
                    <div className="w-full max-w-4xl mx-auto flex flex-col pb-16">
                      <div className="mb-10 text-left">
                        <div className="flex items-center justify-between mb-6">
                           <h3 className={`text-lg font-medium ${textMain}`}>{t('image.studio.suggestions_title')}</h3>
                           {loadingSuggestions && (
                             <div className="flex items-center gap-2 text-xs text-[#7C5CFF]">
                               <Loader2 className="w-3.5 h-3.5 animate-spin" />
                               <span>{t('image.studio.suggestions_loading', 'Generando ideas...')}</span>
                             </div>
                           )}
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          {suggestions.length > 0 ? suggestions.map((sug, i) => (
                            <div 
                              key={i}
                              onClick={() => setPrompt(sug.prompt)}
                              className="bg-black/5 dark:bg-[#1A1A1C] rounded-2xl p-5 hover:bg-black/10 dark:hover:bg-[#2A2A2E] cursor-pointer transition-colors border border-transparent dark:border-white/5"
                            >
                              <div className="aspect-[9/16] w-full rounded-xl overflow-hidden mb-5 border border-black/10 dark:border-white/10 relative" style={{ backgroundColor: activeBrand?.colors?.[i % (activeBrand.colors?.length || 1)] || '#7C5CFF' }}>
                                <div className="absolute inset-0 bg-black/20 flex flex-col items-center justify-center p-6 text-center">
                                  <Sparkles className="w-6 h-6 text-white/50 mb-3" />
                                  <p className="text-white font-serif font-medium text-lg leading-tight tracking-wide">{sug.titulo}</p>
                                </div>
                              </div>
                              <h4 className={`font-semibold mb-2 text-sm ${textMain}`}>{sug.titulo}</h4>
                              <p className={`text-xs leading-relaxed ${textSec}`}>{sug.descripcion}</p>
                            </div>
                          )) : !loadingSuggestions ? (
                             <div className={`col-span-3 text-center py-10 ${textSec} text-sm`}>{t('image.studio.suggestions_empty')}</div>
                          ) : (
                             // Skeletons
                             [1,2,3].map(i => (
                               <div key={i} className="animate-pulse bg-black/5 dark:bg-[#1A1A1C] rounded-2xl p-5">
                                 <div className="aspect-[9/16] w-full rounded-xl bg-black/10 dark:bg-white/10 mb-5"></div>
                                 <div className="h-4 w-3/4 bg-black/10 dark:bg-white/10 rounded mb-2"></div>
                                 <div className="h-3 w-full bg-black/10 dark:bg-white/10 rounded mb-1"></div>
                                 <div className="h-3 w-2/3 bg-black/10 dark:bg-white/10 rounded"></div>
                               </div>
                             ))
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full max-w-2xl mx-auto flex flex-col items-center justify-center py-16 text-center">
                      <div className="mb-5 opacity-40">
                        <Sparkles className={`w-8 h-8 ${textSec}`} />
                      </div>
                      <h2 className={`text-xl font-medium mb-2 ${textMain}`}>
                        {toolMode === 'carousel' && t('image.studio.carousel.title')}
{toolMode === 'enhance' && t('image.studio.enhance.title')}
{toolMode === 'edit' && t('image.studio.edit.title')}
{toolMode === 'remove' && t('image.studio.remove.title')}
{toolMode === 'text' && t('image.studio.text.title')}
                      </h2>
                      <p className={`text-sm ${textSec} max-w-md leading-relaxed`}>
                        {toolMode === 'carousel' && (activeBrand
                          ? t('image.studio.carousel.desc', 'Describe el contenido del carrusel. Generaremos un set de imágenes con la estética de {name}.').replace('{name}', activeBrand.name)
                          : t('image.studio.carousel.desc_generic')
                        )}
                        {toolMode !== 'carousel' && t('image.studio.upload.hint_generic')}
                      </p>
                    </div>
                  )
                ) : null}
              </AnimatePresence>
            </div>
            
            {resultImageUrls.length > 0 && (
              <div className="w-full mt-6 flex justify-end">
                <button onClick={() => setResultImageUrls([])} className={`px-6 py-2 bg-white dark:bg-[#1A1A1E] border border-black/5 dark:border-white/5 rounded-full shadow-md flex items-center space-x-2 text-xs font-bold uppercase tracking-widest text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors`}>
                  <Trash2 className="w-4 h-4" /> <span>{t('image.studio.clear_stage')}</span>
                </button>
              </div>
            )}
            
            </div>
         </div>
      </div>

      {/* Panel Derecho - Configuración (drawer) */}
      <aside 
        className={`absolute right-0 top-0 h-full w-[340px] flex-shrink-0 flex flex-col ${bgSurface} border-l ${borderCol} z-30 transition-transform duration-300 ${showConfig ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className={`p-4 border-b ${borderCol} flex items-center justify-between`}>
          <h3 className={`font-semibold flex items-center space-x-2 text-sm`}>
            <Settings2 className="w-4 h-4" />
            <span>{t('image.config.title')}</span>
          </h3>
          <div className="flex items-center gap-2">
            <div className={`flex bg-black/10 dark:bg-white/5 p-1 rounded-lg`}>
               <button 
                 onClick={() => setMode('quick')}
                 className={`px-3 py-1 rounded-md text-xs font-semibold ${mode==='quick' ? 'bg-white dark:bg-[#26262A] shadow-sm text-current' : textSec}`}
               >{t('image.config.mode_quick')}</button>
               <button 
                 onClick={() => setMode('advanced')}
                 className={`px-3 py-1 rounded-md text-xs font-semibold ${mode==='advanced' ? 'bg-white dark:bg-[#26262A] shadow-sm text-current' : textSec}`}
               >{t('image.config.mode_advanced')}</button>
            </div>
            <button 
              onClick={() => setShowConfig(false)}
              className={`p-1.5 rounded-lg ${textSec} hover:bg-black/5 dark:hover:bg-white/5 hover:text-current`}
              title="Cerrar configuración"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

         <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
            {toolMode === 'edit' && (
              <div className="space-y-6">
                 <div>
                    <label className={`text-[10px] font-bold uppercase tracking-widest ${textSec} mb-2 flex justify-between`}>
                       <span>{t('image.config.edit.brightness')}</span>
                       <span>{editBrightness}%</span>
                    </label>
                    <input type="range" min="0" max="200" value={editBrightness} onChange={e => setEditBrightness(parseInt(e.target.value))} className="w-full accent-[#7C5CFF]" />
                 </div>
                 <div>
                    <label className={`text-[10px] font-bold uppercase tracking-widest ${textSec} mb-2 flex justify-between`}>
                       <span>{t('image.config.edit.contrast')}</span>
                       <span>{editContrast}%</span>
                    </label>
                    <input type="range" min="0" max="200" value={editContrast} onChange={e => setEditContrast(parseInt(e.target.value))} className="w-full accent-[#7C5CFF]" />
                 </div>
                 <div>
                    <label className={`text-[10px] font-bold uppercase tracking-widest ${textSec} mb-2 flex justify-between`}>
                       <span>{t('image.config.edit.saturation')}</span>
                       <span>{editSaturation}%</span>
                    </label>
                    <input type="range" min="0" max="200" value={editSaturation} onChange={e => setEditSaturation(parseInt(e.target.value))} className="w-full accent-[#7C5CFF]" />
                 </div>
                 <div>
                    <label className={`text-[10px] font-bold uppercase tracking-widest ${textSec} mb-2 flex justify-between`}>
                       <span>{t('image.config.edit.rotation')}</span>
                       <span>{editImgRotation}°</span>
                    </label>
                    <input type="range" min="-180" max="180" value={editImgRotation} onChange={e => setEditImgRotation(parseInt(e.target.value))} className="w-full accent-[#7C5CFF]" />
                 </div>
              </div>
            )}

            {toolMode === 'text' && (
              <div className="space-y-6">
                 <div>
                    <label className={`text-[10px] font-bold uppercase tracking-widest ${textSec} mb-2 block`}>{t('image.config.text.content')}</label>
                    <input 
                       type="text" 
                       value={textContent} 
                       onChange={e => setTextContent(e.target.value)}
                       className={`w-full p-3 rounded-lg border ${borderCol} bg-transparent text-sm font-medium outline-none focus:border-[#7C5CFF]`}
                       placeholder={t('image.config.text.placeholder')}
                    />
                 </div>
                 
                 <div>
                    <label className={`text-[10px] font-bold uppercase tracking-widest ${textSec} mb-2 block`}>{t('image.config.text.font')}</label>
                    <select 
                       value={textFont}
                       onChange={e => setTextFont(e.target.value)}
                       className={`w-full p-3 rounded-lg border ${borderCol} bg-transparent text-sm font-medium outline-none focus:border-[#7C5CFF]`}
                    >
                       {activeBrand?.typography?.headings && <option value={activeBrand.typography.headings}>{activeBrand.typography.headings} (Brand)</option>}
                       {activeBrand?.typography?.body && activeBrand.typography.body !== activeBrand.typography.headings && <option value={activeBrand.typography.body}>{activeBrand.typography.body} (Brand)</option>}
                       <option value="Inter">Inter</option>
                       <option value="Playfair Display">Playfair Display</option>
                       <option value="Space Grotesk">Space Grotesk</option>
                       <option value="Outfit">Outfit</option>
                       <option value="JetBrains Mono">JetBrains Mono</option>
                    </select>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className={`text-[10px] font-bold uppercase tracking-widest ${textSec} mb-2 block`}>{t('image.config.text.color')}</label>
                      <input 
                         type="color" 
                         value={textColor} 
                         onChange={e => setTextColor(e.target.value)}
                         className={`w-full h-10 rounded-lg cursor-pointer border ${borderCol}`}
                      />
                    </div>
                    <div>
                      <label className={`text-[10px] font-bold uppercase tracking-widest ${textSec} mb-2 block`}>{t('image.config.text.style')}</label>
                      <div className="flex space-x-2">
                        <button onClick={() => setTextBold(!textBold)} className={`flex-1 flex justify-center py-2.5 rounded-lg border ${textBold ? 'border-[#7C5CFF] bg-[#7C5CFF]/10 text-[#7C5CFF]' : `${borderCol} ${textSec}`}`}><b>B</b></button>
                        <button onClick={() => setTextItalic(!textItalic)} className={`flex-1 flex justify-center py-2.5 rounded-lg border ${textItalic ? 'border-[#7C5CFF] bg-[#7C5CFF]/10 text-[#7C5CFF]' : `${borderCol} ${textSec}`}`}><i>I</i></button>
                      </div>
                    </div>
                 </div>

                 <div>
                    <label className={`text-[10px] font-bold uppercase tracking-widest ${textSec} mb-2 flex justify-between`}>
                       <span>{t('image.config.text.size')}</span>
                       <span>{textSize}%</span>
                    </label>
                    <input type="range" min="1" max="50" value={textSize} onChange={e => setTextSize(parseInt(e.target.value))} className="w-full accent-[#7C5CFF]" />
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                   <div>
                      <label className={`text-[10px] font-bold uppercase tracking-widest ${textSec} mb-2 flex justify-between`}><span>{t('image.config.text.pos_x')}</span><span>{textX}%</span></label>
                      <input type="range" min="0" max="100" value={textX} onChange={e => setTextX(parseInt(e.target.value))} className="w-full accent-[#7C5CFF]" />
                   </div>
                   <div>
                      <label className={`text-[10px] font-bold uppercase tracking-widest ${textSec} mb-2 flex justify-between`}><span>{t('image.config.text.pos_y')}</span><span>{textY}%</span></label>
                      <input type="range" min="0" max="100" value={textY} onChange={e => setTextY(parseInt(e.target.value))} className="w-full accent-[#7C5CFF]" />
                   </div>
                 </div>
                 
                 <div>
                    <label className={`text-[10px] font-bold uppercase tracking-widest ${textSec} mb-2 flex justify-between`}>
                       <span>{t('image.config.text.rotation')}</span>
                       <span>{textRotation}°</span>
                    </label>
                    <input type="range" min="-180" max="180" value={textRotation} onChange={e => setTextRotation(parseInt(e.target.value))} className="w-full accent-[#7C5CFF]" />
                 </div>

              </div>
            )}

            {toolMode === 'carousel' && (
              <div className="space-y-6">
                 <div>
                    <label className={`text-[10px] font-bold uppercase tracking-widest ${textSec} mb-2 flex justify-between`}>
                       <span>{t('image.config.carousel.slides')}</span>
                       <span>{carouselSlides}</span>
                    </label>
                    <input 
                       type="range" min="2" max="10" value={carouselSlides} 
                       onChange={e => setCarouselSlides(parseInt(e.target.value))} 
                       className="w-full accent-[#7C5CFF]" 
                    />
                    <p className={`text-[11px] ${textSec} mt-2`}>
                      {t('image.config.carousel.hint', 'Gemini generará secuencia de {count} imágenes manteniendo consistencia conceptual según el caso de uso y el prompt principal.').replace('{count}', carouselSlides.toString())}
                    </p>
                 </div>
              </div>
            )}

            {/* Formato */}
            {(toolMode === 'generate' || toolMode === 'carousel') && (
              <div className="space-y-3">
                <label className={`text-[10px] font-bold uppercase tracking-widest ${textSec}`}>{t('image.config.format')}</label>
                <div className="grid grid-cols-2 gap-2">
                  {IMAGE_FORMATS.map(f => (
                    <button 
                      key={f.id}
                      onClick={() => setActiveFormat(f.id as FormatId)}
                      className={`p-3 rounded-xl text-xs font-semibold transition-all ${
                        activeFormat === f.id 
                          ? 'bg-current text-white dark:bg-white dark:text-black border border-transparent' 
                          : `bg-black/5 dark:bg-white/5 border border-transparent`
                      }`}
                    >
                      {f.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {mode === 'advanced' && (
              <>
                <div className={`pt-4 border-t ${borderCol} space-y-6`}>
                   <div className="space-y-4">
                     <button className="w-full flex items-center justify-between font-medium">
                        <span>{t('image.config.advanced.style')}</span>
                        <ChevronDown className={`w-4 h-4 ${textSec}`} />
                     </button>
                     <div className="p-4 rounded-xl bg-black/5 dark:bg-white/5 space-y-3">
                       <label className={`text-xs ${textSec}`}>{t('image.config.advanced.style_label')}</label>
                       <select className={`w-full bg-transparent border-b ${borderCol} pb-2 outline-none text-sm`}>
                         <option>{t('image.config.advanced.style_realistic')}</option>
                         <option>{t('image.config.advanced.style_photo')}</option>
                         <option>{t('image.config.advanced.style_cinema')}</option>
                         <option>{t('image.config.advanced.style_illust')}</option>
                       </select>
                     </div>
                   </div>

                   <div className="space-y-4">
                     <button className="w-full flex items-center justify-between font-medium">
                        <span>{t('image.config.advanced.gen_title')}</span>
                        <ChevronDown className={`w-4 h-4 ${textSec}`} />
                     </button>
                     <div className="p-4 rounded-xl bg-black/5 dark:bg-white/5 space-y-3">
                       <label className={`text-xs ${textSec}`}>Prompt Negativo</label>
                       <textarea 
                           className={`w-full h-16 bg-transparent border ${borderCol} rounded-lg p-2 text-xs outline-none focus:border-[#7C5CFF] resize-none`} 
                           placeholder={t('image.config.advanced.negative_placeholder')}
                       />
                     </div>
                   </div>
                </div>
              </>
            )}

            {activeBrand && (
              <div className="rounded-xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] p-4 mt-8">
                <div className="flex items-center space-x-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-[#7C5CFF]"></div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-current">{t('image.config.brand.kit_applied')}</span>
                </div>
                <p className={`text-xs ${textSec} leading-relaxed`}>
                  {t('image.config.brand.kit_desc', 'El estilo de {name} se inyecta automáticamente en cada generación.').replace('{name}', activeBrand.name)}
                </p>
                {activeBrand.styleGuide && (
                  <p className={`text-[11px] italic ${textSec} mt-2 line-clamp-2 opacity-70`}>
                    "{activeBrand.styleGuide.slice(0, 110)}..."
                  </p>
                )}
              </div>
            )}
         </div>
      </aside>

      {/* Panel Derecho - Trabajos Recientes de Marca */}
      {activeBrand && assets && assets.length > 0 && (
         <aside className={`w-[280px] flex-shrink-0 border-l ${borderCol} ${bgSurface} p-4 hidden lg:flex flex-col`}>
             <h3 className={`text-xs font-bold uppercase tracking-widest ${textSec} mb-4 flex items-center`}>
               <History className="w-4 h-4 mr-2" />
               {t('image.history.title', 'Recientes de {name}').replace('{name}', activeBrand.name)}
             </h3>
             <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4">
                {assets.slice(-8).map(asset => (
                   <div key={asset.id} className="relative aspect-square rounded-xl overflow-hidden bg-black/5 dark:bg-white/5 group border border-black/10 dark:border-white/10 cursor-pointer" onClick={() => setExpandedImage(asset.url)}>
                      <img src={asset.url} className="w-full h-full object-cover" />
                   </div>
                )).reverse()}
             </div>
         </aside>
      )}

      <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" multiple={toolMode === 'enhance'} accept="image/*" />

      {/* Lightbox / Expanded Image */}
      <AnimatePresence>
        {expandedImage && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            onClick={() => setExpandedImage(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-8"
          >
            <img 
               src={expandedImage} 
               alt="Aumentado" 
               className="max-w-full max-h-full object-contain rounded-xl shadow-2xl" 
            />
            <button 
              onClick={() => setExpandedImage(null)} 
              className="absolute top-6 right-6 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all backdrop-blur-md border border-white/20"
            >
              <X className="w-6 h-6" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
