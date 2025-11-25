'use client';

import { useState, useTransition, useEffect } from 'react';
import { validateFeaturesAction, type ValidateTobaccoBoxFeaturesOutput } from '@/app/actions';
import { TobaccoLeafIcon } from '@/components/icons/tobacco-leaf-icon';
import { Timer } from '@/components/game/timer';
import { FeatureForm } from '@/components/game/feature-form';
import { ResultsDisplay } from '@/components/game/results-display';
import { RegistrationForm } from '@/components/game/registration-form';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { useToast } from "@/hooks/use-toast"
import type { PlayerResult } from '@/lib/types';
import { useFirestore } from '@/firebase';
import { addDoc, collection } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';


type GameState = 'idle' | 'registering' | 'playing' | 'validating' | 'finished' | 'already_played';

const GAME_DURATION = 60;

export default function Home() {
  const [gameState, setGameState] = useState<GameState>('idle');
  const [results, setResults] = useState<ValidateTobaccoBoxFeaturesOutput | null>(null);
  const [isPending, startTransition] = useTransition();
  const [playerName, setPlayerName] = useState('');
  const { toast } = useToast();
  const firestore = useFirestore();

  useEffect(() => {
    const hasPlayed = localStorage.getItem('hasPlayed');
    if (hasPlayed === 'true') {
      setGameState('already_played');
    }
  }, []);

  const handleStartRegistration = () => {
    setGameState('registering');
  };

  const handleRegister = (name: string, lastName: string) => {
    setPlayerName(`${name} ${lastName}`);
    localStorage.setItem('hasPlayed', 'true');
    setGameState('playing');
    setResults(null);
  };

  const handleTimeUp = () => {
    const form = document.querySelector('form');
    if (form) {
        form.requestSubmit();
    }
  };

  const handleValidate = (features: string[]) => {
    setGameState('validating');
    startTransition(async () => {
      const validationResults = await validateFeaturesAction(features);
      setResults(validationResults);

      if (firestore) {
        const newResult: PlayerResult = {
          name: playerName,
          correct: validationResults.correctFeatures.length,
          incorrect: validationResults.incorrectFeatures.length,
          timestamp: new Date().toISOString(),
        };
        const resultsCollection = collection(firestore, 'results');
        addDoc(resultsCollection, newResult)
          .then(() => {
            setGameState('finished');
          })
          .catch(async (serverError) => {
            const permissionError = new FirestorePermissionError({
              path: resultsCollection.path,
              operation: 'create',
              requestResourceData: newResult,
            });
            errorEmitter.emit('permission-error', permissionError);
            // Optionally reset state or show a user-friendly message
            toast({
              variant: "destructive",
              title: "Error de Guardado",
              description: "No se pudieron guardar los resultados debido a un problema de permisos.",
            });
            setGameState('playing'); // Revert to a safe state
          });
      } else {
          toast({
            variant: "destructive",
            title: "Error de Configuración",
            description: "Firestore no está inicializado. No se pueden guardar los resultados.",
          });
          setGameState('playing');
      }
    });
  };

  const handlePlayAgain = () => {
    setGameState('already_played');
  };

  return (
      <main className="container mx-auto flex min-h-screen flex-col items-center justify-center p-4 md:p-8">
        <header className="mb-8 flex flex-col items-center text-center">
          <TobaccoLeafIcon className="h-16 w-16 text-primary" />
          <h1 className="mt-4 font-headline text-4xl font-bold md:text-6xl">
            QWeek Producto de Excelencia
          </h1>
          <p className="mt-2 max-w-2xl text-lg text-muted-foreground">
            ¡Demuestra tu conocimiento de calidad! Tienes {GAME_DURATION} segundos para listar 15 características de una caja de lámina de tabaco perfecta.
            <br/>
            (Ejemplo: humedad, etc.)
          </p>
        </header>

        <div className="flex w-full max-w-4xl flex-grow items-center justify-center">
          {gameState === 'idle' && (
            <div className="flex h-full flex-col items-center justify-center">
              <Button size="lg" onClick={handleStartRegistration} className="animate-in fade-in zoom-in-95">
                Comenzar el Desafío
              </Button>
            </div>
          )}

          {gameState === 'registering' && (
              <RegistrationForm onSubmit={handleRegister} />
          )}

          {gameState === 'already_played' && (
            <div className="text-center">
                <h2 className="font-headline text-3xl">Gracias por participar</h2>
                <p className="mt-2 text-muted-foreground">Ya has completado el desafío.</p>
            </div>
          )}

          {gameState === 'playing' && (
            <div className="flex h-full w-full flex-col items-center gap-6 animate-in fade-in zoom-in-95">
              <Timer duration={GAME_DURATION} isRunning={true} onTimeUp={handleTimeUp} />
              <div className="h-[50vh] w-full">
                <FeatureForm onSubmit={handleValidate} isSubmitting={isPending} />
              </div>
            </div>
          )}
          
          {gameState === 'validating' && (
              <div className="flex h-full flex-col items-center justify-center gap-4">
                  <Loader2 className="h-12 w-12 animate-spin text-primary" />
                  <p className="text-xl text-muted-foreground">Validando respuestas...</p>
              </div>
          )}

          {gameState === 'finished' && results && (
            <div className="flex h-full w-full flex-col items-center justify-center">
              <ResultsDisplay results={results} onPlayAgain={handlePlayAgain} playerName={playerName} />
            </div>
          )}
        </div>
      </main>
  );
}
