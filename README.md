## FeelFlow Frontend

React + Vite app for wellbeing tracking.

### AI Assistance

We added an AI assistant for health, mood, depression, nutrition, yoga, and fitness guidance. **Now supports multiple FREE AI providers!**

## 🆓 Free AI Provider Options

### 1. **Groq API** (Recommended - Fastest)
- **Free Tier**: 14,400 requests per day
- **Models**: Llama 3.1 70B, Mixtral 8x7B, Gemma 2 9B
- **Setup**: 
  1. Get API key from [console.groq.com](https://console.groq.com/keys)
  2. Add to `.env`: `VITE_GROQ_API_KEY=your_key_here`

### 2. **Hugging Face API** (Free with limits)
- **Free Tier**: Limited requests per month
- **Models**: Thousands of open-source models
- **Setup**:
  1. Get API key from [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens)
  2. Add to `.env`: `VITE_HUGGINGFACE_API_KEY=your_key_here`

### 3. **Cohere API** (Free trial)
- **Free Tier**: Trial tokens
- **Models**: Command, Command Light
- **Setup**:
  1. Get API key from [dashboard.cohere.ai](https://dashboard.cohere.ai/api-keys)
  2. Add to `.env`: `VITE_COHERE_API_KEY=your_key_here`

### 4. **Ollama** (Completely Free - Local)
- **Free**: Runs locally on your machine
- **Models**: Llama, Mistral, CodeLlama, Phi3
- **Setup**:
  1. Install Ollama from [ollama.ai](https://ollama.ai/)
  2. Run: `ollama pull llama3.2`
  3. No API key needed!

## Setup Instructions

1. **Choose your provider** and create a `.env` file in project root:

```bash
# Choose your AI provider: groq, huggingface, cohere, ollama, openai
VITE_AI_PROVIDER=groq

# Groq API (FREE: 14,400 requests/day)
VITE_GROQ_API_KEY=your_groq_api_key_here

# Hugging Face API (FREE with limits)
VITE_HUGGINGFACE_API_KEY=your_huggingface_api_key_here

# Cohere API (FREE trial tokens)
VITE_COHERE_API_KEY=your_cohere_api_key_here

# OpenAI API (PAID - if you want to use it)
VITE_OPENAI_API_KEY=your_openai_api_key_here
```

2. **Start the app**:
```bash
npm run dev
```

3. **Open the AI assistant** via the navbar or visit `/assistant`

## Provider Switching

You can easily switch between providers by changing `VITE_AI_PROVIDER` in your `.env` file:
- `groq` - Groq API (recommended for free usage)
- `huggingface` - Hugging Face API
- `cohere` - Cohere API
- `ollama` - Local Ollama installation
- `openai` - OpenAI API (paid)

## Important Notes

- The assistant is supportive and not a substitute for professional care
- For urgent concerns or severe symptoms, contact local emergency services or a licensed clinician
- Default provider is Groq (free tier with 14,400 requests/day)
- Ollama runs completely locally - no internet required after setup
