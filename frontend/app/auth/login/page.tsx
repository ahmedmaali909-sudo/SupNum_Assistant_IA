"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AuthCard, Field, GoogleButton, SubmitButton, emailError, linkClass, useSimulation } from "@/components/auth/AuthUI";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const { pending, success, run, reset } = useSimulation();

  const errors = {
    email: emailError(email),
    password: password ? "" : "Saisissez votre mot de passe.",
  };

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    reset();
    if (!errors.email && !errors.password) run("form", "Connexion simulée réussie.");
  }

  return (
    <AuthCard
      title="Connexion"
      subtitle="Accédez à votre assistant universitaire."
      success={success}
      footer={<>Pas encore de compte ? <Link href="/auth/register" className={linkClass}>Créer un compte</Link></>}
    >
      <form noValidate onSubmit={handleSubmit} onChange={reset} className="space-y-4">
        <Field id="email" label="Adresse e-mail" type="email" autoComplete="email" value={email}
          onChange={(e) => setEmail(e.target.value)} error={submitted ? errors.email : ""} />
        <Field id="password" label="Mot de passe" type="password" autoComplete="current-password" value={password}
          onChange={(e) => setPassword(e.target.value)} error={submitted ? errors.password : ""} />
        <p className="text-right text-sm">
          <Link href="/auth/forgot-password" className={linkClass}>Mot de passe oublié ?</Link>
        </p>
        <SubmitButton pending={pending === "form"} disabled={pending !== null} loading="Connexion…">Se connecter</SubmitButton>
      </form>
      <GoogleButton pending={pending === "google"} disabled={pending !== null}
        onClick={() => { setSubmitted(false); run("google", "Connexion avec Google simulée réussie."); }} />
    </AuthCard>
  );
}
