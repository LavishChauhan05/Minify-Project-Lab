import clientPromise from "@/lib/mongodb";
import { headers } from "next/headers";

export async function POST(req) {
  console.log("✅ TRACK API HIT");
  const body = await req.json();
  const { shorturl } = body;

  const headerList = headers();

  const ip =
  headerList.get("x-forwarded-for")?.split(",")[0] ||
  headerList.get("x-real-ip") ||
  "127.0.0.1";

console.log("IP:", ip);

  const cleanIp =
  ip === "::1" || ip === "127.0.0.1" || !ip
    ? ""
    : ip;

  const userAgent = headerList.get("user-agent") || "";

  let geo = {};

  try {
    const res = await fetch(
  cleanIp
    ? `https://ipapi.co/${cleanIp}/json/`
    : `https://ipapi.co/json/`
);
    geo = await res.json();
  } catch {}

  const UAParserLib = await import("ua-parser-js");
const UAParser = UAParserLib.UAParser || UAParserLib.default;

const parser = new UAParser(userAgent);
  const uaResult = parser.getResult();

  const client = await clientPromise;
  const db = client.db("Shortener");

  await db.collection("click_events").insertOne({
    shorturl,
    time: new Date(),
    country: geo?.country_name || "Unknown",
    city: geo?.city || "Unknown",
    device: uaResult.device?.type || "desktop",
browser: uaResult.browser?.name || "unknown",
    ip,
  });

  return Response.json({ success: true });
}