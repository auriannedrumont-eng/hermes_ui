// Préchargement bun du mode isolé du runner (`bun scripts/run-tests.ts --e2e
// --iso`) — PAS un banc de test.
//
// Les bancs E2E de scripts/ visent http://localhost:3003 / :3004 en dur
// (service de dev sans jeton). La pile du lanceur tient ces ports AVEC jeton
// et porte la base RÉELLE de l'utilisatrice : ces bancs ne doivent jamais
// s'y brancher. En mode isolé le runner démarre un service JETABLE sur
// 3313/3314 et précharge ce script pour chaque banc : `Manager.open` de
// socket.io-client y renvoie les connexions :3003, le `fetch` global y
// renvoie les requêtes :3004. Les bancs ne sont pas modifiés.
//
// socket.io-client 4.8.4 : « socket.io-client » se résout par esm-debug
// (conditions node + import sous bun) ou esm. On patche le prototype de
// Manager des DEUX constructions possibles, retrouvées comme voisines de
// l'entrée résolue (la carte « exports » du paquet n'expose pas build/) :
// seule celle que le banc importe réellement compte, l'autre est inerte.
const entree = new URL(import.meta.resolve("socket.io-client"));
const CIBLES = [
  entree,
  new URL("../esm/index.js", entree),
  new URL("../esm-debug/index.js", entree),
];

for (const chemin of CIBLES) {
  let mod: any;
  try {
    mod = await import(chemin.href);
  } catch {
    continue;
  }
  const Manager = mod?.Manager;
  if (typeof Manager !== "function" || Manager.prototype.__hermesRedirige) continue;
  const origine = Manager.prototype.open;
  Manager.prototype.open = function (fn: any) {
    if (
      typeof this.uri === "string" &&
      /^http:\/\/(localhost|127\.0\.0\.1):3003(?!\d)/.test(this.uri)
    ) {
      this.uri = this.uri.replace(":3003", ":3313");
    }
    return origine.call(this, fn);
  };
  Manager.prototype.__hermesRedirige = true;
}

// Pièces jointes et fichiers du 3004 : fetch global redirigé de la même façon.
// (Le type de `fetch` porte aussi `preconnect` : seul le comportement d'appel
// est remplacé, d'où l'assertion de type.)
const fetchOrigine = globalThis.fetch;
const fetchRedirige = (input: any, init?: any): Promise<Response> => {
  const u =
    typeof input === "string"
      ? input
      : input && typeof input.url === "string"
        ? input.url
        : "";
  if (/^http:\/\/(localhost|127\.0\.0\.1):3004(?!\d)/.test(u)) {
    input = u.replace(":3004", ":3314");
  }
  return fetchOrigine(input, init);
};
(fetchRedirige as typeof fetch).preconnect = fetchOrigine.preconnect;
globalThis.fetch = fetchRedirige as typeof fetch;
