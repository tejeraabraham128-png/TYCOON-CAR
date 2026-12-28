import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

interface VehicleReviewRequest {
  name: string;
  vehicleType: 'car' | 'moto';
  brand: string;
  model: string;
  year: number;
  engineName: string;
  powerHp: number;
  torqueNm: number;
  weightKg: number;
  zeroToHundred: number;
  topSpeedKmh: number;
  handling: number;
  safety: number;
  comfort: number;
  prestige: number;
  appeal: number;
  techScore: number;
  reliability: number;
  salePrice: number;
  productionCost: number;
  hasSpoiler: boolean;
  doorStyle: string;
  fusionSummary?: string;
  partsCount: number;
  engineSealed: boolean;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/review-vehicle', async (req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'GEMINI_API_KEY no está configurada en Secrets.',
      });
      return;
    }

    const v = req.body as VehicleReviewRequest;
    if (!v || !v.name || typeof v.powerHp !== 'number') {
      res.status(400).json({ error: 'Datos del vehículo inválidos.' });
      return;
    }

    const tipo = v.vehicleType === 'moto' ? 'motocicleta' : 'automóvil';
    const prompt = [
      `Evalúa este ${tipo} recién creado en un simulador de fabricación de vehículos y responde en español con criterio realista y técnico:`,
      `- Nombre: ${v.name} (${v.brand} ${v.model}, ${v.year})`,
      `- Motor: ${v.engineName} (${v.engineSealed ? 'ensamblado y sellado completamente' : 'configuración base'})`,
      `- Potencia: ${v.powerHp} CV | Par: ${v.torqueNm} Nm | Peso: ${v.weightKg} kg`,
      `- 0-100 km/h: ${v.zeroToHundred} s | Vel. máx.: ${v.topSpeedKmh} km/h`,
      `- Manejo: ${v.handling}% | Seguridad: ${v.safety}% | Confort: ${v.comfort}% | Prestigio: ${v.prestige}% | Atractivo: ${v.appeal}% | Tecnología: ${v.techScore}% | Fiabilidad: ${v.reliability}%`,
      `- Alerón trasero: ${v.hasSpoiler ? 'SÍ' : 'NO'} | Puertas/Estilo: ${v.doorStyle}`,
      `- Piezas de catálogo instaladas: ${v.partsCount}`,
      v.fusionSummary ? `- Fusión modular: ${v.fusionSummary}` : `- Diseño estándar (sin fusión modular)`,
      `- Precio de venta: $${v.salePrice} (coste fabricación: $${v.productionCost})`,
      `Sé honesto: si está desbalanceado, muy caro, inseguro, o con poca potencia, critícalo; si es una obra maestra o una fusión brutal, elógialo con detalle.`,
    ].join('\n');

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction:
          'Eres un jurado experto de revistas automotrices y de motociclismo (estilo Top Gear / Motor Trend / Motociclismo). Devuelve únicamente JSON válido según el esquema solicitado, en español natural y directo.',
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              score: { type: 'number', description: 'Puntuación de 1.0 a 9.9' },
              verdict: { type: 'string', description: 'Título corto del veredicto (máx 6 palabras)' },
              summary: { type: 'string', description: 'Resumen crítico de 2-3 frases evaluando el vehículo real' },
              pros: { type: 'array', items: { type: 'string' }, description: '3 puntos fuertes concretos' },
              cons: { type: 'array', items: { type: 'string' }, description: '2-3 críticas o puntos a mejorar' },
              magazineQuotes: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    outlet: { type: 'string' },
                    score: { type: 'number' },
                    quote: { type: 'string' },
                  },
                  required: ['outlet', 'score', 'quote'],
                },
              },
            },
            required: ['score', 'verdict', 'summary', 'pros', 'cons', 'magazineQuotes'],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({ error: 'La IA no devolvió respuesta.' });
        return;
      }

      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al contactar con Gemini API';
      console.error('Review API error:', msg);
      res.status(500).json({ error: msg });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
