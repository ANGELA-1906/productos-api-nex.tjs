"use client";

import { useState, useEffect } from "react";

export default function HomePage() {
  const [vistaAuth, setVistaAuth] = useState("login"); // "login" | "register"
  const [token, setToken] = useState("");
  const [usuario, setUsuario] = useState(null);

  // Formularios Auth
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("admin@correo.com");
  const [password, setPassword] = useState("123456");

  // Productos y Búsqueda/Investigación
  const [productos, setProductos] = useState([]);
  const [buscar, setBuscar] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("");

  // Formulario Insertar / Modificar
  const [editId, setEditId] = useState(null);
  const [codigo, setCodigo] = useState("");
  const [prodNombre, setProdNombre] = useState("");
  const [categoria, setCategoria] = useState("");
  const [precio, setPrecio] = useState("");
  const [stock, setStock] = useState("");

  // Mensajes
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const limpiarAlertas = () => {
    setMensaje("");
    setError("");
  };

  async function cargarProductos(jwtActual = token, textoBuscar = buscar, cat = categoriaFiltro) {
    if (!jwtActual) return;
    const params = new URLSearchParams();
    if (textoBuscar.trim()) params.set("buscar", textoBuscar.trim());
    if (cat.trim()) params.set("categoria", cat.trim());

    const res = await fetch(`/api/productos?${params.toString()}`, {
      headers: { Authorization: `Bearer ${jwtActual}` },
    });
    const data = await res.json();
    if (res.ok) {
      setProductos(data.productos || []);
    } else {
      setError(data.error || "Error al consultar productos");
    }
  }

  useEffect(() => {
    if (token) {
      cargarProductos(token, buscar, categoriaFiltro);
    }
  }, [token]);

  async function handleLogin(e) {
    e.preventDefault();
    limpiarAlertas();
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
      return;
    }
    setToken(data.token);
    setUsuario(data.usuario);
    setMensaje(data.mensaje);
  }

  async function handleRegister(e) {
    e.preventDefault();
    limpiarAlertas();
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre, email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
      return;
    }
    setMensaje(`${data.mensaje} Ahora puedes iniciar sesión.`);
    setVistaAuth("login");
    setNombre("");
  }

  function cerrarSesion() {
    setToken("");
    setUsuario(null);
    setProductos([]);
    limpiarAlertas();
  }

  function limpiarFormularioProducto() {
    setEditId(null);
    setCodigo("");
    setProdNombre("");
    setCategoria("");
    setPrecio("");
    setStock("");
  }

  async function handleGuardarProducto(e) {
    e.preventDefault();
    limpiarAlertas();

    const url = editId ? `/api/productos/${editId}` : "/api/productos";
    const method = editId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        codigo,
        nombre: prodNombre,
        categoria,
        precio: Number(precio),
        stock: Number(stock),
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
      return;
    }

    setMensaje(data.mensaje);
    limpiarFormularioProducto();
    cargarProductos(token, buscar, categoriaFiltro);
  }

  function prepararEdicion(prod) {
    limpiarAlertas();
    setEditId(prod.id);
    setCodigo(prod.codigo);
    setProdNombre(prod.nombre);
    setCategoria(prod.categoria);
    setPrecio(String(prod.precio));
    setStock(String(prod.stock));
  }

  async function handleEliminar(id) {
    limpiarAlertas();
    const res = await fetch(`/api/productos/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
      return;
    }
    setMensaje(data.mensaje);
    cargarProductos(token, buscar, categoriaFiltro);
  }

  function handleInvestigar(e) {
    e.preventDefault();
    limpiarAlertas();
    cargarProductos(token, buscar, categoriaFiltro);
  }

  return (
    <main className="min-h-screen p-6 max-w-5xl mx-auto">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Sistema de Productos (Next.js + JWT)
          </h1>
          <p className="text-sm text-slate-600">
            Registro, Login, Validación, Token JWT y CRUD (Insertar, Consultar, Investigar, Modificar, Eliminar)
          </p>
        </div>
        {usuario && (
          <div className="flex items-center gap-3">
            <span className="text-sm bg-slate-200 px-3 py-1 rounded">
              {usuario.nombre} ({usuario.email})
            </span>
            <button
              onClick={cerrarSesion}
              className="bg-red-600 text-white px-3 py-1.5 rounded text-sm hover:bg-red-700 cursor-pointer"
            >
              Cerrar sesión
            </button>
          </div>
        )}
      </header>

      {error && (
        <div className="mb-4 p-3 rounded bg-red-100 border border-red-300 text-red-800 text-sm">
          {error}
        </div>
      )}
      {mensaje && (
        <div className="mb-4 p-3 rounded bg-emerald-100 border border-emerald-300 text-emerald-800 text-sm">
          {mensaje}
        </div>
      )}

      {!token ? (
        <section className="max-w-md mx-auto bg-white p-6 rounded-xl shadow border">
          <div className="flex gap-2 mb-5">
            <button
              type="button"
              onClick={() => {
                limpiarAlertas();
                setVistaAuth("login");
              }}
              className={`flex-1 py-2 rounded font-medium cursor-pointer ${
                vistaAuth === "login" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              onClick={() => {
                limpiarAlertas();
                setVistaAuth("register");
              }}
              className={`flex-1 py-2 rounded font-medium cursor-pointer ${
                vistaAuth === "register" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"
              }`}
            >
              Registrarse
            </button>
          </div>

          {vistaAuth === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Correo electrónico</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  placeholder="admin@correo.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Contraseña</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  placeholder="123456"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2 rounded font-medium hover:bg-blue-700 cursor-pointer"
              >
                Ingresar y obtener Token
              </button>
              <p className="text-xs text-slate-500">
                Credenciales de prueba: <strong>admin@correo.com</strong> / <strong>123456</strong>
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nombre completo</label>
                <input
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  placeholder="Tu nombre"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Correo electrónico</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  placeholder="usuario@correo.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Contraseña (mín. 6 caracteres)</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  placeholder="******"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-emerald-600 text-white py-2 rounded font-medium hover:bg-emerald-700 cursor-pointer"
              >
                Registrar Usuario
              </button>
            </form>
          )}
        </section>
      ) : (
        <div className="space-y-6">
          {/* Token JWT activo */}
          <section className="bg-white p-4 rounded-xl shadow border">
            <h2 className="text-sm font-semibold text-slate-700 mb-1">Token JWT Activo</h2>
            <p className="text-xs font-mono break-all bg-slate-100 p-2 rounded text-slate-700">
              {token}
            </p>
          </section>

          {/* Insertar o Modificar Producto */}
          <section className="bg-white p-5 rounded-xl shadow border">
            <h2 className="text-lg font-semibold mb-4">
              {editId ? `Modificar Producto #${editId}` : "Insertar Nuevo Producto"}
            </h2>
            <form onSubmit={handleGuardarProducto} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
              <input
                type="text"
                placeholder="Código (PRD-004)"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                className="border rounded px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Nombre del producto"
                value={prodNombre}
                onChange={(e) => setProdNombre(e.target.value)}
                className="border rounded px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Categoría"
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                className="border rounded px-3 py-2 text-sm"
              />
              <input
                type="number"
                placeholder="Precio"
                value={precio}
                onChange={(e) => setPrecio(e.target.value)}
                className="border rounded px-3 py-2 text-sm"
              />
              <input
                type="number"
                placeholder="Stock"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="border rounded px-3 py-2 text-sm"
              />
              <div className="sm:col-span-2 md:col-span-5 flex gap-2">
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-blue-700 cursor-pointer"
                >
                  {editId ? "Guardar Cambios" : "Insertar Producto"}
                </button>
                {editId && (
                  <button
                    type="button"
                    onClick={limpiarFormularioProducto}
                    className="bg-slate-200 text-slate-800 px-4 py-2 rounded text-sm cursor-pointer"
                  >
                    Cancelar edición
                  </button>
                )}
              </div>
            </form>
          </section>

          {/* Investigar / Consultar y Tabla */}
          <section className="bg-white p-5 rounded-xl shadow border">
            <h2 className="text-lg font-semibold mb-3">Consultar e Investigar Productos</h2>
            <form onSubmit={handleInvestigar} className="flex flex-wrap gap-2 mb-4">
              <input
                type="text"
                placeholder="Buscar por nombre o código..."
                value={buscar}
                onChange={(e) => setBuscar(e.target.value)}
                className="border rounded px-3 py-2 text-sm flex-1 min-w-[200px]"
              />
              <input
                type="text"
                placeholder="Filtrar por categoría..."
                value={categoriaFiltro}
                onChange={(e) => setCategoriaFiltro(e.target.value)}
                className="border rounded px-3 py-2 text-sm w-48"
              />
              <button
                type="submit"
                className="bg-slate-800 text-white px-4 py-2 rounded text-sm hover:bg-slate-900 cursor-pointer"
              >
                Investigar / Consultar
              </button>
              <button
                type="button"
                onClick={() => {
                  setBuscar("");
                  setCategoriaFiltro("");
                  cargarProductos(token, "", "");
                }}
                className="bg-slate-100 text-slate-700 border px-3 py-2 rounded text-sm cursor-pointer"
              >
                Ver todos
              </button>
            </form>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b bg-slate-50">
                    <th className="p-2">ID</th>
                    <th className="p-2">Código</th>
                    <th className="p-2">Nombre</th>
                    <th className="p-2">Categoría</th>
                    <th className="p-2">Precio</th>
                    <th className="p-2">Stock</th>
                    <th className="p-2">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {productos.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="p-4 text-center text-slate-500">
                        No hay productos que coincidan con la búsqueda.
                      </td>
                    </tr>
                  ) : (
                    productos.map((prod) => (
                      <tr key={prod.id} className="border-b hover:bg-slate-50">
                        <td className="p-2">{prod.id}</td>
                        <td className="p-2 font-mono">{prod.codigo}</td>
                        <td className="p-2 font-medium">{prod.nombre}</td>
                        <td className="p-2">{prod.categoria}</td>
                        <td className="p-2">${Number(prod.precio).toLocaleString()}</td>
                        <td className="p-2">{prod.stock}</td>
                        <td className="p-2 flex gap-2">
                          <button
                            onClick={() => prepararEdicion(prod)}
                            className="bg-amber-500 text-white px-2.5 py-1 rounded text-xs hover:bg-amber-600 cursor-pointer"
                          >
                            Modificar
                          </button>
                          <button
                            onClick={() => handleEliminar(prod.id)}
                            className="bg-red-600 text-white px-2.5 py-1 rounded text-xs hover:bg-red-700 cursor-pointer"
                          >
                            Eliminar
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}