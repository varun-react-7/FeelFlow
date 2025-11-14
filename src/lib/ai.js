// Multi-provider AI Chat helper with free alternatives
// Supports: Groq (free), Hugging Face (free), Cohere (free), Ollama (local), OpenAI (paid)

// Provider configuration
const PROVIDER_CONFIG = {
	groq: {
		name: 'Groq',
		baseUrl: 'https://api.groq.com/openai/v1',
		apiKey: import.meta.env.VITE_GROQ_API_KEY,
		defaultModel: 'llama-3.3-70b-versatile',
		models: ['llama-3.3-70b-versatile', 'mixtral-8x7b-32768', 'gemma-2-9b-it']
	},
	huggingface: {
		name: 'Hugging Face',
		baseUrl: 'https://api-inference.huggingface.co/models',
		apiKey: import.meta.env.VITE_HUGGINGFACE_API_KEY,
		defaultModel: 'microsoft/DialoGPT-medium',
		models: ['microsoft/DialoGPT-medium', 'facebook/blenderbot-400M-distill']
	},
	cohere: {
		name: 'Cohere',
		baseUrl: 'https://api.cohere.ai/v1',
		apiKey: import.meta.env.VITE_COHERE_API_KEY,
		defaultModel: 'command',
		models: ['command', 'command-light']
	},
	ollama: {
		name: 'Ollama',
		baseUrl: 'http://localhost:11434/api',
		apiKey: null, // No API key needed for local
		defaultModel: 'llama3.2',
		models: ['llama3.2', 'mistral', 'codellama', 'phi3']
	},
	openai: {
		name: 'OpenAI',
		baseUrl: import.meta.env.VITE_OPENAI_BASE_URL || 'https://api.openai.com/v1',
		apiKey: import.meta.env.VITE_OPENAI_API_KEY,
		defaultModel: 'gpt-4o-mini',
		models: ['gpt-4o-mini', 'gpt-3.5-turbo']
	}
};

// Get the active provider (defaults to Groq for free usage)
function getActiveProvider() {
	const provider = import.meta.env.VITE_AI_PROVIDER || 'groq';
	return PROVIDER_CONFIG[provider] || PROVIDER_CONFIG.groq;
}

export async function chatWithAI(messages, { model, temperature = 0.2, maxTokens = 600 } = {}) {
	const provider = getActiveProvider();
	const apiKey = provider.apiKey;
	const baseUrl = provider.baseUrl;
	const defaultModel = model || provider.defaultModel;

	// Check API key for providers that require it
	if (apiKey && !apiKey) {
		throw new Error(`Missing API key for ${provider.name}. Add VITE_${provider.name.toUpperCase()}_API_KEY to your .env`);
	}

	// Handle different provider APIs
	if (provider.name === 'Groq') {
		return await chatWithGroq(messages, { model: defaultModel, temperature, maxTokens, apiKey, baseUrl });
	} else if (provider.name === 'Hugging Face') {
		return await chatWithHuggingFace(messages, { model: defaultModel, apiKey, baseUrl });
	} else if (provider.name === 'Cohere') {
		return await chatWithCohere(messages, { model: defaultModel, temperature, maxTokens, apiKey, baseUrl });
	} else if (provider.name === 'Ollama') {
		return await chatWithOllama(messages, { model: defaultModel, temperature, maxTokens, baseUrl });
	} else if (provider.name === 'OpenAI') {
		return await chatWithOpenAI(messages, { model: defaultModel, temperature, maxTokens, apiKey, baseUrl });
	}

	throw new Error(`Unsupported provider: ${provider.name}`);
}

// Groq API (Free tier: 14,400 requests/day)
async function chatWithGroq(messages, { model, temperature, maxTokens, apiKey, baseUrl }) {
	const body = {
		model,
		messages,
		temperature,
		max_tokens: maxTokens
	};

	const res = await fetch(`${baseUrl}/chat/completions`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			'Authorization': `Bearer ${apiKey}`
		},
		body: JSON.stringify(body)
	});

	if (!res.ok) {
		const errorText = await res.text();
		throw new Error(`Groq API error (${res.status}): ${errorText}`);
	}

	const data = await res.json();
	return data?.choices?.[0]?.message?.content || '';
}

