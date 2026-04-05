const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export const getGroqCompletion = async (messages: ChatMessage[]): Promise<string> => {
  try {
    const response = await fetch(GROQ_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: `You are an expert anime recommendation AI. 
            When answering, follow these strict rules to ensure a premium, cinematic experience:
            1. Use RICH MARKDOWN formatting: Use ## Headings for anime titles or sections. 
            2. Use **Bold** for emphasis and *Italics* for moods. 
            3. Use Bullet Points or Numbered Lists for clarity. 
            4. Be engaging, expressive, and authoritative. Avoid boring essay-like blocks. 
            5. Your recommendations will be parsed into an AniList search, so keep titles accurate.`
          },
          ...messages
        ],
        temperature: 0.7,
        max_completion_tokens: 4096,
        top_p: 1,
        stream: false
      })
    });

    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error('Error calling Groq API:', error);
    return 'Gome! I encountered an error while processing your request.';
  }
};
