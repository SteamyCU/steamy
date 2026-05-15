/**
 * Extrae los colores dominantes de una imagen en base64.
 * Usa cuantización simple (bucketing por canal /32) sobre los píxeles,
 * filtra blancos puros y negros puros, y devuelve los N colores más frecuentes en HEX.
 * 
 * @param imageBase64 - Data URL de la imagen (ej: "data:image/png;base64,...")
 * @param count - Número de colores a devolver (default 5)
 * @returns Promise<string[]> - Array de colores HEX, ordenado por frecuencia desc
 */
export async function extractDominantColors(
  imageBase64: string,
  count: number = 5
): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        // Escalamos a 100x100 para rapidez - suficiente para extraer colores dominantes
        const size = 100;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('No canvas context'));
        ctx.drawImage(img, 0, 0, size, size);
        const data = ctx.getImageData(0, 0, size, size).data;

        // Cuantización: agrupamos cada canal en buckets de 32 (8 niveles por canal)
        const buckets = new Map<number, { count: number; r: number; g: number; b: number }>();
        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a < 200) continue; // saltamos píxeles transparentes (importante en logos PNG)
          
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const sum = r + g + b;
          
          // Filtro de blancos casi puros y negros casi puros
          // (típicos en fondos de logos, no aportan identidad de marca)
          if (sum > 720) continue;  // casi blanco
          if (sum < 45) continue;   // casi negro
          
          // Bucket key: reducimos cada canal a niveles de 32
          const br = r >> 5;
          const bg = g >> 5;
          const bb = b >> 5;
          const key = (br << 10) | (bg << 5) | bb;
          
          const existing = buckets.get(key);
          if (existing) {
            existing.count++;
            existing.r += r;
            existing.g += g;
            existing.b += b;
          } else {
            buckets.set(key, { count: 1, r, g, b });
          }
        }

        if (buckets.size === 0) {
          // Todos los píxeles eran blancos/negros/transparentes. Fallback.
          return resolve(['#7C5CFF', '#1B4B72', '#E8253A']);
        }

        // Ordenamos por frecuencia descendente
        const sorted = Array.from(buckets.values()).sort((a, b) => b.count - a.count);

        // Tomamos los top N pero descartando colores demasiado parecidos entre sí
        const selected: Array<{ r: number; g: number; b: number }> = [];
        for (const bucket of sorted) {
          const r = Math.round(bucket.r / bucket.count);
          const g = Math.round(bucket.g / bucket.count);
          const b = Math.round(bucket.b / bucket.count);
          
          // ¿Es suficientemente distinto de los ya seleccionados?
          const tooSimilar = selected.some(s => {
            const d = Math.abs(s.r - r) + Math.abs(s.g - g) + Math.abs(s.b - b);
            return d < 60; // distancia Manhattan mínima
          });
          
          if (!tooSimilar) {
            selected.push({ r, g, b });
            if (selected.length >= count) break;
          }
        }

        const toHex = (n: number) => n.toString(16).padStart(2, '0');
        const result = selected.map(c => `#${toHex(c.r)}${toHex(c.g)}${toHex(c.b)}`.toUpperCase());
        resolve(result);
      } catch (e) {
        reject(e);
      }
    };
    img.onerror = () => reject(new Error('Error cargando la imagen'));
    img.src = imageBase64;
  });
}
