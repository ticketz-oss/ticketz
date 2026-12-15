import React, { useState } from "react";
import { Code2, Send, Copy, Check, Loader2, Upload } from "lucide-react";
import axios from "axios";
import { getBackendUrl } from "../../services/api";
import { useTickets } from "../../context/TicketsContext";
import { ModalShell } from "../common/ModalShell";

export const MessagesApiModal: React.FC = () => {
  const { activeModal, setActiveModal, whatsapps } = useTickets();

  const [tab, setTab] = useState<"docs" | "text" | "media">("docs");
  const [token, setToken] = useState(() => whatsapps.find((w) => w.token)?.token || "");
  const [number, setNumber] = useState("");
  const [body, setBody] = useState("");
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [copiedCurl, setCopiedCurl] = useState(false);

  const backendUrl = getBackendUrl();
  const baseUrl = backendUrl.startsWith("http")
    ? backendUrl
    : `${window.location.origin}/backend`;
  const endpoint = `${baseUrl}/api/messages/send`;

  const curlExample = `curl -X POST "${endpoint}" \\
  -H "Authorization: Bearer ${token || "SEU_TOKEN"}" \\
  -H "Content-Type: application/json" \\
  -d '{"number": "5511999999999", "body": "Olá via API Ticketz!"}'`;

  const handleSendText = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setFeedback(null);
    try {
      await axios.post(
        endpoint,
        { number, body },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setFeedback({ type: "ok", text: "Mensagem de texto enviada com sucesso!" });
      setBody("");
    } catch (err: any) {
      setFeedback({
        type: "err",
        text: err?.response?.data?.message || err?.response?.data?.error || "Erro ao enviar mensagem.",
      });
    } finally {
      setSending(false);
    }
  };

  const handleSendMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaFile) return;
    setSending(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append("number", number);
      fd.append("body", mediaFile.name);
      fd.append("medias", mediaFile);
      await axios.post(endpoint, fd, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });
      setFeedback({ type: "ok", text: "Arquivo de mídia enviado com sucesso!" });
      setMediaFile(null);
    } catch (err: any) {
      setFeedback({
        type: "err",
        text: err?.response?.data?.message || err?.response?.data?.error || "Erro ao enviar mídia.",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <ModalShell
      open={activeModal === "messagesApi"}
      onClose={() => setActiveModal(null)}
      title="API de Mensagens"
      subtitle="Documentação e simulador de disparo HTTP REST"
      icon={<Code2 size={19} />}
      size="lg"
    >
      <div className="px-5 pt-2.5 bg-gray-50 dark:bg-[#182229] border-b border-gray-200 dark:border-[#222e35] flex gap-2 shrink-0">
        {[
          { id: "docs" as const, label: "Documentação" },
          { id: "text" as const, label: "Testar Texto" },
          { id: "media" as const, label: "Testar Mídia" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              setFeedback(null);
            }}
            className={`px-3 py-2 text-xs font-semibold border-b-2 transition ${
              tab === t.id
                ? "border-whatsapp-green text-whatsapp-green"
                : "border-transparent text-gray-500"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
        {feedback && (
          <div
            className={`p-3 rounded-xl font-medium ${
              feedback.type === "ok"
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                : "bg-red-500/10 text-red-500 border border-red-500/30"
            }`}
          >
            {feedback.text}
          </div>
        )}

        {tab === "docs" && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35] space-y-2">
              <div className="font-bold text-gray-900 dark:text-[#e9edef]">Endpoint Principal</div>
              <code className="block p-2.5 rounded-lg bg-white dark:bg-[#111b21] border border-gray-200 dark:border-[#2a3942] font-mono break-all">
                POST {endpoint}
              </code>
              <ul className="list-disc pl-5 space-y-1 text-gray-600 dark:text-gray-300 text-[11px] pt-1">
                <li>
                  Configure o token na aba <strong>Conexões → Editar → Token da API</strong>.
                </li>
                <li>
                  O campo <code>number</code> aceita número completo com DDI+DDD (ex:{" "}
                  <code>5544999999999</code>) ou JID de grupo (<code>...@g.us</code>).
                </li>
                <li>
                  Para texto use <code>Content-Type: application/json</code> com{" "}
                  <code>{`{ number, body }`}</code>. Para arquivos use <code>multipart/form-data</code>{" "}
                  com campo <code>medias</code>.
                </li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-[#0d1117] text-gray-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-400">Exemplo cURL</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(curlExample);
                    setCopiedCurl(true);
                    setTimeout(() => setCopiedCurl(false), 2000);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-[11px] flex items-center gap-1"
                >
                  {copiedCurl ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                  <span>{copiedCurl ? "Copiado" : "Copiar"}</span>
                </button>
              </div>
              <pre className="font-mono text-[11px] overflow-x-auto whitespace-pre-wrap">
                {curlExample}
              </pre>
            </div>
          </div>
        )}

        {(tab === "text" || tab === "media") && (
          <form
            onSubmit={tab === "text" ? handleSendText : handleSendMedia}
            className="space-y-3 max-w-lg"
          >
            <div>
              <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                Token da Conexão *
              </label>
              <input
                type="text"
                required
                placeholder="Token cadastrado em Conexões"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                Número ou JID *
              </label>
              <input
                type="text"
                required
                placeholder="5544999999999 ou 120363...@g.us"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942] font-mono"
              />
            </div>

            {tab === "text" ? (
              <div>
                <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                  Mensagem *
                </label>
                <textarea
                  rows={4}
                  required
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="w-full p-3 rounded-xl bg-gray-50 dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                />
              </div>
            ) : (
              <div>
                <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                  Arquivo / Mídia *
                </label>
                <label className="flex items-center justify-center gap-2 p-4 rounded-xl border border-dashed border-gray-300 dark:border-[#2a3942] cursor-pointer hover:border-whatsapp-green">
                  <Upload size={16} className="text-whatsapp-green" />
                  <span>{mediaFile ? mediaFile.name : "Selecionar arquivo para envio"}</span>
                  <input
                    type="file"
                    required
                    className="hidden"
                    onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
            )}

            <button
              type="submit"
              disabled={sending}
              className="px-4 py-2 rounded-xl bg-whatsapp-green text-white font-semibold flex items-center gap-2 disabled:opacity-50"
            >
              {sending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
              <span>Enviar Teste</span>
            </button>
          </form>
        )}
      </div>
    </ModalShell>
  );
};

export default MessagesApiModal;
