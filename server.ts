import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { fetchShiaTafsir } from './api/tafsir';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/tafsir', async (req, res) => {
    try {
      const tafsirId = Number(req.query.tafsirId);
      const surah = Number(req.query.surah);
      const ayah = Number(req.query.ayah);
      const page = Number(req.query.page || '1');

      const result = await fetchShiaTafsir({ tafsirId, surah, ayah, page });
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.json(result);
    } catch (error: any) {
      const message = typeof error?.message === 'string' ? error.message : 'تعذر تحميل التفسير';
      const isValidation = message.includes('غير مدعوم') || message.includes('غير صالح');
      return res.status(isValidation ? 400 : 502).json({ error: message });
    }
  });

  app.post('/api/tadabbur', async (req, res) => {
    try {
      const { question, ayahText, surahName, ayahNumber } = req.body ?? {};
      const cleanQuestion = typeof question === 'string' ? question.trim() : '';

      if (!cleanQuestion) {
        return res.status(400).json({ error: 'الرجاء كتابة سؤال للتدبر أو التفسير.' });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'مفتاح الخدمة غير مهيأ حالياً. يرجى التحقق من Settings > Secrets.',
        });
      }

      const ayahContext =
        ayahText && surahName && ayahNumber
          ? `الآية المختارة حالياً: سورة ${surahName} - الآية ${ayahNumber}\nنص الآية: "${ayahText}"\n\n`
          : '';

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        system_instruction:
          'أنت مساعد متخصص في تدبر القرآن الكريم وتفسيره باللغة العربية الفصحى الميسرة والموثوقة. أجب بدقة ووقار وأدب مع القرآن، واستند إلى المعاني المعتبرة في كتب التفسير الموثوقة كابن كثير والسعدي والميسر، واجعل إجابتك واضحة ومنظمة ومختصرة دون حشو.',
        input: `${ayahContext}سؤال المستخدم: ${cleanQuestion}`,
        store: false,
      });

      const answer = interaction.output_text?.trim();
      if (!answer) {
        return res.status(502).json({ error: 'تعذر الحصول على إجابة واضحة، يرجى المحاولة مرة أخرى.' });
      }

      return res.json({ answer });
    } catch (error: any) {
      console.error('Tadabbur API error:', error);
      const status = typeof error?.status === 'number' ? error.status : 500;
      return res.status(status >= 400 && status < 600 ? status : 500).json({
        error: 'حدث خطأ أثناء الاتصال بالمساعد التدبري. يرجى المحاولة لاحقاً.',
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${port}`);
  });
}

startServer();
