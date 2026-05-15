import React, { useState, useRef, useEffect } from 'react';
import { Brand, ModuleType } from '../../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Check, Upload, Type, Palette, Sparkles, Image as ImageIcon, 
  Mic, ChevronRight, ChevronLeft, Building2, Paintbrush, Play, Square, Loader2,
  MessageSquare, AlertTriangle, Settings2, RefreshCw, Mail, Globe, Phone, MapPin, Instagram, Facebook, Twitter, Linkedin, Youtube, Briefcase, Music, X
} from 'lucide-react';
import { GoogleGenAIProxy } from "../../lib/geminiClient";
import { Modality } from "@google/genai";
import { extractDominantColors } from '../../lib/colorExtractor';
import { useLanguage } from '../../lib/i18n';

interface BrandManagerProps {
  brands: Brand[];
  setBrands: (brands: Brand[]) => void;
  activeBrandId: string | null;
  setActiveBrandId: (id: string | null) => void;
  onNavigate?: (module: ModuleType) => void;
  mode?: 'manage' | 'edit';
}

const PERSONALITY_TAGS = ['elegante', 'divertido', 'técnico', 'cercano', 'premium', 'rebelde', 'profesional', 'artesanal', 'moderno', 'tradicional'];
const LOGO_STYLE_TAGS = ['minimalista', 'moderno', 'isologo', 'abstracto', 'vintage', 'elegante', 'juguetón', 'ilustrado', 'geométrico', 'tipográfico'];
const STYLE_TYPE_TAGS = ['producto', 'corporativo', 'artístico', 'documental', 'cinemático', 'vibrante', 'minimal', 'oscuro', 'natural', 'estudio'];
const VOICE_ADJ_TAGS = ['enérgico', 'relajado', 'autoritario', 'amigable', 'misterioso', 'formal', 'casual', 'emotivo', 'didáctico', 'corporativo'];

const LOGO_STYLES = ['Minimalista', 'Emblema', 'Tipográfico', 'Abstracto', 'Mascota'];
const LOGO_COLOR_COUNTS = ['Monocromo', '2 colores', '3 colores', 'Multicolor'];
const LOGO_VIBES = ['profesional', 'moderno', 'vintage', 'futurista', 'orgánico', 'geométrico', 'lúdico', 'lujoso'];

