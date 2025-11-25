'use client';
import { useEffect, useState } from 'react';
import { TimerIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';

type TimerProps = {
  duration: number;
  isRunning: boolean;
  onTimeUp: () => void;
};

export function Timer({ duration, isRunning, onTimeUp }: TimerProps) {
  const [timeLeft, setTimeLeft] = useState(duration);

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    if (timeLeft <= 0) {
      onTimeUp();
      return;
    }

    const intervalId = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(intervalId);
  }, [timeLeft, isRunning, onTimeUp, duration]);

  useEffect(() => {
      if(!isRunning) {
          setTimeLeft(duration);
      }
  }, [isRunning, duration])

  const progress = (timeLeft / duration) * 100;

  return (
    <Card className="relative flex h-24 w-24 flex-col items-center justify-center rounded-full border-4 border-primary/20 shadow-lg">
      <div
        className="absolute inset-0 rounded-full border-4 border-primary transition-all duration-1000 ease-linear"
        style={{
          clipPath: `inset(0 ${100 - progress}% 0 0)`,
        }}
      />
      <TimerIcon className="h-6 w-6 text-primary" />
      <span className="font-headline text-3xl font-bold text-primary">
        {timeLeft}
      </span>
    </Card>
  );
}
