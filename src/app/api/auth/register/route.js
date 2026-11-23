import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { encriptarPassword } from "@/lib/auth";

export async function POST(request) {
  try {
    const { nombre, email, password } = await request.json();

    if (!nombre?.trim() || !email?.trim() || !password) {
      return NextResponse.json(
        { ok: false, mensaje: "Todos los campos (nombre, email, password) son obligatorios" },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { ok: false, mensaje: "El formato del correo electrónico no es válido" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { ok: false, mensaje: "La contraseña debe tener al menos 6 caracteres" },
        { status: 400 }
      );
    }

    const [existe] = await pool.query("SELECT id FROM usuarios WHERE email = ?", [email]);
    if (existe.length > 0) {
      return NextResponse.json(
        { ok: false, mensaje: "El correo ya se encuentra registrado" },
        { status: 409 }
      );
    }

    const hash = await encriptarPassword(password);
    const [resultado] = await pool.query(
      "INSERT INTO usuarios (nombre, email, password) VALUES (?, ?, ?)",
      [nombre.trim(), email.trim().toLowerCase(), hash]
    );

    return NextResponse.json(
      {
        ok: true,
        mensaje: "Usuario registrado exitosamente",
        usuario: { id: resultado.insertId, nombre: nombre.trim(), email: email.trim().toLowerCase(), rol: "usuario" },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error en register:", error);
    return NextResponse.json({ ok: false, mensaje: "Error interno del servidor" }, { status: 500 });
  }
}