"use client";

import { useEffect, useRef } from "react";
import { useSession, signOut } from "next-auth/react";
import toast from "react-hot-toast";

export default function SessionGuard() {
  const { data: session } = useSession();
  const handledRef = useRef(false); // prevent double-firing in StrictMode

  useEffect(() => {
    if (session?.error === "RefreshAccessTokenError" && !handledRef.current) {
      handledRef.current = true;

      toast.error("Your session has expired. Please log in again.", {
        duration: 3000,
        id: "session-expired",
      });

      const timer = setTimeout(() => {
        signOut({ callbackUrl: "/login" });
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [session]);

  return null;
}
