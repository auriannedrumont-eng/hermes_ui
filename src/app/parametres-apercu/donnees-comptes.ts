// Les comptes de l'aperçu — les services en ligne que le moteur sait brancher par
// un compte (les « connecteurs hébergés » du portail Nous). Le catalogue est RÉEL :
// 61 services au 17/12, avec leur vrai nom, leur description et leur catégorie,
// tels que `connectors.catalog` les rend (relevé par `db/catalogue-comptes.mjs`).
// Les descriptions gardent la langue du catalogue ; les catégories sont dites en
// français à l'écran. Les comptes connectés, eux, sont des données fictives de
// l'aperçu : aucun n'est connecté pour de vrai.

import type { Exception } from "./donnees-types";

/** L'état d'un compte connecté, tel que le moteur le dit (`EtatCompte`, chat-protocol) —
 *  « revoque » et « inactif » sont les deux états que l'aperçu n'avait pas encore vus. */
export type EtatCompte = "actif" | "en-attente" | "a-reconnecter" | "revoque" | "inactif";

/** L'état en mots, et sa couleur quand c'est une exception. */
export const MOTS_ETAT: Record<EtatCompte, { mots: string; exception?: Exception }> = {
  actif: { mots: "Active" },
  "en-attente": { mots: "Pending", exception: "action" },
  "a-reconnecter": { mots: "Needs reconnecting", exception: "erreur" },
  revoque: { mots: "Revoked" },
  inactif: { mots: "Inactive" },
};

/** Les huit catégories du catalogue, dites en français. */
export const CATEGORIES: Record<string, string> = {
  Commerce: "Commerce",
  Communication: "Communication",
  "Data and monitoring": "Data & monitoring",
  "Design and media": "Design & media",
  Developer: "Development",
  "Files and docs": "Files & documents",
  "Sales and support": "Sales & support",
  "Work management": "Work management",
};

export type Connecteur = { slug: string; nom: string; description: string; categorie: string };

