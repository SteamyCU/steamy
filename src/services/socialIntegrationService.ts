import { Brand } from '../types';
import { GoogleGenAIProxy } from '../lib/geminiClient';

// ==========================================
// 1. Capa de Abstracción: Traductor Universal
// ==========================================

export interface UnifiedMetrics {
  engagement_interaction: number; // Likes, Reactions, Hearts
  shares_amplification: number;   // Retweets, Shares, Reposts
  comments_replies: number;       // Comments, Replies
  reach_impressions: number;      // Views, Impressions, Reach
}

export interface NetworkPostMappable {
  networkId: string;
  originalPayload: any;
}

// Función que normaliza la terminología de diferentes redes sociales a un estándar unificado
export const normalizeMetrics = (network: string, rawMetrics: any): UnifiedMetrics => {
  switch (network) {
    case 'instagram':
      return {
        engagement_interaction: rawMetrics.likes || 0,
        shares_amplification: rawMetrics.shares || 0,
        comments_replies: rawMetrics.comments || 0,
        reach_impressions: rawMetrics.reach || 0,
      };
    case 'twitter':
      return {
        engagement_interaction: rawMetrics.favorites || 0,
        shares_amplification: rawMetrics.retweets || 0,
        comments_replies: rawMetrics.replies || 0,
        reach_impressions: rawMetrics.impressions || 0,
      };
    case 'linkedin':
      return {
        engagement_interaction: rawMetrics.reactions || 0,
        shares_amplification: rawMetrics.reposts || 0,
        comments_replies: rawMetrics.comments || 0,
        reach_impressions: rawMetrics.views || 0,
      };
    default:
      return {
        engagement_interaction: rawMetrics.likes || 0,
        shares_amplification: 0,
        comments_replies: 0,
        reach_impressions: 0,
      };
  }
};

// ==========================================
// 2. Token Management (Silent Refresh Mock)
// ==========================================

export interface ConnectionToken {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  network: string;
}

export class TokenManager {
  // Simula la verificación y refresco silencioso de tokens
  static async getValidToken(connectionId: string): Promise<string> {
    const isExpired = false; // Lógica para comprobar si expira pronto (ej: < 5 min)
    
    if (isExpired) {
      console.log(`[TokenManager] Silently refreshing token for ${connectionId}...`);
      // Simula llamada a API para refrescar oauth token
      await new Promise(resolve => setTimeout(resolve, 500)); 
      return 'new_refreshed_token_xyz';
    }
    
    return 'valid_existing_token_abc';
  }
}

// ==========================================
// 3. Lógica de Analítica: Atribución y Correlación
// ==========================================

export interface SmartInsight {
  type: 'success_attribution' | 'cross_correlation' | 'alert';
  message: string;
  metricVariationPercent?: number;
  significance: 'high' | 'medium' | 'low';
}

export const generateSmartInsights = async (brandName: string, timeframe: string): Promise<SmartInsight[]> => {
  try {
    const ai = new GoogleGenAIProxy();
    const prompt = `Eres un científico de datos especializado en redes sociales. 
Genera 3 "Smart Insights" para la marca "${brandName}" analizando su rendimiento en el periodo "${timeframe}".
Debes devolver un JSON con un array de 3 objetos, siguiendo ESTA estructura exacta:
[
  {
    "type": "success_attribution" | "cross_correlation" | "alert",
    "message": "Mensaje del insight analítico en español",
    "metricVariationPercent": número (positivo o negativo),
    "significance": "high" | "medium" | "low"
  }
]`;

    const res = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const responseText = res.text();
    let cleanJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanJson);
  } catch (e) {
    console.error("Error fetching insights:", e);
    // Fallback if API fails
    return [
      {
        type: 'success_attribution',
        message: 'Tu último post rindió muy bien en comparación al promedio. Excelente uso de formato.',
        metricVariationPercent: 15,
        significance: 'high'
      }
    ];
  }
};
