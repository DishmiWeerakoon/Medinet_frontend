import { useState, useRef, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, Bot, User, MessageCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
const API_URL = import.meta.env.VITE_CHATBOT_API_URL;

interface Message {
  id: string;
  text: string;
  sender: "user" | "bot";
  time: string;
}

const getDefaultMessage = (): Message[] => [
  {
    id: "1",
    text: "Hello! I'm your MediNet health assistant. How can I help you today?",
    sender: "bot",
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  },
];

export default function ChatbotPage() {
  const { user, loading: authLoading } = useAuth();

  const [messages, setMessages] = useState<Message[]>(getDefaultMessage());
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const storageKey = user ? `chatMessages_${user.id}` : "chatMessages_guest";

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (authLoading) return;

    const savedMessages = sessionStorage.getItem(storageKey);

    if (savedMessages) {
      setMessages(JSON.parse(savedMessages));
    } else {
      setMessages(getDefaultMessage());
    }
  }, [storageKey, authLoading]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (authLoading) return;

    sessionStorage.setItem(storageKey, JSON.stringify(messages));
  }, [messages, storageKey, authLoading]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userText = input.trim();
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const userMsg: Message = {
      id: crypto.randomUUID(),
      text: userText,
      sender: "user",
      time: now,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      //const response = await fetch("http://127.0.0.1:8080/chat", {
      const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: userText }),
      });

      const data = await response.json();

      const botMsg: Message = {
        id: crypto.randomUUID(),
        text: data.reply || "Sorry, I could not generate a response.",
        sender: "bot",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (error) {
      const errorMsg: Message = {
        id: crypto.randomUUID(),
        text: "Sorry, I couldn't connect to the chatbot right now.",
        sender: "bot",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto h-[calc(100vh-8rem)] flex flex-col animate-fade-in">
        <div className="mb-4">
          <h1 className="text-2xl font-display font-bold flex items-center gap-2">
            <MessageCircle className="h-6 w-6 text-primary" />
            Health Assistant
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Ask me anything about your health
          </p>
        </div>

        <Card className="flex-1 flex flex-col shadow-card border-border/50 overflow-hidden">
          <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-end gap-2 ${
                  msg.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.sender === "bot" && (
                  <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center flex-shrink-0">
                    <Bot className="h-4 w-4 text-primary-foreground" />
                  </div>
                )}

                <div
                  className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${
                    msg.sender === "user"
                      ? "gradient-primary text-primary-foreground rounded-br-md"
                      : "bg-muted text-foreground rounded-bl-md"
                  }`}
                >
                  <p>{msg.text}</p>
                  <p
                    className={`text-[10px] mt-1 ${
                      msg.sender === "user"
                        ? "text-primary-foreground/70"
                        : "text-muted-foreground"
                    }`}
                  >
                    {msg.time}
                  </p>
                </div>

                {msg.sender === "user" && (
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                    <User className="h-4 w-4 text-secondary-foreground" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-end gap-2 justify-start">
                <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center flex-shrink-0">
                  <Bot className="h-4 w-4 text-primary-foreground" />
                </div>
                <div className="max-w-[75%] px-4 py-2.5 rounded-2xl text-sm bg-muted text-foreground rounded-bl-md">
                  <p>Typing...</p>
                </div>
              </div>
            )}

            <div ref={endRef} />
          </CardContent>

          <div className="p-4 border-t bg-card">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex gap-2"
            >
              <Input
                placeholder="Type your health question..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1"
                disabled={loading || authLoading}
              />
              <Button
                type="submit"
                className="gradient-primary border-0 text-primary-foreground px-4"
                disabled={loading || authLoading}
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}