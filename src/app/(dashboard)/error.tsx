"use client";

import { ErrorScreen } from "@/components/ui/ErrorScreen";

export default function Error({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return <ErrorScreen error={error} retry={retry} homeHref="/dashboard" />;
}
