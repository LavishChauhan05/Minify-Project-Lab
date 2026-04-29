// npm install bcryptjs

import clientPromise from "@/lib/mongodb";
import bcrypt from "bcryptjs";

export async function POST(req) {
  const { name, email, password } = await req.json();

  if (!email || !password) {
    return Response.json({
      success: false,
      message: "Missing fields",
    });
  }

  const client = await clientPromise;
  const db = client.db("Shortener");
  const users = db.collection("users");

  const existing = await users.findOne({ email });

  if (existing) {
    return Response.json({
      success: false,
      message: "User already exists",
    });
  }

  const hashed = await bcrypt.hash(password, 10);

  await users.insertOne({
    name,
    email,
    password: hashed,
    createdAt: new Date(),
  });

  return Response.json({
    success: true,
  });
}