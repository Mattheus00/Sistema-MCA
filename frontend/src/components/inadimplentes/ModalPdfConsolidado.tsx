import type { Dispatch, SetStateAction } from "react";
import { createPortal } from "react-dom";
import { DownloadPdfIcon, EmailSendIcon } from "@/components/inadimplentes/HonorariosIcons";
import ModalOverlay from "@/components/ui/ModalOverlay";
import {
  descontoPercentualNormalizado,
  resumoDescontoPercentual,
} from "@/hooks/honorariosClienteTypes";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { formatarMoeda } from "@/lib/valorBrasil";

type ModalPdfConsolidadoProps = {
  nomeCliente: string;
  qtdEmAberto: number;
  totalEmAberto: number;
  emailCliente: string;
  descontoPctDigitado: string;
  setDescontoPctDigitado: Dispatch<SetStateAction<string>>;
  gerandoPdfConsolidado: boolean;
  fecharModalPdfConsolidado: () => void;
  baixarPdfTodasCobrancas: () => void;
  enviarPdfTodasCobrancasPorEmail: () => void;
};

export default function ModalPdfConsolidado({
  nomeCliente,
  qtdEmAberto,
  totalEmAberto,
  emailCliente,
  descontoPctDigitado,
  setDescontoPctDigitado,
  gerandoPdfConsolidado,
  fecharModalPdfConsolidado,
  baixarPdfTodasCobrancas,
  enviarPdfTodasCobrancasPorEmail,
}: ModalPdfConsolidadoProps) {
  useBodyScrollLock(true);

  const pct = descontoPercentualNormalizado(descontoPctDigitado);
  const { descontoReais, totalLiquido } = resumoDescontoPercentual(totalEmAberto, pct);

  return createPortal(
    <ModalOverlay onDismiss={fecharModalPdfConsolidado}>
      <div className="modal modal--cadastro modal--pagamento">
        <p className="modal__eyebrow">AVISO DE PENDÊNCIA</p>
        <h2 className="modal__titulo">{nomeCliente}</h2>
        <p className="modal__texto-confirmacao modal__label--full">
          PDF consolidado com <strong>{qtdEmAberto}</strong> período
          {qtdEmAberto === 1 ? "" : "s"} em aberto
          {emailCliente ? (
            <>
              {" · "}Destino: <strong>{emailCliente}</strong>
            </>
          ) : null}
        </p>

        <div className="modal-pdf-consolidado__desconto">
          <label className="registro-inadimplencia__label" htmlFor="pdf-desconto-pct">
            Desconto (%)
          </label>
          <input
            id="pdf-desconto-pct"
            type="text"
            inputMode="decimal"
            placeholder="0"
            value={descontoPctDigitado}
            onChange={(e) => setDescontoPctDigitado(e.target.value)}
            className="registro-inadimplencia__input"
            disabled={gerandoPdfConsolidado}
            aria-describedby="pdf-desconto-previa"
          />
          <dl id="pdf-desconto-previa" className="modal-pdf-consolidado__previa">
            <div className="modal__resumo-item">
              <dt>Total original</dt>
              <dd>{formatarMoeda(totalEmAberto)}</dd>
            </div>
            <div className="modal__resumo-item">
              <dt>Desconto{pct > 0 ? ` (${String(pct).replace(".", ",")}%)` : ""}</dt>
              <dd>{pct > 0 ? `−${formatarMoeda(descontoReais)}` : formatarMoeda(0)}</dd>
            </div>
            <div className="modal__resumo-item modal__resumo-item--destaque">
              <dt>Total com desconto</dt>
              <dd>{formatarMoeda(totalLiquido)}</dd>
            </div>
          </dl>
        </div>

        <p className="modal-cobranca-canal__pergunta">O que deseja fazer com o PDF?</p>
        <div className="modal-pagamento__tipo-tabs modal-cobranca-canal__opcoes">
          <button
            type="button"
            className="modal-pagamento__tipo-tab"
            onClick={() => void baixarPdfTodasCobrancas()}
            disabled={gerandoPdfConsolidado}
          >
            <span className="modal-pagamento__tipo-icone modal-pagamento__tipo-icone--email">
              <DownloadPdfIcon />
            </span>
            <span className="modal-pagamento__tipo-texto">
              <strong>{gerandoPdfConsolidado ? "Gerando PDF…" : "Só baixar PDF"}</strong>
              <small>Salva o arquivo no computador</small>
            </span>
          </button>
          <button
            type="button"
            className="modal-pagamento__tipo-tab"
            onClick={() => void enviarPdfTodasCobrancasPorEmail()}
            disabled={gerandoPdfConsolidado || !emailCliente}
            title={
              !emailCliente ? "Cadastre o e-mail do cliente" : `Envia o PDF para ${emailCliente}`
            }
          >
            <span className="modal-pagamento__tipo-icone modal-pagamento__tipo-icone--email">
              <EmailSendIcon />
            </span>
            <span className="modal-pagamento__tipo-texto">
              <strong>{gerandoPdfConsolidado ? "Enviando…" : "Enviar por e-mail"}</strong>
              <small>
                {emailCliente
                  ? `Envia automaticamente para ${emailCliente}`
                  : "Cadastre o e-mail do cliente"}
              </small>
            </span>
          </button>
        </div>
        <div className="modal__botoes">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={fecharModalPdfConsolidado}
            disabled={gerandoPdfConsolidado}
          >
            Cancelar
          </button>
        </div>
      </div>
    </ModalOverlay>,
    document.body,
  );
}
