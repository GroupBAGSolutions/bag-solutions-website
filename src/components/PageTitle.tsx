/**
 * Título principal de las páginas internas. Máximo dos líneas en cualquier ancho:
 * el tamaño baja con el ancho disponible (cqi del contenedor .pt) y con el largo del texto,
 * con tope en --fs-h1. Ver .pt / .pt-h en globals.css.
 */
export function PageTitle({ children, className }: { children: string; className?: string }) {
  return (
    <div className={className ? `pt ${className}` : "pt"}>
      <h1 className="h1 pt-h" style={{ "--chars": children.length } as React.CSSProperties}>
        {children}
      </h1>
    </div>
  );
}
