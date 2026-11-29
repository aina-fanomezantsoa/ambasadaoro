"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  type ComponentProps,
  type FormEvent,
} from "react";
import type { Result } from "@/lib/action";

type Props = {
  action: (state: unknown, form: FormData) => Promise<Result<string>>;
  fields: (ComponentProps<"input"> & { label: string })[];
  button: string;
};

export function SettingForm({ action, fields, button }: Props) {
  const [state, formAction, pending] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);

  // Secrets do not stay on screen once used.
  useEffect(() => {
    if (!state?.ok) return;
    ref.current
      ?.querySelectorAll<HTMLInputElement>("input[type=password], input[name=code]")
      .forEach((input) => (input.value = ""));
  }, [state]);

  // Submitting by hand keeps what was typed: a form `action` would reset the fields.
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    startTransition(() => formAction(form));
  }

  return (
    <form ref={ref} onSubmit={submit} className="mt-4 space-y-4">
      {fields.map(({ label, ...input }) => (
        <label key={input.name} className="block font-medium">
          {label}
          <input
            {...input}
            required
            className="mt-1 block h-11 w-full rounded-2xl border border-white/15 bg-field px-4"
          />
        </label>
      ))}
      <button
        disabled={pending}
        className="h-11 rounded-3xl bg-accent px-5 font-medium text-on-accent disabled:opacity-60"
      >
        {button}
      </button>
      {state && (
        <p role={state.ok ? "status" : "alert"} className={state.ok ? "" : "text-danger"}>
          {state.ok ? state.data : state.error}
        </p>
      )}
    </form>
  );
}