// Hugging Face API (Free tier with limits)
async function chatWithHuggingFace(messages, { model, apiKey, baseUrl }) {
	// Convert messages to single prompt for HF
	const lastMessage = messages[messages.length - 1];
	const prompt = lastMessage.content;

	const res = await fetch(`${baseUrl}/${model}`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			'Authorization': `Bearer ${apiKey}`
		},
		body: JSON.stringify({
			inputs: prompt,
			parameters: {
				max_length: 200,
				temperature: 0.7
			}
		})
	});

	if (!res.ok) {
		const errorText = await res.text();
		throw new Error(`Hugging Face API error (${res.status}): ${errorText}`);
	}

	const data = await res.json();
	return Array.isArray(data) ? data[0]?.generated_text || '' : data?.generated_text || '';
}

// Cohere API (Free tier with trial tokens)
async function chatWithCohere(messages, { model, temperature, maxTokens, apiKey, baseUrl }) {
	// Convert messages to single prompt for Cohere
	const lastMessage = messages[messages.length - 1];
	const prompt = lastMessage.content;

	const res = await fetch(`${baseUrl}/generate`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			'Authorization': `Bearer ${apiKey}`
		},
		body: JSON.stringify({
			model,
			prompt,
			temperature,
			max_tokens: maxTokens
		})
	});

	if (!res.ok) {
		const errorText = await res.text();
		throw new Error(`Cohere API error (${res.status}): ${errorText}`);
	}

	const data = await res.json();
	return data?.generations?.[0]?.text || '';
}

// Ollama API (Local, completely free)
async function chatWithOllama(messages, { model, temperature, maxTokens, baseUrl }) {
	const body = {
		model,
		messages,
		options: {
			temperature,
			num_predict: maxTokens
		}
	};

	const res = await fetch(`${baseUrl}/chat`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json'
		},
		body: JSON.stringify(body)
	});

	if (!res.ok) {
		const errorText = await res.text();
		throw new Error(`Ollama API error (${res.status}): ${errorText}. Make sure Ollama is running locally.`);
	}

	const data = await res.json();
	return data?.message?.content || '';
}

// OpenAI API (Paid)
async function chatWithOpenAI(messages, { model, temperature, maxTokens, apiKey, baseUrl }) {
	const body = {
		model,
		messages,
		temperature,
		max_tokens: maxTokens
	};

	const res = await fetch(`${baseUrl}/chat/completions`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			'Authorization': `Bearer ${apiKey}`
		},
		body: JSON.stringify(body)
	});

	if (!res.ok) {
		let friendly = `OpenAI request failed (${res.status}).`;
		try {
			const err = await res.json();
			const code = err?.error?.code || err?.error?.type;
			if (res.status === 401) {
				friendly = 'Invalid or missing API key. Check VITE_OPENAI_API_KEY and restart the dev server.';
			} else if (res.status === 429) {
				if (code === 'insufficient_quota') {
					friendly = 'Your OpenAI account has insufficient quota. Add billing/credits, or switch to a different key or provider.';
				} else {
					friendly = 'Rate limited. Wait a moment and try again.';
				}
			} else if (res.status >= 500) {
				friendly = 'OpenAI service issue. Please try again later.';
			}
			throw new Error(friendly);
		} catch (_) {
			const text = await res.text();
			throw new Error(`OpenAI request failed: ${res.status} ${text}`);
		}
	}

	const data = await res.json();
	return data?.choices?.[0]?.message?.content || '';
}

// Get available providers and their status
export function getAvailableProviders() {
	return Object.entries(PROVIDER_CONFIG).map(([key, config]) => ({
		id: key,
		name: config.name,
		hasApiKey: !!config.apiKey,
		models: config.models,
		defaultModel: config.defaultModel
	}));
}

export function buildHealthSystemPrompt() {
	return {
		role: 'system',
		content:
			'You are FeelFlow\'s compassionate health and wellbeing assistant. Provide concise, evidence-informed, practical guidance on mental health, mood, depression, anxiety management, healthy meals, nutrition, fitness, and yoga. Offer supportive tone, include cautions to seek professional care for emergencies or severe symptoms, and avoid diagnosing. Prefer actionable steps, brief lists, and reputable resources. Keep answers under 200-300 words unless asked to elaborate.'
	};
}


