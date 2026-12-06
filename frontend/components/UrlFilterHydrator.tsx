"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";

function HydratorInner({
  onHydrate,
}: {
  onHydrate: (params: URLSearchParams) => void;
}) {
  const searchParams = useSearchParams();
  const hydratedRef = useRef(false);

  useEffect(() => {
    if (!hydratedRef.current) {
      hydratedRef.current = true;
      if (Array.from(searchParams.keys()).length > 0) {
        onHydrate(searchParams);
      }
    }
  }, [searchParams, onHydrate]);

  return null;
}

/**
 * Non-blocking Suspense-isolated URL search param reader so SSR renders full page HTML cleanly.
 */
export default function UrlFilterHydrator({
  onHydrate,
}: {
  onHydrate: (params: URLSearchParams) => void;
}) {
  return (
    <Suspense fallback={null}>
      <HydratorInner onHydrate={onHydrate} />
    </Suspense>
  );
}
