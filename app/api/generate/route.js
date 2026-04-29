// import clientPromise from "@/lib/mongodb";

// function generateShortId(length = 6) {

//   const chars =
//     "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

//   let result = "";

//   for (let i = 0; i < length; i++) {
//     result += chars[Math.floor(Math.random() * chars.length)];
//   }

//   return result;
// }

// export async function POST(request) {

//   const body = await request.json();
//   const { url, shorturl, isUser } = body;

//   if (!url || !url.startsWith("http")) {
//     return Response.json({
//       success: false,
//       message: "Valid URL required",
//     });
//   }

//   const client = await clientPromise;
//   const db = client.db("Shortener");
//   const collection = db.collection("url");

//   let finalShort;

//   if (isUser && shorturl) {
//     finalShort = shorturl;
//   } 
//   else {
//     finalShort = generateShortId();
//   }

//   const exists = await collection.findOne({ shorturl: finalShort });

//   if (exists) {
//     return Response.json({
//       success: false,
//       message: "Short URL already exists",
//     });
//   }

//   await collection.insertOne({
//     url,
//     shorturl: finalShort,
//     createdAt: new Date(),
//     clicks: 0,
//     userId: isUser ? "logged-in-user" : null,
//   });

//   return Response.json({
//     success: true,
//     short: finalShort,
//   });
// }

import clientPromise from "@/lib/mongodb";
import { getToken } from "next-auth/jwt";
// import { authOptions } from "@/app/api/auth/[...nextauth]/route";

function generateShortId(length = 6) {
  const chars =
    "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

  let result = "";

  for (let i = 0; i < length; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }

  return result;
}

export async function POST(request) {
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  console.log("TOKEN:", token);

  const body = await request.json();
  const { url, shorturl } = body;

  if (!url || !url.startsWith("http")) {
    return Response.json({
      success: false,
      message: "Valid URL required",
    });
  }

  const client = await clientPromise;
  const db = client.db("Shortener");
  const collection = db.collection("url");

  const finalShort = shorturl || generateShortId();

  const exists = await collection.findOne({ shorturl: finalShort });

  if (exists) {
    return Response.json({
      success: false,
      message: "Short URL already exists",
    });
  }

  await collection.insertOne({
    url,
    shorturl: finalShort,
    createdAt: new Date(),
    clicks: 0,
    userId: token?.id || null,       // ✅ REAL USER ID
    userEmail: token?.email || null, // optional
  });

  return Response.json({
    success: true,
    short: finalShort,
  });
}