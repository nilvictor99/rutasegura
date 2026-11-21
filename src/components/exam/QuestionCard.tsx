/**
 * QuestionCard — Muestra el enunciado de la pregunta, sus opciones (usando
 * QuestionOption reutilizable), imagen opcional y botón de marcar.
 * Diseño moderno con iconos de Lucide y tema claro/oscuro.
 */
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Question } from '@/data/schema';
import type { Answer } from '@/lib/exam-validator';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { QuestionOption } from './QuestionOption';
import { Star } from 'lucide-react';

interface QuestionCardProps {
  question: Question;
  selected: Answer | null;
  onSelect: (option: 'a' | 'b' | 'c' | 'd') => void;
  onMark: () => void;
  marked: boolean;
  showFeedback: boolean;
}

export function QuestionCard({
  question,
  selected,
  onSelect,
  onMark,
  marked,
  showFeedback,
}: QuestionCardProps) {
  const [imageZoom, setImageZoom] = useState(false);

  const isCorrect = (optId: string) => optId === question.correct;
  const isSelected = (optId: string) => selected === optId;

  const getOptionStatus = (optId: string): 'default' | 'selected' | 'correct' | 'incorrect' => {
    if (!showFeedback) {
      return isSelected(optId) ? 'selected' : 'default';
    }
    if (isCorrect(optId)) return 'correct';
    if (isSelected(optId)) return 'incorrect';
    return 'default';
  };

  return (
    <Card className="exam-card">
      <CardHeader className="pb-6">
        <div className="flex justify-between items-start mb-4">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Pregunta {question.id}
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={onMark}
            title={marked ? 'Desmarcar para revisar' : 'Marcar para revisar'}
            aria-label={marked ? 'Desmarcar para revisar' : 'Marcar para revisar'}
            className={marked ? 'text-amber-600' : 'text-muted-foreground'}
          >
            {marked ? (
              <Star size={20} fill="#f59e0b" strokeWidth={2} />
            ) : (
              <Star size={20} strokeWidth={2} />
            )}
          </Button>
        </div>
        <h2 className="text-pretty text-lg font-medium leading-relaxed tracking-tight text-foreground">
          {question.statement}
        </h2>
      </CardHeader>

      <CardContent className="pt-0">
        {question.images?.some((img) => img.role === 'statement') && (
          <div className="my-6 flex justify-center">
            <button
              onClick={() => setImageZoom(!imageZoom)}
              className="inline-block transition-transform duration-300 hover:scale-105"
              aria-label={imageZoom ? 'Reducir imagen' : 'Ampliar imagen'}
            >
              <img
                src={question.images.find((i) => i.role === 'statement')!.src}
                alt={question.images.find((i) => i.role === 'statement')!.alt}
                className="max-h-48 cursor-pointer rounded-xl object-cover shadow-elev"
                loading="lazy"
              />
            </button>
          </div>
        )}

        <AnimatePresence mode="wait">
          {question.options.map((opt) => (
            <motion.div
              key={opt.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-4"
            >
              <QuestionOption
                id={opt.id}
                text={opt.text}
                status={getOptionStatus(opt.id)}
                isCorrect={isCorrect(opt.id)}
                onSelect={onSelect}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
