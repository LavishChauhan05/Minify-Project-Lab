// import { redirect } from "next/navigation"
// import clientPromise from "@/lib/mongodb"

// export default async function Page({params}){

//     const shorturl = (await params).shorturl

//     const client = await clientPromise
//     const db = client.db("Shortener")
//     const collection = db.collection("url")

//     const doc = await collection.findOne({shorturl: shorturl})
//     if(doc){
//         await collection.updateOne(
//   { shorturl },
//   {
//     $inc: { clicks: 1 },
//     $push: {
//       clickHistory: {
//         time: new Date(),
//       },
//     },
//   }
// );
//         redirect(doc.url)
//     }
//     else{
//         redirect(`${process.env.NEXT_PUBLIC_HOST}`)
//     }

// }

import { redirect } from "next/navigation";
import clientPromise from "@/lib/mongodb";
import { headers } from "next/headers";
import { trackClick } from "@/lib/analytics/trackClick";

export default async function Page({ params }) {
  const shorturl = (await params).shorturl;

  const client = await clientPromise;
  const db = client.db("Shortener");
  const collection = db.collection("url");

  const doc = await collection.findOne({ shorturl });

  if (!doc) {
    redirect(process.env.NEXT_PUBLIC_HOST);
  }

  // ✅ SAFE header access (no .get)
  const headerStore = await headers();

const ip =
  headerStore.get("x-forwarded-for")?.split(",")[0] ||
  headerStore.get("x-real-ip") ||
  "127.0.0.1";

const userAgent = headerStore.get("user-agent") || "";

  // 🔥 fire-and-forget analytics
  trackClick({
    shorturl,
    ip,
    userAgent,
  }).catch(() => {});

  redirect(doc.url);
}