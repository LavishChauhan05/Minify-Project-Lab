import clientPromise from "@/lib/mongodb";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session) {
    return Response.json({ success: false, message: "Unauthorized" });
  }

  const client = await clientPromise;
  const db = client.db("Shortener");

  const links = await db
    .collection("url")
    .find({ userId: session.user.id })
    .sort({ createdAt: -1 })
    .toArray();

  return Response.json({
    success: true,
    links,
  });
}