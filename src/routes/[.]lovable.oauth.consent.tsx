import { createFileRoute, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/.lovable/oauth/consent")({
  ssr: false,
  validateSearch: (s: Record<string, unknown>) => ({ authorization_id: typeof s["authorization_id"] === "string" ? s["authorization_id"] : "" }),
  head: () => ({ meta: [
    { title: "JARVIS — Autorizar conexão de agente" },
    { name: "description", content: "Revise e autorize o acesso de um agente às ferramentas do JARVIS." },
    { property: "og:title", content: "JARVIS — Autorizar conexão de agente" },
    { property: "og:description", content: "Decida quais clientes podem se conectar ao JARVIS usando sua conta." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  beforeLoad: async ({ search, location }) => {
    if (!search.authorization_id) throw new Error("Solicitação de conexão ausente ou inválida.");
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    if (!data.session) throw redirect({ to: "/login", search: { next: location.pathname + location.searchStr + location.hash } });
  },
  loader: async ({ location }) => {
    const id = new URLSearchParams(location.searchStr).get("authorization_id");
    if (!id) throw new Error("Solicitação de conexão ausente.");
    const { data, error } = await supabase.auth.oauth.getAuthorizationDetails(id);
    if (error) throw error;
    if (!data) throw new Error("Esta solicitação não está mais disponível.");
    if ("redirect_url" in data) throw redirect({ href: data.redirect_url });
    return data;
  },
  errorComponent: () => <main className="flex min-h-screen items-center justify-center bg-background p-6 text-foreground"><section className="max-w-md space-y-4"><h1 className="text-xl">Não foi possível abrir a conexão</h1><p className="text-muted-foreground">A solicitação pode ter expirado ou o serviço está indisponível. Inicie uma nova conexão no seu agente.</p><Button asChild variant="outline"><a href="/">Voltar ao JARVIS</a></Button></section></main>,
  component: Consent,
});

function Consent() {
  const details = Route.useLoaderData();
  const { authorization_id } = Route.useSearch();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function decide(approve: boolean) {
    if (busy) return;
    setBusy(true); setError("");
    try {
      const result = approve ? await supabase.auth.oauth.approveAuthorization(authorization_id) : await supabase.auth.oauth.denyAuthorization(authorization_id);
      if (result.error) throw result.error;
      if (!result.data?.redirect_url) throw new Error("Não foi possível retornar ao agente. Inicie uma nova conexão.");
      window.location.assign(result.data.redirect_url);
    } catch (error) { setError(error instanceof Error ? error.message : "Não foi possível concluir a decisão."); setBusy(false); }
  }
  return <main className="flex min-h-screen items-center justify-center bg-background px-5 text-foreground"><section className="w-full max-w-lg space-y-5">
    <p className="font-mono text-primary">J.A.R.V.I.S · CONEXÃO PROTEGIDA</p>
    <h1 className="break-words text-2xl">Conectar {details.client.name} ao JARVIS</h1>
    <p className="break-all text-sm text-muted-foreground">Conta: {details.user.email}</p>
    <p className="break-all text-sm text-muted-foreground">Destino: {details.redirect_uri}</p>
    <p>Este agente poderá consultar o protocolo de voz usando sua autorização.</p>
    <ul className="space-y-2 text-sm text-muted-foreground">{details.scope.split(" ").filter(Boolean).map((scope) => <li key={scope}>{scope === "openid" ? "Identificar sua conta" : scope === "email" ? "Compartilhar seu e-mail" : scope === "profile" ? "Compartilhar seu perfil básico" : `Permissão adicional: ${scope}`}</li>)}</ul>
    <p className="text-sm text-muted-foreground">Suas conversas continuam apenas no navegador e não serão acessadas por este servidor. As permissões do app continuam valendo.</p>
    {error && <p role="alert" className="text-destructive">{error}</p>}
    <div className="flex flex-wrap gap-3"><Button disabled={busy} onClick={() => decide(true)}>Permitir conexão</Button><Button variant="outline" disabled={busy} onClick={() => decide(false)}>Cancelar conexão</Button></div>
  </section></main>;
}