export const BrandManager: React.FC<BrandManagerProps> = ({ brands, setBrands, activeBrandId, setActiveBrandId, onNavigate, mode = 'manage' }) => {
  const { language, t } = useLanguage();

  const STEPS = [
    { id: 1, title: t('brand.wizard.step1'), icon: Building2 },
    { id: 2, title: t('brand.wizard.step2'), icon: Mail },
    { id: 3, title: t('brand.wizard.step3'), icon: Palette },
    { id: 4, title: t('brand.wizard.step4'), icon: Sparkles },
    { id: 5, title: t('brand.wizard.step5'), icon: Mic },
    { id: 6, title: t('brand.wizard.step6'), icon: Briefcase },
  ];
  const [editing, setEditing] = useState(mode === 'edit');
  const [currentStep, setCurrentStep] = useState(1);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isGeneratingLogo, setIsGeneratingLogo] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  
  // Step 3 States
  const moodboardInputRef = useRef<HTMLInputElement>(null);
  const [moodboardPreview, setMoodboardPreview] = useState<string | null>(null);
  const [isGeneratingStyles, setIsGeneratingStyles] = useState(false);
  const [generatedStyles, setGeneratedStyles] = useState<string[]>([]);
  
  // Naming Assistant States
  const [showNameAssistant, setShowNameAssistant] = useState(false);
  const [namingAnswers, setNamingAnswers] = useState({ activity: '', personality: [] as string[], audience: '', tone: 'evocador' });
  const [nameProposals, setNameProposals] = useState<Array<{name: string; explanation: string; rationale: string}>>([]);
  const [isLoadingNames, setIsLoadingNames] = useState(false);
  const [nameRefineMessages, setNameRefineMessages] = useState<Array<{role: 'user'|'assistant'|'system'; content: string}>>([]);
  const [chatInput, setChatInput] = useState('');
  const [showRefineChat, setShowRefineChat] = useState(false);

  // Logo Assistant Questionnaire & Proposals (Concept-based)
  const [logoAnswers, setLogoAnswers] = useState({ style: [] as string[], feeling: '' });
  const [logoProposals, setLogoProposals] = useState<Array<{name: string; explanation: string; prompt: string}>>([]);
  const [isLoadingLogoProps, setIsLoadingLogoProps] = useState(false);
  const [logoRefineMessages, setLogoRefineMessages] = useState<Array<{role: 'user'|'assistant'|'system'; content: string}>>([]);
  const [logoChatInput, setLogoChatInput] = useState('');
  const [showLogoRefineChat, setShowLogoRefineChat] = useState(false);

  // Logo Assistant 4-Variants (Image-based)
  const [showLogoAssistant, setShowLogoAssistant] = useState(false);
  const [logoConfig, setLogoConfig] = useState({ 
    style: 'Minimalista', 
    colorCount: '2 colores', 
    symbol: '', 
    vibe: [] as string[] 
  });
  const [logoVariants, setLogoVariants] = useState<string[]>([]);
  const [logoGenProgress, setLogoGenProgress] = useState({ done: 0, total: 0 });

  // Style Assistant States
  const [showStyleAssistant, setShowStyleAssistant] = useState(false);
  const [styleAnswers, setStyleAnswers] = useState({ type: [] as string[], vibe: '' });
  const [styleProposals, setStyleProposals] = useState<Array<{name: string; explanation: string; prompt: string}>>([]);
  const [isLoadingStyleProps, setIsLoadingStyleProps] = useState(false);
  const [styleRefineMessages, setStyleRefineMessages] = useState<Array<{role: 'user'|'assistant'|'system'; content: string}>>([]);
  const [styleChatInput, setStyleChatInput] = useState('');
  const [showStyleRefineChat, setShowStyleRefineChat] = useState(false);

  // Voice Assistant States
  const [showVoiceAssistant, setShowVoiceAssistant] = useState(false);
  const [voiceAnswers, setVoiceAnswers] = useState({ adjectives: [] as string[], context: '' });
  const [voiceProposals, setVoiceProposals] = useState<Array<{
    name: string;
    explanation: string;
    rationale?: string;
    config: {
      language: string;
      preferredVoiceId: string;
      voiceTone?: string;
      musicStyle?: string;
    }
  }>>([]);
  const [isLoadingVoiceProps, setIsLoadingVoiceProps] = useState(false);
  const [voiceRefineMessages, setVoiceRefineMessages] = useState<Array<{role: 'user'|'assistant'|'system'; content: string}>>([]);
  const [voiceChatInput, setVoiceChatInput] = useState('');
  const [showVoiceRefineChat, setShowVoiceRefineChat] = useState(false);

  // TTS player states
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  // Partial state for new brand
  const [draftBrand, setDraftBrand] = useState<Partial<Brand>>({
    name: '', industry: '', description: '', colors: { primary: '', secondary: '', accent: '#FFFFFF', extra: [] },
    typography: { headings: 'Inter', body: 'Inter' }, styleGuide: '', audio: { language: 'es-ES', preferredVoiceId: '', accent: '', voiceTone: 'profesional', musicStyle: '', bpm: 120 },
    contact: { email: '', phone: '', website: '', address: '' },
    social: { instagram: '', tiktok: '', facebook: '', twitter: '', linkedin: '', youtube: '', pinterest: '', threads: '' },
    legal: { taxId: '', legalName: '' },
    market: { regions: [], languages: [], businessHours: '' },
    strategy: { hashtags: [], keywords: [], slogan: '', competitors: [] },
    team: { manager: '', managerEmail: '' }
  });


  // Pomelli-style DNA Extractor
  const [showUrlImport, setShowUrlImport] = useState(false);
  const [urlToScrape, setUrlToScrape] = useState('');
  const [isScraping, setIsScraping] = useState(false);

  const handlePomelliImport = async () => {
    if (!urlToScrape) return;
    setIsScraping(true);
    try {
      const ai = new GoogleGenAIProxy();
      const promptText = `Actúa como un analizador experto de marcas. Usa la herramienta de búsqueda para visitar esta web o buscar información sobre ella: ${urlToScrape}
      Extrae el "ADN del Negocio" (Brand DNA) y devuélvelo en formato JSON estricto:
      {
        "name": "Nombre exacto de la marca",
        "industry": "Sector o industria principal",
        "description": "Qué hacen, qué ofrecen y cuál es su propuesta de valor (2-3 frases muy completas)",
        "tone": "Tono de voz de la marca (ej: directo, profesional, atrevido, humorístico)",
        "audience": "Perfil del cliente ideal (target audience)",
        "slogan": "Su eslogan o titular principal si lo tienen",
        "styleGuide": "Un pequeño párrafo que defina su estilo visual según su web"
      }
      Responde EXCLUSIVAMENTE con el JSON en el idioma: ${language}`;

      const res = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        tools: [{ googleSearch: {} }],
        contents: promptText
      });

      if (res.text) {
        let cleanJson = res.text.replace(/```json/g, '').replace(/```/g, '').trim();
        const match = cleanJson.match(/\{[\s\S]*\}/);
        if (match) cleanJson = match[0];
        
        try {
          const parsed = JSON.parse(cleanJson);
          setDraftBrand(prev => ({
            ...prev,
            name: parsed.name || prev.name,
            industry: parsed.industry || prev.industry,
            description: parsed.description || prev.description,
            audience: parsed.audience || prev.audience,
            styleGuide: parsed.styleGuide || prev.styleGuide,
            strategy: {
              ...prev.strategy,
              slogan: parsed.slogan || prev.strategy?.slogan || '',
            },
            audio: {
              ...(prev.audio || { language: 'es-ES', preferredVoiceId: 'Aoede', accent: '', musicStyle: '', bpm: 120 }),
              voiceTone: parsed.tone || prev.audio?.voiceTone || 'profesional',
            }
          }));
          setShowUrlImport(false);
        } catch (e) {
          console.error("Error parsing DNA JSON", e);
          alert(t('brand.wizard.hubo_error_interpretando'));
        }
      }
    } catch (e) {
      console.error(e);
      alert(t('brand.wizard.error_extrayendo_adn'));
    } finally {
      setIsScraping(false);
    }
  };

  const handleOpenNameAssistant = () => {
    setShowNameAssistant(true);
    setNamingAnswers(prev => ({
      ...prev,
      activity: draftBrand.industry || draftBrand.description || prev.activity
    }));
  };

  const toggleLogoVibe = (vibe: string) => {
    setLogoConfig(prev => {
      const current = prev.vibe;
      if (current.includes(vibe)) return { ...prev, vibe: current.filter(v => v !== vibe) };
      if (current.length >= 3) return prev;
      return { ...prev, vibe: [...current, vibe] };
    });
  };

  const handleGenerateLogoVariants = async () => {
    if (!draftBrand.name) {
      alert(t('brand.wizard.add_name_first'));
      return;
    }
    setIsGeneratingLogo(true);
    setLogoVariants([]);
    setLogoGenProgress({ done: 0, total: 4 });
    
    try {
      const ai = new GoogleGenAIProxy();
      const languageInstruction = `[Respond explicitly in the following language: ${language}]`;
      const basePrompt = `Professional ${logoConfig.style.toLowerCase()} logo for "${draftBrand.name}", industry: ${draftBrand.industry || 'general'}. ${logoConfig.colorCount}, vibe: ${logoConfig.vibe.join(', ') || 'professional'}.${logoConfig.symbol ? ` Include: ${logoConfig.symbol}.` : ''} Clean white background, flat design, vector style, memorable identity mark. ${languageInstruction}`;
      
      const variations = [
        basePrompt,
        basePrompt + ' More iconic and symbolic approach.',
        basePrompt + ' More typographic and wordmark focus.',
        basePrompt + ' More abstract and experimental interpretation.'
      ];
      
      const results: string[] = [];
      // Generamos secuencialmente para evitar rate limits y mostrar progreso
      for (let i = 0; i < variations.length; i++) {
        try {
          const response = await ai.models.generateImages({
            model: 'gemini-2.5-flash-image',
            prompt: variations[i],
            config: { numberOfImages: 1, outputMimeType: 'image/jpeg', aspectRatio: '1:1' },
          });
          if (response.generatedImages && response.generatedImages.length > 0) {
            const b64 = response.generatedImages[0].image.imageBytes;
            results.push(`data:image/jpeg;base64,${b64}`);
          }
        } catch (e) {
          console.warn(`Variante ${i+1} falló`, e);
        }
        setLogoGenProgress({ done: i + 1, total: 4 });
      }
      
      if (results.length === 0) throw new Error(t('brand.wizard.error_generando_variantes'));
      setLogoVariants(results);
    } catch (e: any) {
      console.error(e);
      alert(e.message || t('brand.wizard.error_generando_variantes'));
    } finally {
      setIsGeneratingLogo(false);
    }
  };

  const handleSelectLogoVariant = (url: string) => {
    setLogoPreview(url);
    setDraftBrand(prev => ({ ...prev, logo: url }));
    handleExtractColors(url);
    setLogoVariants([]);
    setShowLogoAssistant(false);
  };

  const handleRegenerateVariant = async (index: number) => {
    if (!draftBrand.name) return;
    try {
      const ai = new GoogleGenAIProxy();
      const twists = [
        'Classic interpretation.',
        'More iconic and symbolic approach.',
        'More typographic and wordmark focus.',
        'More abstract and experimental interpretation.'
      ];
      const promptText = `Professional ${logoConfig.style.toLowerCase()} logo for "${draftBrand.name}", industry: ${draftBrand.industry || 'general'}. ${logoConfig.colorCount}, vibe: ${logoConfig.vibe.join(', ') || 'professional'}.${logoConfig.symbol ? ` Include: ${logoConfig.symbol}.` : ''} Clean white background, flat design, vector style, memorable identity mark. ${twists[index] || ''} Fresh alternative.`;
      
      const response = await ai.models.generateImages({
        model: 'gemini-2.5-flash-image',
        prompt: promptText,
        config: { numberOfImages: 1, outputMimeType: 'image/jpeg', aspectRatio: '1:1' },
      });
      if (response.generatedImages?.[0]?.image?.imageBytes) {
        const b64 = response.generatedImages[0].image.imageBytes;
        const newUrl = `data:image/jpeg;base64,${b64}`;
        setLogoVariants(prev => prev.map((v, i) => i === index ? newUrl : v));
      }
    } catch (e) { console.error(e); }
  };

  const handleGenerateNames = async (isRefinement = false, userMessage = '') => {
    setIsLoadingNames(true);
    try {
      const ai = new GoogleGenAIProxy();
      let prompt = '';
      const languageInstruction = `[Respond explicitly in the following language code: ${language}]`;
      let chatHistory = nameRefineMessages;

      if (!isRefinement) {
        prompt = `Actúa como experto en branding y naming. Basándote en esta información:
- Actividad: ${namingAnswers.activity}
- Personalidad: ${namingAnswers.personality.join(', ')}
- Público: ${namingAnswers.audience}
- Tono preferido: ${namingAnswers.tone}

Propón 5 nombres de marca originales y memorables. Para CADA uno devuelve:
1. El nombre
2. Una explicación breve (1 frase) de por qué funciona
3. El rationale (qué significado/sensación transmite, máx 1-2 frases)

Formato de respuesta (JSON estricto, sin markdown, sin texto extra). Escribe los textos de la explicación y rationale en el idioma ${language}:
[
  {"name":"...","explanation":"...","rationale":"..."},
  ...5 items totales
]

Evita nombres obvios o genéricos. Prefiere nombres cortos (2-3 sílabas), fáciles de pronunciar y memorables. ${languageInstruction}`;
        chatHistory = [{ role: 'system', content: prompt }];
        setNameRefineMessages(chatHistory);
      } else {
        chatHistory = [...chatHistory, { role: 'user', content: userMessage }];
        setNameRefineMessages(chatHistory);
        prompt = `El usuario ha solicitado este ajuste a las opciones anteriores: "${userMessage}". Genera 5 nuevos nombres manteniendo el JSON original.`;
      }

      const res = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: isRefinement ? chatHistory.concat([{ role: 'user', content: prompt }]).map(m => m.role === 'system' ? { role: 'user', parts: [{text: m.content}]} : { role: m.role as any, parts: [{ text: m.content }] }) : [{role: 'user', parts: [{text: prompt}]}]
      });

      if (res.text) {
        let cleanJson = res.text.replace(/```json/g, '').replace(/```/g, '').trim();
        
        // Intentar extraer el array/objeto JSON aunque venga con texto alrededor
        const jsonMatch = cleanJson.match(/\[[\s\S]*\]|\{[\s\S]*\}/);
        if (jsonMatch) cleanJson = jsonMatch[0];
        
        try {
          const proposals = JSON.parse(cleanJson);
          if (!Array.isArray(proposals) || proposals.length === 0) {
            throw new Error('Respuesta IA sin propuestas válidas');
          }
          setNameProposals(proposals);
          setNameRefineMessages([...chatHistory, { role: 'assistant', content: cleanJson }]);
        } catch (parseErr) {
          console.error('Error parseando JSON de IA:', parseErr, 'Respuesta original:', res.text);
          alert('La IA devolvió una respuesta con formato inesperado. Intenta de nuevo o refina tu petición.');
        }
      }
    } catch (e) {
      console.error("Error generating names:", e);
      alert("Hubo un error al generar nombres.");
    } finally {
      setIsLoadingNames(false);
      setChatInput('');
    }
  };

  const togglePersonalityTag = (tag: string) => {
    setNamingAnswers(prev => {
      const current = prev.personality;
      if (current.includes(tag)) return { ...prev, personality: current.filter(t => t !== tag) };
      if (current.length >= 3) return prev;
      return { ...prev, personality: [...current, tag] };
    });
  };

  const handleGenerateLogoProps = async (isRefinement = false, userMessage = '') => {
    setIsLoadingLogoProps(true);
    try {
      const ai = new GoogleGenAIProxy();
      let prompt = '';
      const languageInstruction = `[Respond explicitly in the following language code: ${language}]`;
      let chatHistory = logoRefineMessages;

      if (!isRefinement) {
        prompt = `Actúa como Director de Arte. Basándote en esto:
- Nombre: ${draftBrand.name || 'Mi Marca'}
- Industria: ${draftBrand.industry || draftBrand.description || 'General'}
- Estilo: ${logoAnswers.style.join(', ')}
- Sentimiento: ${logoAnswers.feeling}

Propón 3 conceptos base para el diseño del logotipo. Para CADA uno devuelve:
1. Un nombre/título para la opción
2. Una explicación breve
3. El prompt ultra-detallado de diseño (en inglés) listo para un modelo de IA (Ej: Minimalist vector flat logo, ...).

Formato de respuesta (JSON estricto):
[{"name":"...","explanation":"...","prompt":"..."}]. Escribe las explicaciones y títulos en el idioma ${language}. ${languageInstruction}`;
        chatHistory = [{ role: 'system', content: prompt }];
        setLogoRefineMessages(chatHistory);
      } else {
        chatHistory = [...chatHistory, { role: 'user', content: userMessage }];
        setLogoRefineMessages(chatHistory);
        prompt = `El usuario pide este ajuste a las propuestas de logo: "${userMessage}". Genera 3 nuevos conceptos que mantengan el JSON original.`;
      }

      const res = await ai.models.generateContent({
        model: 'gemini-1.5-flash',
        contents: isRefinement ? chatHistory.concat([{ role: 'user', content: prompt }]).map(m => m.role === 'system' ? { role: 'user', parts: [{text: m.content}]} : { role: m.role as any, parts: [{ text: m.content }] }) : [{role: 'user', parts: [{text: prompt}]}]
      });

      if (res.text) {
        let cleanJson = res.text.replace(/```json/g, '').replace(/```/g, '').trim();
        
        // Intentar extraer el array/objeto JSON aunque venga con texto alrededor
        const jsonMatch = cleanJson.match(/\[[\s\S]*\]|\{[\s\S]*\}/);
        if (jsonMatch) cleanJson = jsonMatch[0];
        
        try {
          const proposals = JSON.parse(cleanJson);
          if (!Array.isArray(proposals) || proposals.length === 0) {
            throw new Error('Respuesta IA sin propuestas válidas');
          }
          setLogoProposals(proposals);
          setLogoRefineMessages([...chatHistory, { role: 'assistant', content: cleanJson }]);
        } catch (parseErr) {
          console.error('Error parseando JSON de IA:', parseErr, 'Respuesta original:', res.text);
          alert('La IA devolvió una respuesta con formato inesperado. Intenta de nuevo o refina tu petición.');
        }
      }
    } catch (e) {
      console.error(e);
      alert("Hubo un error al generar opciones de logotipo.");
    } finally {
      setIsLoadingLogoProps(false);
      setLogoChatInput('');
    }
  };

  const executeLogoGeneration = async (promptConcept: string) => {
    try {
      setIsGeneratingLogo(true);
      setShowLogoAssistant(false);
      const ai = new GoogleGenAIProxy();
      
      const response = await ai.models.generateImages({
        model: 'gemini-2.5-flash-image',
        prompt: promptConcept,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '1:1',
        },
      });
      
      if (response.generatedImages && response.generatedImages.length > 0) {
        const base64EncodeString = response.generatedImages[0].image.imageBytes;
        const imageUrl = `data:image/jpeg;base64,${base64EncodeString}`;
        setLogoPreview(imageUrl);
        setDraftBrand(prev => ({ ...prev, logo: imageUrl }));
        handleExtractColors(imageUrl);
      } else {
        throw new Error("No se devolvió ninguna imagen.");
      }
    } catch (e: any) {
      console.error(e);
      alert(e.message || "Error al intentar generar el logo con IA.");
    } finally {
      setIsGeneratingLogo(false);
    }
  };

  const handleGenerateStyleProps = async (isRefinement = false, userMessage = '') => {
    setIsLoadingStyleProps(true);
    try {
      const ai = new GoogleGenAIProxy();
      let prompt = '';
      const languageInstruction = `[Respond explicitly in the following language code: ${language}]`;
      let chatHistory = styleRefineMessages;

      if (!isRefinement) {
        prompt = `Actúa como Director Fotográfico y de Arte. Basándote en esto:
- Marca: ${draftBrand.name || 'Mi Marca'} (${draftBrand.industry || 'General'})
- Tipo de fotos: ${styleAnswers.type.join(', ')}
- Vibe/Ambiente: ${styleAnswers.vibe}

Propón 3 guías de estilo estético (prompts base). Devuelve:
1. Nombre / título de la opción.
2. Explicación breve de por qué encaja.
3. El prompt o Guía de Estilo Maestra (1-2 párrafos detallados con iluminación, colores, lentes, etc.).

JSON estricto: [{"name":"...","explanation":"...","prompt":"..."}]. Escribe las respuestas (name, explanation, prompt) en el idioma ${language}. ${languageInstruction}`;
        chatHistory = [{ role: 'system', content: prompt }];
        setStyleRefineMessages(chatHistory);
      } else {
        chatHistory = [...chatHistory, { role: 'user', content: userMessage }];
        setStyleRefineMessages(chatHistory);
        prompt = `El usuario pide este ajuste a las guías de estilo: "${userMessage}". Genera 3 nuevas opciones manteniendo el JSON estricto.`;
      }

      const res = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: isRefinement ? chatHistory.concat([{ role: 'user', content: prompt }]).map(m => m.role === 'system' ? { role: 'user', parts: [{text: m.content}]} : { role: m.role as any, parts: [{ text: m.content }] }) : [{role: 'user', parts: [{text: prompt}]}]
      });

      if (res.text) {
        let cleanJson = res.text.replace(/```json/g, '').replace(/```/g, '').trim();
        
        // Intentar extraer el array/objeto JSON aunque venga con texto alrededor
        const jsonMatch = cleanJson.match(/\[[\s\S]*\]|\{[\s\S]*\}/);
        if (jsonMatch) cleanJson = jsonMatch[0];
        
        try {
          const proposals = JSON.parse(cleanJson);
          if (!Array.isArray(proposals) || proposals.length === 0) {
            throw new Error('Respuesta IA sin propuestas válidas');
          }
          setStyleProposals(proposals);
          setStyleRefineMessages([...chatHistory, { role: 'assistant', content: cleanJson }]);
        } catch (parseErr) {
          console.error('Error parseando JSON de IA:', parseErr, 'Respuesta original:', res.text);
          alert('La IA devolvió una respuesta con formato inesperado. Intenta de nuevo o refina tu petición.');
        }
      }
    } catch (e) {
      console.error(e);
      alert("Hubo un error al generar guías de estilo.");
    } finally {
      setIsLoadingStyleProps(false);
      setStyleChatInput('');
    }
  };

  const handleGenerateVoiceProps = async (isRefinement = false, userMessage = '') => {
    setIsLoadingVoiceProps(true);
    try {
      const ai = new GoogleGenAIProxy();
      let prompt = '';
      const languageInstruction = `[Respond explicitly in the following language code: ${language}]`;
      let chatHistory = voiceRefineMessages;

      if (!isRefinement) {
        prompt = `Actúa como Productor de Audio Comercial. Basándote en esto:
- Audiencia: ${draftBrand.audience || 'General'}
- Contexto: ${voiceAnswers.context}
- Adjetivos sonoros: ${voiceAnswers.adjectives.join(', ')}

Propón 3 perfiles de voz TTS. Para CADA uno devuelve:
1. El nombre/título de la opción.
2. Una explicación breve.
3. El rationale (por qué encaja esta voz).
4. La configuración (language, preferredVoiceId, voiceTone y musicStyle).

"language" debe ser uno de: 'es-ES', 'es-MX', 'en-US', 'en-GB', 'fr-FR', 'pt-BR'.
"preferredVoiceId" debe ser EXACTAMENTE uno de estos valores (no inventes otros):
- 'Zephyr'
- 'Fenrir'
- 'Puck'
- 'Kore'
- 'Charon'
- 'Aoede'

Además, devuelve también:
- "voiceTone": uno de 'profesional', 'cercano', 'enérgico', 'elegante', 'cálido', 'autoritario', 'juvenil'
- "musicStyle": descripción libre de 4-8 palabras
- "rationale": 1-2 frases explicando por qué esta voz encaja con la marca

JSON estricto: [{"name":"...","explanation":"...","rationale":"...","config":{"language":"...","preferredVoiceId":"...","voiceTone":"...","musicStyle":"..."}}]. Escribe 'name', 'explanation', y 'rationale' en el idioma ${language}. ${languageInstruction}`;
        chatHistory = [{ role: 'system', content: prompt }];
        setVoiceRefineMessages(chatHistory);
      } else {
        chatHistory = [...chatHistory, { role: 'user', content: userMessage }];
        setVoiceRefineMessages(chatHistory);
        prompt = `El usuario pide este ajuste a las voces: "${userMessage}". Genera 3 nuevas opciones manteniendo el JSON estricto.`;
      }

      const res = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: isRefinement ? chatHistory.concat([{ role: 'user', content: prompt }]).map(m => m.role === 'system' ? { role: 'user', parts: [{text: m.content}]} : { role: m.role as any, parts: [{ text: m.content }] }) : [{role: 'user', parts: [{text: prompt}]}]
      });

      if (res.text) {
        let cleanJson = res.text.replace(/```json/g, '').replace(/```/g, '').trim();
        
        // Intentar extraer el array/objeto JSON aunque venga con texto alrededor
        const jsonMatch = cleanJson.match(/\[[\s\S]*\]|\{[\s\S]*\}/);
        if (jsonMatch) cleanJson = jsonMatch[0];
        
        try {
          const proposals = JSON.parse(cleanJson);
          if (!Array.isArray(proposals) || proposals.length === 0) {
            throw new Error('Respuesta IA sin propuestas válidas');
          }
          setVoiceProposals(proposals);
          setVoiceRefineMessages([...chatHistory, { role: 'assistant', content: cleanJson }]);
        } catch (parseErr) {
          console.error('Error parseando JSON de IA:', parseErr, 'Respuesta original:', res.text);
          alert('La IA devolvió una respuesta con formato inesperado. Intenta de nuevo o refina tu petición.');
        }
      }
    } catch (e) {
      console.error(e);
      alert("Hubo un error al generar voces.");
    } finally {
      setIsLoadingVoiceProps(false);
      setVoiceChatInput('');
    }
  };

  const toggleArrayItem = (setter: any, field: string, value: string, max: number) => {
    setter((prev: any) => {
      const arr = prev[field];
      if (arr.includes(value)) return { ...prev, [field]: arr.filter((t: string) => t !== value) };
      if (arr.length >= max) return prev;
      return { ...prev, [field]: [...arr, value] };
    });
  };

  useEffect(() => {
    if (mode === 'edit' && activeBrandId) {
      const b = brands.find(brand => brand.id === activeBrandId);
      if (b) {
        setDraftBrand(b);
      }
    }
  }, [mode, activeBrandId, brands]);

  const handleStart = () => {
    setEditing(true);
    setCurrentStep(1);
    setDraftBrand({
      name: '', industry: '', description: '', audience: '', values: [], colors: { primary: '', secondary: '', accent: '#FFFFFF', extra: [] },
      typography: { headings: 'Inter', body: 'Inter' }, styleGuide: '', audio: { language: 'es-ES', preferredVoiceId: '', accent: '', voiceTone: 'profesional', musicStyle: '', bpm: 120 }
    });
  };

  const handleExtractColors = async (imageBase64: string) => {
    setIsExtracting(true);
    try {
      const colors = await extractDominantColors(imageBase64, 5);
      if (colors.length >= 2) {
        setDraftBrand(prev => ({
          ...prev,
          colors: {
            primary: colors[0],
            secondary: colors[1] || '#2D1414',
            accent: colors[2] || '#7C5CFF',
            extra: colors.slice(3)
          }
        }));
      } else {
        // Fallback si no se pudo extraer nada útil
        setDraftBrand(prev => ({
          ...prev,
          colors: { primary: '#1B4B72', secondary: '#E8253A', accent: '#7C5CFF', extra: [] }
        }));
      }
    } catch (e) {
      console.error('Error extrayendo colores:', e);
      setDraftBrand(prev => ({
        ...prev,
        colors: { primary: '#1B4B72', secondary: '#E8253A', accent: '#7C5CFF', extra: [] }
      }));
    } finally {
      setIsExtracting(false);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setLogoPreview(base64);
        setDraftBrand(prev => ({ ...prev, logo: base64 }));
        handleExtractColors(base64); // Automagically extract colors from the uploaded logo
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateLogo = async () => {
    try {
      setIsGeneratingLogo(true);
      if (!draftBrand.name) {
        alert("Añade un nombre de marca en el Paso 1 para generar el logo.");
        return;
      }
      
      const ai = new GoogleGenAIProxy();
      const promptText = `Minimalist, professional vector flat logo design for a company named "${draftBrand.name}". Industry: ${draftBrand.industry || 'general'}. Clean white background, high quality, flat colors, modern UI identity mark.`;
      
      const response = await ai.models.generateImages({
        model: 'gemini-2.5-flash-image',
        prompt: promptText,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '1:1',
        },
      });
      
      if (response.generatedImages && response.generatedImages.length > 0) {
        const base64EncodeString = response.generatedImages[0].image.imageBytes;
        const imageUrl = `data:image/jpeg;base64,${base64EncodeString}`;
        setLogoPreview(imageUrl);
        setDraftBrand(prev => ({ ...prev, logo: imageUrl }));
        handleExtractColors(imageUrl); // Automatically extract colors from the generated logo
      } else {
        throw new Error("No se devolvió ninguna imagen.");
      }
    } catch (e: any) {
      console.error("Error al generar logo:", e);
      alert(e.message || "Error al intentar generar el logo con IA.");
    } finally {
      setIsGeneratingLogo(false);
    }
  };

  const handleMoodboardUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        setMoodboardPreview(base64);
        setIsExtracting(true);
        try {
          const ai = new GoogleGenAIProxy();
          const mimeType = base64.split(';')[0].split(':')[1];
          const data = base64.split(',')[1];
          
          const res = await ai.models.generateContent({
            model: 'gemini-1.5-flash',
            contents: { parts: [
               { inlineData: { data, mimeType } },
               { text: `Analiza esta imagen y redacta una breve 'Guía de Estilo Maestra' (un mega-prompt) para una IA generadora de imágenes. Describe la iluminación, la gradación de color, el estilo arquitectónico, las texturas y el estado de ánimo (mood) en 2-3 frases. Responde en el idioma: ${language}` }
            ]}
          });
          if (res.text) {
             setDraftBrand(prev => ({ ...prev, styleGuide: res.text }));
          }
        } catch (error) {
           console.error(error);
        } finally {
           setIsExtracting(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateStyles = async () => {
    setIsGeneratingStyles(true);
    setGeneratedStyles([]);
    try {
       const ai = new GoogleGenAIProxy();
       const prompt = `Actúa como un Director de Arte y genera 3 líneas de diseño visual (Estilos Maestros o Prompts Base para IA de imágenes) completamente distintas para una marca llamada "${draftBrand.name || 'Nova'}" del sector "${draftBrand.industry || 'general'}".
       
       FORMATO ESTRICTO DE RESPUESTA: Tienes que devolver EXACTAMENTE 3 opciones separadas por la cadena "|||".
       No añadas intros, ni saludos, ni asteriscos de markdown al inicio, solo las 3 opciones divididas por "|||". 
       Cada opción debe describir detalladamente estilo fotográfico, colorimetría, iluminación, ambiente visual y tipo de lentes, con una longitud de máximo 2 párrafos. Por favor, escribe la respuesta en el idioma: ${language}
       
       Ejemplo de estructura esperada (en el idioma indicado):
       Fotografía hiperrealista en película analógica de 35mm. Iluminación cálida estilo Golden Hour, tonos dorados cálidos. Arquitectura de lujo con toques dorados, plano contrapicado resaltando grandeza...
       |||
       Render 3D minimalista. Setup de estudio brillante, sin texturas complejas, similar a "clay render". Colores pastel suaves. Iluminación rebotada sin sombras duras. Estilo amigable...
       |||
       Ilustración vectorial flat. Colores primarios de alto contraste. Trazos limpios, geometría pura. Estilo retrowave con neones moderados y un aire tecnológico...`;
       
       const res = await ai.models.generateContent({
         model: 'gemini-1.5-flash',
         contents: prompt
       });
       
       if (res.text) {
          const options = res.text.split('|||').map(o => o.trim()).filter(Boolean);
          setGeneratedStyles(options);
       }
    } catch (err) {
       console.error(err);
       alert("Error generando estilos. Revisa los datos básicos.");
    } finally {
       setIsGeneratingStyles(false);
    }
  };

  const handlePlayVoiceDemo = async () => {
    if (isPlayingDemo) {
      if (audioSourceRef.current) {
        audioSourceRef.current.stop();
        audioSourceRef.current.disconnect();
        audioSourceRef.current = null;
      }
      setIsPlayingDemo(false);
      return;
    }

    try {
      setIsSynthesizing(true);
      const ai = new GoogleGenAIProxy();
      const currentVoice = draftBrand.audio?.preferredVoiceId || 'Aoede';
      
      const supportedVoices = ['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'];
      let voiceName = 'Aoede'; 
      if (supportedVoices.includes(currentVoice)) voiceName = currentVoice;

      let textToSay = "Bienvenidos a nuestra propuesta de marca. Estamos listos para comenzar esta emocionante aventura de diseño juntos.";
      const lang = draftBrand.audio?.language || 'es-ES';
      if (lang === 'en-US' || lang === 'en-GB') {
        textToSay = "Welcome to our new brand proposal. We are ready to begin this exciting design journey together.";
      }

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [{ parts: [{ text: `Say with a natural corporate tone: ${textToSay}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: voiceName as 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr' | 'Aoede' },
              },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        const binary = atob(base64Audio);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        
        const numChannels = 1;
        const sampleRate = 24000;
        const pcmData = new Int16Array(bytes.buffer);
        
        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        }
        const ctx = audioContextRef.current;
        
        const audioBuffer = ctx.createBuffer(numChannels, pcmData.length, sampleRate);
        const floatData = audioBuffer.getChannelData(0);
        for (let i = 0; i < pcmData.length; i++) {
          floatData[i] = pcmData[i] / 32768.0;
        }

        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);
        source.onended = () => {
          setIsPlayingDemo(false);
          audioSourceRef.current = null;
        };
        
        audioSourceRef.current = source;
        source.start(0);
        setIsPlayingDemo(true);
      }
    } catch (e) {
      console.error("TTS Error", e);
      alert("Hubo un error al generar la síntesis de voz neuronal.");
    } finally {
      setIsSynthesizing(false);
    }
  };

  const handleSave = () => {
    let updated: Brand[];
    let targetId: string;
    
    if (mode === 'edit' && activeBrandId) {
      const existing = brands.find(b => b.id === activeBrandId);
      const updatedBrand: Brand = {
        ...existing,
        id: activeBrandId,
        name: draftBrand.name || 'Nueva Marca',
        industry: draftBrand.industry || '',
        description: draftBrand.description || '',
        audience: draftBrand.audience || '',
        values: draftBrand.values || [],
        logo: draftBrand.logo || logoPreview || '',
        colors: draftBrand.colors as any,
        typography: draftBrand.typography as any,
        styleGuide: draftBrand.styleGuide || '',
        moodboard: existing?.moodboard || [],
        audio: draftBrand.audio as any,
        contact: draftBrand.contact,
        social: draftBrand.social,
        legal: draftBrand.legal,
        market: draftBrand.market,
        strategy: draftBrand.strategy,
        team: draftBrand.team,
        stats: existing?.stats || { images: 0, videos: 0, audios: 0 },
        createdAt: existing?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      } as Brand;
      updated = brands.map(b => b.id === activeBrandId ? updatedBrand : b);
      targetId = activeBrandId;
    } else {
      const newBrand: Brand = {
        id: Date.now().toString(),
        name: draftBrand.name || t('brand.wizard.new_brand'),
        industry: draftBrand.industry || '',
        description: draftBrand.description || '',
        audience: draftBrand.audience || '',
        values: draftBrand.values || [],
        logo: draftBrand.logo || logoPreview || '',
        colors: draftBrand.colors as any,
        typography: draftBrand.typography as any,
        styleGuide: draftBrand.styleGuide || '',
        moodboard: [],
        audio: draftBrand.audio as any,
        contact: draftBrand.contact,
        social: draftBrand.social,
        legal: draftBrand.legal,
        market: draftBrand.market,
        strategy: draftBrand.strategy,
        team: draftBrand.team,
        stats: { images: 0, videos: 0, audios: 0 },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      updated = [...brands, newBrand];
      targetId = newBrand.id;
    }
    
    setBrands(updated);
    setActiveBrandId(targetId);
    setEditing(false);
    if (mode === 'edit' && onNavigate) {
      onNavigate('home');
    }
  };

  if (!editing) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden bg-[#F4F4F5] dark:bg-[#0A0A0B]">
        <header className="h-16 border-b border-[#E5E5E7] dark:border-[#26262A] flex items-center justify-between px-8 bg-white dark:bg-[#141416]">
            <span className="text-sm font-medium text-[#8A8A90]">{t('brand.manager.title')}</span>
            <button onClick={handleStart} className="px-4 py-2 bg-[#7C5CFF] text-white rounded-lg text-sm font-semibold shadow-md shadow-[#7C5CFF]/20 hover:bg-[#6D4EF2]">
              {t('brand.manager.new_brand')}
            </button>
        </header>
        <div className="flex-1 overflow-y-auto p-12">
          {brands.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
              <div className="w-24 h-24 bg-white dark:bg-[#141416] rounded-full border border-[#E5E5E7] dark:border-[#26262A] flex items-center justify-center mb-4">
                <Building2 className="w-10 h-10 text-[#8A8A90]" />
              </div>
              <h1 className="text-3xl font-light text-[#09090B] dark:text-[#F5F5F7]">{t('brand.manager.empty_title')}</h1>
              <p className="text-[#8A8A90] max-w-md mx-auto">{t('brand.manager.empty_desc')}</p>
              <button onClick={handleStart} className="px-8 py-4 bg-white text-black dark:bg-[#F5F5F7] dark:text-[#0A0A0B] rounded-2xl font-bold shadow-xl hover:-translate-y-1 transition-all">
                {t('brand.manager.setup_first')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-6">
               {brands.map(b => (
                 <div 
                   key={b.id} 
                   className="relative group bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-2xl p-6 overflow-hidden flex flex-col h-auto min-h-[18rem] hover:shadow-2xl hover:border-[#7C5CFF]/50 transition-all cursor-pointer" 
                   onClick={() => {
                     setActiveBrandId(b.id);
                     if (onNavigate) onNavigate('home');
                   }}
                 >
                   <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity" style={{ background: `linear-gradient(135deg, ${b.colors?.primary}, ${b.colors?.secondary})`}} />
                   
                   <div className="relative z-10 flex-1 flex flex-col items-center justify-center mb-4">
                     {b.logo ? (
                       <img src={b.logo} alt={b.name} className="max-w-full max-h-20 object-contain rounded-lg drop-shadow-md" />
                     ) : (
                       <div className="w-16 h-16 rounded-full flex items-center justify-center border-2 border-white/50 shadow-lg" style={{ background: b.colors?.primary }}>
                         <span className="text-white text-2xl font-bold uppercase">{b.name.substring(0,2)}</span>
                       </div>
                     )}
                   </div>

                   <div className="relative z-10 text-center mb-4">
                     <h3 className="text-xl font-bold text-[#09090B] dark:text-[#F5F5F7] truncate">{b.name}</h3>
                     <p className="text-xs text-[#6E6E76] dark:text-[#8A8A90] uppercase tracking-wider mt-1">{b.industry}</p>
                   </div>
                   
                   <div className="relative z-10 flex flex-col space-y-3 mt-auto">
                     <div className="flex justify-center space-x-2">
                       <span className="w-4 h-4 rounded-full border border-black/10 dark:border-white/10 shadow-sm" style={{ background: b.colors?.primary }} title="Color Primario" />
                       <span className="w-4 h-4 rounded-full border border-black/10 dark:border-white/10 shadow-sm" style={{ background: b.colors?.secondary }} title="Color Secundario" />
                       <span className="w-4 h-4 rounded-full border border-black/10 dark:border-white/10 shadow-sm" style={{ background: b.colors?.accent }} title="Color de Acento" />
                     </div>
                     
                     <div className="flex flex-wrap items-center justify-center gap-1.5">
                       {b.social?.instagram && <div className="text-[#8A8A90] hover:text-[#E1306C] transition-colors"><Instagram className="w-4 h-4" /></div>}
                       {b.social?.tiktok && <div className="text-[#8A8A90] hover:text-[#000000] dark:hover:text-white transition-colors"><Music className="w-4 h-4" /></div>}
                       {b.social?.linkedin && <div className="text-[#8A8A90] hover:text-[#0077b5] transition-colors"><Linkedin className="w-4 h-4" /></div>}
                       {b.contact?.email && <div className="text-[#8A8A90] hover:text-[#09090B] dark:hover:text-white transition-colors"><Mail className="w-4 h-4" /></div>}
                     </div>
                     
                     <div className="flex flex-wrap items-center justify-center gap-1.5">
                       {b.strategy?.hashtags?.slice(0,2).map(tag => (
                         <span key={tag} className="text-[9px] px-2 py-0.5 rounded-md bg-black/5 dark:bg-white/5 text-[#8A8A90] border border-black/5 dark:border-white/5 truncate max-w-[80px]">
                           {tag.startsWith('#') ? tag : `#${tag}`}
                         </span>
                       ))}
                       {b.strategy?.slogan && (
                         <span className="text-[10px] text-[#8A8A90] italic truncate px-2 text-center w-full mt-1">"{b.strategy.slogan}"</span>
                       )}
                     </div>
                   </div>
                 </div>
               ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  const isStepComplete = (stepId: number) => {
    switch(stepId) {
      case 1: return !!(draftBrand.name && draftBrand.industry && draftBrand.description);
      case 2: return !!(draftBrand.contact?.email || draftBrand.contact?.phone || draftBrand.contact?.website || draftBrand.social?.instagram);
      case 3: return !!(draftBrand.logo || draftBrand.colors?.primary);
      case 4: return !!draftBrand.styleGuide;
      case 5: return !!draftBrand.audio?.preferredVoiceId;
      case 6: return !!(draftBrand.strategy?.slogan || draftBrand.strategy?.hashtags?.length || draftBrand.market?.regions?.length);
      default: return false;
    }
  };

  const completedSteps = STEPS.filter(s => isStepComplete(s.id)).length;

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-white dark:bg-[#0A0A0B]">
       <header className="h-16 border-b border-[#E5E5E7] dark:border-[#26262A] flex items-center justify-between px-8 bg-[#F4F4F5] dark:bg-[#141416]">
          <div className="flex items-center space-x-3">
            <span className="text-sm font-medium text-[#8A8A90]">{t('brand.wizard.title')}</span>
            {(isLoadingNames || isLoadingLogoProps || isLoadingStyleProps || isLoadingVoiceProps || isGeneratingLogo || isExtracting) && (
              <span className="text-xs font-semibold text-[#7C5CFF] flex items-center space-x-1 animate-pulse">
                <Sparkles className="w-3 h-3" />
                <span>{t('brand.manager.ai_assisting')}</span>
              </span>
            )}
          </div>
          <button onClick={() => setEditing(false)} className="text-sm font-semibold text-[#8A8A90] hover:text-[#09090B] dark:hover:text-[#09090B] dark:text-[#F5F5F7]">{t('common.cancel')}</button>
       </header>

       <div className="flex-1 flex max-w-[1200px] w-full mx-auto min-h-0">
         {/* Progreso / Steps */}
         <div className="w-[280px] p-12 border-r border-[#E5E5E7] dark:border-[#26262A] hidden md:block">
            <h2 className="text-xl font-semibold text-[#09090B] dark:text-[#F5F5F7] mb-8">{t('brand.manager.new_brand')}</h2>
            <div className="space-y-6">
              {STEPS.map(s => {
                 const active = currentStep === s.id;
                 const past = currentStep > s.id;
                 const complete = isStepComplete(s.id);
                 
                 return (
                   <button 
                     key={s.id} 
                     onClick={() => setCurrentStep(s.id)}
                     className={`w-full flex items-center space-x-4 text-left transition-opacity hover:opacity-80 disabled:opacity-100 ${active ? 'text-[#7C5CFF]' : complete ? 'text-[#09090B] dark:text-[#F5F5F7]' : 'text-[#8A8A90]'}`}
                     disabled={active}
                   >
                     <div className={`relative w-8 h-8 flex-shrink-0 rounded-full flex items-center justify-center border-2 transition-colors ${active ? 'border-[#7C5CFF] bg-[#7C5CFF]/10' : complete ? 'border-[#F5F5F7] bg-white dark:bg-[#141416]' : 'border-[#E5E5E7] dark:border-[#26262A]'}`}>
                       {complete ? <Check className="w-4 h-4" /> : <s.icon className={`w-4 h-4 ${active ? 'text-[#7C5CFF]' : 'text-inherit'}`} />}
                       {!complete && past && (
                         <div className="absolute -top-1 -right-1" title="Falta por completar">
                           <AlertTriangle className="w-3.5 h-3.5 text-amber-500 fill-white dark:fill-[#141416]" />
                         </div>
                       )}
                     </div>
                     <span className={`text-sm font-semibold transition-colors ${!active && !complete && 'text-[#8A8A90]'}`}>{s.title}</span>
                   </button>
                 )
              })}
            </div>
         </div>

         {/* Formulario */}
         <div className="flex-1 p-12 overflow-y-auto custom-scrollbar relative">
           <AnimatePresence mode="wait">
             {currentStep === 1 && (
               <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8 max-w-2xl">
                 <div className="flex items-start justify-between">
                   <div>
                     <h2 className="text-3xl font-light text-[#09090B] dark:text-[#F5F5F7]">{t('brand.wizard.step1')}</h2>
                     <p className="text-[#8A8A90] mt-1">{t('brand.wizard.step1_desc')}</p>
                   </div>
                   {!showUrlImport && (
                     <button
                       onClick={() => setShowUrlImport(true)}
                       className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white text-sm font-bold shadow-lg shadow-purple-500/20 hover:scale-105 transition-transform flex items-center space-x-2 whitespace-nowrap shrink-0 ml-4"
                     >
                       <Sparkles className="w-4 h-4" />
                       <span>{t('brand.wizard.import_web')}</span>
                     </button>
                   )}
                 </div>

                 <AnimatePresence>
                   {showUrlImport && (
                     <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                       <div className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/20 dark:border-purple-500/20 rounded-2xl p-6 relative">
                         <button onClick={() => setShowUrlImport(false)} className="absolute top-4 right-4 text-[#8A8A90] hover:text-[#09090B] dark:hover:text-[#F5F5F7]">
                           <X className="w-5 h-5" />
                         </button>
                         <h3 className="text-lg font-semibold text-[#09090B] dark:text-[#F5F5F7] mb-2">{t('brand.wizard.dna_extractor')}</h3>
                         <p className="text-sm text-[#8A8A90] mb-4">{t('brand.wizard.dna_desc')}</p>
                         
                         <div className="flex gap-3">
                           <div className="flex-1 relative">
                             <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                               <Globe className="h-5 w-5 text-[#8A8A90]" />
                             </div>
                             <input
                               type="url"
                               value={urlToScrape}
                               onChange={e => setUrlToScrape(e.target.value)}
                               placeholder="https://tumarca.com"
                               className="block w-full pl-10 pr-3 py-3 rounded-xl border border-[#E5E5E7] dark:border-[#26262A] bg-white dark:bg-[#141416] text-[#09090B] dark:text-[#F5F5F7] placeholder-[#8A8A90] focus:border-[#7C5CFF] focus:ring-[#7C5CFF] focus:ring-1 focus:outline-none transition-all"
                             />
                           </div>
                           <button
                             onClick={handlePomelliImport}
                             disabled={isScraping || !urlToScrape}
                             className="px-6 py-3 rounded-xl bg-[#09090B] dark:bg-white text-white dark:text-[#09090B] text-sm font-semibold hover:opacity-90 transition-opacity flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                           >
                             {isScraping ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                             <span>{t('brand.wizard.extract')}</span>
                           </button>
                         </div>
                       </div>
                     </motion.div>
                   )}
                 </AnimatePresence>
                 
                 <div className="space-y-6 pt-4">
                   <div className="space-y-2">
                     <div className="flex items-center justify-between">
                       <label className="text-xs font-bold uppercase tracking-wider text-[#8A8A90]">{t('brand.wizard.name_label')}</label>
                       {!showNameAssistant && (
                         <button onClick={handleOpenNameAssistant} className="text-xs font-semibold text-[#7C5CFF] hover:text-[#6D4EF2] flex items-center space-x-1">
                           <Sparkles className="w-3 h-3" />
                           <span>{t('brand.wizard.name_help')}</span>
                         </button>
                       )}
                     </div>
                     <input type="text" value={draftBrand.name} onChange={e => setDraftBrand({...draftBrand, name: e.target.value})} className="w-full bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-xl p-4 text-[#09090B] dark:text-[#F5F5F7] focus:border-[#7C5CFF] outline-none" placeholder={t('brand.wizard.name_placeholder')} />
                     
                     {/* Name Assistant Panel */}
                     <AnimatePresence>
                       {showNameAssistant && (
                         <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mt-4">
                           <div className="bg-white dark:bg-[#1C1C1F] border border-[#E5E5E7] dark:border-[#26262A] rounded-2xl p-6 space-y-4">
                             <div className="flex items-center justify-between pb-4 border-b border-[#E5E5E7] dark:border-[#26262A]">
                               <h3 className="font-semibold text-sm text-[#09090B] dark:text-[#F5F5F7] flex items-center gap-2"><Sparkles className="w-4 h-4 text-[#7C5CFF]" /> {t('brand.wizard.naming_assistant')}</h3>
                               <button className="text-xs font-semibold text-[#8A8A90] hover:text-[#09090B] dark:hover:text-[#F5F5F7] bg-black/5 dark:bg-white/5 py-1 px-3 rounded-md" onClick={() => {
                                 setDraftBrand({
                                   ...draftBrand,
                                   description: draftBrand.description || namingAnswers.activity,
                                   audience: draftBrand.audience || namingAnswers.audience,
                                   values: draftBrand.values?.length ? draftBrand.values : namingAnswers.personality
                                 });
                                 setShowNameAssistant(false);
                               }}> {t('common.close')}</button>
                             </div>
                             
                             {/* Form */}
                             {!nameProposals.length || isLoadingNames ? (
                               <div className="space-y-4">
                                 <div>
                                   <label className="text-xs font-semibold text-[#8A8A90] mb-1 block">{t('brand.wizard.naming_activity')}</label>
                                   <textarea value={namingAnswers.activity} onChange={e => setNamingAnswers({...namingAnswers, activity: e.target.value})} className="w-full bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-lg p-3 text-sm text-[#09090B] dark:text-[#F5F5F7] outline-none focus:border-[#7C5CFF] resize-none h-16" placeholder={t('brand.wizard.naming_activity_placeholder')} />
                                 </div>
                                 
                                 <div>
                                   <label className="text-xs font-semibold text-[#8A8A90] mb-2 block">{t('brand.wizard.naming_personality')}</label>
                                   <div className="flex flex-wrap gap-2">
                                     {PERSONALITY_TAGS.map(tag => (
                                       <button key={tag} onClick={() => togglePersonalityTag(tag)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${namingAnswers.personality.includes(tag) ? 'bg-[#7C5CFF] text-white border border-[#7C5CFF]' : 'bg-white dark:bg-[#1C1C1F] text-[#8A8A90] border border-[#E5E5E7] dark:border-[#26262A] hover:border-[#7C5CFF] hover:text-[#09090B] dark:hover:text-[#F5F5F7] dark:hover:border-[#7C5CFF]'}`}>
                                         {tag}
                                       </button>
                                     ))}
                                   </div>
                                 </div>
                                 
                                 <div>
                                   <label className="text-xs font-semibold text-[#8A8A90] mb-1 block">{t('brand.wizard.naming_audience')}</label>
                                   <input type="text" value={namingAnswers.audience} onChange={e => setNamingAnswers({...namingAnswers, audience: e.target.value})} className="w-full bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-lg p-3 text-sm text-[#09090B] dark:text-[#F5F5F7] outline-none focus:border-[#7C5CFF]" placeholder={t('brand.wizard.naming_audience_placeholder')} />
                                 </div>
                                 
                                 <div>
                                   <label className="text-xs font-semibold text-[#8A8A90] mb-2 block">{t('brand.wizard.naming_tone')}</label>
                                   <div className="flex flex-wrap gap-2">
                                      {['descriptivo', 'evocador', 'abstracto', 'inventado', 'combinación'].map(t => (
                                        <button key={t} onClick={() => setNamingAnswers({...namingAnswers, tone: t})} className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${namingAnswers.tone === t ? 'bg-white text-black border-transparent' : 'bg-white dark:bg-[#141416] text-[#8A8A90] border border-[#E5E5E7] dark:border-[#26262A] hover:bg-[#26262A]'}`}>
                                          {t}
                                        </button>
                                      ))}
                                   </div>
                                 </div>

                                 <button onClick={() => handleGenerateNames(false)} disabled={isLoadingNames || !namingAnswers.activity} className="w-full py-3 bg-[#7C5CFF] hover:bg-[#6D4EF2] text-white rounded-xl font-bold flex justify-center items-center space-x-2 disabled:opacity-50">
                                   {isLoadingNames ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                                   <span>{t('brand.wizard.propose_names')}</span>
                                 </button>
                               </div>
                             ) : (
                               /* Results & Chat */
                               <div className="space-y-4">
                                 <div className="flex items-center justify-between mb-4 flex-wrap">
                                    <h4 className="font-semibold text-[#09090B] dark:text-[#F5F5F7]">{t('brand.wizard.ai_proposals')}</h4>
                                    <div className="flex space-x-2">
                                       <button onClick={() => handleGenerateNames(true, 'Genera 5 opciones completamente diferentes.')} className="text-xs flex items-center space-x-1 px-3 py-1.5 bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-lg hover:bg-[#26262A] text-[#8A8A90]">
                                         <RefreshCw className="w-3 h-3" /> <span>{t('brand.wizard.generate_5_more')}</span>
                                       </button>
                                       <button onClick={() => setShowRefineChat(!showRefineChat)} className={`text-xs flex items-center space-x-1 px-3 py-1.5 rounded-lg border transition-colors ${showRefineChat ? 'bg-[#7C5CFF] text-white border-transparent' : 'bg-white dark:bg-[#141416] border-[#E5E5E7] dark:border-[#26262A] text-[#8A8A90] hover:bg-[#26262A]'}`}>
                                         <MessageSquare className="w-3 h-3" /> <span>Refinar por chat</span>
                                       </button>
                                    </div>
                                 </div>

                                 {showRefineChat && (
                                   <div className="bg-white dark:bg-[#141416] p-3 rounded-xl border border-[#E5E5E7] dark:border-[#26262A] flex items-center space-x-2">
                                     <input type="text" value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') handleGenerateNames(true, chatInput); }} placeholder={t('brand.wizard.naming_refine_placeholder')} className="flex-1 bg-transparent text-sm text-[#09090B] dark:text-[#F5F5F7] outline-none" />
                                     <button onClick={() => handleGenerateNames(true, chatInput)} disabled={!chatInput.trim()} className="p-2 bg-[#7C5CFF] text-white rounded-lg disabled:opacity-50">
                                        <ChevronRight className="w-4 h-4" />
                                     </button>
                                   </div>
                                 )}

                                 <div className="grid grid-cols-1 gap-3 max-h-64 overflow-y-auto custom-scrollbar pr-2">
                                   {nameProposals.map((prop, idx) => (
                                     <div key={idx} onClick={() => { 
                                       setDraftBrand({
                                         ...draftBrand, 
                                         name: prop.name,
                                         description: draftBrand.description || namingAnswers.activity,
                                         audience: draftBrand.audience || namingAnswers.audience,
                                         values: draftBrand.values?.length ? draftBrand.values : namingAnswers.personality
                                       }); 
                                       setShowNameAssistant(false); 
                                     }} className="bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] hover:border-[#7C5CFF] rounded-xl p-4 cursor-pointer transition-colors group">
                                       <div className="flex justify-between items-start">
                                         <h3 className="text-lg font-bold text-[#09090B] dark:text-[#F5F5F7] group-hover:text-[#7C5CFF]">{prop.name}</h3>
                                       </div>
                                       <p className="text-sm font-medium text-[#8A8A90] mt-1">{prop.explanation}</p>
                                       <p className="text-xs text-[#6E6E76] mt-2 italic">{prop.rationale}</p>
                                     </div>
                                   ))}
                                 </div>
                               </div>
                             )}
                           </div>
                         </motion.div>
                       )}
                     </AnimatePresence>
                   </div>
                   <div className="space-y-2">
                     <label className="text-xs font-bold uppercase tracking-wider text-[#8A8A90]">{t('brand.wizard.industry_label')}</label>
                     <input type="text" value={draftBrand.industry} onChange={e => setDraftBrand({...draftBrand, industry: e.target.value})} className="w-full bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-xl p-4 text-[#09090B] dark:text-[#F5F5F7] focus:border-[#7C5CFF] outline-none" placeholder={t('brand.wizard.industry_placeholder')} />
                   </div>
                   <div className="space-y-2">
                     <label className="text-xs font-bold uppercase tracking-wider text-[#8A8A90]">{t('brand.wizard.description_label')}</label>
                     <textarea value={draftBrand.description} onChange={e => setDraftBrand({...draftBrand, description: e.target.value})} className="w-full h-32 bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-xl p-4 text-[#09090B] dark:text-[#F5F5F7] focus:border-[#7C5CFF] outline-none resize-none" placeholder={t('brand.wizard.description_placeholder')} />
                   </div>
                   <div className="space-y-2">
                     <label className="text-xs font-bold uppercase tracking-wider text-[#8A8A90]">{t('brand.wizard.audience_label')}</label>
                     <input type="text" value={draftBrand.audience || ''} onChange={e => setDraftBrand({...draftBrand, audience: e.target.value})} className="w-full bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-xl p-4 text-[#09090B] dark:text-[#F5F5F7] focus:border-[#7C5CFF] outline-none" placeholder={t('brand.wizard.audience_placeholder')} />
                   </div>
                   <div className="space-y-2">
                     <label className="text-xs font-bold uppercase tracking-wider text-[#8A8A90]">{t('brand.wizard.values_label')}</label>
                     <p className="text-xs text-[#8A8A90] font-normal mb-1">Separados por coma</p>
                     <input type="text" value={draftBrand.values?.join(', ') || ''} onChange={e => setDraftBrand({...draftBrand, values: e.target.value.split(',').map(s => s.trim()).filter(Boolean)})} className="w-full bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-xl p-4 text-[#09090B] dark:text-[#F5F5F7] focus:border-[#7C5CFF] outline-none" placeholder={t('brand.wizard.values_placeholder')} />
                   </div>
                 </div>
               </motion.div>
             )}



             {currentStep === 2 && (
               <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8 max-w-2xl">
                 <h2 className="text-3xl font-light text-[#09090B] dark:text-[#F5F5F7]">{t('brand.wizard.step2')}</h2>
                 <p className="text-[#8A8A90]">{t('brand.wizard.contact_desc')}</p>
                 
                 <div className="space-y-6 pt-4">
                   <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                       <label className="text-xs font-bold uppercase tracking-wider text-[#8A8A90]">{t('brand.wizard.email_label')}</label>
                       <input type="email" value={draftBrand.contact?.email || ''} onChange={e => setDraftBrand({...draftBrand, contact: {...draftBrand.contact, email: e.target.value}})} className="w-full bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-xl p-4 text-[#09090B] dark:text-[#F5F5F7] focus:border-[#7C5CFF] outline-none" placeholder="hola@marca.com" />
                     </div>
                     <div className="space-y-2">
                       <label className="text-xs font-bold uppercase tracking-wider text-[#8A8A90]">{t('brand.wizard.phone_label')}</label>
                       <input type="tel" value={draftBrand.contact?.phone || ''} onChange={e => setDraftBrand({...draftBrand, contact: {...draftBrand.contact, phone: e.target.value}})} className="w-full bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-xl p-4 text-[#09090B] dark:text-[#F5F5F7] focus:border-[#7C5CFF] outline-none" placeholder="+34 600 000 000" />
                     </div>
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                       <label className="text-xs font-bold uppercase tracking-wider text-[#8A8A90]">{t('brand.wizard.website_label')}</label>
                       <input type="url" value={draftBrand.contact?.website || ''} onChange={e => setDraftBrand({...draftBrand, contact: {...draftBrand.contact, website: e.target.value}})} className="w-full bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-xl p-4 text-[#09090B] dark:text-[#F5F5F7] focus:border-[#7C5CFF] outline-none" placeholder="https://..." />
                     </div>
                     <div className="space-y-2">
                       <label className="text-xs font-bold uppercase tracking-wider text-[#8A8A90]">{t('brand.wizard.address_label')}</label>
                       <input type="text" value={draftBrand.contact?.address || ''} onChange={e => setDraftBrand({...draftBrand, contact: {...draftBrand.contact, address: e.target.value}})} className="w-full bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-xl p-4 text-[#09090B] dark:text-[#F5F5F7] focus:border-[#7C5CFF] outline-none" placeholder="C/ Principal, 123" />
                     </div>
                   </div>

                   <div className="pt-4 border-t border-[#E5E5E7] dark:border-[#26262A]">
                     <h3 className="text-lg font-bold text-[#09090B] dark:text-[#F5F5F7] mb-4">{t('brand.wizard.social_title')}</h3>
                     <div className="grid grid-cols-2 gap-4">
                       {[
                         { id: 'instagram', label: 'Instagram', icon: Instagram, placeholder: '@usuario' },
                         { id: 'tiktok', label: 'TikTok', icon: Music, placeholder: '@usuario' },
                         { id: 'facebook', label: 'Facebook', icon: Facebook, placeholder: 'URL o Handle' },
                         { id: 'twitter', label: 'X / Twitter', icon: Twitter, placeholder: '@usuario' },
                         { id: 'linkedin', label: 'LinkedIn', icon: Linkedin, placeholder: 'URL de empresa' },
                         { id: 'youtube', label: 'YouTube', icon: Youtube, placeholder: 'URL del canal' }
                       ].map(social => {
                         const IconComp = social.icon;
                         return (
                           <div key={social.id} className="relative">
                             <IconComp className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-[#8A8A90]" />
                             <input type="text" value={(draftBrand.social as any)?.[social.id] || ''} onChange={e => setDraftBrand({...draftBrand, social: {...draftBrand.social, [social.id]: e.target.value}})} className="w-full bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-xl pl-12 pr-4 py-3 text-[#09090B] dark:text-[#F5F5F7] focus:border-[#7C5CFF] outline-none" placeholder={social.placeholder} />
                           </div>
                         );
                       })}
                     </div>
                   </div>

                   <details className="mt-4 group border border-[#E5E5E7] dark:border-[#26262A] rounded-xl bg-white dark:bg-[#141416]">
                     <summary className="p-4 font-bold text-sm text-[#09090B] dark:text-[#F5F5F7] cursor-pointer outline-none marker:text-[#7C5CFF]">{t('brand.wizard.legal_title')}</summary>
                     <div className="p-4 pt-0 grid grid-cols-2 gap-4">
                       <div className="space-y-2">
                         <label className="text-xs font-bold uppercase tracking-wider text-[#8A8A90]">{t('brand.wizard.tax_id_label')}</label>
                         <input type="text" value={draftBrand.legal?.taxId || ''} onChange={e => setDraftBrand({...draftBrand, legal: {...draftBrand.legal, taxId: e.target.value}})} className="w-full bg-black/5 dark:bg-white/5 border border-transparent rounded-xl p-3 text-[#09090B] dark:text-[#F5F5F7] focus:border-[#7C5CFF] outline-none" placeholder={t('brand.wizard.tax_id_placeholder')} />
                       </div>
                       <div className="space-y-2">
                         <label className="text-xs font-bold uppercase tracking-wider text-[#8A8A90]">{t('brand.wizard.legal_name_label')}</label>
                         <input type="text" value={draftBrand.legal?.legalName || ''} onChange={e => setDraftBrand({...draftBrand, legal: {...draftBrand.legal, legalName: e.target.value}})} className="w-full bg-black/5 dark:bg-white/5 border border-transparent rounded-xl p-3 text-[#09090B] dark:text-[#F5F5F7] focus:border-[#7C5CFF] outline-none" placeholder={t('brand.wizard.legal_name_placeholder')} />
                       </div>
                     </div>
                   </details>
                 </div>
               </motion.div>
             )}

             {currentStep === 3 && (
               <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8 max-w-2xl">
                 <h2 className="text-3xl font-light text-[#09090B] dark:text-[#F5F5F7]">{t('brand.wizard.visual_title')}</h2>
                 <div className="flex items-start justify-between">
                   <p className="text-[#8A8A90] pr-4">{t('brand.wizard.visual_desc')}</p>
                   {!showLogoAssistant && !logoPreview && (
                     <button onClick={() => setShowLogoAssistant(true)} className="text-xs font-semibold text-[#7C5CFF] hover:text-[#6D4EF2] flex items-center space-x-1 shrink-0">
                       <Sparkles className="w-3 h-3" />
                       <span>{t('brand.wizard.no_logo')}</span>
                     </button>
                   )}
                 </div>

                 {/* Logo Assistant Panel */}
                 <AnimatePresence>
                   {showLogoAssistant && (
                     <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                       <div className="bg-white dark:bg-[#1C1C1F] border border-[#E5E5E7] dark:border-[#26262A] rounded-2xl p-6 space-y-6 mt-2">
                          {logoVariants.length === 0 && !isGeneratingLogo ? (
                           <div className="space-y-4">
                             <div>
                               <label className="text-xs font-semibold text-[#8A8A90] mb-2 block">Estilo visual</label>
                               <div className="flex flex-wrap gap-2">
                                 {LOGO_STYLES.map(s => (
                                   <button key={s} onClick={() => toggleArrayItem(setLogoAnswers, 'style', s, 3)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${logoAnswers.style.includes(s) ? 'bg-[#7C5CFF] text-white' : 'bg-white dark:bg-[#141416] text-[#8A8A90] border border-[#E5E5E7] dark:border-[#26262A] hover:text-[#09090B] dark:text-[#F5F5F7]'}`}>
                                     {s}
                                   </button>
                                 ))}
                               </div>
                             </div>
                             <div>
                               <label className="text-xs font-semibold text-[#8A8A90] mb-1 block">Simbolismo (opcional)</label>
                               <input type="text" value={logoAnswers.feeling} onChange={e => setLogoAnswers({...logoAnswers, feeling: e.target.value})} className="w-full bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-lg p-3 text-sm text-[#09090B] dark:text-[#F5F5F7] outline-none focus:border-[#7C5CFF]" placeholder="Ej: Confianza, velocidad, naturaleza..." />
                             </div>
                             <button onClick={handleGenerateLogoVariants} disabled={isLoadingLogoProps || logoAnswers.style.length === 0} className="w-full py-3 bg-[#7C5CFF] hover:bg-[#6D4EF2] text-white rounded-xl font-bold flex justify-center items-center space-x-2 disabled:opacity-50">
                               {isLoadingLogoProps ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                               <span>Generar 4 variantes</span>
                             </button>
                           </div>
                         ) : (
                           <div className="space-y-4">
                             <div className="flex items-center justify-between mb-4 flex-wrap">
                                <h4 className="font-semibold text-[#09090B] dark:text-[#F5F5F7]">Conceptos Sugeridos</h4>
                                <div className="flex space-x-2">
                                   <button onClick={() => handleGenerateLogoProps(true, 'Genera 3 opciones diferentes.')} className="text-xs flex items-center space-x-1 px-3 py-1.5 bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-lg hover:bg-[#26262A] text-[#8A8A90]">
                                     <RefreshCw className="w-3 h-3" /> <span>Generar 3 más</span>
                                   </button>
                                   <button onClick={() => setShowLogoRefineChat(!showLogoRefineChat)} className={`text-xs flex items-center space-x-1 px-3 py-1.5 rounded-lg border transition-colors ${showLogoRefineChat ? 'bg-[#7C5CFF] text-white border-transparent' : 'bg-white dark:bg-[#141416] border-[#E5E5E7] dark:border-[#26262A] text-[#8A8A90] hover:bg-[#26262A]'}`}>
                                     <MessageSquare className="w-3 h-3" /> <span>Refinar por chat</span>
                                   </button>
                                </div>
                             </div>

                             {showLogoRefineChat && (
                               <div className="bg-white dark:bg-[#141416] p-3 rounded-xl border border-[#E5E5E7] dark:border-[#26262A] flex items-center space-x-2">
                                 <input type="text" value={logoChatInput} onChange={e => setLogoChatInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') handleGenerateLogoProps(true, logoChatInput); }} placeholder="Ej: Que parezca una app tech..." className="flex-1 bg-transparent text-sm text-[#09090B] dark:text-[#F5F5F7] outline-none" />
                                 <button onClick={() => handleGenerateLogoProps(true, logoChatInput)} disabled={!logoChatInput.trim()} className="p-2 bg-[#7C5CFF] text-white rounded-lg disabled:opacity-50">
                                    <ChevronRight className="w-4 h-4" />
                                 </button>
                               </div>
                             )}

                             <div className="grid grid-cols-1 gap-3 max-h-64 overflow-y-auto custom-scrollbar pr-2">
                               {logoProposals.map((prop, idx) => (
                                 <div key={idx} onClick={() => executeLogoGeneration(prop.prompt)} className="bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] hover:border-[#7C5CFF] rounded-xl p-4 cursor-pointer transition-colors group">
                                   <h3 className="text-lg font-bold text-[#09090B] dark:text-[#F5F5F7] group-hover:text-[#7C5CFF] flex justify-between">{prop.name} <Paintbrush className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity"/></h3>
                                   <p className="text-sm font-medium text-[#8A8A90] mt-1">{prop.explanation}</p>
                                   <p className="text-xs text-[#6E6E76] mt-2 italic font-mono truncate">{prop.prompt}</p>
                                 </div>
                               ))}
                             </div>
                           </div>
                         )}
                       </div>
                     </motion.div>
                   )}
                 </AnimatePresence>
                 
                 <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={handleLogoUpload} />
                 
                 {!logoPreview ? (
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                     <div 
                       className="border-2 border-dashed border-[#E5E5E7] dark:border-[#26262A] rounded-2xl p-8 flex flex-col items-center justify-center hover:border-[#7C5CFF] hover:bg-[#7C5CFF]/5 transition-all cursor-pointer group" 
                       onClick={() => logoInputRef.current?.click()}
                     >
                       <Upload className="w-10 h-10 text-[#8A8A90] group-hover:text-[#7C5CFF] mb-4 transition-colors" />
                       <p className="text-[#09090B] dark:text-[#F5F5F7] font-medium text-center">{t('brand.wizard.upload_logo')}</p>
                       <p className="text-[#8A8A90] text-xs mt-2 text-center">{t('brand.wizard.upload_logo_desc')}</p>
                     </div>
                     <div 
                       className="border-2 border-solid border-[#E5E5E7] dark:border-[#26262A] rounded-2xl p-8 flex flex-col items-center justify-center hover:border-[#7C5CFF] bg-[#F4F4F5] dark:bg-[#141416] hover:bg-[#7C5CFF]/5 transition-all cursor-pointer group relative overflow-hidden" 
                       onClick={handleGenerateLogo}
                     >
                       <div className="absolute inset-0 bg-gradient-to-br from-[#7C5CFF]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                       {isGeneratingLogo ? (
                         <Sparkles className="w-10 h-10 text-[#7C5CFF] animate-pulse mb-4" />
                       ) : (
                         <Paintbrush className="w-10 h-10 text-[#8A8A90] group-hover:text-[#7C5CFF] mb-4 transition-colors" />
                       )}
                       <p className="text-[#09090B] dark:text-[#F5F5F7] font-medium text-center relative z-10">{isGeneratingLogo ? t('brand.wizard.generating_magic') : t('brand.wizard.generate_ia')}</p>
                       <p className="text-[#8A8A90] text-xs mt-2 text-center relative z-10">{t('brand.wizard.generate_ia_desc')}</p>
                     </div>
                   </div>
                 ) : (
                   <div className="flex items-center space-x-6 bg-[#F4F4F5] dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-2xl p-6">
                     <div className="w-24 h-24 rounded-xl border border-[#E5E5E7] dark:border-[#26262A] overflow-hidden bg-white flex-shrink-0 flex items-center justify-center shadow-inner">
                       <img src={logoPreview} alt="Logo de la marca" className="w-full h-full object-contain" />
                     </div>
                     <div className="flex-1">
                       <h3 className="text-[#09090B] dark:text-[#F5F5F7] font-semibold text-lg flex items-center">
                         Logotipo Configurado
                         {isExtracting && <Sparkles className="w-4 h-4 ml-2 text-[#7C5CFF] animate-pulse" />}
                       </h3>
                       <p className="text-sm text-[#8A8A90] mt-1">{isExtracting ? 'Analizando paleta de colores...' : 'Colores extraídos correctamente.'}</p>
                       <div className="flex space-x-3 mt-4">
                         <button onClick={() => logoInputRef.current?.click()} className="text-xs font-semibold text-[#6E6E76] hover:text-[#09090B] dark:hover:text-[#09090B] dark:text-[#F5F5F7]">Cambiar</button>
                         <button onClick={() => setLogoPreview(null)} className="text-xs font-semibold text-red-500 hover:text-red-400">Eliminar</button>
                       </div>
                     </div>
                   </div>
                 )}

                 <div className="grid grid-cols-2 gap-6 pt-6">
                   <div className="space-y-2">
                     <label className="text-xs font-bold uppercase tracking-wider text-[#8A8A90]">Color Primario</label>
                     <div className="h-16 w-full rounded-xl border border-[#E5E5E7] dark:border-[#26262A] flex items-center p-2 space-x-3 bg-white dark:bg-[#141416] relative transition-all">
                       {draftBrand.colors?.primary ? (
                         <input type="color" value={draftBrand.colors?.primary} onChange={e => setDraftBrand({...draftBrand, colors: {...draftBrand.colors!, primary: e.target.value}})} className="w-12 h-12 rounded cursor-pointer border-none bg-transparent flex-shrink-0" />
                       ) : (
                         <div className="w-12 h-12 rounded border-2 border-dashed border-[#8A8A90] opacity-60 flex items-center justify-center text-[#8A8A90] text-sm relative overflow-hidden flex-shrink-0">
                           <Palette className="w-5 h-5" />
                           <input type="color" value="#ffffff" onChange={e => setDraftBrand({...draftBrand, colors: {...draftBrand.colors!, primary: e.target.value}})} className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" />
                         </div>
                       )}
                       <span className="text-[#09090B] dark:text-[#F5F5F7] font-mono text-sm uppercase truncate">{draftBrand.colors?.primary || 'A la espera...'}</span>
                     </div>
                   </div>
                   <div className="space-y-2">
                     <label className="text-xs font-bold uppercase tracking-wider text-[#8A8A90]">Color Secundario</label>
                     <div className="h-16 w-full rounded-xl border border-[#E5E5E7] dark:border-[#26262A] flex items-center p-2 space-x-3 bg-white dark:bg-[#141416] relative transition-all">
                       {draftBrand.colors?.secondary ? (
                         <input type="color" value={draftBrand.colors?.secondary} onChange={e => setDraftBrand({...draftBrand, colors: {...draftBrand.colors!, secondary: e.target.value}})} className="w-12 h-12 rounded cursor-pointer border-none bg-transparent flex-shrink-0" />
                       ) : (
                         <div className="w-12 h-12 rounded border-2 border-dashed border-[#8A8A90] opacity-60 flex items-center justify-center text-[#8A8A90] text-sm relative overflow-hidden flex-shrink-0">
                           <Palette className="w-5 h-5" />
                           <input type="color" value="#ffffff" onChange={e => setDraftBrand({...draftBrand, colors: {...draftBrand.colors!, secondary: e.target.value}})} className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" />
                         </div>
                       )}
                       <span className="text-[#09090B] dark:text-[#F5F5F7] font-mono text-sm uppercase truncate">{draftBrand.colors?.secondary || 'A la espera...'}</span>
                     </div>
                   </div>
                 </div>
               </motion.div>
             )}

             {currentStep === 4 && (
               <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8 max-w-2xl">
                 <h2 className="text-3xl font-light text-[#09090B] dark:text-[#F5F5F7]">Estilo Visual & Guía AI</h2>
                 <div className="flex items-start justify-between">
                   <p className="text-[#8A8A90] pr-4">Sube referencias (moodboard) para extraer tu línea estética, o genera opciones guiadas por la IA si empiezas desde cero.</p>
                   {!showStyleAssistant && !draftBrand.styleGuide && (
                     <button onClick={() => setShowStyleAssistant(true)} className="text-xs font-semibold text-[#7C5CFF] hover:text-[#6D4EF2] flex items-center space-x-1 shrink-0">
                       <Sparkles className="w-3 h-3" />
                       <span>✨ No tengo estilo, ayúdame</span>
                     </button>
                   )}
                 </div>

                 {/* Style Assistant Panel */}
                 <AnimatePresence>
                   {showStyleAssistant && (
                     <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                       <div className="bg-white dark:bg-[#1C1C1F] border border-[#E5E5E7] dark:border-[#26262A] rounded-2xl p-6 space-y-6 mt-2">
                         {!styleProposals.length || isLoadingStyleProps ? (
                           <div className="space-y-4">
                             <div>
                               <label className="text-xs font-semibold text-[#8A8A90] mb-2 block">¿Qué tipo de fotos usas? (Elige hasta 3)</label>
                               <div className="flex flex-wrap gap-2">
                                 {STYLE_TYPE_TAGS.map(tag => (
                                   <button key={tag} onClick={() => toggleArrayItem(setStyleAnswers, 'type', tag, 3)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${styleAnswers.type.includes(tag) ? 'bg-[#7C5CFF] text-white' : 'bg-white dark:bg-[#141416] text-[#8A8A90] border border-[#E5E5E7] dark:border-[#26262A] hover:text-[#09090B] dark:text-[#F5F5F7]'}`}>
                                     {tag}
                                   </button>
                                 ))}
                               </div>
                             </div>
                             <div>
                               <label className="text-xs font-semibold text-[#8A8A90] mb-1 block">¿Cómo describirías el ambiente o iluminación?</label>
                               <input type="text" value={styleAnswers.vibe} onChange={e => setStyleAnswers({...styleAnswers, vibe: e.target.value})} className="w-full bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-lg p-3 text-sm text-[#09090B] dark:text-[#F5F5F7] outline-none focus:border-[#7C5CFF]" placeholder="Ej: Luz muy natural, oscuro dramático, cyberpunk..." />
                             </div>
                             <button onClick={() => handleGenerateStyleProps(false)} disabled={isLoadingStyleProps || styleAnswers.type.length === 0} className="w-full py-3 bg-[#7C5CFF] hover:bg-[#6D4EF2] text-white rounded-xl font-bold flex justify-center items-center space-x-2 disabled:opacity-50">
                               {isLoadingStyleProps ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                               <span>Proponer Líneas Estéticas</span>
                             </button>
                           </div>
                         ) : (
                           <div className="space-y-4">
                             <div className="flex items-center justify-between mb-4 flex-wrap">
                                <h4 className="font-semibold text-[#09090B] dark:text-[#F5F5F7]">Líneas de Diseño Sugeridas</h4>
                                <div className="flex space-x-2">
                                   <button onClick={() => handleGenerateStyleProps(true, 'Genera 3 opciones visuales más extremas.')} className="text-xs flex items-center space-x-1 px-3 py-1.5 bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-lg hover:bg-[#26262A] text-[#8A8A90]">
                                     <RefreshCw className="w-3 h-3" /> <span>Generar 3 más</span>
                                   </button>
                                   <button onClick={() => setShowStyleRefineChat(!showStyleRefineChat)} className={`text-xs flex items-center space-x-1 px-3 py-1.5 rounded-lg border transition-colors ${showStyleRefineChat ? 'bg-[#7C5CFF] text-white border-transparent' : 'bg-white dark:bg-[#141416] border-[#E5E5E7] dark:border-[#26262A] text-[#8A8A90] hover:bg-[#26262A]'}`}>
                                     <MessageSquare className="w-3 h-3" /> <span>Refinar por chat</span>
                                   </button>
                                </div>
                             </div>

                             {showStyleRefineChat && (
                               <div className="bg-white dark:bg-[#141416] p-3 rounded-xl border border-[#E5E5E7] dark:border-[#26262A] flex items-center space-x-2">
                                 <input type="text" value={styleChatInput} onChange={e => setStyleChatInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') handleGenerateStyleProps(true, styleChatInput); }} placeholder={t('brand.wizard.style_refine_placeholder')} className="flex-1 bg-transparent text-sm text-[#09090B] dark:text-[#F5F5F7] outline-none" />
                                 <button onClick={() => handleGenerateStyleProps(true, styleChatInput)} disabled={!styleChatInput.trim()} className="p-2 bg-[#7C5CFF] text-white rounded-lg disabled:opacity-50">
                                    <ChevronRight className="w-4 h-4" />
                                 </button>
                               </div>
                             )}

                             <div className="grid grid-cols-1 gap-3 max-h-64 overflow-y-auto custom-scrollbar pr-2">
                               {styleProposals.map((prop, idx) => (
                                 <div key={idx} onClick={() => { setDraftBrand({...draftBrand, styleGuide: prop.prompt}); setShowStyleAssistant(false); }} className="bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] hover:border-[#7C5CFF] rounded-xl p-4 cursor-pointer transition-colors group">
                                   <h3 className="text-lg font-bold text-[#09090B] dark:text-[#F5F5F7] group-hover:text-[#7C5CFF] flex justify-between">{prop.name} <Check className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity"/></h3>
                                   <p className="text-sm font-medium text-[#8A8A90] mt-1">{prop.explanation}</p>
                                   <p className="text-xs text-[#6E6E76] mt-2 italic font-mono truncate">{prop.prompt}</p>
                                 </div>
                               ))}
                             </div>
                           </div>
                         )}
                       </div>
                     </motion.div>
                   )}
                 </AnimatePresence>

                 <input type="file" ref={moodboardInputRef} className="hidden" accept="image/*" onChange={handleMoodboardUpload} />

                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                     <div 
                       className="border-2 border-dashed border-[#E5E5E7] dark:border-[#26262A] rounded-2xl p-6 flex flex-col items-center justify-center hover:border-[#7C5CFF] hover:bg-[#7C5CFF]/5 transition-all cursor-pointer group" 
                       onClick={() => moodboardInputRef.current?.click()}
                     >
                       {moodboardPreview ? (
                           <img src={moodboardPreview} alt="Moodboard" className="w-16 h-16 object-cover rounded-md mb-3" />
                       ) : (
                           <ImageIcon className="w-8 h-8 text-[#8A8A90] group-hover:text-[#7C5CFF] mb-3 transition-colors" />
                       )}
                       <p className="text-[#09090B] dark:text-[#F5F5F7] font-medium text-sm text-center">{t('brand.wizard.upload_moodboard')}</p>
                       <p className="text-[#8A8A90] text-xs mt-1 text-center">{t('brand.wizard.moodboard_desc')}</p>
                     </div>
                     <div 
                       className="border-2 border-solid border-[#E5E5E7] dark:border-[#26262A] rounded-2xl p-6 flex flex-col items-center justify-center hover:border-[#7C5CFF] bg-[#F4F4F5] dark:bg-[#141416] hover:bg-[#7C5CFF]/5 transition-all cursor-pointer group relative overflow-hidden" 
                       onClick={handleGenerateStyles}
                     >
                       <div className="absolute inset-0 bg-gradient-to-br from-[#7C5CFF]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                       {isGeneratingStyles ? (
                         <Sparkles className="w-8 h-8 text-[#7C5CFF] animate-pulse mb-3" />
                       ) : (
                         <Palette className="w-8 h-8 text-[#8A8A90] group-hover:text-[#7C5CFF] mb-3 transition-colors" />
                       )}
                       <p className="text-[#09090B] dark:text-[#F5F5F7] font-medium text-sm text-center relative z-10">{isGeneratingStyles ? t('brand.wizard.thinking_options') : t('brand.wizard.propose_style_lines')}</p>
                       <p className="text-[#8A8A90] text-xs mt-1 text-center relative z-10">{t('brand.wizard.create_ia_styles')}</p>
                     </div>
                 </div>

                 {generatedStyles.length > 0 && (
                   <div className="space-y-4">
                      <label className="text-xs font-bold uppercase tracking-wider text-[#7C5CFF]">{t('brand.wizard.style_options_label')}</label>
                      <div className="grid grid-cols-1 gap-4">
                         {generatedStyles.map((styleOpt, i) => (
                            <div 
                              key={i} 
                              onClick={() => setDraftBrand({...draftBrand, styleGuide: styleOpt})}
                              className={`p-4 rounded-xl border text-sm cursor-pointer transition-colors ${draftBrand.styleGuide === styleOpt ? 'border-[#7C5CFF] bg-[#7C5CFF]/10 text-[#09090B] dark:text-[#F5F5F7]' : 'border-[#E5E5E7] dark:border-[#26262A] text-[#8A8A90] hover:border-[#7C5CFF]/50 bg-white dark:bg-[#141416]'}`}
                            >
                               <span className="font-bold mb-1 block text-xs">{t('brand.wizard.style_option_prefix')} {i + 1}</span>
                               <p className="leading-relaxed line-clamp-3 hover:line-clamp-none transition-all">{styleOpt}</p>
                            </div>
                         ))}
                      </div>
                   </div>
                 )}

                 <div className="space-y-2">
                   <label className="text-xs font-bold uppercase tracking-wider text-[#8A8A90]">{t('brand.wizard.style_guide_label')}</label>
                   <textarea 
                     value={draftBrand.styleGuide} 
                     onChange={e => setDraftBrand({...draftBrand, styleGuide: e.target.value})} 
                     className="w-full h-48 bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-xl p-6 text-[#09090B] dark:text-[#F5F5F7] font-mono text-sm focus:border-[#7C5CFF] outline-none" 
                     placeholder={t('brand.wizard.style_guide_placeholder')} 
                   />
                 </div>
               </motion.div>
             )}

             {currentStep === 5 && (
               <motion.div key="step5" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8 max-w-2xl">
                 <h2 className="text-3xl font-light text-[#09090B] dark:text-[#F5F5F7]">{t('brand.wizard.voice_audio_title')}</h2>
                 <div className="flex items-start justify-between">
                   <p className="text-[#8A8A90] pr-4">{t('brand.wizard.voice_audio_desc')}</p>
                   {!showVoiceAssistant && (
                     <button onClick={() => setShowVoiceAssistant(true)} className="text-xs font-semibold text-[#7C5CFF] hover:text-[#6D4EF2] flex items-center space-x-1 shrink-0">
                       <Sparkles className="w-3 h-3" />
                       <span>{t('brand.wizard.no_voice')}</span>
                     </button>
                   )}
                 </div>

                 {/* Voice Assistant Panel */}
                 <AnimatePresence>
                   {showVoiceAssistant && (
                     <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                       <div className="bg-white dark:bg-[#1C1C1F] border border-[#E5E5E7] dark:border-[#26262A] rounded-2xl p-6 space-y-6 mt-2">
                         {!voiceProposals.length || isLoadingVoiceProps ? (
                           <div className="space-y-4">
                             <div>
                               <label className="text-xs font-semibold text-[#8A8A90] mb-2 block">{t('brand.wizard.voice_label')}</label>
                               <div className="flex flex-wrap gap-2">
                                 {VOICE_ADJ_TAGS.map(tag => (
                                   <button key={tag} onClick={() => toggleArrayItem(setVoiceAnswers, 'adjectives', tag, 3)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${voiceAnswers.adjectives.includes(tag) ? 'bg-[#7C5CFF] text-white' : 'bg-white dark:bg-[#141416] text-[#8A8A90] border border-[#E5E5E7] dark:border-[#26262A] hover:text-[#09090B] dark:text-[#F5F5F7]'}`}>
                                     {tag}
                                   </button>
                                 ))}
                               </div>
                             </div>
                             <div>
                               <label className="text-xs font-semibold text-[#8A8A90] mb-1 block">{t('brand.wizard.voice_context_label')}</label>
                               <input type="text" value={voiceAnswers.context} onChange={e => setVoiceAnswers({...voiceAnswers, context: e.target.value})} className="w-full bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-lg p-3 text-sm text-[#09090B] dark:text-[#F5F5F7] outline-none focus:border-[#7C5CFF]" placeholder={t('brand.wizard.voice_context_placeholder')} />
                             </div>
                             <button onClick={() => handleGenerateVoiceProps(false)} disabled={isLoadingVoiceProps || voiceAnswers.adjectives.length === 0} className="w-full py-3 bg-[#7C5CFF] hover:bg-[#6D4EF2] text-white rounded-xl font-bold flex justify-center items-center space-x-2 disabled:opacity-50">
                               {isLoadingVoiceProps ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                               <span>{t('brand.wizard.propose_voice_profiles')}</span>
                             </button>
                           </div>
                         ) : (
                           <div className="space-y-4">
                             <div className="flex items-center justify-between mb-4 flex-wrap">
                                <h4 className="font-semibold text-[#09090B] dark:text-[#F5F5F7]">{t('brand.wizard.suggested_profiles')}</h4>
                                <div className="flex space-x-2">
                                   <button onClick={() => handleGenerateVoiceProps(true, 'Ofrece contrastes muy distintos de voz.')} className="text-xs flex items-center space-x-1 px-3 py-1.5 bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-lg hover:bg-[#26262A] text-[#8A8A90]">
                                     <RefreshCw className="w-3 h-3" /> <span>Generar 3 más</span>
                                   </button>
                                   <button onClick={() => setShowVoiceRefineChat(!showVoiceRefineChat)} className={`text-xs flex items-center space-x-1 px-3 py-1.5 rounded-lg border transition-colors ${showVoiceRefineChat ? 'bg-[#7C5CFF] text-white border-transparent' : 'bg-white dark:bg-[#141416] border-[#E5E5E7] dark:border-[#26262A] text-[#8A8A90] hover:bg-[#26262A]'}`}>
                                     <MessageSquare className="w-3 h-3" /> <span>Refinar por chat</span>
                                   </button>
                                </div>
                             </div>

                             {showVoiceRefineChat && (
                               <div className="bg-white dark:bg-[#141416] p-3 rounded-xl border border-[#E5E5E7] dark:border-[#26262A] flex items-center space-x-2">
                                 <input type="text" value={voiceChatInput} onChange={e => setVoiceChatInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') handleGenerateVoiceProps(true, voiceChatInput); }} placeholder={t('brand.wizard.voice_refine_placeholder')} className="flex-1 bg-transparent text-sm text-[#09090B] dark:text-[#F5F5F7] outline-none" />
                                 <button onClick={() => handleGenerateVoiceProps(true, voiceChatInput)} disabled={!voiceChatInput.trim()} className="p-2 bg-[#7C5CFF] text-white rounded-lg disabled:opacity-50">
                                    <ChevronRight className="w-4 h-4" />
                                 </button>
                               </div>
                             )}

                             <div className="grid grid-cols-1 gap-3 max-h-64 overflow-y-auto custom-scrollbar pr-2">
                               {voiceProposals.map((prop, idx) => (
                                 <div key={idx} onClick={() => {
                                   setDraftBrand(prev => ({
                                     ...prev,
                                     audio: {
                                       ...prev.audio!,
                                       preferredVoiceId: prop.config.preferredVoiceId,
                                       language: prop.config.language,
                                       voiceTone: prop.config.voiceTone || prev.audio?.voiceTone || 'profesional',
                                       musicStyle: prop.config.musicStyle || prev.audio?.musicStyle || ''
                                     }
                                   }));
                                   setShowVoiceAssistant(false);
                                 }} className="bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] hover:border-[#7C5CFF] rounded-xl p-4 cursor-pointer transition-colors group">
                                   <div className="flex justify-between items-start">
                                     <h3 className="text-lg font-bold text-[#09090B] dark:text-[#F5F5F7] group-hover:text-[#7C5CFF]">{prop.name}</h3>
                                     <span className="text-xs bg-[#E5E5E7] dark:bg-[#26262A] text-[#09090B] dark:text-[#F5F5F7] px-2 py-1 rounded-md">{prop.config.preferredVoiceId} ({prop.config.language})</span>
                                   </div>
                                   <p className="text-sm font-medium text-[#8A8A90] mt-2">{prop.explanation}</p>
                                   {prop.rationale && <p className="text-xs text-[#6E6E76] mt-2 italic">{prop.rationale}</p>}
                                 </div>
                               ))}
                             </div>
                           </div>
                         )}
                       </div>
                     </motion.div>
                   )}
                 </AnimatePresence>

                 <div className="grid grid-cols-2 gap-6">
                   <div className="space-y-2">
                     <label className="text-xs font-bold uppercase tracking-wider text-[#8A8A90]">{t('brand.wizard.main_language_label')}</label>
                     <select 
                       value={draftBrand.audio?.language || 'es-ES'}
                       onChange={e => setDraftBrand({...draftBrand, audio: {...draftBrand.audio!, language: e.target.value}})}
                       className="w-full bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-xl p-4 text-[#09090B] dark:text-[#F5F5F7] focus:border-[#7C5CFF] outline-none appearance-none"
                     >
                       <option value="es-ES">Español (España) - Neutro y Profesional</option>
                       <option value="es-MX">Español (México) - Neutro y Claro</option>
                       <option value="es-AR">Español (Argentina) - Rioplatense Melódico</option>
                       <option value="es-CO">Español (Colombia) - Andino Suave</option>
                       <option value="es-CL">Español (Chile) - Rápido y Dinámico</option>
                       <option value="es-PE">Español (Perú) - Pausado y Claro</option>
                       <option value="es-VE">Español (Venezuela) - Caribeño Suave</option>
                       <option value="es-DO">Español (República Dominicana) - Caribeño Rítmico</option>
                       <option value="es-CU">Español (Cuba) - Caribeño Fuerte</option>
                       <option value="es-PR">Español (Puerto Rico) - Caribeño Urbano</option>
                       <option value="es-US">Español (Estados Unidos) - Bilingüe</option>
                       <option value="en-US">Inglés (Estados Unidos) - Universal</option>
                       <option value="en-GB">Inglés (Reino Unido) - Premium British</option>
                     </select>
                   </div>
                   <div className="space-y-2">
                     <label className="text-xs font-bold uppercase tracking-wider text-[#8A8A90]">{t('brand.wizard.corporate_voice_label')}</label>
                     <select 
                       value={draftBrand.audio?.preferredVoiceId || 'Aoede'}
                       onChange={e => setDraftBrand({...draftBrand, audio: {...draftBrand.audio!, preferredVoiceId: e.target.value}})}
                       className="w-full bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-xl p-4 text-[#09090B] dark:text-[#F5F5F7] focus:border-[#7C5CFF] outline-none appearance-none"
                     >
                       <option value="Zephyr">Zephyr (Masculina · Enérgica y Confiada)</option>
                       <option value="Fenrir">Fenrir (Masculina · Profunda y Dramática)</option>
                       <option value="Puck">Puck (Masculina · Cálida y Conversacional)</option>
                       <option value="Kore">Kore (Femenina · Clara, Directa, Informativa)</option>
                       <option value="Charon">Charon (Masculina · Suave, Elegante, Pausada)</option>
                       <option value="Aoede">Aoede (Femenina · Artística, Melódica, Cálida)</option>
                     </select>
                   </div>
                 </div>

                 <div className="p-6 bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-2xl flex items-center justify-between">
                   <div className="flex items-center space-x-4">
                     <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#7C5CFF] to-indigo-500 flex items-center justify-center">
                       <Mic className="w-5 h-5 text-white" />
                     </div>
                     <div>
                       <p className="text-[#09090B] dark:text-[#F5F5F7] font-semibold">{t('brand.wizard.voice_demo_title')} ({draftBrand.audio?.preferredVoiceId || 'Aoede'})</p>
                       <p className="text-sm text-[#8A8A90]">{t('brand.wizard.voice_demo_text')}</p>
                     </div>
                   </div>
                   <button 
                     onClick={handlePlayVoiceDemo}
                     disabled={isSynthesizing}
                     className={`px-4 py-3 flex items-center space-x-2 border rounded-lg text-sm font-semibold transition ${isPlayingDemo ? 'bg-red-500/10 text-red-500 border-red-500/20' : 'bg-[#F4F4F5] dark:bg-[#141416] text-[#09090B] dark:text-[#F5F5F7] border-[#E5E5E7] dark:border-[#26262A] hover:bg-white dark:hover:bg-[#26262A]'}`}
                   >
                     {isSynthesizing ? (
                       <><Loader2 className="w-4 h-4 animate-spin" /> <span>{t('brand.wizard.synthesizing')}</span></>
                     ) : isPlayingDemo ? (
                       <><Square className="w-4 h-4" /> <span>{t('brand.wizard.stop')}</span></>
                     ) : (
                       <><Play className="w-4 h-4" /> <span>{t('brand.wizard.play')}</span></>
                     )}
                   </button>
                 </div>
               </motion.div>
             )}
             {currentStep === 6 && (
               <motion.div key="step6" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8 max-w-2xl">
                 <h2 className="text-3xl font-light text-[#09090B] dark:text-[#F5F5F7]">{t('brand.wizard.strategy_title')}</h2>
                 <p className="text-[#8A8A90]">{t('brand.wizard.strategy_desc')}</p>
                 
                 <div className="space-y-6 pt-4">
                   <div className="space-y-4">
                     <div className="space-y-2">
                       <label className="text-xs font-bold uppercase tracking-wider text-[#8A8A90]">{t('brand.wizard.strategy_slogan_label')}</label>
                       <input type="text" value={draftBrand.strategy?.slogan || ''} onChange={e => setDraftBrand({...draftBrand, strategy: {...draftBrand.strategy, slogan: e.target.value}})} className="w-full bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-xl p-4 text-[#09090B] dark:text-[#F5F5F7] focus:border-[#7C5CFF] outline-none" placeholder={t('brand.wizard.strategy_slogan_placeholder')} />
                     </div>
                     
                     <div className="grid grid-cols-2 gap-4">
                       <div className="space-y-2">
                         <label className="text-xs font-bold uppercase tracking-wider text-[#8A8A90]">{t('brand.wizard.strategy_market_label')}</label>
                         <p className="text-xs text-[#8A8A90] font-normal mb-1">Separados por coma</p>
                         <input type="text" value={draftBrand.market?.regions?.join(', ') || ''} onChange={e => setDraftBrand({...draftBrand, market: {...draftBrand.market, regions: e.target.value.split(',').map(s => s.trim()).filter(Boolean)}})} className="w-full bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-xl p-4 text-[#09090B] dark:text-[#F5F5F7] focus:border-[#7C5CFF] outline-none" placeholder={t('brand.wizard.strategy_market_placeholder')} />
                       </div>
                       
                       <div className="space-y-2">
                         <label className="text-xs font-bold uppercase tracking-wider text-[#8A8A90]">{t('brand.wizard.strategy_language_label')}</label>
                         <p className="text-xs text-[#8A8A90] font-normal mb-1">Separados por coma</p>
                         <input type="text" value={draftBrand.market?.languages?.join(', ') || ''} onChange={e => setDraftBrand({...draftBrand, market: {...draftBrand.market, languages: e.target.value.split(',').map(s => s.trim()).filter(Boolean)}})} className="w-full bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-xl p-4 text-[#09090B] dark:text-[#F5F5F7] focus:border-[#7C5CFF] outline-none" placeholder={t('brand.wizard.strategy_language_placeholder')} />
                       </div>
                     </div>
                     
                     <div className="space-y-2">
                       <label className="text-xs font-bold uppercase tracking-wider text-[#8A8A90]">{t('brand.wizard.strategy_hashtags_label')}</label>
                       <p className="text-xs text-[#8A8A90] font-normal mb-1">Separados por coma</p>
                       <input type="text" value={draftBrand.strategy?.hashtags?.join(', ') || ''} onChange={e => setDraftBrand({...draftBrand, strategy: {...draftBrand.strategy, hashtags: e.target.value.split(',').map(s => s.trim()).filter(Boolean)}})} className="w-full bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-xl p-4 text-[#09090B] dark:text-[#F5F5F7] focus:border-[#7C5CFF] outline-none" placeholder={t('brand.wizard.strategy_hashtags_placeholder')} />
                     </div>

                     <div className="space-y-2">
                       <label className="text-xs font-bold uppercase tracking-wider text-[#8A8A90]">{t('brand.wizard.strategy_competitors_label')}</label>
                       <p className="text-xs text-[#8A8A90] font-normal mb-1">Separados por coma</p>
                       <input type="text" value={draftBrand.strategy?.competitors?.join(', ') || ''} onChange={e => setDraftBrand({...draftBrand, strategy: {...draftBrand.strategy, competitors: e.target.value.split(',').map(s => s.trim()).filter(Boolean)}})} className="w-full bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-xl p-4 text-[#09090B] dark:text-[#F5F5F7] focus:border-[#7C5CFF] outline-none" placeholder={t('brand.wizard.strategy_competitors_placeholder')} />
                     </div>

                     <div className="grid grid-cols-2 gap-4">
                       <div className="space-y-2">
                         <label className="text-xs font-bold uppercase tracking-wider text-[#8A8A90]">{t('brand.wizard.strategy_manager_label')}</label>
                         <input type="text" value={draftBrand.team?.manager || ''} onChange={e => setDraftBrand({...draftBrand, team: {...draftBrand.team, manager: e.target.value}})} className="w-full bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-xl p-4 text-[#09090B] dark:text-[#F5F5F7] focus:border-[#7C5CFF] outline-none" placeholder={t('brand.wizard.strategy_manager_placeholder')} />
                       </div>
                       <div className="space-y-2">
                         <label className="text-xs font-bold uppercase tracking-wider text-[#8A8A90]">{t('brand.wizard.strategy_manager_email_label')}</label>
                         <input type="email" value={draftBrand.team?.managerEmail || ''} onChange={e => setDraftBrand({...draftBrand, team: {...draftBrand.team, managerEmail: e.target.value}})} className="w-full bg-white dark:bg-[#141416] border border-[#E5E5E7] dark:border-[#26262A] rounded-xl p-4 text-[#09090B] dark:text-[#F5F5F7] focus:border-[#7C5CFF] outline-none" placeholder={t('brand.wizard.strategy_manager_email_placeholder')} />
                       </div>
                     </div>
                   </div>
                 </div>
               </motion.div>
             )}
           </AnimatePresence>
         </div>
       </div>

       {/* Footer Action Bar */}
       <footer className="h-20 shrink-0 border-t border-[#E5E5E7] dark:border-[#26262A] bg-[#F4F4F5] dark:bg-[#141416] flex items-center justify-between px-12">
          <button 
             onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
             disabled={currentStep === 1}
             className={`flex items-center space-x-2 font-semibold transition-colors ${currentStep === 1 ? 'text-[#26262A] cursor-not-allowed' : 'text-[#09090B] dark:text-[#F5F5F7] hover:text-white'}`}
          >
            <ChevronLeft className="w-5 h-5" /> <span>{t('common.prev')}</span>
          </button>

          <div className="flex flex-col items-center">
            <div className="flex space-x-2 mb-1.5">
              {STEPS.map(s => s.id).map(stepId => {
                const active = currentStep === stepId;
                const complete = isStepComplete(stepId);
                return (
                  <div key={stepId} className={`w-2 h-2 rounded-full transition-colors ${active ? 'bg-[#7C5CFF]' : complete ? 'bg-[#10B981]' : 'bg-[#E5E5E7] dark:bg-[#26262A]'}`} />
                );
              })}
            </div>
            <span className="text-[10px] font-semibold text-[#8A8A90] uppercase tracking-wider hidden sm:block">{t('brand.wizard.completion_status', { done: completedSteps, total: STEPS.length })}</span>
          </div>

          {currentStep < STEPS.length ? (
            <button 
              onClick={() => setCurrentStep(prev => Math.min(STEPS.length, prev + 1))}
              className="flex items-center space-x-2 font-semibold text-[#7C5CFF] hover:text-[#6D4EF2] transition-colors"
            >
              <span>{t('common.next')}</span> <ChevronRight className="w-5 h-5" />
            </button>
          ) : (
            <button 
              onClick={handleSave}
              className="flex items-center space-x-2 font-semibold text-white bg-[#10B981] px-6 py-2.5 rounded-lg shadow-lg shadow-[#10B981]/20 hover:bg-[#059669] transition-colors"
            >
              <span>{t('brand.wizard.finish_and_save')}</span> <Check className="w-5 h-5" />
            </button>
          )}
       </footer>
    </div>
  );
};
