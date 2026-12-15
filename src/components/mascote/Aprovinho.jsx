import { useId } from "react";

// Aprovinho: o mascote da Mentoria Aprova. Uma bolinha dourada de capelo,
// desenhada em SVG, com uma expressão para cada humor:
// radiante, feliz, tranquilo, preocupado, triste e saudade.
// "reacao" (comemorar | consolar) sobrepõe o humor por alguns segundos.

const CORES = {
  vivo: ["#f7d77a", "#e0ad3f", "#b9862a"],
  apagado: ["#e6dcc2", "#c8b78e", "#a3926b"],
};

const Olhos = ({ humor }) => {
  if (humor === "radiante" || humor === "comemorar") {
    // Olhos fechados de alegria (^ ^)
    return (
      <g fill="none" stroke="#1b2540" strokeWidth="4" strokeLinecap="round">
        <path d="M37 66 q8 -9 16 0" />
        <path d="M67 66 q8 -9 16 0" />
      </g>
    );
  }
  const triste = humor === "triste" || humor === "saudade";
  const preocupado = humor === "preocupado" || humor === "consolar";
  const olharY = humor === "saudade" ? 4 : 0;
  return (
    <g>
      <g className="mascote-piscar">
        <ellipse cx="45" cy="66" rx="8.5" ry={triste ? 8 : 10} fill="#fff" />
        <ellipse cx="75" cy="66" rx="8.5" ry={triste ? 8 : 10} fill="#fff" />
        <circle cx="46" cy={67 + olharY} r="5.2" fill="#1b2540" />
        <circle cx="76" cy={67 + olharY} r="5.2" fill="#1b2540" />
        <circle cx="48" cy={64.5 + olharY} r="1.8" fill="#fff" />
        <circle cx="78" cy={64.5 + olharY} r="1.8" fill="#fff" />
      </g>
      {triste && (
        // Pálpebras caídas
        <g fill="currentColor" className="mascote-palpebra">
          <path d="M36 60 q9 -4 18 2 v4 h-18 z" />
          <path d="M66 62 q9 -6 18 -2 v6 h-18 z" />
        </g>
      )}
      {(triste || preocupado) && (
        <g fill="none" stroke="#1b2540" strokeWidth="3" strokeLinecap="round">
          <path d="M37 53 l13 -5" />
          <path d="M83 53 l-13 -5" />
        </g>
      )}
    </g>
  );
};

const Boca = ({ humor }) => {
  switch (humor) {
    case "radiante":
    case "comemorar":
      return (
        <g>
          <path d="M46 80 q14 18 28 0 z" fill="#7a2232" />
          <path d="M52 87 q8 6 16 0 q-8 -4 -16 0z" fill="#ef7b8a" />
        </g>
      );
    case "feliz":
      return <path d="M48 81 q12 11 24 0" fill="none" stroke="#1b2540" strokeWidth="3.6" strokeLinecap="round" />;
    case "tranquilo":
      return <path d="M52 82 q8 5 16 0" fill="none" stroke="#1b2540" strokeWidth="3.4" strokeLinecap="round" />;
    case "preocupado":
    case "consolar":
      return <path d="M50 85 q5 -4 10 0 q5 4 10 0" fill="none" stroke="#1b2540" strokeWidth="3.2" strokeLinecap="round" />;
    case "triste":
      return <path d="M50 88 q10 -9 20 0" fill="none" stroke="#1b2540" strokeWidth="3.4" strokeLinecap="round" />;
    default: // saudade
      return <path d="M53 89 q7 -6 14 0" fill="none" stroke="#1b2540" strokeWidth="3.2" strokeLinecap="round" className="mascote-tremer" />;
  }
};

// ------------------------------------------------- guarda-roupa (por id)
// Os ids e os níveis de cada item vêm do servidor (services/mascote/visual.js).
const COR_MEDALHA = { bronze: ["#d08a4f", "#9a5b2c"], prata: ["#dfe5ee", "#9aa6b8"], ouro: ["#f7d77a", "#c9972e"] };

const Capelo = () => (
  <>
    <path d="M40 30 q20 -8 40 0 v8 q-20 -7 -40 0z" fill="#0f1f3d" />
    <path d="M60 8 L100 22 L60 36 L20 22 Z" fill="#14294d" />
    <path d="M60 8 L100 22 L60 36 L20 22 Z" fill="none" stroke="#24406f" strokeWidth="1" />
    <circle cx="60" cy="22" r="2.6" fill="#e0ad3f" />
    <g className="mascote-borla" style={{ transformOrigin: "60px 22px", transformBox: "view-box" }}>
      <path d="M60 22 L88 28 L88 44" fill="none" stroke="#e0ad3f" strokeWidth="2" strokeLinecap="round" />
      <path d="M85 43 h6 l-1 8 h-4z" fill="#e0ad3f" />
    </g>
  </>
);

