const BASE_TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS || process.env.GEMINI_TIMEOUT_MS || 20000);
const MAX_RETRIES = Number(process.env.AI_MAX_RETRIES || process.env.GEMINI_MAX_RETRIES || 2);
const AI_PROVIDER = (process.env.AI_PROVIDER || 'gemini').toLowerCase();

// Validate AI provider configuration at startup
function validateAIConfig() {
  if (AI_PROVIDER === 'gemini' && !process.env.GEMINI_API_KEY) {
    console.warn('WARNING: GEMINI_API_KEY not set. AI advisor/diagnosis/generator features will fail.');
  }
  if (AI_PROVIDER === 'deepseek' && !process.env.DEEPSEEK_API_KEY) {
    console.warn('WARNING: DEEPSEEK_API_KEY not set. AI advisor/market-enrich features will fail.');
  }
}

function unsupportedFeature(feature) {
  const err = new Error(`${feature} is not supported for AI_PROVIDER=${AI_PROVIDER}`);
  err.code = 'AI_UNSUPPORTED_PROVIDER_FEATURE';
  throw err;
}

async function getAI() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    const err = new Error('Missing GEMINI_API_KEY in backend environment');
    err.code = 'AI_MISSING_KEY';
    throw err;
  }

  const module = await import('@google/genai');
  const GoogleGenAI = module.GoogleGenAI;
  return new GoogleGenAI({ apiKey: key });
}

function getDeepSeekKey() {
  const key = process.env.DEEPSEEK_API_KEY;
  if (!key) {
    const err = new Error('Missing DEEPSEEK_API_KEY in backend environment');
    err.code = 'AI_MISSING_KEY';
    throw err;
  }
  return key;
}

async function callDeepSeekChat(messages, model) {
  const key = getDeepSeekKey();
  const baseUrl = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com';
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.4,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`DeepSeek API error (${response.status}): ${detail}`);
  }

  const payload = await response.json();
  return payload?.choices?.[0]?.message?.content || '';
}

async function withRetries(task) {
  let lastError;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      return await Promise.race([
        task(),
        new Promise((_, reject) => {
          setTimeout(() => reject(new Error('AI request timed out')), BASE_TIMEOUT_MS);
        }),
      ]);
    } catch (err) {
      lastError = err;
      if (attempt === MAX_RETRIES) break;
      await new Promise((resolve) => setTimeout(resolve, 300 * (attempt + 1)));
    }
  }
  throw lastError;
}

function parseSources(response) {
  const chunks = response?.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const links = chunks.map((chunk) => chunk?.web?.uri).filter(Boolean);
  return [...new Set(links)];
}

async function advisor(message, speed = 'fast') {
  if (AI_PROVIDER === 'deepseek') {
    const model =
      speed === 'think'
        ? process.env.DEEPSEEK_MODEL_THINK || 'deepseek-reasoner'
        : speed === 'pro'
          ? process.env.DEEPSEEK_MODEL_PRO || 'deepseek-chat'
          : process.env.DEEPSEEK_MODEL_FAST || 'deepseek-chat';

    const text = await withRetries(() =>
      callDeepSeekChat(
        [
          {
            role: 'system',
            content: 'You are an aquaculture advisor. Give practical and concise fish-farming guidance.',
          },
          { role: 'user', content: message },
        ],
        model
      )
    );
    return { text: text || "I'm sorry, I couldn't process that." };
  }

  const ai = await getAI();
  const model = speed === 'think' ? 'gemini-3-pro-preview' : speed === 'pro' ? 'gemini-3-pro-preview' : 'gemini-2.5-flash-lite';

  const config = {};
  if (speed === 'think') {
    config.thinkingConfig = { thinkingBudget: 32768 };
  }

  const response = await withRetries(() =>
    ai.models.generateContent({
      model,
      contents: message,
      config,
    })
  );

  return { text: response.text || "I'm sorry, I couldn't process that." };
}

async function diagnosis({ imageBase64, mimeType = 'image/jpeg', prompt }) {
  if (AI_PROVIDER === 'deepseek') {
    unsupportedFeature('Image diagnosis');
  }

  const ai = await getAI();
  const defaultPrompt =
    'Analyze this fish or water sample for health issues. Identify signs of disease, parasites, or poor water quality and provide actionable recommendations.';

  const response = await withRetries(() =>
    ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          { inlineData: { data: imageBase64, mimeType } },
          { text: prompt || defaultPrompt },
        ],
      },
    })
  );

  return { text: response.text || 'Analysis failed.' };
}

async function generator({ prompt, aspectRatio = '16:9' }) {
  if (AI_PROVIDER === 'deepseek') {
    unsupportedFeature('Image generation');
  }

  const ai = await getAI();

  const response = await withRetries(() =>
    ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: { parts: [{ text: `High-quality aquaculture visualization: ${prompt}` }] },
      config: {
        imageConfig: {
          aspectRatio,
          imageSize: '1K',
        },
      },
    })
  );

  const parts = response?.candidates?.[0]?.content?.parts || [];
  for (const part of parts) {
    if (part.inlineData?.data) {
      return { imageDataUrl: `data:image/png;base64,${part.inlineData.data}` };
    }
  }

  throw new Error('Failed to generate image');
}

async function marketEnrich(region) {
  if (AI_PROVIDER === 'deepseek') {
    const model = process.env.DEEPSEEK_MODEL_PRO || 'deepseek-chat';
    const text = await withRetries(() =>
      callDeepSeekChat(
        [
          {
            role: 'system',
            content:
              'You are a fish market analyst. Return concise pricing guidance for fish farmers with clear assumptions.',
          },
          {
            role: 'user',
            content: `Give current market guidance for Tilapia, Catfish, and Carp in ${region}.`,
          },
        ],
        model
      )
    );
    return { text: text || 'No data found.', sources: [] };
  }

  const ai = await getAI();
  const response = await withRetries(() =>
    ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Find current market prices for Tilapia, Catfish, and Carp in ${region}. Return concise market insights and pricing signals for fish farmers.`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    })
  );

  return {
    text: response.text || 'No data found.',
    sources: parseSources(response),
  };
}

module.exports = {
  advisor,
  diagnosis,
  generator,
  marketEnrich,
  validateAIConfig,
};
