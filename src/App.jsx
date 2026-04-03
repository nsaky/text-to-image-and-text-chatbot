import { useState, useRef, useEffect } from 'react';
import './index.css';

const HF_TOKEN = import.meta.env.VITE_HF_TOKEN;

// Chat completion call using meta-llama
async function generateChat(messagesHistory) {
  const response = await fetch("https://router.huggingface.co/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${HF_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messages: messagesHistory.map(m => ({ 
        role: m.role, 
        content: m.type === 'image' ? '[User requested an image, which was generated successfully.]' : m.content 
      })),
      model: "meta-llama/Llama-3.1-8B-Instruct:novita", // Requested model
    }),
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => null);
    throw new Error(errBody?.error?.message || `API error: ${response.status}`);
  }

  const result = await response.json();
  return result.choices?.[0]?.message?.content || "No response generated.";
}

// Image generation call using stabilityai
async function generateImage(promptText) {
  const API_URL = 'https://router.huggingface.co/nscale/v1/images/generations';
  const MODEL = 'stabilityai/stable-diffusion-xl-base-1.0';
  
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${HF_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      prompt: promptText,
      model: MODEL,
      response_format: 'b64_json',
    }),
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => null);
    throw new Error(errBody?.error?.message || `API error: ${response.status}`);
  }

  const result = await response.json();
  const b64 = result?.data?.[0]?.b64_json;
  if (!b64) throw new Error('No image data returned by the API.');
  return `data:image/png;base64,${b64}`;
}

// Simple heuristic to detect if the prompt is an image generation request
const isImageCommand = (text) => {
  return /^(draw|generate|create|make|paint)\s+(a|an|the|some)?\s*(image|picture|photo|drawing|illustration|art)?/i.test(text.trim());
};

function App() {
  const [inputVal, setInputVal] = useState('');
  const [messages, setMessages] = useState([
    { 
      id: 1, 
      role: 'assistant', 
      type: 'text', 
      content: 'Hello! I am Visions AI. I can answer questions, chat with you, or generate images if you start your message with "generate an image of...", "draw...", or similar commands.' 
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleInput = (e) => {
    setInputVal(e.target.value);
    e.target.style.height = 'auto'; // Reset height
    e.target.style.height = Math.min(e.target.scrollHeight, 150) + 'px'; // Max height
  };

  const handleSend = async () => {
    const text = inputVal.trim();
    if (!text || isLoading) return;

    const userMsg = { id: Date.now(), role: 'user', type: 'text', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInputVal('');
    
    // Reset textarea height
    const textarea = document.getElementById('chat-input');
    if (textarea) textarea.style.height = 'auto';

    setIsLoading(true);

    try {
      if (isImageCommand(text)) {
        // We trigger the image generation flow
        const imgSrc = await generateImage(text);
        setMessages(prev => [...prev, { 
          id: Date.now() + 1, 
          role: 'assistant', 
          type: 'image', 
          content: imgSrc, 
          promptText: text 
        }]);
      } else {
        // Standard Chat completion flow
        const historyForApi = [...messages, userMsg].filter(m => m.id !== 1); // optionally drop the hardcoded greeting
        const replyText = await generateChat(historyForApi);
        setMessages(prev => [...prev, { 
          id: Date.now() + 1, 
          role: 'assistant', 
          type: 'text', 
          content: replyText 
        }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, { 
        id: Date.now() + 1, 
        role: 'assistant', 
        type: 'error', 
        content: error.message || 'An error occurred while generating a response.' 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="app-container">
      <main className="main-content chat-layout">
        <header className="header">
          <h1>Visions AI</h1>
          <p>Your intelligent assistant for conversation and image generation.</p>
        </header>

        <section className="chat-window">
          <div className="chat-messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`message-wrapper ${msg.role}`}>
                {msg.role === 'assistant' && (
                  <div className="avatar assistant-avatar">VA</div>
                )}
                
                <div className={`message-bubble ${msg.type}`}>
                   {msg.type === 'text' && <p>{msg.content}</p>}
                   
                   {msg.type === 'error' && (
                     <div className="error-content">
                       <span>⚠️ Error: </span> {msg.content}
                     </div>
                   )}
                   
                   {msg.type === 'image' && (
                     <div className="image-content">
                       <img src={msg.content} alt={msg.promptText} />
                     </div>
                   )}
                </div>

                {msg.role === 'user' && (
                  <div className="avatar user-avatar">U</div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="message-wrapper assistant">
                <div className="avatar assistant-avatar">VA</div>
                <div className="message-bubble typing">
                  <span className="dot"></span>
                  <span className="dot"></span>
                  <span className="dot"></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-input-area">
            <textarea
              id="chat-input"
              className="chat-input"
              value={inputVal}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question or request an image (e.g. 'draw a cat')..."
              disabled={isLoading}
              rows={1}
            />
            <button
              className="send-btn"
              onClick={handleSend}
              disabled={isLoading || !inputVal.trim()}
              title="Send Message"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M2.01 21L23 12L2.01 3L2 10L17 12L2 14L2.01 21Z" fill="currentColor"/>
              </svg>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
