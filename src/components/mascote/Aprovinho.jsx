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

export const Aprovinho = ({ humor = "tranquilo", reacao, tamanho = 80, className, titulo = "Aprovinho" }) => {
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
        {/* capelo */}
        <g transform={fraco ? "rotate(-10 60 30)" : undefined}>
          <path d="M40 30 q20 -8 40 0 v8 q-20 -7 -40 0z" fill="#0f1f3d" />
          <path d="M60 8 L100 22 L60 36 L20 22 Z" fill="#14294d" />
          <path d="M60 8 L100 22 L60 36 L20 22 Z" fill="none" stroke="#24406f" strokeWidth="1" />
          <circle cx="60" cy="22" r="2.6" fill="#e0ad3f" />
          <g className="mascote-borla" style={{ transformOrigin: "60px 22px", transformBox: "view-box" }}>
            <path d="M60 22 L88 28 L88 44" fill="none" stroke="#e0ad3f" strokeWidth="2" strokeLinecap="round" />
            <path d="M85 43 h6 l-1 8 h-4z" fill="#e0ad3f" />
          </g>
        </g>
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
