"use client";

// "Paste your key". Used in the pop-up and on /orders. A key that is already on other devices offers to
// move here, so a new laptop or a cleared browser never locks a buyer out.

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/site/button";
import { applyKey, type Failure } from "./key";

export function KeyForm({ start = "", problem = null, onDone }: { start?: string; problem?: Failure | null; onDone?: () => void }) {
  const [key, setKey] = useState(start);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<Failure | null>(problem);
  const id = useId();

  const send = async (move: boolean) => {
    if (!key.trim() || busy) return;
    setBusy(true);
    const failure = await applyKey(key, move);
    setBusy(false);
    setFailed(failure);
    if (!failure) onDone?.();
  };

  return (
    <form
      className="key-form"
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        void send(false);
      }}
    >
      <label htmlFor={id} className="text-label-14 font-medium">
        Your key
      </label>
      <div className="key-row">
        <input
          id={id}
          value={key}
          onChange={(e) => {
            setKey(e.target.value);
            setFailed(null);
          }}
          placeholder="Paste it from the email"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          maxLength={200}
          aria-invalid={!!failed}
          aria-describedby={`${id}-say`}
          className="key-input text-label-16"
        />
        <Button type="submit" hierarchy="secondary" size="lg" loading={busy} loadingText="Checking" disabled={!key.trim()}>
          Use key
        </Button>
      </div>
      <div id={`${id}-say`} role="status" className="key-say text-copy-14 text-[var(--muted)]">
        {failed ? (
          <p className="text-pretty">
            {failed.error}
            {failed.code === "devices" ? (
              <>
                {" "}
                <button type="button" className="key-link" onClick={() => void send(true)}>
                  Use it here instead
                </button>
              </>
            ) : null}
          </p>
        ) : null}
      </div>
    </form>
  );
}
