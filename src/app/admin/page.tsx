'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { TobaccoLeafIcon } from '@/components/icons/tobacco-leaf-icon';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { PlayerResult } from '@/lib/types';
import { Loader2 } from 'lucide-react';

export default function AdminPage() {
  const router = useRouter();
  const { user, loading: userLoading, signOut } = useUser();
  const firestore = useFirestore();
  
  const resultsQuery = useMemo(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'results'), orderBy('timestamp', 'desc'))
  }, [firestore]);

  const { data: results, loading: resultsLoading } = useCollection<PlayerResult>(resultsQuery);


  useEffect(() => {
    if (!userLoading && !user) {
      router.replace('/login');
    }
  }, [user, userLoading, router]);
  
  const handleLogout = async () => {
    await signOut();
    router.push('/login');
  };

  if (userLoading || !user) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="mt-4 text-muted-foreground">Cargando...</p>
        </div>
    );
  }

  return (
    <main className="container mx-auto flex min-h-screen flex-col items-center p-4 pt-8 md:p-8">
      <header className="mb-8 flex w-full max-w-4xl flex-col items-center text-center">
        <div className="flex w-full items-center justify-between">
            <div className="w-16"></div>
            <div className="flex flex-col items-center">
                <TobaccoLeafIcon className="h-16 w-16 text-primary" />
                <h1 className="mt-4 font-headline text-4xl font-bold md:text-5xl">
                    Panel de Administración
                </h1>
            </div>
            <Button variant="outline" onClick={handleLogout}>
                Cerrar Sesión
            </Button>
        </div>
        <p className="mt-2 text-lg text-muted-foreground">Resultados de los participantes.</p>
      </header>

      <div className="w-full max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle>Tabla de Posiciones</CardTitle>
          </CardHeader>
          <CardContent>
            {resultsLoading ? (
                 <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                 </div>
            ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40%]">Nombre y Apellido</TableHead>
                  <TableHead className="text-center">Respuestas Correctas</TableHead>
                  <TableHead className="text-center">Respuestas Incorrectas</TableHead>
                  <TableHead className="text-right">Fecha</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {results && results.length > 0 ? (
                  results.map((result, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{result.name}</TableCell>
                      <TableCell className="text-center text-success font-bold">{result.correct}</TableCell>
                      <TableCell className="text-center text-destructive font-bold">{result.incorrect}</TableCell>
                      <TableCell className="text-right text-muted-foreground">{new Date(result.timestamp).toLocaleString()}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center">
                      Aún no hay resultados.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
