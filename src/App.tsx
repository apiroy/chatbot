/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Send, Bot, User, Loader2, Trash2, Sparkles } from 'lucide-react';
import Markdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { Message } from './types';

// Initialize Gemini
const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<any>(null);

  // Initialize chat session on mount
  useEffect(() => {
    chatRef.current = genAI.chats.create({
      model: "gemini-3-flash-preview",
      config: {
        systemInstruction: "Eres el asistente oficial de Madre Nieve Sashiko (www.madrenieve.com.ar). Tu objetivo es informar sobre sus productos y servicios de enseñanza de Sashiko, tanto virtual como presencial. El logo de la marca es una cigüeña con forma de tijera. Responde de manera amable, profesional y concisa. Utiliza la información del sitio web proporcionado para responder preguntas sobre cursos, talleres, productos de bordado sashiko y modalidades de enseñanza.",
        tools: [{ urlContext: {} }]
      },
    });
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setError(null);

    try {
      if (!chatRef.current) {
        throw new Error("Chat session not initialized");
      }

      const response = await chatRef.current.sendMessage({ 
        message: `Basándote en la información de https://www.madrenieve.com.ar, responde a lo siguiente: ${userMessage.text}` 
      });
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text || "Sorry, I couldn't generate a response.",
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (err: any) {
      console.error("Chat error:", err);
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    chatRef.current = genAI.chats.create({
      model: "gemini-3-flash-preview",
      config: {
        systemInstruction: "Eres el asistente oficial de Madre Nieve Sashiko (www.madrenieve.com.ar). Tu objetivo es informar sobre sus productos y servicios de enseñanza de Sashiko, tanto virtual como presencial. El logo de la marca es una cigüeña con forma de tijera. Responde de manera amable, profesional y concisa. Utiliza la información del sitio web proporcionado para responder preguntas sobre cursos, talleres, productos de bordado sashiko y modalidades de enseñanza.",
        tools: [{ urlContext: {} }]
      },
    });
  };

  return (
    <div className="flex flex-col h-screen bg-[#f8f9fa] font-sans text-slate-900">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 bg-[#0a213a] text-white border-b border-white/10 shadow-lg z-10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
            <Sparkles className="text-white w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="font-mono text-xl font-bold tracking-tight leading-none">Madre Nieve</h1>
            <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.2em] mt-1 opacity-80">SASHIKO</p>
          </div>
        </div>
        
        <button 
          onClick={clearChat}
          className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200"
          title="Reiniciar Chat"
        >
          <Trash2 size={20} />
        </button>
      </header>

      {/* Messages Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        <div className="max-w-3xl mx-auto w-full">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-6">
              <div className="w-24 h-24 bg-[#0a213a] rounded-3xl shadow-xl flex items-center justify-center mb-2 border border-white/10">
                <Bot className="text-white w-12 h-12" />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-mono font-bold text-[#0a213a]">Madre Nieve Sashiko</h2>
                <p className="text-slate-500 max-w-sm mx-auto font-medium">
                  Bienvenido al asistente virtual. ¿En qué puedo ayudarte hoy? Consultame sobre bordado Sashiko, kits, cursos virtuales o clases presenciales.
                </p>
              </div>
            </div>
          )}

          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "flex w-full mb-6",
                  msg.role === 'user' ? "justify-end" : "justify-start"
                )}
              >
                <div className={cn(
                  "flex gap-3 max-w-[85%] md:max-w-[75%]",
                  msg.role === 'user' ? "flex-row-reverse" : "flex-row"
                )}>
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-1 shadow-sm",
                    msg.role === 'user' ? "bg-slate-800" : "bg-[#0a213a]"
                  )}>
                    {msg.role === 'user' ? <User size={16} className="text-white" /> : <Bot size={16} className="text-white" />}
                  </div>
                  
                  <div className={cn(
                    "px-4 py-3 rounded-2xl shadow-sm",
                    msg.role === 'user' 
                      ? "bg-white text-slate-800 rounded-tr-none border border-slate-100" 
                      : "bg-white text-slate-800 rounded-tl-none border border-slate-100"
                  )}>
                    <div className="prose prose-slate prose-sm max-w-none">
                      <Markdown>{msg.text}</Markdown>
                    </div>
                    <div className={cn(
                      "text-[10px] mt-2 opacity-40 font-medium uppercase tracking-tighter",
                      msg.role === 'user' ? "text-right" : "text-left"
                    )}>
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isLoading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start mb-6"
            >
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#0a213a] flex items-center justify-center shrink-0 shadow-sm">
                  <Bot size={16} className="text-white" />
                </div>
                <div className="bg-white border border-slate-100 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
                  <Loader2 className="w-4 h-4 text-[#0a213a] animate-spin" />
                  <span className="text-sm text-slate-400 font-medium italic">Madre Nieve está buscando información...</span>
                </div>
              </div>
            </motion.div>
          )}

          {error && (
            <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm mb-6 flex items-center gap-2">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              {error}
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <footer className="p-4 md:p-6 bg-white border-t border-slate-200">
        <form 
          onSubmit={handleSend}
          className="max-w-3xl mx-auto relative group"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            disabled={isLoading}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 pr-14 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-200 disabled:opacity-50 text-slate-800 placeholder:text-slate-400"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 bg-[#0a213a] text-white rounded-xl hover:bg-[#153250] disabled:bg-slate-200 disabled:text-slate-400 transition-all duration-200 shadow-lg shadow-blue-900/20 active:scale-95"
          >
            <Send size={20} />
          </button>
        </form>
        <p className="text-center text-[10px] text-slate-400 mt-4 font-medium uppercase tracking-widest">
          Powered by Google Gemini • AI can make mistakes
        </p>
      </footer>
    </div>
  );
}
