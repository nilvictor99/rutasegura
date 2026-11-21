/**
 * SignLibrary — Biblioteca de señales de tránsito con diseño moderno.
 * Usa el componente Modal reutilizable para el detalle de cada señal.
 */
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Modal, ModalHeader, ModalBody } from '@/components/ui/modal';

const FILTER_OPTIONS: string[] = ['all', 'R', 'P', 'I'];

const SIGNS: {
  code: string;
  family: 'R' | 'P' | 'I';
  name: string;
  meaning: string;
  color: string;
}[] = [
  {
    code: 'R-1',
    family: 'R',
    name: 'Alto obligatorio',
    meaning: 'Detener el vehículo completamente antes de la línea de pare.',
    color: 'red',
  },
  {
    code: 'R-2',
    family: 'R',
    name: 'Ceda el paso',
    meaning: 'Ceder el paso a los vehículos de la vía preferente.',
    color: 'red',
  },
  {
    code: 'R-3',
    family: 'R',
    name: 'Prohibido girar a la izquierda',
    meaning: 'Está prohibido girar a la izquierda en este tramo.',
    color: 'red',
  },
  {
    code: 'R-4',
    family: 'R',
    name: 'Prohibido girar a la derecha',
    meaning: 'Está prohibido girar a la derecha en este tramo.',
    color: 'red',
  },
  {
    code: 'R-5',
    family: 'R',
    name: 'Prohibido girar en U',
    meaning: 'Está prohibido hacer cambio de sentido.',
    color: 'red',
  },
  {
    code: 'P-1',
    family: 'P',
    name: 'Curva peligrosa a la derecha',
    meaning: 'Se aproxima una curva cerrada a la derecha.',
    color: 'amber',
  },
  {
    code: 'P-2',
    family: 'P',
    name: 'Curva peligrosa a la izquierda',
    meaning: 'Se aproxima una curva cerrada a la izquierda.',
    color: 'amber',
  },
  {
    code: 'P-3',
    family: 'P',
    name: 'Doble curva',
    meaning: 'Se aproximan dos curvas seguidas.',
    color: 'amber',
  },
  {
    code: 'P-4',
    family: 'P',
    name: 'Puente estrecho',
    meaning: 'El ancho de la calzada se reduce adelante.',
    color: 'amber',
  },
  {
    code: 'P-5',
    family: 'P',
    name: 'Cruce de ferrocarril',
    meaning: 'Se aproxima un cruce con vías de tren.',
    color: 'amber',
  },
  {
    code: 'I-1',
    family: 'I',
    name: 'Estacionamiento',
    meaning: 'Área designada para estacionar vehículos.',
    color: 'blue',
  },
  {
    code: 'I-2',
    family: 'I',
    name: 'Hospital',
    meaning: 'Se aproxima un centro médico u hospital.',
    color: 'blue',
  },
  {
    code: 'I-3',
    family: 'I',
    name: 'Teléfono',
    meaning: 'Hay servicio telefónico disponible.',
    color: 'blue',
  },
  {
    code: 'I-4',
    family: 'I',
    name: 'Gasolinera',
    meaning: 'Hay una estación de servicio cercana.',
    color: 'blue',
  },
  {
    code: 'I-5',
    family: 'I',
    name: 'Campamento',
    meaning: 'Área autorizada para acampar.',
    color: 'blue',
  },
];

function filterLabel(option: string): string {
  return option === 'all' ? 'Todas' : 'Familia ' + option;
}

function signBadgeClass(color: string): string {
  if (color === 'red') return 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400';
  if (color === 'amber')
    return 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400';
  return 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400';
}

export function SignLibrary() {
  const [filter, setFilter] = useState<string>('all');
  const [selected, setSelected] = useState<(typeof SIGNS)[number] | null>(null);

  const filtered = filter === 'all' ? SIGNS : SIGNS.filter((s) => s.family === filter);

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="mb-1 text-2xl font-semibold tracking-tight text-foreground">
            Biblioteca de señales
          </h1>
          <p className="text-muted-foreground">
            Consulta el significado de las señales de tránsito más comunes.
          </p>
        </div>
        <div className="flex gap-2">
          {FILTER_OPTIONS.map((f) => (
            <Button
              key={f}
              variant={filter === f ? 'default' : 'outline'}
              onClick={() => setFilter(f)}
            >
              {filterLabel(f)}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((sign) => (
          <Card
            key={sign.code}
            onClick={() => setSelected(sign)}
            className="cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elev-lg"
          >
            <div
              className={`mb-4 grid size-16 place-items-center rounded-2xl shadow-sm ${signBadgeClass(sign.color)}`}
            >
              {sign.code}
            </div>
            <h3 className="mb-1 font-heading text-base font-medium tracking-tight text-foreground">
              {sign.name}
            </h3>
            <p className="text-sm text-muted-foreground">{sign.meaning}</p>
          </Card>
        ))}
      </div>

      {selected && (
        <Modal isOpen={true} onClose={() => setSelected(null)}>
          <ModalHeader title={selected.name} />
          <ModalBody>
            <div className="flex flex-col gap-4">
              <div
                className={`mb-4 grid size-16 place-items-center rounded-2xl shadow-sm ${signBadgeClass(selected.color)}`}
              >
                {selected.code}
              </div>
              <p className="text-muted-foreground text-lg leading-relaxed">{selected.meaning}</p>
            </div>
          </ModalBody>
        </Modal>
      )}
    </div>
  );
}
