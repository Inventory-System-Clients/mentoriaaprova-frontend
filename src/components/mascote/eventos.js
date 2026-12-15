// Reações instantâneas do mascote a algo que o aluno acabou de fazer.
// tipo: aprovado | reprovado | aula | conquista
export const reagirMascote = (tipo, dados = {}) => {
  window.dispatchEvent(new CustomEvent("mascote:reagir", { detail: { tipo, ...dados } }));
};

const sorteio = (lista) => lista[Math.floor(Math.random() * lista.length)];

export const falaDaReacao = ({ tipo, percentual, titulo, especie }, nome) => {
  const n = nome ? `, ${nome}` : "";
  switch (tipo) {
    case "aprovado":
      return { reacao: "comemorar", texto: sorteio([`APROVADO${n}! ${percentual ? `${Math.round(percentual)}% de acertos. ` : ""}Minha energia foi lá em cima!`, `Isso${n}! Mais uma etapa vencida. Que orgulho!`, "Mandou muito bem! Bora para a próxima enquanto o ritmo está bom?"]) };
    case "reprovado":
      return { reacao: "consolar", texto: sorteio([`Não foi dessa vez${n}, mas tudo bem. Revisa os comentários e tenta de novo, eu fico aqui torcendo.`, "Fiquei um pouquinho triste, mas errar é parte do caminho. Que tal rever a videoaula antes?", `${percentual ? `${Math.round(percentual)}% ` : ""}não é o fim. Na próxima você passa, confio em você.`]) };
    case "aula":
      return { reacao: "comemorar", texto: sorteio([`Aula concluída${n}! Senti a energia subindo.`, "Mais uma aula na conta! Agora uma prova para fixar?", "Adoro quando você assiste até o fim. Continua!"]) };
    case "conquista":
      return {
        reacao: "comemorar",
        texto: especie === "trofeu"
          ? `Troféu novo na nossa estante${titulo ? `: ${titulo}` : ""}! Que orgulho${n}!`
          : `Conquista desbloqueada${titulo ? `: ${titulo}` : ""}! Vou pendurar essa medalha no peito.`,
      };
    default:
      return null;
  }
};
