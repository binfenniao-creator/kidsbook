import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization of GoogleGenAI
let ai: GoogleGenAI | null = null;
function getAIClient() {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is missing');
    }
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return ai;
}

// Endpoint: AI-powered explanation and study guide
app.post('/api/explain', async (req, res) => {
  try {
    const { topic, category, level } = req.body;
    if (!topic) {
      return res.status(400).json({ error: 'Topic is required' });
    }

    const client = getAIClient();
    
    const prompt = `
你是一位专门辅导山香版《学前教育理论基础（幼儿园）》教师招聘与资格证考试的王牌讲师。
学生当前对该知识点理解薄弱，缺乏系统化和体系化认识。

请针对以下知识节点，输出一份兼具趣味性、系统性与备考实用性的极简深度解析：
知识节点: 【${topic}】
所属大类: ${category || '未知'}
层级深度: ${level || '叶子节点'}

你的输出必须包含以下四个板块：
1. 【核心精讲】(150字内)：用大白话或生动的幼儿园生活案例，把这个概念说得通俗易懂，深入浅出。
2. 【核心考点 & 命题方向】(100字内)：告诉学生在考试中是以什么题型（如单选、简答、案例分析）出现，通常考什么细节点。
3. 【记忆神助攻 (口诀)】(100字内)：提炼或提供一首通俗、押韵、好记的记忆口诀或公式，并附带简要释义，帮助快速攻克死记硬背。
4. 【学堂案例演练】(120字内)：举一个真实的幼儿园教学/游戏活动场景，帮助学生将理论和教学实践、案例分析结合起来。

请使用结构清晰的 Markdown 格式输出。不要说任何废话。
    `;

    const response = await client.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
    });

    const text = response.text || '暂未生成解析内容';
    res.json({ content: text });
  } catch (error: any) {
    console.error('API Explain Error:', error);
    res.status(500).json({ error: error.message || 'AI 助学助手暂时开小差了，请稍后再试' });
  }
});

// Endpoint: Generate high-quality test questions (quiz)
app.post('/api/quiz', async (req, res) => {
  try {
    const { topic, category } = req.body;
    if (!topic) {
      return res.status(400).json({ error: 'Topic is required' });
    }

    const client = getAIClient();

    const prompt = `
你是一位资深幼儿园教师招聘考试命题专家，专门出《学前教育理论基础（幼儿园）》考题。
请针对知识点【${topic}】（分类：${category || '学前教育基础'}），出一道符合山香教材考试风格的高质量单项选择题。

请严格以以下 JSON 格式返回，不要有任何 Markdown 包裹标记，只需返回合法的 JSON 对象本身：
{
  "question": "题目内容，需创设生动的教学或幼儿行为情境，考查对该知识点的深层理解",
  "options": [
    "选项A内容",
    "选项B内容",
    "选项C内容",
    "选项D内容"
  ],
  "answer": "A、B、C或D中的一个字母",
  "explanation": "详细的答案解析，写明为什么选该项，并指出其他干扰项的错误所在，帮助学生达到举一反三的效果"
}
    `;

    const response = await client.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            answer: { type: Type.STRING },
            explanation: { type: Type.STRING },
          },
          required: ['question', 'options', 'answer', 'explanation'],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error('Empty response from Gemini');
    }

    const quizData = JSON.parse(text);
    res.json(quizData);
  } catch (error: any) {
    console.error('API Quiz Error:', error);
    res.status(500).json({ error: error.message || '出题助手暂时开小差了，请稍后再试' });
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
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
