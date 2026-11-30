/**
 * Estructura común de cada pantalla, como en el Figma:
 * título pequeño en mayúsculas arriba, contenido y botones de acción abajo a la derecha.
 */
export default function Page({ title, actions, children }) {
  return (
    <section className="page">
      <h2 className="page-title">{title}</h2>
      {children}
      {actions && <div className="page-actions">{actions}</div>}
    </section>
  );
}
