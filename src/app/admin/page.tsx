'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import * as XLSX from 'xlsx';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { TobaccoLeafIcon } from '@/components/icons/tobacco-leaf-icon';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy, doc, deleteDoc } from 'firebase/firestore';
import type { PlayerResult } from '@/lib/types';
import { Loader2, ArrowUpDown, Trash2, FileDown } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type SortField = 'name' | 'correct' | 'timestamp';
type SortDirection = 'asc' | 'desc';

export default function AdminPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, loading: userLoading, signOut } = useUser();
  const firestore = useFirestore();

  const [sortField, setSortField] = useState<SortField>('timestamp');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedResult, setSelectedResult] = useState<PlayerResult | null>(null);

  const resultsQuery = useMemo(() => {
    if (!firestore) return null;
    return query(
      collection(firestore, 'results'),
      orderBy(sortField, sortDirection)
    );
  }, [firestore, sortField, sortDirection]);

  const { data: results, loading: resultsLoading } =
    useCollection<PlayerResult>(resultsQuery);

  const handleSort = (field: SortField) => {
    setSortDirection(prevDirection =>
      sortField === field && prevDirection === 'desc' ? 'asc' : 'desc'
    );
    setSortField(field);
  };

  const handleLogout = async () => {
    await signOut();
    router.push('/login');
  };

  const promptDelete = (result: PlayerResult) => {
    setSelectedResult(result);
    setShowDeleteConfirm(true);
  };

  const handleDeleteResult = async () => {
    if (!firestore || !selectedResult || !selectedResult.id) return;

    setIsDeleting(true);
    try {
      await deleteDoc(doc(firestore, 'results', selectedResult.id));
      toast({
        title: 'Resultado Eliminado',
        description: `El resultado de ${selectedResult.name} ha sido eliminado.`,
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error al eliminar',
        description: 'No se pudo eliminar el resultado. Inténtalo de nuevo.',
      });
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
      setSelectedResult(null);
    }
  };

  const handleExport = () => {
    if (!results || results.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No hay datos para exportar',
      });
      return;
    }

    const dataToExport = results.map(r => ({
      'Nombre y Apellido': r.name,
      Correctas: r.correct,
      Incorrectas: r.incorrect,
      Fecha: new Date(r.timestamp).toLocaleString(),
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Resultados');
    XLSX.writeFile(workbook, 'resultados.xlsx');
  };

  if (userLoading || !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Cargando...</p>
      </div>
    );
  }

  const SortableHeader = ({
    field,
    label,
  }: {
    field: SortField;
    label: string;
  }) => (
    <TableHead onClick={() => handleSort(field)} className="cursor-pointer">
      <div className="flex items-center">
        {label}
        {sortField === field && (
          <ArrowUpDown className="ml-2 h-4 w-4 shrink-0" />
        )}
      </div>
    </TableHead>
  );

  return (
    <>
      <main className="container mx-auto flex min-h-screen flex-col items-center p-4 pt-8 md:p-8">
        <header className="mb-8 flex w-full max-w-5xl flex-col items-center text-center">
          <div className="flex w-full items-center justify-between">
            <div className="w-24"></div>
            <div className="flex flex-col items-center">
              <TobaccoLeafIcon className="h-16 w-16 text-primary" />
              <h1 className="mt-4 font-headline text-4xl font-bold md:text-5xl">
                Panel de Administración
              </h1>
            </div>
            <Button variant="outline" onClick={handleLogout} className="w-24">
              Cerrar Sesión
            </Button>
          </div>
          <p className="mt-2 text-lg text-muted-foreground">
            Resultados de los participantes.
          </p>
        </header>

        <div className="w-full max-w-5xl">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Tabla de Posiciones</CardTitle>
              <Button variant="outline" onClick={handleExport} disabled={!results || results.length === 0}>
                <FileDown className="mr-2 h-4 w-4" />
                Exportar a Excel
              </Button>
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
                      <SortableHeader field="name" label="Nombre y Apellido" />
                      <SortableHeader field="correct" label="Correctas" />
                      <TableHead className="text-center">Incorrectas</TableHead>
                      <SortableHeader field="timestamp" label="Fecha" />
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {results && results.length > 0 ? (
                      results.map(result => (
                        <TableRow key={result.id}>
                          <TableCell className="font-medium">{result.name}</TableCell>
                          <TableCell className="text-center font-bold text-success">
                            {result.correct}
                          </TableCell>
                          <TableCell className="text-center font-bold text-destructive">
                            {result.incorrect}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {new Date(result.timestamp).toLocaleString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => promptDelete(result)}
                              disabled={isDeleting}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                              <span className="sr-only">Eliminar</span>
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center">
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

      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Se eliminará permanentemente el
              resultado de <span className="font-bold">{selectedResult?.name}</span>.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteResult}
              disabled={isDeleting}
              className="bg-destructive hover:bg-destructive/90"
            >
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
