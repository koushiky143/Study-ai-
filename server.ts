import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '20mb' }));

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please check your key in the Settings > Secrets panel.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message:
        'Unable to authenticate with Gemini API. Please check your API key in the Settings > Secrets panel.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message:
        'Gemini API quota reached. Please wait a moment and try again, or check your billing plan in Settings > Secrets.',
    };
  }
  if (raw.includes('GEMINI_API_KEY is not configured')) {
    return { status: 500, message: raw };
  }
  return {
    status: 500,
    message: raw || 'Failed to process request with Gemini API.',
  };
}

function parseJsonSafe<T>(text: string | undefined, fallbackMsg: string): T {
  if (!text) throw new Error(fallbackMsg);
  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(cleaned) as T;
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, hasApiKey: Boolean(process.env.GEMINI_API_KEY) });
});

app.post('/api/study/process', async (req, res) => {
  try {
    const {
      title,
      subject,
      content,
      fileBase64,
      fileMimeType,
      fileName,
      flashcardCount = 8,
      quizCount = 6,
      quizFormats = ['mcq', 'true_false', 'short_answer'],
    } = req.body ?? {};

    if (!content && !fileBase64) {
      res.status(400).json({ error: 'Please provide study text or upload a PDF/TXT document.' });
      return;
    }

    const ai = getAiClient();
    const safeFlashcardCount = Math.max(3, Math.min(20, Number(flashcardCount) || 8));
    const safeQuizCount = Math.max(3, Math.min(15, Number(quizCount) || 6));
    const allowedFormats: string[] = Array.isArray(quizFormats) && quizFormats.length > 0
      ? quizFormats
      : ['mcq', 'true_false', 'short_answer'];

    const promptText = `Analyze the attached/provided study material carefully and generate a complete study package.
Title hint: ${title || fileName || 'Study Notes'}
Subject hint: ${subject || 'General Studies'}

Requirements:
1. "title": A crisp, descriptive title for the study material (use title hint if strong).
2. "subject": A short academic subject label (2-3 words max).
3. "summary":
   - "overview": A concise 2-3 sentence executive summary.
   - "sections": 3-5 structured sections, each with "heading" and 3-5 clear "bullets".
   - "definitions": 3-6 highlighted key terms with "term" and concise "definition".
   - "keyTakeaways": 3-4 high-yield exam takeaways.
4. "flashcards": Exactly ${safeFlashcardCount} high-yield interactive flashcards. Each has:
   - "front": Clear question or term
   - "back": Concise, accurate explanation/answer (1-3 sentences)
   - "topic": Specific subtopic label (2-4 words)
   - "difficulty": "easy" | "medium" | "hard"
5. "quizQuestions": Exactly ${safeQuizCount} assessment questions using ONLY these formats: ${allowedFormats.join(', ')}.
   Each has:
   - "type": "mcq" | "true_false" | "short_answer"
   - "question": Clear exam-style prompt
   - "options": For "mcq" provide 4 options; for "true_false" provide ["True", "False"]; for "short_answer" provide []
   - "correctAnswer": Exact matching string (for mcq/true_false) or concise model answer (for short_answer)
   - "explanation": Clear 1-2 sentence explanation of why the answer is correct
   - "topic": Specific subtopic label matching the material

${content ? `\n--- STUDY MATERIAL TEXT ---\n${String(content).slice(0, 60000)}\n` : ''}`;

    const inputPayload = fileBase64
      ? [
          {
            type: 'document' as const,
            mime_type: fileMimeType || 'application/pdf',
            data: fileBase64,
          },
          {
            type: 'text' as const,
            text: promptText,
          },
        ]
      : promptText;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are StudyAI, an expert academic tutor and curriculum designer. Produce rigorous, accurate, exam-ready summaries, flashcards, and quizzes strictly grounded in the provided material.',
      input: inputPayload,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            subject: { type: 'string' },
            summary: {
              type: 'object',
              properties: {
                overview: { type: 'string' },
                sections: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      heading: { type: 'string' },
                      bullets: { type: 'array', items: { type: 'string' } },
                    },
                    required: ['heading', 'bullets'],
                  },
                },
                definitions: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      term: { type: 'string' },
                      definition: { type: 'string' },
                    },
                    required: ['term', 'definition'],
                  },
                },
                keyTakeaways: { type: 'array', items: { type: 'string' } },
              },
              required: ['overview', 'sections', 'definitions', 'keyTakeaways'],
            },
            flashcards: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  front: { type: 'string' },
                  back: { type: 'string' },
                  topic: { type: 'string' },
                  difficulty: { type: 'string' },
                },
                required: ['front', 'back', 'topic', 'difficulty'],
              },
            },
            quizQuestions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  type: { type: 'string' },
                  question: { type: 'string' },
                  options: { type: 'array', items: { type: 'string' } },
                  correctAnswer: { type: 'string' },
                  explanation: { type: 'string' },
                  topic: { type: 'string' },
                },
                required: ['type', 'question', 'options', 'correctAnswer', 'explanation', 'topic'],
              },
            },
          },
          required: ['title', 'subject', 'summary', 'flashcards', 'quizQuestions'],
        },
      },
    });

    const parsed = parseJsonSafe(
      interaction.output_text,
      'Gemini returned an empty response while processing your material.'
    );
    res.json(parsed);
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

