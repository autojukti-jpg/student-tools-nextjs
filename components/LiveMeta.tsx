"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

/**
 * Live "শেষ যাচাই" line, read from Supabase `site_meta` — the same source
 * the live site uses. Rendered client-side so a Supabase outage can never
 * break the build; on any error the line simply hides itself.
 */
export default function LiveMeta() {
  const [verified, setVerified] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    supabase
      .from("site_meta")
      .select("value")
      .eq("key", "last_verified")
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled || error || !data?.value) return;
        setVerified(String(data.value));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!verified) return null;

  return (
    <p className="mt-5 text-center text-sm text-muted">
      শেষ যাচাই: {verified} · Supabase থেকে সরাসরি
    </p>
  );
}