const Bone = () => (
  <>
    <path d="M31 42 Q32 12 60 12 Q88 12 89 42 Q60 34 31 42 Z" fill="#1d4ed8" />
    <path d="M60 12 v26" stroke="#1e40af" strokeWidth="1.5" />
    <path d="M86 40 Q104 36 112 44 Q100 48 84 45 Z" fill="#1e3a8a" />
    <circle cx="60" cy="12.5" r="3" fill="#1e3a8a" />
    <text x="50" y="33" fontSize="12" fontWeight="800" fontFamily="Geist, sans-serif" fill="#f2c14e">A</text>
  </>
);

const Gorro = () => (
  <>
    <path d="M29 44 Q28 12 60 10 Q92 12 91 44 Z" fill="#be123c" />
    <rect x="27" y="36" width="66" height="10" rx="5" fill="#9f1239" />
    <path d="M38 37v8 M48 37v8 M58 37v8 M68 37v8 M78 37v8" stroke="#881337" strokeWidth="1.5" />
    <circle cx="60" cy="8" r="7" fill="#fecdd3" />
  </>
);

const Coroa = () => (
  <>
    <path d="M34 36 L34 12 L47 24 L60 6 L73 24 L86 12 L86 36 Z" fill="#f2c14e" stroke="#b9862a" strokeWidth="2" strokeLinejoin="round" />
    <rect x="33" y="33" width="54" height="7" rx="2" fill="#e0ad3f" stroke="#b9862a" strokeWidth="1.5" />
    <circle cx="47" cy="36.5" r="2.2" fill="#dc2626" />
    <circle cx="60" cy="36.5" r="2.6" fill="#2563eb" />
    <circle cx="73" cy="36.5" r="2.2" fill="#16a34a" />
    <circle cx="60" cy="8" r="2.4" fill="#fff7d6" />
  </>
);

const CABECA = { capelo: Capelo, bone: Bone, gorro: Gorro, coroa: Coroa };

const Oculos = ({ escuros }) => (
  <g>
    {escuros ? (
      <>
        <rect x="33" y="57" width="24" height="17" rx="6" fill="#111827" opacity="0.92" />
        <rect x="63" y="57" width="24" height="17" rx="6" fill="#111827" opacity="0.92" />
        <path d="M37 60 l6 0" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
        <path d="M67 60 l6 0" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
      </>
    ) : (
      <>
        <circle cx="45" cy="66" r="12" fill="#ffffff" fillOpacity="0.15" stroke="#1b2540" strokeWidth="2.6" />
        <circle cx="75" cy="66" r="12" fill="#ffffff" fillOpacity="0.15" stroke="#1b2540" strokeWidth="2.6" />
      </>
    )}
    <path d="M56 64 q4 -4 8 0" fill="none" stroke="#1b2540" strokeWidth="2.4" />
    <path d="M33 63 L21 58 M87 63 L99 58" stroke="#1b2540" strokeWidth="2.4" strokeLinecap="round" />
  </g>
);

const Gravata = () => (
  <g>
    <path d="M60 97 L46 89 L46 105 Z" fill="#14294d" />
    <path d="M60 97 L74 89 L74 105 Z" fill="#14294d" />
    <circle cx="60" cy="97" r="4" fill="#0b1f3a" />
    <circle cx="51" cy="95" r="1.2" fill="#e0ad3f" /><circle cx="69" cy="99" r="1.2" fill="#e0ad3f" />
  </g>
);

const Cachecol = () => (
  <g>
    <path d="M24 90 Q60 106 96 90 L96 100 Q60 116 24 100 Z" fill="#dc2626" />
    <path d="M36 94 v10 M48 98 v10 M60 99 v10 M72 98 v10 M84 94 v10" stroke="#fff" strokeWidth="2.5" opacity="0.7" />
    <rect x="72" y="100" width="10" height="20" rx="3" fill="#b91c1c" />
  </g>
);

const PESCOCO = { gravata: Gravata, cachecol: Cachecol };

// Capa: desenhada antes do corpo, aparece pelas laterais.
const Capa = () => <path d="M34 50 Q60 40 86 50 L112 120 Q60 132 8 120 Z" fill="#7c3aed" />;

const Medalha = ({ nivel, ladoDireito }) => {
  const [claro, escuro] = COR_MEDALHA[nivel] || COR_MEDALHA.bronze;
  const x = ladoDireito ? 86 : 60;
  return (
    <g>
      <path d={`M${x - 5} 88 L${x} 98 L${x + 5} 88`} fill="none" stroke="#1d4ed8" strokeWidth="3" strokeLinejoin="round" />
      <circle cx={x} cy="102" r="6.5" fill={claro} stroke={escuro} strokeWidth="1.8" />
      <path d={`M${x} 98.5 l1.2 2.4 2.6 .4 -1.9 1.8 .5 2.6 -2.4 -1.3 -2.4 1.3 .5 -2.6 -1.9 -1.8 2.6 -.4z`} fill={escuro} />
    </g>
  );
};

