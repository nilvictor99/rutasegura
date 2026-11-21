/**
 * Dashboard — Analítica del simulador de examen.
 * KPIs, gráficos y estadísticas con diseño moderno y tema claro/oscuro.
 */
import { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import { CheckCheck, BarChart2, Star, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import { useExamStore } from '@/features/exam/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Attempt, QuestionStats } from '@/data/schema';

export function Dashboard() {
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [stats, setStats] = useState<QuestionStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const store = useExamStore.getState();
    let mounted = true;
    const load = async () => {
      const a = await store.loadAttempts();
      const s = await store.loadQuestionStats();
      if (mounted) {
        setAttempts(a);
        setStats(s);
        setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <p className="text-muted-foreground">Cargando analíticas…</p>
      </div>
    );
  }

  const totalAttempts = attempts.length;
  const avgScore =
    attempts.length > 0
      ? Math.round(attempts.reduce((sum, a) => sum + a.scorePct, 0) / attempts.length)
      : 0;
  const bestScore = attempts.length > 0 ? Math.max(...attempts.map((a) => a.scorePct)) : 0;
  const passRate =
    attempts.length > 0
      ? Math.round((attempts.filter((a) => a.passed).length / attempts.length) * 100)
      : 0;

  const evolution = attempts
    .slice()
    .reverse()
    .slice(-10)
    .map((a, i) => ({ name: 'Intento ' + (i + 1), score: a.scorePct }));

  const topicAccuracy = stats.map((s) => ({
    name: s.topic || 'General',
    correct: s.seen - s.wrong,
    wrong: s.wrong,
  }));

  const topFailed = [...stats].sort((a, b) => b.wrong - a.wrong).slice(0, 10);

  const familyData = [
    { name: 'Reglamentarias (R)', value: 0 },
    { name: 'Preventivas (P)', value: 0 },
    { name: 'Informativas (I)', value: 0 },
  ];
  stats.forEach((s) => {
    const topic = (s.topic || '').toLowerCase();
    if (topic.includes('senales_reglamentarias')) familyData[0].value += s.wrong;
    else if (topic.includes('senales_preventivas')) familyData[1].value += s.wrong;
    else if (topic.includes('senales_informativas')) familyData[2].value += s.wrong;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4 mb-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">
            Tu progreso de estudio y desempeño en el simulador
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Simulacros realizados"
          value={totalAttempts}
          icon={<Users size={20} />}
          trend="+12%"
        />
        <KPICard
          title="Promedio general"
          value={avgScore + '%'}
          icon={<BarChart2 size={20} />}
          trend="Esta semana"
        />
        <KPICard title="Mejor puntaje" value={bestScore + '%'} icon={<Star size={20} />} />
        <KPICard
          title="Tasa de aprobación"
          value={passRate + '%'}
          icon={<CheckCheck size={20} />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Evolución de puntaje</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={evolution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="var(--primary)"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Precisión por tema</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topicAccuracy}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="correct" fill="#22c55e" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="wrong" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Top 10 preguntas más falladas</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border/70">
                    <th className="px-4 py-3 text-muted-foreground font-medium">Pregunta</th>
                    <th className="px-4 py-3 text-muted-foreground font-medium">Veces vista</th>
                    <th className="px-4 py-3 text-muted-foreground font-medium">Veces fallada</th>
                    <th className="px-4 py-3 text-muted-foreground font-medium">Tasa de error</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {topFailed.map((s, i) => {
                    const rate = s.seen > 0 ? Math.round((s.wrong / s.seen) * 100) : 0;
                    return (
                      <tr key={i}>
                        <td className="px-4 py-3 font-medium text-foreground">#{s.questionId}</td>
                        <td className="px-4 py-3 text-muted-foreground">{s.seen}</td>
                        <td className="px-4 py-3 text-red-600 font-bold dark:text-red-400">
                          {s.wrong}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{rate}%</td>
                      </tr>
                    );
                  })}
                  {topFailed.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-4 py-6 text-center text-muted-foreground">
                        No hay datos aún
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Errores por familia de señal</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {familyData.map((item) => (
                <div key={item.name} className="flex items-center gap-3">
                  <span className="w-20 text-sm text-muted-foreground">{item.name}</span>
                  <div className="flex-1 bg-muted rounded-full h-2">
                    <div
                      className="h-3 rounded-full bg-amber-500 transition-all duration-500"
                      style={{
                        width: `${Math.min((item.value / 10) * 100, 100)}%`,
                      }}
                    ></div>
                  </div>
                  <span className="w-8 text-right text-sm font-mono text-foreground">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function KPICard({
  title,
  value,
  trend,
  icon,
}: {
  title: string;
  value: string | number;
  trend?: string;
  icon: ReactNode;
}) {
  return (
    <Card className="transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elev-lg">
      <CardContent className="p-5">
        <div className="mb-2 flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-xl bg-muted text-foreground">
            {icon}
          </span>
          <span className="text-2xl font-semibold tracking-tight text-foreground">{value}</span>
        </div>
        <p className="text-xs text-muted-foreground">{title}</p>
        {trend && (
          <p className="text-xs font-semibold text-green-600 dark:text-green-400">{trend}</p>
        )}
      </CardContent>
    </Card>
  );
}
