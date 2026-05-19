import { MessageSquarePlus, Sparkles, Zap, BookOpen } from "lucide-react";

interface WelcomeScreenProps {
  onSuggestionClick: (text: string) => void;
}

const suggestions = [
  {
    icon: Sparkles,
    title: "Menjelaskan sebuah konsep",
    text: "Jelaskan komputasi kuantum dalam istilah sederhana.",
  },
  {
    icon: Zap,
    title: "Bantu saya menulis",
    text: " Tulis surela profesional untuk meminta pertemuan",
  },
  {
    icon: BookOpen,
    title: "Ringkas teks",
    text: "Ringkas ide-ide penting dari pembelajaran mesin",
  },
  {
    icon: MessageSquarePlus,
    title: "Brainstorm ide-ide",
    text: "Brainstorm nama-nama yang kreatif untuk startup saya",
  },
];

export function WelcomeScreen({ onSuggestionClick }: WelcomeScreenProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 animate-fade-in">
      <div className="max-w-2xl w-full text-center">
        {/* Logo */}
        <div className="mb-6">
          <img src="/images/logo.png" alt="ChatFTV" className="w-16 h-16 rounded-2xl mx-auto mb-4 shadow-[0_0_30px_hsl(263_70%_58%/0.3)]" />
          <h1 className="text-2xl font-semibold text-foreground mb-2">
            Welcome to ChatFTV
          </h1>
          <p className="text-muted-foreground text-sm">
            Your AI assistant powered by Qwen3.6-Plus. Start a conversation or try a suggestion below.
          </p>
        </div>

        {/* Suggestions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-8">
          {suggestions.map((s) => (
            <button
              key={s.title}
              onClick={() => onSuggestionClick(s.text)}
              className="flex items-start gap-3 p-4 rounded-xl border border-border bg-card hover:bg-secondary/50 hover:border-primary/30 transition-all duration-200 text-left group"
            >
              <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                <s.icon className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{s.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{s.text}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
