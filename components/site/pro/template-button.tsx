"use client";

// "Get the code" on a Pro template's page. No key: the pop-up with the two plans. A key that opens it: the zip.

import { useState } from "react";
import { Button } from "@/components/site/button";
import { CodeIcon } from "@/components/site/hugeicons";
import { askForPro, download, isOpen, useKey } from "./key";

export function TemplateButton({ slug, name }: { slug: string; name: string }) {
  const key = useKey();
  const [busy, setBusy] = useState(false);
  const open = isOpen(key, slug);
  return (
    <Button
      hierarchy="secondary"
      size="lg"
      leading={<CodeIcon />}
      loading={busy}
      loadingText="Downloading"
      onClick={() => {
        if (!open) return askForPro({ item: slug, name });
        download(slug);
        setBusy(true);
        setTimeout(() => setBusy(false), 1500);
      }}
    >
      {open ? "Download the zip" : "Get the code"}
    </Button>
  );
}
