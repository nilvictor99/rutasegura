/**
 * App — Componente principal de RutaSegura.
 * Simulador de evaluación de conocimientos para licencia de conducir Clase A – Categoría I (MTC Perú).
 * Diseño moderno con tema claro/oscuro/sistema.
 */
import { useState } from 'react';
import bank from '@/data/bank.v1.json';
import trapBank from '@/data/traps.v1.json';
import { ModeSelector } from '@/components/exam/ModeSelector';
import { ExamScreen } from '@/components/exam/ExamScreen';
import { ConfirmSubmit } from '@/components/exam/ConfirmSubmit';
import { ResultsScreen } from '@/components/exam/ResultsScreen';
import { Dashboard } from '@/features/dashboard/Dashboard';
import { SignLibrary } from '@/features/library/SignLibrary';
import { ThemeProvider } from '@/components/ui/theme-provider';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { SettingsModal } from '@/features/settings/SettingsModal';
import { useExamStore } from '@/features/exam/store';
import type { Question } from '@/data/schema';
import { ArrowRight, CarFront, PlayCircle, Settings } from 'lucide-react';

const BANK_SIZE = Object.keys(bank).length;

export default function App() {
  const [view, setView] = useState<
    'inicio' | 'modo' | 'examen' | 'resultados' | 'dashboard' | 'library'
  >('inicio');

  const [showConfirm, setShowConfirm] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const { attempt, examQuestions, finishExam, reset } = useExamStore();

  const hasResumableExam =
    attempt !== null && !attempt.finishedAt && examQuestions.length > 0 && view === 'inicio';

  const highlights = [
    { value: String(BANK_SIZE), label: 'preguntas del balotario oficial' },
    { value: '10–40 min', label: 'tiempo configurable' },
    { value: '35/40', label: 'para aprobar el modo oficial' },
  ];

  return (
    <ThemeProvider>
      <div className="flex min-h-screen flex-col bg-background text-foreground transition-colors">
        <header className="sticky top-0 z-20 bg-background/80 px-4 py-3 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm">
                <CarFront size={17} />
              </span>
              <span className="text-base font-semibold tracking-tight text-foreground">
                RutaSegura
              </span>
              <span className="hidden rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground sm:inline">
                MTC Perú
              </span>
            </div>
            <div className="flex items-center gap-1">
              {view !== 'inicio' && (
                <Button
                  variant="ghost"
                  className="text-sm text-muted-foreground"
                  onClick={() => setView('inicio')}
                >
                  ← Inicio
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowSettings(true)}
                aria-label="Ajustes"
                title="Ajustes"
                className="text-muted-foreground hover:text-foreground"
              >
                <Settings size={18} />
              </Button>
              <ThemeToggle />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 py-8">
          {view === 'inicio' && (
            <div className="mx-auto max-w-3xl py-10 text-center">
              <span className="inline-flex items-center rounded-full bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-elev">
                Clase A · Categoría I
              </span>
              <h1 className="mt-6 text-balance text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
                Simulador de Licencia de Conducir
              </h1>
              <p className="mx-auto mt-4 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground">
                Simulacros cronometrados, práctica por tema, modo trampa y repaso de errores con el
                balotario oficial del MTC.
              </p>
              {hasResumableExam && (
                <div className="mx-auto mt-8 flex max-w-xl flex-col items-center justify-between gap-3 rounded-2xl bg-primary/10 p-4 text-left sm:flex-row">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Tienes un examen en curso
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {examQuestions.length} preguntas · continúa donde lo dejaste
                    </p>
                  </div>
                  <Button size="sm" onClick={() => setView('examen')}>
                    <PlayCircle size={16} data-icon="inline-start" />
                    Continuar
                  </Button>
                </div>
              )}
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button size="lg" onClick={() => setView('modo')} className="px-6">
                  Empezar a estudiar
                  <ArrowRight size={16} data-icon="inline-end" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => setView('dashboard')}
                  className="px-6"
                >
                  Ver dashboard
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => setView('library')}
                  className="px-6"
                >
                  Biblioteca de señales
                </Button>
              </div>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                {highlights.map(({ value, label }) => (
                  <span
                    key={label}
                    className="rounded-full bg-card px-3 py-1.5 text-xs text-muted-foreground shadow-elev"
                  >
                    <span className="font-semibold text-foreground">{value}</span> {label}
                  </span>
                ))}
              </div>
              <p className="mt-8 text-xs text-muted-foreground">
                Herramienta de estudio independiente. No es una aplicación oficial del MTC.
              </p>
            </div>
          )}

          {view === 'modo' && (
            <ModeSelector
              bank={Object.values(bank) as unknown as Question[]}
              trapBank={Object.values(trapBank) as unknown as Question[]}
              onStart={() => setView('examen')}
            />
          )}

          {view === 'examen' && (
            <ExamScreen
              onFinish={() => setShowConfirm(true)}
              onTimeUp={() => {
                setShowConfirm(false);
                setView('resultados');
              }}
            />
          )}

          {view === 'resultados' && (
            <ResultsScreen
              onBack={() => {
                reset();
                setView('inicio');
              }}
              onRestart={() => {
                reset();
                setView('modo');
              }}
            />
          )}

          {view === 'dashboard' && <Dashboard />}

          {view === 'library' && <SignLibrary />}

          {showConfirm && (
            <ConfirmSubmit
              isOpen={showConfirm}
              onConfirm={() => {
                void finishExam().finally(() => {
                  setShowConfirm(false);
                  setView('resultados');
                });
              }}
              onClose={() => setShowConfirm(false)}
            />
          )}
        </main>

        {showSettings && (
          <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />
        )}

        <footer className="bg-muted/40 px-4 py-8 text-center text-xs text-muted-foreground">
          Herramienta de estudio independiente. No es una aplicación oficial del MTC ni garantiza la
          aprobación.
        </footer>
      </div>
    </ThemeProvider>
  );
}
