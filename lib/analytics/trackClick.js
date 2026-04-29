import clientPromise from "@/lib/mongodb";

export async function trackClick({ shorturl, ip, userAgent }) {
  try {
    console.log("TRACK CLICK INPUT:", { shorturl, ip, userAgent });
    const client = await clientPromise;
    const db = client.db("Shortener");
    const collection = db.collection("url");

    let geo = {};
    try {
      const res = await fetch(`https://ipapi.co/${ip}/json/`);
      geo = await res.json();
    } catch {}

    await collection.updateOne(
      { shorturl },
      {
        $inc: { clicks: 1 },
        $push: {
          clickHistory: {
            time: new Date(),
            country: geo?.country_name || "Unknown",
            city: geo?.city || "Unknown",
            device: /mobile/i.test(userAgent) ? "mobile" : "desktop",
            browser: userAgent?.slice(0, 40) || "unknown",
          },
        },
      }
    );
  } catch (err) {
    console.log("trackClick error:", err);
  }
}