export const Aprovinho = ({ humor = "tranquilo", reacao, tamanho = 80, className, titulo = "Aprovinho", visual, medalha }) => {
  const roupa = visual || { cabeca: "capelo" };
  const ChapeuAtual = roupa.cabeca ? CABECA[roupa.cabeca] : null;
  const PescocoAtual = roupa.pescoco ? PESCOCO[roupa.pescoco] : null;
  const id = useId().replace(/:/g, "");
  const exibido = reacao || humor;
  const fraco = !reacao && (humor === "triste" || humor === "saudade");
  const [claro, medio, escuro] = fraco ? CORES.apagado : CORES.vivo;
  const feliz = ["radiante", "feliz", "comemorar"].includes(exibido);
  const animacao = reacao === "comemorar" ? "mascote-pular" : reacao === "consolar" ? "mascote-assentir" : fraco ? "mascote-murchar" : exibido === "radiante" ? "mascote-saltitar" : "mascote-respirar";
  return (
    <svg viewBox="0 0 120 130" width={tamanho} height={(tamanho * 130) / 120} className={className} role="img" aria-label={titulo} style={{ color: medio, overflow: "visible" }}>
      <defs>
        <radialGradient id={`corpo-${id}`} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor={claro} />
          <stop offset="100%" stopColor={medio} />
        </radialGradient>
      </defs>
      <ellipse cx="60" cy="124" rx={fraco ? 30 : 26} ry="4.5" fill="#0b1f3a" opacity="0.12" />
      <g className={animacao} style={{ transformOrigin: "60px 122px", transformBox: "view-box" }}>
        {roupa.costas === "capa" && <Capa />}
        {/* pés */}
        <ellipse cx="46" cy="118" rx="9" ry="5" fill={escuro} />
        <ellipse cx="74" cy="118" rx="9" ry="5" fill={escuro} />
        {/* braços */}
        {feliz ? (
          <g fill={medio}>
            <ellipse cx="19" cy="66" rx="7" ry="13" transform="rotate(35 19 66)" className="mascote-acenar" style={{ transformOrigin: "26px 78px", transformBox: "view-box" }} />
            <ellipse cx="101" cy="66" rx="7" ry="13" transform="rotate(-35 101 66)" />
          </g>
        ) : (
          <g fill={medio}>
            <ellipse cx="22" cy={fraco ? 94 : 88} rx="7" ry="12" transform={`rotate(${fraco ? 8 : 15} 22 88)`} />
            <ellipse cx="98" cy={fraco ? 94 : 88} rx="7" ry="12" transform={`rotate(${fraco ? -8 : -15} 98 88)`} />
          </g>
        )}
        {/* corpo */}
        <path d="M60 30 C88 30 102 52 102 80 C102 106 84 120 60 120 C36 120 18 106 18 80 C18 52 32 30 60 30 Z" fill={`url(#corpo-${id})`} />
        <ellipse cx="60" cy="98" rx="24" ry="17" fill="#fff" opacity={fraco ? 0.25 : 0.35} />
        {/* bochechas */}
        {feliz && <g fill="#f08a8a" opacity="0.55"><ellipse cx="32" cy="80" rx="6" ry="3.6" /><ellipse cx="88" cy="80" rx="6" ry="3.6" /></g>}
        <Olhos humor={exibido} />
        <Boca humor={exibido} />
        {/* lágrima */}
        {(exibido === "saudade" || exibido === "triste") && <path d="M86 74 q4 7 0 10 q-4 -3 0 -10z" fill="#7cc3f2" className="mascote-lagrima" />}
        {(roupa.rosto === "oculos" || roupa.rosto === "oculos_escuros") && <Oculos escuros={roupa.rosto === "oculos_escuros"} />}
        {PescocoAtual && <PescocoAtual />}
        {medalha && <Medalha nivel={medalha} ladoDireito={Boolean(PescocoAtual)} />}
        {/* chapéu (capelo por padrão) */}
        {ChapeuAtual && <g transform={fraco ? "rotate(-10 60 30)" : undefined}><ChapeuAtual /></g>}
        {/* brilhos de alegria */}
        {(exibido === "radiante" || exibido === "comemorar") && (
          <g fill="#f2c14e" className="mascote-brilho">
            <path d="M8 34 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5z" />
            <path d="M110 40 l2 4.5 4.5 2 -4.5 2 -2 4.5 -2 -4.5 -4.5 -2 4.5 -2z" />
          </g>
        )}
        {exibido === "saudade" && (
          <g fill="#94a3b8" fontFamily="Geist, sans-serif" fontWeight="700" className="mascote-zz">
            <text x="98" y="26" fontSize="12">z</text>
            <text x="106" y="16" fontSize="9">z</text>
          </g>
        )}
      </g>
    </svg>
  );
};

export const HUMOR_ROTULO = {
  radiante: "Radiante",
  feliz: "Feliz",
  tranquilo: "De boa",
  preocupado: "Preocupado",
  triste: "Triste",
  saudade: "Com saudade",
};
