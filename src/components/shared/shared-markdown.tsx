// Rendu Markdown de la PAGE PUBLIQUE — instance DÉDIÉE (revue M-5).
// /shared/<token> se lit SANS session, par un inconnu : elle ne réutilise pas
// le rendu du chat (markdown-content.tsx). Deux barrières structurelles :
//   1. liste blanche d'éléments (`allowedElements`) : tout ce qui n'y figure
//      pas n'est jamais rendu — pas d'image distante (pixel de pistage), pas
//      de case à cocher, pas d'iframe, pas de HTML brut ;
//   2. liste blanche de schémas pour les liens : http, https, mailto et
//      relatif — `javascript:`, `data:` et `file:` restent du texte.
// Pas de coloration shiki ni de bouton « Copier » : hors périmètre public,
// et chaque fonctionnalité en moins est une surface en moins.
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Éléments admis dans une conversation partagée (liste blanche stricte). */
const ELEMENTS_PUBLICS = [
  "p",
  "br",
  "strong",
  "em",
  "del",
  "code",
  "pre",
  "blockquote",
  "ul",
  "ol",
  "li",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "a",
  "hr",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
] as const;

/** Lien sûr pour une page publique : schéma en liste blanche, ou relatif.
 *  Rend `null` — l'appelant affiche alors le texte seul, sans ancre. */
export function lienPublicSur(href: string | undefined): string | null {
  if (!href) return null;
  const valeur = href.trim();
  if (!valeur) return null;
  if (valeur.startsWith("/") || valeur.startsWith("#") || valeur.startsWith("?")) return valeur;
  const schema = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(valeur)?.[1]?.toLowerCase();
  // Sans schéma (ex. « page.html ») : relatif, admis.
  if (!schema) return valeur;
  return schema === "http" || schema === "https" || schema === "mailto" ? valeur : null;
}

export function SharedMarkdown({ content }: { content: string }) {
  return (
    <div className="text-[14px] leading-relaxed">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        allowedElements={[...ELEMENTS_PUBLICS]}
        unwrapDisallowed
        skipHtml
        components={{
          a: ({ children, href }) => {
            const sur = lienPublicSur(typeof href === "string" ? href : undefined);
            if (!sur) return <span>{children}</span>;
            return (
              <a
                href={sur}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="font-medium text-hermes-text underline underline-offset-2 hover:opacity-80"
              >
                {children}
              </a>
            );
          },
          // Bloc de code en texte brut : aucun surligneur, aucun script.
          pre: ({ children }) => (
            <pre className="my-3 overflow-x-auto rounded-lg border border-border bg-muted/40 p-3 font-mono text-[12.5px]">
              {children}
            </pre>
          ),
          code: ({ children, className }) => {
            const texte = String(children ?? "");
            const lang = /language-(\w+)/.exec(className ?? "")?.[1];
            // Même règle que le rendu du chat : bloc si un langage est déclaré
            // ou si le contenu est multiligne, sinon code en ligne.
            const bloc = Boolean(lang) || texte.includes("\n");
            return <code className={cnCode(bloc)}>{texte.replace(/\n$/, "")}</code>;
          },
          table: ({ children }) => (
            <div className="my-3 overflow-x-auto rounded-lg border">
              <table className="w-full text-[13.5px]">{children}</table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border-b bg-muted px-3 py-2 text-left font-semibold">{children}</th>
          ),
          td: ({ children }) => <td className="border-b px-3 py-2 align-top">{children}</td>,
          ul: ({ children }) => <ul className="my-2 list-disc space-y-1 pl-5">{children}</ul>,
          ol: ({ children }) => <ol className="my-2 list-decimal space-y-1 pl-5">{children}</ol>,
          p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
          h1: ({ children }) => (
            <h1 className="mb-2 mt-4 text-lg font-semibold first:mt-0">{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 className="mb-2 mt-4 text-base font-semibold first:mt-0">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="mb-2 mt-3 text-[15px] font-semibold first:mt-0">{children}</h3>
          ),
          h4: ({ children }) => (
            <h4 className="mb-2 mt-3 text-[14px] font-semibold first:mt-0">{children}</h4>
          ),
          h5: ({ children }) => (
            <h5 className="mb-2 mt-3 text-[13.5px] font-semibold first:mt-0">{children}</h5>
          ),
          h6: ({ children }) => (
            <h6 className="mb-2 mt-3 text-[12.5px] font-semibold uppercase tracking-wide first:mt-0">
              {children}
            </h6>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-3 border-l-2 border-hermes pl-3 text-muted-foreground">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-4 border-border" />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

/** Code en ligne (fond discret) ou bloc (le `<pre>` parent porte le cadre). */
function cnCode(bloc: boolean): string {
  return bloc ? "font-mono" : "rounded-md bg-muted px-1.5 py-0.5 font-mono text-[12.5px]";
}
