import React, { useEffect, useState } from "react";
import { Wallet, CreditCard, Loader2, CheckCircle2, AlertCircle, QrCode, Copy, Check } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useTickets } from "../../context/TicketsContext";
import { ModalShell } from "../common/ModalShell";
import type { InvoiceItem, Plan } from "../../types";

export const FinanceiroModal: React.FC = () => {
  const { activeModal, setActiveModal } = useTickets();
  const { user } = useAuth();

  const [tab, setTab] = useState<"invoices" | "subscription">("invoices");
  const [invoices, setInvoices] = useState<InvoiceItem[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(false);

  // Checkout / Payment state
  const [payingInvoice, setPayingInvoice] = useState<InvoiceItem | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState<number | "">("");
  const [creatingPayment, setCreatingPayment] = useState(false);
  const [paymentResult, setPaymentResult] = useState<any | null>(null);
  const [copiedPix, setCopiedPix] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [invRes, planRes] = await Promise.allSettled([
        api.get<InvoiceItem[]>("/invoices/all", { params: { pageNumber: 1 } }),
        api.get<Plan[]>("/plans/listpublic"),
      ]);
      if (invRes.status === "fulfilled") {
        setInvoices(Array.isArray(invRes.value.data) ? invRes.value.data : []);
      }
      if (planRes.status === "fulfilled") {
        const plist = Array.isArray(planRes.value.data) ? planRes.value.data : [];
        setPlans(plist);
        if (plist.length > 0 && !selectedPlanId) {
          setSelectedPlanId(user?.company?.planId || plist[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeModal === "financeiro") {
      loadData();
    }
  }, [activeModal]);

  const handlePay = async (inv: InvoiceItem | null, plan?: Plan) => {
    setCreatingPayment(true);
    setPaymentResult(null);
    try {
      const targetPlan =
        plan ||
        plans.find((p) => p.id === (selectedPlanId || user?.company?.planId)) ||
        plans[0];

      const { data } = await api.post("/subscription", {
        invoiceId: inv?.id,
        price: String(inv?.value ?? targetPlan?.value ?? 0),
        users: String(targetPlan?.users ?? 5),
        connections: String(targetPlan?.connections ?? 2),
        plan: targetPlan ? JSON.stringify(targetPlan) : "{}",
      });
      setPaymentResult(data);
    } catch (err: any) {
      alert(
        err?.response?.data?.message ||
          "Não foi possível gerar pagamento. Verifique se o Gateway de Pagamento está configurado."
      );
    } finally {
      setCreatingPayment(false);
    }
  };

  const trialDaysLeft = (() => {
    const dt = user?.company?.dueDate;
    if (!dt) return null;
    const diff = new Date(dt).getTime() - Date.now();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  })();

  const pixCode =
    paymentResult?.qrcode?.qrcode ||
    paymentResult?.qrcode ||
    paymentResult?.pixCopiaECola ||
    paymentResult?.emv ||
    "";

  return (
    <ModalShell
      open={activeModal === "financeiro"}
      onClose={() => setActiveModal(null)}
      title="Financeiro & Assinatura"
      subtitle="Consulte suas faturas, vencimentos e opções de pagamento"
      icon={<Wallet size={19} />}
      size="lg"
    >
      <div className="px-5 pt-2.5 bg-gray-50 dark:bg-[#182229] border-b border-gray-200 dark:border-[#222e35] flex gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setTab("invoices")}
          className={`px-3 py-2 text-xs font-semibold border-b-2 transition ${
            tab === "invoices"
              ? "border-whatsapp-green text-whatsapp-green"
              : "border-transparent text-gray-500"
          }`}
        >
          Faturas ({invoices.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("subscription")}
          className={`px-3 py-2 text-xs font-semibold border-b-2 transition flex items-center gap-1.5 ${
            tab === "subscription"
              ? "border-whatsapp-green text-whatsapp-green"
              : "border-transparent text-gray-500"
          }`}
        >
          <CreditCard size={13} />
          <span>Assinatura & Plano</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {paymentResult && (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col items-center gap-3 text-center">
            <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <QrCode size={16} />
              <span>Pagamento PIX Gerado</span>
            </div>
            {pixCode && typeof pixCode === "string" && (
              <>
                <div className="p-3 bg-white rounded-xl">
                  <QRCodeSVG value={pixCode} size={170} />
                </div>
                <div className="flex gap-2 w-full max-w-md">
                  <input
                    type="text"
                    readOnly
                    value={pixCode}
                    className="flex-1 px-2.5 py-1.5 text-[11px] font-mono rounded-lg bg-white dark:bg-[#202c33] border border-gray-200 dark:border-[#2a3942]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(pixCode);
                      setCopiedPix(true);
                      setTimeout(() => setCopiedPix(false), 2000);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-whatsapp-green text-white text-xs font-semibold flex items-center gap-1"
                  >
                    {copiedPix ? <Check size={12} /> : <Copy size={12} />}
                    <span>Copiar</span>
                  </button>
                </div>
              </>
            )}
            <button
              type="button"
              onClick={() => {
                setPaymentResult(null);
                setPayingInvoice(null);
                loadData();
              }}
              className="text-xs text-gray-500 underline"
            >
              Fechar
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 size={22} className="animate-spin text-whatsapp-green" />
          </div>
        ) : tab === "invoices" ? (
          invoices.length === 0 ? (
            <div className="text-center py-12 text-xs text-gray-400">
              Nenhuma fatura encontrada para esta empresa.
            </div>
          ) : (
            <div className="space-y-2">
              {invoices.map((inv) => {
                const isPaid = inv.status === "paid";
                const overdue = !isPaid && new Date(inv.dueDate).getTime() < Date.now();
                return (
                  <div
                    key={inv.id}
                    className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                      overdue
                        ? "bg-red-500/5 border-red-500/30"
                        : "bg-gray-50 dark:bg-[#182229] border-gray-200 dark:border-[#222e35]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold">
                          Fatura #{inv.id} — {inv.detail || "Mensalidade"}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 ${
                            isPaid
                              ? "bg-emerald-500/15 text-emerald-500"
                              : overdue
                              ? "bg-red-500/15 text-red-500"
                              : "bg-amber-500/15 text-amber-500"
                          }`}
                        >
                          {isPaid ? <CheckCircle2 size={10} /> : <AlertCircle size={10} />}
                          {isPaid ? "Pago" : overdue ? "Vencida" : "Em Aberto"}
                        </span>
                      </div>
                      <div className="text-[11px] text-gray-500 mt-0.5">
                        Valor:{" "}
                        <strong>
                          R$ {Number(inv.value || 0).toFixed(2).replace(".", ",")}
                        </strong>{" "}
                        • Vencimento: {new Date(inv.dueDate).toLocaleDateString("pt-BR")}
                      </div>
                    </div>

                    {!isPaid && (
                      <button
                        type="button"
                        disabled={creatingPayment && payingInvoice?.id === inv.id}
                        onClick={() => {
                          setPayingInvoice(inv);
                          handlePay(inv);
                        }}
                        className="px-4 py-1.5 rounded-xl bg-whatsapp-green text-white text-xs font-semibold hover:bg-whatsapp-green/90 self-start sm:self-center"
                      >
                        {creatingPayment && payingInvoice?.id === inv.id ? "Gerando..." : "Pagar"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35]">
                <span className="text-[11px] text-gray-500 block">Status da Assinatura</span>
                <span className="text-sm font-bold text-gray-900 dark:text-[#e9edef] mt-1 block">
                  {trialDaysLeft !== null
                    ? trialDaysLeft >= 0
                      ? `Válida por mais ${trialDaysLeft} dia(s)`
                      : `Vencida há ${Math.abs(trialDaysLeft)} dia(s)`
                    : "Licença Ativa"}
                </span>
              </div>
              <div className="p-4 rounded-xl bg-gray-50 dark:bg-[#182229] border border-gray-200 dark:border-[#222e35]">
                <span className="text-[11px] text-gray-500 block">E-mail de Cobrança</span>
                <span className="text-sm font-bold text-gray-900 dark:text-[#e9edef] mt-1 block">
                  {user?.company?.email || user?.email || "-"}
                </span>
              </div>
            </div>

            {plans.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300">
                  Planos Disponíveis
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {plans.map((p) => (
                    <div
                      key={p.id}
                      className={`p-4 rounded-2xl border space-y-2 ${
                        user?.company?.planId === p.id
                          ? "border-whatsapp-green bg-whatsapp-green/5"
                          : "border-gray-200 dark:border-[#222e35] bg-gray-50 dark:bg-[#182229]"
                      }`}
                    >
                      <div className="text-sm font-bold">{p.name}</div>
                      <div className="text-lg font-black text-whatsapp-green">
                        {p.currency || "BRL"} {Number(p.value || 0).toFixed(2)}
                      </div>
                      <ul className="text-[11px] text-gray-500 space-y-1">
                        <li>• {p.users} usuários</li>
                        <li>• {p.connections} conexões WhatsApp</li>
                        <li>• {p.queues} filas / setores</li>
                      </ul>
                      <button
                        type="button"
                        disabled={creatingPayment}
                        onClick={() => handlePay(null, p)}
                        className="w-full py-1.5 rounded-xl bg-whatsapp-green text-white text-xs font-semibold"
                      >
                        Assinar / Renovar
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </ModalShell>
  );
};

export default FinanceiroModal;
