export default function Home() {
  return (
    <main style={{ fontFamily: "system-ui, sans-serif", padding: "40px", maxWidth: "700px" }}>
      <h1>API REST de Gestión de Productos (Next.js)</h1>
      <p>Backend con autenticación JWT, validación de datos y conexión a MySQL.</p>
      <h2>Endpoints disponibles</h2>
      <ul>
        <li><strong>POST</strong> <code>/api/auth/register</code> — Registro de usuario</li>
        <li><strong>POST</strong> <code>/api/auth/login</code> — Inicio de sesión (entrega JWT)</li>
        <li><strong>GET</strong> <code>/api/auth/me</code> — Datos del usuario autenticado 🔒</li>
        <li><strong>GET</strong> <code>/api/productos</code> — Listar y filtrar productos 🔒</li>
        <li><strong>POST</strong> <code>/api/productos</code> — Crear nuevo producto 🔒</li>
        <li><strong>GET</strong> <code>/api/productos/[id]</code> — Consultar producto por ID 🔒</li>
        <li><strong>PUT</strong> <code>/api/productos/[id]</code> — Modificar producto 🔒</li>
        <li><strong>DELETE</strong> <code>/api/productos/[id]</code> — Eliminar producto 🔒</li>
      </ul>
    </main>
  );
}