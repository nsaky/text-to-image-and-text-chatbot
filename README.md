# 🌌 Visions AI

Visions AI is a modern, responsive web application that acts as an intelligent dual-mode chatbot. It seamlessly handles general text conversations using LLaMA and can generate high-quality images via Stable Diffusion immediately within the chat stream.

Built with React, Vite, and custom CSS, the UI is inspired by professional design libraries (UI UX Pro Max)—featuring a premium dark theme, sleek glassmorphism, contextual typing indicators, and user/assistant message bubbles.

## ✨ Features

- **Text-to-Text Conversation**: Powered by `meta-llama/Llama-3.1-8B-Instruct`, capable of rich dialogues.
- **Text-to-Image Generation**: Automatically detected intent! If you ask the chatbot to "draw", "generate an image", or "paint", it will intelligently route the request to `stabilityai/stable-diffusion-xl-base-1.0` to generate a high-definition image directly in your chat feed.
- **Premium UI / UX**: A fully responsive interface featuring fluid heights, custom scrollbars, dual gradients, and pill-shaped inputs.
- **Context Awareness**: History is preserved so the LLM remembers previous queries seamlessly.
- **Vanilla CSS**: Extremely lightweight and customized stylings natively implemented without giant UI dependencies.

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/en/) installed on your machine.
- A free API key from [Hugging Face](https://huggingface.co/).

### Installation

1. **Clone the repository:**
   ```bash
   git clone <your-repository-url>
   cd text-to-image-app
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Setup:**
   Create a `.env` file in the root of your project directory and insert your Hugging Face Token:
   ```env
   VITE_HF_TOKEN=hf_YOUR_SECRET_HUGGING_FACE_TOKEN
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. Open [http://localhost:5173](http://localhost:5173) in your browser to view the application!

## 🤖 Usage Examples

- **Standard Chat**: "What is the capital of France?"
- **Image Generation**: "Generate an image of an astronaut riding a horse on Mars" or "Draw a cyberpunk city at night."

## 🛠️ Built With

- **[React](https://reactjs.org/)** - Component-based UI methodology
- **[Vite](https://vitejs.dev/)** - Next Generation Frontend Tooling
- **[Hugging Face Router Access](https://huggingface.co/)** - Free Serverless Inference capabilities

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
