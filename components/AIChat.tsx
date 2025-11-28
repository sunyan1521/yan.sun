import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, Sparkles, Terminal } from 'lucide-react';
import { ChatMessage } from '../types';

interface AIChatProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  isLoading: boolean;
}

export const AIChat: React.FC<AIChatProps> = ({ messages, onSendMessage, isLoading }) => {
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input);
      setInput('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-850 border border-gray-750 rounded-lg shadow-lg overflow-hidden">
      <div className="p-4 border-b border-gray-750 bg-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
           <Bot className="w-5 h-5 text-purple-400" />
           <h3 className="font-semibold text-white">量化助手</h3>
        </div>
        <div className="px-2 py-1 bg-purple-500/10 border border-purple-500/20 rounded text-xs text-purple-300 flex items-center gap-1">
          <Sparkles className="w-3 h-3" />
          <span>Gemini 2.5 Flash</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-500 mt-10">
            <Bot className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>请问我关于市场机制、策略优化的问题，或者让我为您编写回测代码。</p>
          </div>
        )}
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div 
              className={`max-w-[85%] rounded-lg p-3 text-sm leading-relaxed ${
                msg.role === 'user' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-750 text-gray-200 border border-gray-700'
              }`}
            >
              {msg.role === 'model' && (
                  <div className="prose prose-invert prose-sm max-w-none">
                     <pre className="whitespace-pre-wrap font-sans">{msg.text}</pre>
                  </div>
              )}
               {msg.role === 'user' && msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
             <div className="bg-gray-750 text-gray-400 rounded-lg p-3 text-sm border border-gray-700 flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
             </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={handleSubmit} className="p-3 border-t border-gray-750 bg-gray-800">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="输入您的问题..."
            className="w-full bg-gray-950 text-white rounded-md pl-4 pr-10 py-3 border border-gray-700 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm"
          />
          <button 
            type="submit"
            disabled={isLoading || !input.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-white disabled:opacity-50 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};