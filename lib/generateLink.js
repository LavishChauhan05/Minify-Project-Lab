import toast from "react-hot-toast";

export async function generateLink({ url, shorturl, isUser }) {
  if (!url) {
    toast.error("Enter URL");
    return { success: false };
  }

  const res = await fetch("/api/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      url,
      shorturl,
      isUser,
    }),
  });

  const result = await res.json();

  if (!result.success) {
    toast.error(result.message);
    return result;
  }

  toast.success("Short URL created");

  // ✅ notify dashboard instantly
if (typeof window !== "undefined") {
  window.dispatchEvent(new Event("linkCreated"));
}

  return result;
}