import { auth, defineMcp } from "@lovable.dev/mcp-js";
import getVoiceProtocol from "./tools/get-voice-protocol";

const projectRef = import.meta.env["VITE_SUPABASE_PROJECT_ID"] ?? "project-ref-unset";

export default defineMcp({
  name: "echo-orbit-visual-companion",
  title: "Echo Orbit Visual Companion",
  version: "0.1.0",
  instructions: "Consulte o protocolo de integração da esfera JARVIS. Conversas e controles da aba só estão disponíveis nas ferramentas locais da página, não neste servidor remoto.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
    requireOAuthClientClaim: true,
  }),
  tools: [getVoiceProtocol],
});