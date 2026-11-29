import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { oauthReturnPath } from "@/lib/oauth-return-path";

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>) => ({ next: oauthReturnPath(search["next"]) }),
  head: () => ({ meta: [
    { title: "JARVIS — Entrar para conectar agentes" },
    { name: "description", content: "Entre na sua conta para autorizar uma integração de agentes do JARVIS." },
    { property: "og:title", content: "JARVIS — Entrar para conectar agentes" },
    { property: "og:description", content: "Acesso protegido às integrações do JARVIS." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Login,
});

function Login() {
  const { next } = Route.useSearch();
  const [signup, setSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    let alive = true;
    void supabase.auth.getSession().then(({ data }) => { if (alive && data.session) window.location.replace(next); });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => { if (session) window.location.replace(next); });
    return () => { alive = false; data.subscription.unsubscribe(); };
  }, [next]);
  async function submit() {
    setBusy(true); setNotice("");
    try {
      const result = signup
        ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: new URL(next, window.location.origin).href } })
        : await supabase.auth.signInWithPassword({ email, password });
      if (result.error) throw result.error;
      if (result.data.session) window.location.replace(next);
      else setNotice("Confira seu e-mail para confirmar a conta e continuar a conexão.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Não foi possível entrar. Tente novamente."); }
    finally { setBusy(false); }
  }
  async function social(provider: "google" | "lovable") {
    setBusy(true); setNotice("");
    try {
      const callback = new URL("/login", window.location.origin);
      callback.searchParams.set("next", next);
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: callback.href });
      if (result.error) throw result.error;
      if (!result.redirected) {
        const { data } = await supabase.auth.getSession();
        if (data.session) window.location.replace(next);
      }
    } catch (error) { setNotice(error instanceof Error ? error.message : "Não foi possível entrar."); }
    finally { setBusy(false); }
  }
  return <main className="flex min-h-screen items-center justify-center bg-background px-5 text-foreground">
    <section className="w-full max-w-sm space-y-5">
      <p className="font-mono text-primary">J.A.R.V.I.S</p>
      <h1 className="text-2xl">{signup ? "Criar conta" : "Entrar na sua conta"}</h1>
      <Button variant="outline" disabled={busy} className="google-sign-in w-full" onClick={() => social("google")}>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px]"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>Continuar com Google
      </Button>
      <Button variant="outline" disabled={busy} className="w-full" onClick={() => social("lovable")}><LovableMark />Continuar com Lovable</Button>
      <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
        <label className="block text-sm">E-mail<input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 w-full rounded-md border border-input bg-background p-3" /></label>
        <label className="block text-sm">Senha<input type="password" autoComplete={signup ? "new-password" : "current-password"} required minLength={signup ? 8 : 1} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 w-full rounded-md border border-input bg-background p-3" /></label>
        <Button className="w-full" disabled={busy}>{busy ? "Aguarde…" : signup ? "Criar conta" : "Entrar"}</Button>
      </form>
      {notice && <p role="status" className="text-sm text-muted-foreground">{notice}</p>}
      <Button variant="link" disabled={busy} onClick={() => { setSignup(!signup); setNotice(""); }}>{signup ? "Já tenho uma conta" : "Criar uma conta"}</Button>
    </section>
  </main>;
}