import { defineTool } from "@lovable.dev/mcp-js";

export default defineTool({
  name: "get_voice_protocol",
  title: "Protocolo de voz do JARVIS",
  description: "Consultar o formato WebSocket aceito pela esfera do JARVIS para integrar um aplicativo Python.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: () => ({ content: [{ type: "text", text: 'JARVIS recebe JSON por WebSocket: {"type":"state","value":"idle|listening|thinking|speaking"}; {"type":"audio","rms":0.5,"bands":[0.1,0.3,0.5],"pitch":170} (pitch opcional em Hz); {"type":"caption","text":"Resposta","final":true}; {"type":"transcript","text":"Pergunta"}. A interface envia {"type":"user_text","text":"Pergunta"}. Reconexão: 1500 ms. Graves: laranja; médios: violeta; agudos: ciano. Este servidor consulta apenas o protocolo estático; não lê conversas, estado da esfera ou conexões Python armazenados na aba. Esses dados pertencem às ferramentas locais da página.' }] }),
});