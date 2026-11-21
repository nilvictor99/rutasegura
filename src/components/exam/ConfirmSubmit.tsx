/**
 * ConfirmSubmit — Modal de confirmación antes de entregar el examen.
 * Usa el componente Modal reutilizable con z-index consistente.
 */
import { useExamStore } from '@/features/exam/store';
import { Button } from '@/components/ui/button';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/modal';
import { X } from 'lucide-react';

interface ConfirmSubmitProps {
  onConfirm: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export function ConfirmSubmit({ onConfirm, isOpen, onClose }: ConfirmSubmitProps) {
  const { examQuestions, answers, markedForReview } = useExamStore();

  const total = examQuestions.length;
  const answered = Array.from(answers.values()).filter((a) => a !== null).length;
  const blank = total - answered;
  const marked = markedForReview.size;

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalHeader title="Confirmar envío" />
      <ModalBody>
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <X size={24} strokeWidth={2} className="text-amber-600 dark:text-amber-400" />
            <div>
              <p className="text-sm text-muted-foreground font-medium">
                Has respondido <span className="font-bold">{answered}</span> de {total} preguntas.
                {blank > 0 && (
                  <span className="ml-2 text-amber-600 font-bold dark:text-amber-400">
                    {blank} en blanco
                  </span>
                )}
                {marked > 0 && (
                  <span className="ml-2 text-amber-600 font-bold">
                    {marked} marcadas para revisar
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>
      </ModalBody>
      <ModalFooter>
        <Button variant="outline" onClick={onClose} className="flex-1">
          Seguir respondiendo
        </Button>
        <Button onClick={onConfirm} className="flex-1">
          Sí, entregar examen
        </Button>
      </ModalFooter>
    </Modal>
  );
}
