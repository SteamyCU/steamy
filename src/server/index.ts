import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Modality } from '@google/genai';
import rateLimit from 'express-rate-limit';
import path from 'path';
import 'dotenv/config'; // Automatically loads .env if it exists

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Rate Limiter
  app.set('trust proxy', 1); // Trust first proxy for rate limiting behind load balancer
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: { error: 'Too many requests, please try again later.' },
    validate: { xForwardedForHeader: false, trustProxy: false, default: false }
  });

  app.use(express.json({ limit: '10mb' })); 
  
  // API Route - protected from client
  app.post('/api/gemini', limiter, async (req, res) => {
    try {
      const { model, contents, config, operation = 'generateContent' } = req.body;
      
      const apiKey = process.env.GEMINI_API_KEY?.trim();
      console.log(`[Gemini Proxy] Received request: ${operation}, Key length: ${apiKey?.length || 0}, startsWith: ${apiKey ? apiKey.substring(0, 4) : 'none'}`);
      
      if (!apiKey || apiKey === 'your_gemini_api_key_here') {
        return res.status(400).json({ 
          error: 'No se detectó una API Key válida. Por favor, ve al menú de "Settings" (parte superior derecha) -> "API Keys" y asegúrate de seleccionar o proveer una Gemini API Key válida.' 
        });
      }
      
      const ai = new GoogleGenAI({ apiKey });

        if (operation === 'generateImages') {
          const { prompt, config } = req.body;
          const apiRes = await ai.models.generateImages({
            model: 'gemini-3.1-flash-image-preview',
            prompt: prompt,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/jpeg',
              aspectRatio: config?.aspectRatio || '1:1'
            }
          });
          
          return res.json(apiRes);
        }

      const apiRes = await ai.models.generateContent({
        model,
        contents,
        config
      });

      res.json(apiRes);
    } catch (error: any) {
      console.error("Gemini API Proxy Error:", error);
      let userError = error.message || 'Error occurred querying the AI models.';
      if (typeof userError === 'string' && (userError.includes('API_KEY_INVALID') || userError.includes('API key not valid'))) {
         userError = 'No se detectó una API Key válida. Por favor, ve al menú de "Settings" (parte superior derecha) -> "API Keys" y asegúrate de configurar tu Gemini API Key.';
      }
      res.status(500).json({ error: userError });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
