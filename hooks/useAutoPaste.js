"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";

export function useAutoPaste(urlRef, seturl) {
  const [autoPaste, setAutoPaste] = useState(true);

  useEffect(() => {
    if (!autoPaste) {
      if (urlRef?.current) {
        urlRef.current.value = "";
      }
      return;
    }

    const runPaste = async () => {
      try {
        if (!navigator.clipboard) return;

        const text = await navigator.clipboard.readText();

        if (text && urlRef?.current) {
          urlRef.current.value = text;
          seturl(text);
          toast.success("Pasted from clipboard");
        }
      } catch (err) {
        console.error(err);
        toast.error("Clipboard access denied. Paste manually");
      }
    };

    // 🔥 IMPORTANT: delay ensures navbar is mounted properly
    const timer = setTimeout(() => {
      runPaste();
    }, 100);

    return () => clearTimeout(timer);
  }, [autoPaste]);

  return {
    autoPaste,
    setAutoPaste,
  };
}