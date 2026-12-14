interface RouteLoadingProps {
  message?: string;
}

export function RouteLoading({ message = "Cargando información..." }: RouteLoadingProps) {
  return (
    <div className="contenedor flex min-h-[50vh] flex-col items-center justify-center gap-4 py-10" role="status">
      <div className="size-12 animate-spin rounded-full border-4 border-linea border-t-rojo" aria-hidden="true" />
      <p className="text-center text-tinta-2">{message}</p>
    </div>
  );
}
