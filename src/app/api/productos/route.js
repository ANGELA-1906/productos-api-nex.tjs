import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { obtenerUsuarioDelToken, noAutorizado } from "@/lib/auth";

// GET /api/productos -> Consultar todos o filtrar (?buscar=...&categoria=...)
export async function GET(request) {
  const datosToken = obtenerUsuarioDelToken(request);
  if (!datosToken) return noAutorizado();

  try {
    const { searchParams } = new URL(request.url);
    const buscar = searchParams.get("buscar");
    const categoria = searchParams.get("categoria");

    let sql = `
      SELECT p.*, u.nombre AS creado_por 
      FROM productos p 
      INNER JOIN usuarios u ON p.usuario_id = u.id 
      WHERE 1=1
    `;
    const params = [];

    if (buscar) {
      sql += " AND (p.nombre LIKE ? OR p.codigo LIKE ? OR p.descripcion LIKE ?)";
      const termino = `%${buscar}%`;
      params.push(termino, termino, termino);
    }

    if (categoria) {
      sql += " AND p.categoria = ?";
      params.push(categoria);
    }

    sql += " ORDER BY p.id DESC";

    const [rows] = await pool.query(sql, params);
    return NextResponse.json({ ok: true, total: rows.length, productos: rows });
  } catch (error) {
    console.error("Error al consultar productos:", error);
    return NextResponse.json({ ok: false, mensaje: "Error al consultar productos" }, { status: 500 });
  }
}

// POST /api/productos -> Insertar un nuevo producto
export async function POST(request) {
  const datosToken = obtenerUsuarioDelToken(request);
  if (!datosToken) return noAutorizado();

  try {
    const { codigo, nombre, descripcion = "", categoria, precio, stock = 0 } = await request.json();

    // Validaciones de campos obligatorios y tipos
    if (!codigo?.trim() || !nombre?.trim() || !categoria?.trim() || precio === undefined) {
      return NextResponse.json(
        { ok: false, mensaje: "codigo, nombre, categoria y precio son obligatorios" },
        { status: 400 }
      );
    }

    if (Number(precio) <= 0 || isNaN(Number(precio))) {
      return NextResponse.json(
        { ok: false, mensaje: "El precio debe ser un número mayor a 0" },
        { status: 400 }
      );
    }

    if (Number(stock) < 0 || !Number.isInteger(Number(stock))) {
      return NextResponse.json(
        { ok: false, mensaje: "El stock debe ser un número entero mayor o igual a 0" },
        { status: 400 }
      );
    }

    // Verificar código duplicado
    const [existe] = await pool.query("SELECT id FROM productos WHERE codigo = ?", [codigo.trim()]);
    if (existe.length > 0) {
      return NextResponse.json(
        { ok: false, mensaje: `Ya existe un producto con el código '${codigo}'` },
        { status: 409 }
      );
    }

    const [resultado] = await pool.query(
      `INSERT INTO productos (codigo, nombre, descripcion, categoria, precio, stock, usuario_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [codigo.trim().toUpperCase(), nombre.trim(), descripcion.trim(), categoria.trim(), Number(precio), Number(stock), datosToken.id]
    );

    return NextResponse.json(
      {
        ok: true,
        mensaje: "Producto creado correctamente",
        producto: {
          id: resultado.insertId,
          codigo: codigo.trim().toUpperCase(),
          nombre: nombre.trim(),
          descripcion: descripcion.trim(),
          categoria: categoria.trim(),
          precio: Number(precio),
          stock: Number(stock),
          usuario_id: datosToken.id,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error al crear producto:", error);
    return NextResponse.json({ ok: false, mensaje: "Error al registrar el producto" }, { status: 500 });
  }
}