/** Le catalogue public, dans l'ordre où le portail le rend (par identifiant). */
export const CATALOGUE_COMPTES: Connecteur[] = [
  { slug: "adobe_marketing_agent_mcp", nom: "Adobe Marketing Agent", description: "Use Adobe Marketing Agent through Hermes", categorie: "Developer" },
  { slug: "ahrefs_mcp", nom: "Ahrefs", description: "Use Ahrefs through Hermes", categorie: "Developer" },
  { slug: "airtable", nom: "Airtable", description: "Read and edit bases, tables, and records", categorie: "Files and docs" },
  { slug: "amplitude_mcp", nom: "Amplitude", description: "Use Amplitude through Hermes", categorie: "Developer" },
  { slug: "apollo", nom: "Apollo", description: "Find contacts and manage outreach", categorie: "Sales and support" },
  { slug: "asana", nom: "Asana", description: "Read and manage tasks and projects", categorie: "Work management" },
  { slug: "ashby", nom: "Ashby", description: "Read and manage candidates, jobs, and interviews", categorie: "Sales and support" },
  { slug: "better_stack_mcp", nom: "Better Stack", description: "Investigate monitors, incidents, and logs", categorie: "Data and monitoring" },
  { slug: "box", nom: "Box", description: "Find, read, and manage files and folders", categorie: "Files and docs" },
  { slug: "calendly", nom: "Calendly", description: "Read bookings and manage scheduling links", categorie: "Work management" },
  { slug: "canva_mcp", nom: "Canva", description: "Find, create, and edit designs", categorie: "Design and media" },
  { slug: "cashfree_payments_mcp", nom: "Cashfree Payments", description: "Use Cashfree Payments through Hermes", categorie: "Developer" },
  { slug: "circleback_mcp", nom: "Circleback", description: "Use Circleback through Hermes", categorie: "Developer" },
  { slug: "clickhouse_mcp", nom: "ClickHouse", description: "Query ClickHouse Cloud data", categorie: "Data and monitoring" },
  { slug: "clickup_mcp", nom: "Clickup", description: "Use Clickup through Hermes", categorie: "Developer" },
  { slug: "cloudflare_mcp", nom: "Cloudflare", description: "Manage zones, DNS, Workers, and storage", categorie: "Developer" },
  { slug: "coinbase_agents_mcp", nom: "Coinbase Agents", description: "Use Coinbase Agents through Hermes", categorie: "Developer" },
  { slug: "coinbase_wallet_mcp", nom: "Coinbase Wallet", description: "Use Coinbase Wallet through Hermes", categorie: "Developer" },
  { slug: "confluence", nom: "Confluence", description: "Search, read, and write wiki pages", categorie: "Files and docs" },
  { slug: "customerio_mcp", nom: "Customer.io", description: "Manage people, campaigns, and broadcasts", categorie: "Sales and support" },
  { slug: "datadog_mcp", nom: "Datadog", description: "Investigate metrics, logs, incidents, and dashboards", categorie: "Data and monitoring" },
  { slug: "discordbot", nom: "Discord Bot", description: "Post and moderate in a server as a bot", categorie: "Communication" },
  { slug: "gmail", nom: "Gmail", description: "Read, search, draft, and send email", categorie: "Communication" },
  { slug: "googlecalendar", nom: "Google Calendar", description: "Read your schedule and create or change events", categorie: "Work management" },
  { slug: "googledocs", nom: "Google Docs", description: "Read, write, and edit documents", categorie: "Files and docs" },
  { slug: "googledrive", nom: "Google Drive", description: "Find, read, and organise files", categorie: "Files and docs" },
  { slug: "googlesheets", nom: "Google Sheets", description: "Read and edit spreadsheets", categorie: "Files and docs" },
  { slug: "googleslides", nom: "Google Slides", description: "Create, read, and edit presentations", categorie: "Files and docs" },
  { slug: "googletasks", nom: "Google Tasks", description: "Read and manage to-do lists", categorie: "Work management" },
  { slug: "granola_mcp", nom: "Granola", description: "Search meeting notes and transcripts", categorie: "Work management" },
  { slug: "greptile_mcp", nom: "Greptile", description: "Use Greptile through Hermes", categorie: "Developer" },
  { slug: "higgsfield_mcp", nom: "Higgsfield", description: "Use Higgsfield through Hermes", categorie: "Developer" },
  { slug: "intercom_mcp", nom: "Intercom", description: "Read conversations, contacts, and help articles", categorie: "Sales and support" },
  { slug: "jira", nom: "Jira", description: "Search, create, and update issues", categorie: "Work management" },
  { slug: "linear", nom: "Linear", description: "Search, create, and update issues and projects", categorie: "Work management" },
  { slug: "memelord_mcp", nom: "Memelord", description: "Use Memelord through Hermes", categorie: "Developer" },
  { slug: "metabase", nom: "Metabase", description: "Run questions and read dashboards", categorie: "Data and monitoring" },
  { slug: "mintlify_mcp", nom: "Mintlify", description: "Search and read product documentation", categorie: "Developer" },
  { slug: "neon_mcp", nom: "Neon", description: "Manage Postgres projects and branches, and run SQL", categorie: "Developer" },
  { slug: "notion", nom: "Notion", description: "Search, read, and edit pages and databases", categorie: "Files and docs" },
  { slug: "pandadoc_mcp", nom: "PandaDoc", description: "Create, send, and track documents", categorie: "Files and docs" },
  { slug: "peopledatalabs", nom: "People Data Labs", description: "Look up people and company records", categorie: "Sales and support" },
  { slug: "plaid_mcp", nom: "Plaid", description: "Use Plaid through Hermes", categorie: "Developer" },
  { slug: "plain", nom: "Plain", description: "Read and answer customer support threads", categorie: "Sales and support" },
  { slug: "posthog_mcp", nom: "PostHog", description: "Query product analytics and feature flags", categorie: "Data and monitoring" },
  { slug: "pylon_mcp", nom: "Pylon", description: "Use Pylon through Hermes", categorie: "Developer" },
  { slug: "railway", nom: "Railway", description: "Manage projects, services, and deployments", categorie: "Developer" },
  { slug: "ramp_mcp", nom: "Ramp", description: "Use Ramp through Hermes", categorie: "Developer" },
  { slug: "resend_mcp", nom: "Resend", description: "Send and manage transactional email", categorie: "Communication" },
  { slug: "semrush", nom: "Semrush", description: "Research keywords, domains, and competitors", categorie: "Data and monitoring" },
  { slug: "sendgrid", nom: "SendGrid", description: "Send email and manage lists and templates", categorie: "Communication" },
  { slug: "sentry_mcp", nom: "Sentry", description: "Investigate issues, events, and releases", categorie: "Data and monitoring" },
  { slug: "shopify", nom: "Shopify", description: "Manage products, orders, and customers", categorie: "Commerce" },
  { slug: "slack", nom: "Slack", description: "Read and post messages, and search channels", categorie: "Communication" },
  { slug: "statsig_mcp", nom: "Statsig", description: "Use Statsig through Hermes", categorie: "Developer" },
  { slug: "stripe_mcp", nom: "Stripe", description: "Read and manage customers, products, and payments", categorie: "Commerce" },
  { slug: "supabase", nom: "Supabase", description: "Manage projects, databases, and functions", categorie: "Developer" },
  { slug: "todoist_mcp", nom: "Todoist", description: "Use Todoist through Hermes", categorie: "Developer" },
  { slug: "turso", nom: "Turso", description: "Manage SQLite databases and groups", categorie: "Developer" },
  { slug: "vercel_mcp", nom: "Vercel", description: "Manage projects and deployments, and read logs", categorie: "Developer" },
  { slug: "wispr_flow_mcp", nom: "Wispr Flow", description: "Use Wispr Flow through Hermes", categorie: "Developer" },
];

/** Un compte connecté : son service, son libellé, son état — et l'identifiant de la connexion
 *  côté moteur, quand la source le connaît (CompteConnexion.id) : la reconnexion et le retrait
 *  le reprennent ; les comptes d'exemple n'en ont pas. */
export type Compte = { slug: string; libelle: string; etat: EtatCompte; id?: string };

/** Trois comptes d'exemple, un par état — de quoi voir la règle des teintes. */
export const COMPTES_EXEMPLES: Compte[] = [
  { slug: "gmail", libelle: "Gmail", etat: "actif" },
  { slug: "googlecalendar", libelle: "Google Calendar", etat: "en-attente" },
  { slug: "airtable", libelle: "Airtable", etat: "a-reconnecter" },
];
