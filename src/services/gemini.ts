import { GoogleGenAI, Type } from '@google/genai';

const model = 'gemini-2.5-flash';

const responseSchema = {
  type: Type.OBJECT,
  additionalProperties: false,
  required: ['title', 'content', 'reflectionQuestion', 'prayer'],
  properties: {
    title: { type: Type.STRING },
    content: { type: Type.STRING },
    reflectionQuestion: { type: Type.STRING },
    prayer: { type: Type.STRING },
  },
} as const;

export interface GenerateDevotionalInput {
  verseReference: string;
  gender: 'masculino' | 'feminino' | 'nao_informado';
}

export interface GeneratedDevotional {
  title: string;
  content: string;
  reflectionQuestion: string;
  prayer: string;
}

function getPromptByGender(gender: GenerateDevotionalInput['gender']) {
  if (gender === 'masculino') {
    return 'Escreva em português brasileiro com linguagem acolhedora direcionada ao público masculino, mantendo aplicação prática e sensível.';
  }
  if (gender === 'feminino') {
    return 'Escreva em português brasileiro com linguagem acolhedora direcionada ao público feminino, mantendo aplicação prática e sensível.';
  }
  return 'Escreva em português brasileiro com linguagem acolhedora e neutra, adequada para qualquer pessoa.';
}

export async function generateDevotional(input: GenerateDevotionalInput): Promise<GeneratedDevotional> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Defina VITE_GEMINI_API_KEY para gerar devocionais com Gemini.');
  }

  const ai = new GoogleGenAI({ apiKey });
  const prompt = [
    'Você é um assistente pastoral e deve responder APENAS com JSON válido sem markdown.',
    `Passagem bíblica do dia: ${input.verseReference}.`,
    getPromptByGender(input.gender),
    'O conteúdo deve ser curto (até 220 palavras), bíblico e prático para aplicação diária.',
  ].join(' ');

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema,
      temperature: 0.8,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error('Gemini não retornou conteúdo.');
  }

  return JSON.parse(text) as GeneratedDevotional;
}
