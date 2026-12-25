"use client";

import { useEffect, useRef, useState, type InputHTMLAttributes, type ReactNode } from "react";

export const isValidEmail = (value: string) => /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/.test(value.trim());

export const emailError = (value: string) =>
  !value.trim() ? "Saisissez votre adresse e-mail." : !isValidEmail(value) ? "Adresse e-mail invalide (exemple : nom@domaine.com)." : "";

export const linkClass = "font-medium text-blue-700 underline-offset-4 hover:underline dark:text-blue-400";

/** Simule une requête réseau : un état de chargement, puis un message de succès. */
export function useSimulation() {
  const [pending, setPending] = useState<"form" | "google" | null>(null);
  const [success, setSuccess] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function run(kind: "form" | "google", message: string) {
    setSuccess("");
    setPending(kind);
    timer.current = setTimeout(() => {
      setPending(null);
      setSuccess(message);
    }, 1200);
  }

  return { pending, success, run, reset: () => setSuccess("") };
}

export function AuthCard({ title, subtitle, success, children, footer }: {
  title: string; subtitle: string; success: string; children: ReactNode; footer: ReactNode;
}) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-slate-50 px-4 py-8 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <p className="mb-6 text-lg font-bold text-blue-700 dark:text-blue-400">SupNum AI</p>
        <h1 className="text-2xl font-semibold">{title}</h1>
        <p className="mt-1 mb-6 text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>
        <div role="status">
          {success && (
            <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-800 dark:bg-green-950 dark:text-green-300">{success}</p>
          )}
        </div>
        {children}
        <div className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">{footer}</div>
      </div>
    </main>
  );
}

export function Field({ label, id, error, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; id: string; error?: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">{label}</label>
      <input
        id={id}
        name={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/30 aria-invalid:border-red-600 dark:border-slate-700 dark:bg-slate-950"
        {...props}
      />
      {error && <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}

export function SubmitButton({ pending, loading, disabled, children }: {
  pending: boolean; loading: string; disabled?: boolean; children: ReactNode;
}) {
  return (
    <button type="submit" disabled={pending || disabled} className="w-full cursor-pointer rounded-lg bg-blue-700 py-2.5 font-medium text-white hover:bg-blue-800 disabled:cursor-wait disabled:opacity-60">
      {pending ? loading : children}
    </button>
  );
}

export function GoogleButton({ pending, disabled, onClick }: { pending: boolean; disabled: boolean; onClick: () => void }) {
  return (
    <>
      <p className="my-4 text-center text-sm text-slate-500">ou</p>
      <button type="button" onClick={onClick} disabled={disabled} className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 py-2.5 font-medium hover:bg-slate-100 disabled:cursor-wait disabled:opacity-60 dark:border-slate-700 dark:hover:bg-slate-800">
        <span aria-hidden="true" className="font-bold text-blue-600 dark:text-blue-400">G</span>
        {pending ? "Connexion à Google…" : "Continuer avec Google"}
      </button>
    </>
  );
}
