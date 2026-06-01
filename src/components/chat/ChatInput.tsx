'use client';

import { Mic, Send, Square } from 'lucide-react';
import { useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useVoiceInput } from '@/hooks/useVoiceInput';
import { cx } from '@/lib/utils';

interface ChatInputProps {
  input: string;
  setInput: (value: string) => void;
  isLoading: boolean;
  onSubmit: () => void;
}

export function ChatInput({ input, setInput, isLoading, onSubmit }: ChatInputProps) {
  const { isListening, transcript, startListening, stopListening, isSupported, error, clearTranscript } = useVoiceInput();

  useEffect(() => {
    if (transcript) {
      setInput(transcript);
      clearTranscript();
    }
  }, [clearTranscript, setInput, transcript]);

  return (
    <div className="border-t border-slate-200 bg-white p-4">
      <div className="flex gap-3">
        <Input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="यहाँ प्रश्न लेख्नुहोस्..."
          className="flex-1"
        />
        <button
          type="button"
          onClick={isListening ? stopListening : startListening}
          className={cx(
            'inline-flex h-11 w-11 items-center justify-center rounded-lg border transition-colors',
            isListening ? 'border-red-500 bg-red-50 text-red-600 animate-pulse' : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
          )}
          aria-label="Voice input"
          disabled={!isSupported}
        >
          {isListening ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </button>
        <Button onClick={onSubmit} disabled={isLoading || !input.trim()}>
          <Send className="h-4 w-4" />
        </Button>
      </div>
      {error ? <p className="mt-2 text-xs text-red-600">{error}</p> : null}
    </div>
  );
}