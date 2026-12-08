import type { Cliente, Inadimplencia } from "@/types/api";
import { diasEmAtraso, isInadimplenciaEmAberto, saldoDevedorItem } from "@/lib/inadimplentesUtils";
import { parseValorReais } from "@/lib/valorBrasil";

export type ClienteHonorarios = Pick<
  Cliente,
  "id" | "nome" | "cpf" | "email" | "celular" | "telefone"
>;

export type ModalPagamentoState = {
  tipo: "total" | "parcial";
  inadimplencia: Inadimplencia;
  nomeCliente: string;
  descontoDigitado: string;
  valorParcialDigitado: string;
  metodoPagamento: string;
  observacao: string;
  dataPagamento: string;
};

export type InadimplenciaParaCancelar = {
  item: Inadimplencia;
  nomeCliente: string;
};

export type ModalCobrancaCanalState = {
  inadimplencia: Inadimplencia;
};

export const ITENS_POR_PAGINA_HONORARIOS = 12;

export function descontoNormalizado(valorDigitado: string, saldo: number): number {
  const descontoLido = parseValorReais(valorDigitado);
  if (!Number.isFinite(descontoLido) || descontoLido <= 0) return 0;
  if (descontoLido >= saldo) return saldo;
  return descontoLido;
}

/** Interpreta % digitado (0–100). Vazio ou inválido = 0. */
export function descontoPercentualNormalizado(valorDigitado: string): number {
  const limpo = valorDigitado.trim().replace(",", ".");
  if (!limpo) return 0;
  const n = Number(limpo);
  if (!Number.isFinite(n) || n <= 0) return 0;
  if (n >= 100) return 100;
  return Math.round(n * 100) / 100;
}

export function resumoDescontoPercentual(totalOriginal: number, pct: number) {
  const percentual = Number.isFinite(pct) && pct > 0 ? Math.min(100, pct) : 0;
  const total = Number.isFinite(totalOriginal) && totalOriginal > 0 ? totalOriginal : 0;
  const descontoReais = Math.round(total * percentual) / 100;
  const totalLiquido = Math.max(0, Math.round((total - descontoReais) * 100) / 100);
  return { percentual, totalOriginal: total, descontoReais, totalLiquido };
}

export function emailClienteValidoDe(cliente: ClienteHonorarios | null): string {
  return (cliente?.email ?? "").trim();
}

export function resumoHonorarios(itens: Inadimplencia[]) {
  const emAberto = itens.filter(isInadimplenciaEmAberto);
  const totalEmAberto = emAberto.reduce((s, i) => s + saldoDevedorItem(i), 0);
  const qtdEmAberto = emAberto.length;
  const maiorAtraso = emAberto.reduce((max, i) => Math.max(max, diasEmAtraso(i.vencimento)), 0);
  return { emAberto, totalEmAberto, qtdEmAberto, maiorAtraso };
}
