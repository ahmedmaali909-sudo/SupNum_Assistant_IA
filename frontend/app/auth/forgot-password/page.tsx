"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AuthCard, Field, SubmitButton, emailError, linkClass, useSimulation } from "@/components/auth/AuthUI";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const { pending, success, run, reset } = useSimulation();
  const error = emailError(email);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    reset();
    if (!error) run("form", `Simulation : un lien de réinitialisation a été envoyé à ${email.trim()}.`);
  }

  return (
    <AuthCard
      title="Mot de passe oublié"
      subtitle="Saisissez votre e-mail pour recevoir un lien de réinitialisation."
      success={success}
      footer={
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
          <Link href="/auth/login" className={linkClass}>Retour à la connexion</Link>
          <Link href="/auth/register" className={linkClass}>Créer un compte</Link>
        </div>
      }
    >
      <form noValidate onSubmit={handleSubmit} onChange={reset} className="space-y-4">
        <Field id="email" label="Adresse e-mail" type="email" autoComplete="email" value={email}
          onChange={(e) => setEmail(e.target.value)} error={submitted ? error : ""} />
        <SubmitButton pending={pending === "form"} loading="Envoi…">Envoyer le lien</SubmitButton>
      </form>
    </AuthCard>
  );
}
