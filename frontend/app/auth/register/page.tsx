"use client";

import Link from "next/link";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { AuthCard, Field, GoogleButton, SubmitButton, emailError, linkClass, useSimulation } from "@/components/auth/AuthUI";

export default function RegisterPage() {
  const [values, setValues] = useState({ fullName: "", email: "", password: "", confirm: "" });
  const [submitted, setSubmitted] = useState(false);
  const { pending, success, run, reset } = useSimulation();

  const errors = {
    fullName: values.fullName.trim().length >= 2 ? "" : "Saisissez votre nom complet (2 caractères minimum).",
    email: emailError(values.email),
    password: values.password.length >= 8 ? "" : "Le mot de passe doit contenir au moins 8 caractères.",
    confirm: !values.confirm
      ? "Confirmez votre mot de passe."
      : values.confirm !== values.password ? "Les deux mots de passe ne correspondent pas." : "",
  };

  const bind = (key: keyof typeof values) => ({
    id: key,
    value: values[key],
    onChange: (e: ChangeEvent<HTMLInputElement>) => setValues((v) => ({ ...v, [key]: e.target.value })),
    error: submitted ? errors[key] : "",
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    reset();
    if (Object.values(errors).every((error) => !error)) run("form", "Inscription simulée réussie. Vous pouvez vous connecter.");
  }

  // La non-correspondance est signalée dès la saisie de la confirmation.
  const liveMismatch = values.confirm && values.confirm !== values.password ? errors.confirm : "";

  return (
    <AuthCard
      title="Créer un compte"
      subtitle="Rejoignez SupNum AI."
      success={success}
      footer={<>Déjà inscrit ? <Link href="/auth/login" className={linkClass}>Se connecter</Link></>}
    >
      <form noValidate onSubmit={handleSubmit} onChange={reset} className="space-y-4">
        <Field {...bind("fullName")} label="Nom complet" autoComplete="name" />
        <Field {...bind("email")} label="Adresse e-mail" type="email" autoComplete="email" />
        <Field {...bind("password")} label="Mot de passe (8 caractères minimum)" type="password" autoComplete="new-password" />
        <Field {...bind("confirm")} label="Confirmer le mot de passe" type="password" autoComplete="new-password"
          error={liveMismatch || (submitted ? errors.confirm : "")} />
        <SubmitButton pending={pending === "form"} disabled={pending !== null} loading="Création du compte…">S’inscrire</SubmitButton>
        <p className="text-center text-sm">
          <Link href="/auth/forgot-password" className={linkClass}>Mot de passe oublié ?</Link>
        </p>
      </form>
      <GoogleButton pending={pending === "google"} disabled={pending !== null}
        onClick={() => { setSubmitted(false); run("google", "Inscription avec Google simulée réussie."); }} />
    </AuthCard>
  );
}
