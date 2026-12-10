"use client";

import { memo, useEffect, useMemo, useState } from "react";
import { pdf } from "@react-pdf/renderer";

type Props = {
  children: NonNullable<Parameters<typeof pdf>[0]>;
  nomeArquivo: string;
};

function OrcamentoPdfPreview({ children: documento, nomeArquivo }: Props) {
  const [url, setUrl] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);

  // Estabiliza o documento quando apenas a referência React muda.
  // A serialização é utilizada somente como chave de conteúdo, não como documento.
  const assinatura = JSON.stringify(documento.props);
  const documentoEstavel = useMemo(() => documento, [assinatura, documento.type]);

  useEffect(() => {
    let ativo = true;
    let objetoUrl: string | null = null;

    setUrl(null);
    setErro(null);

console.count("[Glass Code] Tentativas de geração do PDF");
console.info("[Glass Code] Iniciando geração da pré-visualização do orçamento");
const inicioGeracao = Date.now();

window.setTimeout(() => {
  if (!ativo) return;

  console.warn("[Glass Code] PDF ainda não terminou após 15 segundos", {
    tempoDecorrido: Date.now() - inicioGeracao,
    tipoDocumento: String(documentoEstavel.type),
    nomeArquivo,
  });
}, 15000);
    void pdf(documentoEstavel)
      .toBlob()
      .then((blob) => {
        if (!ativo) return;
        objetoUrl = URL.createObjectURL(blob);
        setUrl(objetoUrl);
        console.info("[Glass Code] PDF gerado com sucesso", {
  bytes: blob.size,
});
      })
      .catch((error: unknown) => {
        console.error("[Glass Code] Falha na pré-visualização do PDF:", error);
        if (ativo) setErro(error instanceof Error ? error.message : String(error));
      });

    return () => {
      ativo = false;
      if (objetoUrl) URL.revokeObjectURL(objetoUrl);
    };
  }, [documentoEstavel, tentativa]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-center justify-end border-b border-border bg-surface px-4 py-2">
        <button
          type="button"
          disabled={!url}
          onClick={() => {
            if (!url) return;
            const link = document.createElement("a");
            link.href = url;
            link.download = nomeArquivo.replace(/[<>:"/\\|?*]/g, "-");
            document.body.appendChild(link);
            link.click();
            link.remove();
          }}
          className="rounded-lg border border-border px-3 py-2 text-xs font-medium text-text-primary disabled:opacity-40"
        >
          Baixar PDF
        </button>
      </div>
      {url ? (
        <iframe
          title="Visualização do orçamento"
          src={`${url}#toolbar=0`}
          className="min-h-0 w-full flex-1 border-0"
        />
      ) : (
        <div role="status" className="flex flex-1 flex-col items-center justify-center gap-3 px-5 text-center text-sm text-text-secondary">
          {erro ? (
            <>
              <span>Não foi possível gerar o PDF.</span>
              <span className="max-w-xl break-words text-xs text-danger">{erro}</span>
              <button type="button" className="underline" onClick={() => setTentativa((t) => t + 1)}>
                Tentar novamente
              </button>
            </>
          ) : (
            "Preparando visualização…"
          )}
        </div>
      )}
    </div>
  );
}

export default memo(OrcamentoPdfPreview, (anterior, proximo) =>
  anterior.nomeArquivo === proximo.nomeArquivo &&
  anterior.children.type === proximo.children.type &&
  JSON.stringify(anterior.children.props) === JSON.stringify(proximo.children.props)
);