app.post('/api/study/quiz', async (req, res) => {
  try {
    const {
      materialTitle,
      subject,
      summaryText,
      rawContent,
      questionCount = 6,
      formats = ['mcq', 'true_false'],
      difficulty = 'mixed',
      focusTopics = [],
    } = req.body ?? {};

    if (!summaryText && !rawContent) {
      res.status(400).json({ error: 'Material content is required to generate a quiz.' });
      return;
    }

    const ai = getAiClient();
    const safeCount = Math.max(3, Math.min(15, Number(questionCount) || 6));
    const allowedFormats: string[] = Array.isArray(formats) && formats.length > 0 ? formats : ['mcq'];

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are StudyAI, an assessment designer. Create accurate, unambiguous exam questions with clear explanations.',
      input: `Generate exactly ${safeCount} quiz questions for "${materialTitle || 'Study Material'}" (${subject || 'General'}).
Allowed question types ONLY: ${allowedFormats.join(', ')}.
Difficulty level: ${difficulty}.
${Array.isArray(focusTopics) && focusTopics.length > 0 ? `Prioritize these weak topics: ${focusTopics.join(', ')}.` : ''}

For "mcq": supply 4 distinct options and exact matching "correctAnswer".
For "true_false": supply ["True", "False"] and "correctAnswer" as "True" or "False".
For "short_answer": supply [] for options and a concise 1-sentence model answer in "correctAnswer".

Source material:
${String(rawContent || summaryText).slice(0, 40000)}`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            questions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  type: { type: 'string' },
                  question: { type: 'string' },
                  options: { type: 'array', items: { type: 'string' } },
                  correctAnswer: { type: 'string' },
                  explanation: { type: 'string' },
                  topic: { type: 'string' },
                },
                required: ['type', 'question', 'options', 'correctAnswer', 'explanation', 'topic'],
              },
            },
          },
          required: ['title', 'questions'],
        },
      },
    });

    const parsed = parseJsonSafe(interaction.output_text, 'Failed to generate quiz questions.');
    res.json(parsed);
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

app.post('/api/study/insights', async (req, res) => {
  try {
    const { averageScore, totalStudyMinutes, completionRate, topicMastery, weakTopics } =
      req.body ?? {};
    const ai = getAiClient();

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are StudyAI learning coach. Give concise, encouraging, specific, data-backed study recommendations.',
      input: `Analyze this student's learning metrics and produce 3 crisp actionable insights:
Average quiz score: ${averageScore}%
Study time logged: ${totalStudyMinutes} minutes
Schedule completion rate: ${completionRate}%
Topic mastery: ${JSON.stringify(topicMastery || [])}
Weak topics (<70%): ${JSON.stringify(weakTopics || [])}

Return JSON with "headline" (1 sentence), "nextTopic" (topic name to prioritize), and "recommendations" (array of 3 concise action items with "title" and "detail").`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            headline: { type: 'string' },
            nextTopic: { type: 'string' },
            recommendations: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  detail: { type: 'string' },
                },
                required: ['title', 'detail'],
              },
            },
          },
          required: ['headline', 'nextTopic', 'recommendations'],
        },
      },
    });

    const parsed = parseJsonSafe(interaction.output_text, 'Failed to generate analytics insights.');
    res.json(parsed);
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, '..', 'dist');
    const fallbackDist = path.resolve(__dirname);
    const staticDir = path.basename(__dirname) === 'dist' ? fallbackDist : distPath;
    app.use(express.static(staticDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(staticDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`StudyAI server running on http://localhost:${PORT}`);
  });
}

startServer();
