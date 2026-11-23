import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { obtenerUsuarioDelToken, noAutorizado, prohibido } from "@/lib/auth";

// GET /api/productos/:id -> Consultar un producto específico
export async function GET(request, { params }) {
  const datosToken = obtenerUsuarioDelToken(request);
  if (!datosToken) return noAutorizado();

  const { id } = await params;
  if (isNaN(Number(id))) {
    return NextResponse.json({ ok: false, mensaje: "El ID debe ser numérico" }, { status: 400 });
  }

  const [rows] = await pool.query(
    `SELECT p.*, u.nombre AS creado_por 
     FROM productos p 
     INNER JOIN usuarios u ON p.usuario_id = u.id 
     WHERE p.id = ?`,
    [id]
  );

  if (rows.length === 0) {
    return NextResponse.json({ ok: false, mensaje: "Producto no encontrado" }, { status: 404 });
  }

  return NextResponse.json({ ok: true, producto: rows[0] });
}

// PUT /api/productos/:id -> Modificar producto existente
export async function PUT(request, { params }) {
  const datosToken = obtenerUsuarioDelToken(request);
  if (!datosToken) return noAutorizado();

  const { id } = await params;
  if (isNaN(Number(id))) {
    return NextResponse.json({ ok: false, mensaje: "El ID debe ser numérico" }, { status: 400 });
  }

  try {
    // Verificar existencia y permisos
    const [actuales] = await pool.query("SELECT * FROM productos WHERE id = ?", [id]);
    if (actuales.length === 0) {
      return NextResponse.json({ ok: false, mensaje: "Producto no encontrado" }, { status: 404 });
    }

    const productoActual = actuales[0];
    if (datosToken.rol !== "admin" && productoActual.usuario_id !== datosToken.id) {
      return prohibido();
    }

    const body = await request.json();
    const nombre = body.nombre?.trim() ?? productoActual.nombre;
    const descripcion = body.descripcion?.trim() ?? productoActual.descripcion;
    const categoria = body.categoria?.trim() ?? productoActual.categoria;
    const precio = body.precio !== undefined ? Number(body.precio) : Number(productoActual.precio);
    const stock = body.stock !== undefined ? Number(body.stock) : Number(productoActual.stock);

    if (!nombre || !categoria || precio <= 0 || isNaN(precio) || stock < 0 || !Number.isInteger(stock)) {
      return NextResponse.json(
        { ok: false, mensaje: "Datos inválidos: revisa nombre, categoria, precio (> 0) y stock (>= 0)" },
        { status: 400 }
      );
    }

    await pool.query(
      "UPDATE productos SET nombre = ?, descripcion = ?, categoria = ?, precio = ?, stock = ? WHERE id = ?",
      [nombre, descripcion, categoria, precio, stock, id]
    );

    return NextResponse.json({
      ok: true,
      mensaje: "Producto actualizado correctamente",
      producto: { id: Number(id), codigo: productoActual.codigo, nombre, descripcion, categoria, precio, stock },
    });
  } catch (error) {
    console.error("Error al actualizar producto:", error);
    return NextResponse.json({ ok: false, mensaje: "Error al actualizar producto" }, { status: 500 });
  }
}

// DELETE /api/productos/:id -> Eliminar producto
export async function DELETE(request, { params }) {
  const datosToken = obtenerUsuarioDelToken(request);
  if (!datosToken) return noAutorizado();

  const { id } = await params;
  if (isNaN(Number(id))) {
    return NextResponse.json({ ok: false, mensaje: "El ID debe ser numérico" }, { status: 400 });
  }

  try {
    const [actuales] = await pool.query("SELECT * FROM productos WHERE id = ?", [id]);
    if (actuales.length === 0) {
      return NextResponse.json({ ok: false, mensaje: "Producto no encontrado" }, { status: 404 });
    }

    if (datosToken.rol !== "admin" && actuales[0].usuario_id !== datosToken.id) {
      return prohibido();
    }

    await pool.query("DELETE FROM productos WHERE id = ?", [id]);
    return NextResponse.json({ ok: true, mensaje: "Producto eliminado correctamente" });
  } catch (error) {
    console.error("Error al eliminar producto:", error);
    return NextResponse.json({ ok: false, mensaje: "Error al eliminar producto" }, { status: 500 });
  }
}