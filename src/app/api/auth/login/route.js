import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { compararPassword, generarToken } from "@/lib/auth";

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { ok: false, mensaje: "Email y password obligatorios" },
        { status: 400 }
      );
    }

    const [rows] = await pool.query("SELECT * FROM usuarios WHERE email = ?", [email.trim().toLowerCase()]);
    const usuario = rows[0];

    const valido = usuario && (await compararPassword(password, usuario.password));
    if (!valido) {
      return NextResponse.json(
        { ok: false, mensaje: "Credenciales incorrectas" },
        { status: 401 }
      );
    }

    const token = generarToken(usuario);

    return NextResponse.json({
      ok: true,
      mensaje: "Autenticación exitosa",
      token,
      usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol },
    });
  } catch (error) {
    console.error("Error en login:", error);
    return NextResponse.json({ ok: false, mensaje: "Error interno del servidor" }, { status: 500 });
  }
}