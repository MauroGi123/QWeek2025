'use client';

import type { ValidateTobaccoBoxFeaturesOutput } from '@/app/actions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, HelpCircle, RotateCw } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

type ResultsDisplayProps = {
  results: ValidateTobaccoBoxFeaturesOutput;
  onPlayAgain: () => void;
  playerName: string;
};

const ResultSection = ({ title, icon, items, variant }: { title: string, icon: React.ReactNode, items: string[], variant: 'default' | 'destructive' | 'secondary' }) => (
  <Card className="flex flex-col">
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="flex items-center gap-2 font-headline text-lg font-medium">
        {icon}
        {title}
      </CardTitle>
      <Badge variant={variant} className="text-lg">{items.length}</Badge>
    </CardHeader>
    <CardContent className="flex-grow">
      {items.length > 0 ? (
        <ScrollArea className="h-40">
          <ul className="space-y-2 pr-4">
            {items.map((item, index) => (
              <li key={index} className="rounded-md border bg-background p-2 text-sm">{item}</li>
            ))}
          </ul>
        </ScrollArea>
      ) : (
        <div className="flex h-40 items-center justify-center text-muted-foreground">
          <p>Ninguna</p>
        </div>
      )}
    </CardContent>
  </Card>
);

export function ResultsDisplay({ results, onPlayAgain, playerName }: ResultsDisplayProps) {
  return (
    <div className="flex w-full max-w-5xl flex-col items-center gap-8 animate-in fade-in zoom-in-95 duration-500">
      <div className="text-center">
        <h2 className="font-headline text-4xl md:text-5xl">Resultados de {playerName}</h2>
        <p className="mt-2 text-lg text-muted-foreground">¡Veamos cómo te fue!</p>
      </div>
      <div className="grid w-full gap-6 md:grid-cols-3">
        <ResultSection title="Correctas" icon={<CheckCircle className="text-success" />} items={results.correctFeatures} variant="default" />
        <ResultSection title="Incorrectas" icon={<XCircle className="text-destructive" />} items={results.incorrectFeatures} variant="destructive" />
        <ResultSection title="Faltantes" icon={<HelpCircle className="text-warning" />} items={results.missingFeatures} variant="secondary" />
      </div>
      <div className="text-center">
        <Button onClick={onPlayAgain} size="lg">
            <RotateCw className="mr-2 h-5 w-5" />
            Jugar de Nuevo
        </Button>
        <p className="mt-4 text-sm text-muted-foreground">
            Si detectas algún error en la validación, por favor comunícate con el sector.
        </p>
      </div>
    </div>
  );
}
