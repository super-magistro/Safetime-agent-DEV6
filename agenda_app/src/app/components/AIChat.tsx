import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Sparkles } from "lucide-react";
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "./ui/card";

export function AIChat() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Bonjour ! Je suis votre assistant SafeTime. Comment puis-je vous aider ?" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  // Utilisation d'une div "ancre" pour le scroll au lieu d'une ref sur ScrollArea
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch("http://localhost:8001/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: input }),
      });
      const data = await response.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Erreur de connexion avec le serveur IA." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl h-[550px] flex flex-col shadow-lg border-blue-100 mx-auto">
      <CardHeader className="py-3 border-b bg-slate-50/50">
        <CardTitle className="text-sm font-medium flex items-center gap-2 text-blue-600">
          <Sparkles size={16} /> Assistant SafeTime
        </CardTitle>
      </CardHeader>

      <CardContent className="flex-1 p-4 overflow-hidden">
        <ScrollArea className="h-full pr-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-3 mb-4 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <Avatar className={`h-8 w-8 ${m.role === 'user' ? 'bg-blue-600' : 'bg-slate-200'}`}>
                <AvatarFallback className="text-[10px]">
                  {m.role === 'user' ? <User size={14} className="text-white" /> : <Bot size={14} />}
                </AvatarFallback>
              </Avatar>
              <div className={`p-3 rounded-2xl text-sm max-w-[80%] shadow-sm ${
                m.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white border text-slate-800 rounded-tl-none'
              }`}>
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-slate-400 text-xs italic ml-11">
              <Loader2 size={12} className="animate-spin" /> L'IA analyse votre agenda...
            </div>
          )}
          {/* Ancre pour le scroll */}
          <div ref={messagesEndRef} />
        </ScrollArea>
      </CardContent>

      <CardFooter className="p-3 border-t bg-white">
        <div className="flex w-full gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ex: Suis-je libre demain ?"
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <Button onClick={handleSend} disabled={loading} className="bg-blue-600">
            <Send size={18} />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
