export class GoogleGenAIProxy {
  models = {
    generateContent: async (params: any) => {
      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ operation: 'generateContent', ...params })
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        let msg = errorData.error || `Error ${response.status}: Failed to generate content via proxy`;
        if (response.status === 400 || msg.includes('API_KEY_INVALID') || msg.includes('API key not valid') || msg.includes('API Key válida')) {
            msg = "⚠️ Error de Configuración: La API Key de Gemini ingresada no es válida o no está configurada.\n\nPor favor, ve al menú de 'Settings' (parte superior derecha) -> 'API Keys' y asegúrate de configurar tu Gemini API Key.";
        }
        throw new Error(msg);
      }
      
      return response.json();
    },
    generateImages: async (params: any) => {
      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ operation: 'generateImages', ...params })
      });
      
      if (!response.ok) {
         const errorData = await response.json().catch(() => ({}));
         let msg = errorData.error || `Error ${response.status}: Failed to generate images via proxy`;
         if (response.status === 400 || msg.includes('API_KEY_INVALID') || msg.includes('API key not valid') || msg.includes('API Key válida')) {
            msg = "⚠️ Error de Configuración: La API Key de Gemini ingresada no es válida o no está configurada.\n\nPor favor, ve al menú de 'Settings' (parte superior derecha) -> 'API Keys' y asegúrate de configurar tu Gemini API Key.";
         }
         throw new Error(msg);
      }
      
      return response.json();
    }
  }
}
