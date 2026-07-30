// Centrale cursuscatalogus — de bron voor catalogus, detailpagina's,
// navigatie, homepage-stats en Stripe-prijzen.

export type Niveau = 'Beginner' | 'Gevorderd' | 'Expert'
export type TrackId = 'bouwen-met-claude' | 'automation-agents' | 'ondernemen-met-ai' | 'social-media-ads'

export interface Les {
  nummer: number
  titel: string
  duur: number // minuten
}

export interface Cursus {
  slug: string
  titel: string
  track: TrackId
  niveau: Niveau
  prijs: number // euro
  omschrijving: string
  watJeLeert: string[]
  lessen: Les[]
  eindopdracht: string
  uitgelicht?: boolean
}

export interface Track {
  id: TrackId
  naam: string
  tagline: string
  emoji: string
}

export interface Bundel {
  id: string
  naam: string
  omschrijving: string
  prijs: number
  cursusSlugs: string[]
}

export const tracks: Track[] = [
  { id: 'bouwen-met-claude', naam: 'Bouwen met Claude', tagline: 'Van eerste tool tot volwaardige AI-agents', emoji: '🛠️' },
  { id: 'automation-agents', naam: 'Automation & Agents', tagline: 'Workflows en systemen die zelfstandig draaien', emoji: '⚡' },
  { id: 'ondernemen-met-ai', naam: 'Ondernemen met AI', tagline: 'Van gebouwd naar verkocht naar geschaald', emoji: '📈' },
  { id: 'social-media-ads', naam: 'AI Social Media & Ads', tagline: 'Content, video en advertenties op de automatische piloot', emoji: '📱' },
]

export const cursussen: Cursus[] = [
  // ── TRACK 1: BOUWEN MET CLAUDE ──────────────────────────────────
  {
    slug: 'eerste-ai-tool',
    titel: 'Bouw je eerste AI-tool',
    track: 'bouwen-met-claude',
    niveau: 'Beginner',
    prijs: 97,
    uitgelicht: true,
    omschrijving: 'Van nul naar een werkende Chrome-extensie in één weekend. Geen programmeerervaring vereist.',
    watJeLeert: [
      'VS Code installeren en instellen voor AI-development',
      'Je eerste gesprek met Claude via de API',
      'Een Chrome-extensie bouwen die tekst samenvat',
      'Je tool publiceren in de Chrome Web Store',
      'Je eerste klant vinden voor je extensie',
    ],
    lessen: [
      { nummer: 1, titel: 'Welkom & wat ga je bouwen', duur: 8 },
      { nummer: 2, titel: 'VS Code + Claude Code installeren', duur: 12 },
      { nummer: 3, titel: 'Je eerste API-call naar Claude', duur: 15 },
      { nummer: 4, titel: 'Hoe Chrome-extensies werken: manifest.json uitgelegd', duur: 10 },
      { nummer: 5, titel: 'De popup bouwen: HTML + CSS', duur: 20 },
      { nummer: 6, titel: 'Claude koppelen aan je extensie', duur: 25 },
      { nummer: 7, titel: 'Tekst selecteren en versturen naar Claude', duur: 20 },
      { nummer: 8, titel: 'Je extensie testen en debuggen', duur: 15 },
      { nummer: 9, titel: 'Publiceren in de Chrome Web Store', duur: 12 },
      { nummer: 10, titel: 'Je eerste klant: waar en hoe verkoop je dit', duur: 18 },
    ],
    eindopdracht: 'Bouw een Chrome-extensie die LinkedIn-profielen samenvat in 3 bullets.',
  },
  {
    slug: 'ai-agents-claude',
    titel: 'AI Agents Bouwen met Claude',
    track: 'bouwen-met-claude',
    niveau: 'Gevorderd',
    prijs: 97,
    omschrijving: 'Bouw autonome AI-agents met de 3-laags architectuur: plain-language directives → Claude als orchestrator → deterministische Python-scripts met self-annealing loops.',
    watJeLeert: [
      'De 3-laags agentarchitectuur begrijpen en toepassen',
      'Claude als orchestrator inzetten',
      'Python-executiescripts schrijven met foutafhandeling',
      'Sub-agents bouwen en laten samenwerken',
      'Agents deployen op een Raspberry Pi of VPS',
    ],
    lessen: [
      { nummer: 1, titel: 'Wat is een AI-agent? Architectuur uitgelegd', duur: 10 },
      { nummer: 2, titel: 'De 3-laags architectuur: theorie en praktijk', duur: 15 },
      { nummer: 3, titel: 'Plain-language directives schrijven voor Claude', duur: 20 },
      { nummer: 4, titel: 'Claude als orchestrator: system prompts opbouwen', duur: 25 },
      { nummer: 5, titel: 'Python-executiescripts: de basis', duur: 20 },
      { nummer: 6, titel: 'Self-annealing loops: fouten automatisch herstellen', duur: 25 },
      { nummer: 7, titel: 'Sub-agents bouwen: taakverdeling', duur: 30 },
      { nummer: 8, titel: 'Agents laten communiceren via bestanden of API', duur: 20 },
      { nummer: 9, titel: 'Geheugen toevoegen aan je agent', duur: 25 },
      { nummer: 10, titel: 'Logging en monitoring instellen', duur: 15 },
      { nummer: 11, titel: 'Deployen op Raspberry Pi of VPS', duur: 20 },
      { nummer: 12, titel: 'Je agent verkopen als dienst', duur: 15 },
    ],
    eindopdracht: 'Bouw een agent die dagelijks nieuws scrapet, samenvat en naar je e-mail stuurt.',
  },
  {
    slug: 'mcp-claude',
    titel: 'MCP Bouwen met Claude',
    track: 'bouwen-met-claude',
    niveau: 'Gevorderd',
    prijs: 97,
    omschrijving: 'Model Context Protocol is de standaard voor het koppelen van Claude aan externe tools en diensten. Bouw je eigen MCP-server en integreer hem in VS Code en Claude Code.',
    watJeLeert: [
      'Wat MCP is en waarom het de standaard wordt',
      'Een MCP-server opzetten in TypeScript',
      'Claude koppelen aan externe APIs via MCP',
      'Je eigen MCP-tools definiëren en publiceren',
      'MCP integreren in Claude Code workflows',
    ],
    lessen: [
      { nummer: 1, titel: 'Wat is MCP en waarom is het belangrijk', duur: 12 },
      { nummer: 2, titel: 'MCP-architectuur: server, client en transport', duur: 15 },
      { nummer: 3, titel: 'Je eerste MCP-server in TypeScript', duur: 25 },
      { nummer: 4, titel: 'Tools definiëren: schema\'s en handlers', duur: 20 },
      { nummer: 5, titel: 'Claude verbinden met je MCP-server', duur: 20 },
      { nummer: 6, titel: 'Een externe API integreren via MCP', duur: 30 },
      { nummer: 7, titel: 'Foutafhandeling en validatie in MCP', duur: 15 },
      { nummer: 8, titel: 'MCP integreren in Claude Code', duur: 20 },
      { nummer: 9, titel: 'Je MCP-server publiceren op npm', duur: 15 },
      { nummer: 10, titel: 'MCP verkopen: use cases en prijsstelling', duur: 12 },
    ],
    eindopdracht: 'Bouw een MCP-server die Claude toegang geeft tot jouw Google Drive.',
  },
  {
    slug: 'seo-agent',
    titel: 'SEO Agent met DataForSEO',
    track: 'bouwen-met-claude',
    niveau: 'Gevorderd',
    prijs: 97,
    omschrijving: 'Automatiseer zoekwoordenonderzoek, contentgaps en SEO-rapportages volledig met Claude en de DataForSEO API.',
    watJeLeert: [
      'DataForSEO API opzetten en authenticeren',
      'Zoekwoordenonderzoek automatiseren met Claude',
      'Contentgap-analyse bouwen',
      'Automatische SEO-rapporten genereren als PDF',
      'De agent verkopen aan marketingbureaus',
    ],
    lessen: [
      { nummer: 1, titel: 'DataForSEO account aanmaken en API-sleutels instellen', duur: 10 },
      { nummer: 2, titel: 'De DataForSEO API verkennen: endpoints en data', duur: 15 },
      { nummer: 3, titel: 'Zoekwoordenonderzoek automatiseren', duur: 25 },
      { nummer: 4, titel: 'SERP-data ophalen en analyseren met Claude', duur: 20 },
      { nummer: 5, titel: 'Contentgap-analyse bouwen', duur: 25 },
      { nummer: 6, titel: 'Concurrentenanalyse automatiseren', duur: 20 },
      { nummer: 7, titel: 'Backlink-data verwerken', duur: 15 },
      { nummer: 8, titel: 'Automatische PDF-rapporten genereren', duur: 20 },
      { nummer: 9, titel: 'De agent inplannen met een cron-job', duur: 12 },
      { nummer: 10, titel: 'Verkopen aan bureaus: pitch en prijsstelling', duur: 15 },
    ],
    eindopdracht: 'Bouw een agent die wekelijks een volledig SEO-rapport genereert voor een domein naar keuze.',
  },
  {
    slug: 'content-agent',
    titel: 'Content Publishing Agent',
    track: 'bouwen-met-claude',
    niveau: 'Gevorderd',
    prijs: 97,
    omschrijving: 'Genereer en publiceer automatisch content naar WordPress en Shopify via Claude-agents. Van zoekwoord naar gepubliceerd artikel zonder menselijke tussenkomst.',
    watJeLeert: [
      'WordPress REST API koppelen aan Claude',
      'Shopify Admin API gebruiken voor productteksten',
      'Contentgeneratie-pipeline bouwen',
      'SEO-geoptimaliseerde artikelen automatisch publiceren',
      'Afbeeldingen automatisch ophalen en toevoegen',
    ],
    lessen: [
      { nummer: 1, titel: 'WordPress REST API instellen en authenticeren', duur: 12 },
      { nummer: 2, titel: 'Je eerste artikel publiceren via de API', duur: 15 },
      { nummer: 3, titel: 'Claude instrueren voor SEO-content', duur: 20 },
      { nummer: 4, titel: 'Contentpipeline bouwen: input → gegenereerd → gepubliceerd', duur: 30 },
      { nummer: 5, titel: 'Afbeeldingen ophalen via Unsplash API', duur: 15 },
      { nummer: 6, titel: 'Shopify Admin API koppelen', duur: 20 },
      { nummer: 7, titel: 'Productbeschrijvingen automatisch genereren', duur: 20 },
      { nummer: 8, titel: 'Bulkpublicatie: 50 artikelen in één run', duur: 25 },
      { nummer: 9, titel: 'Kwaliteitscontrole inbouwen', duur: 15 },
      { nummer: 10, titel: 'Schalen: van 50 naar 500 artikelen per week', duur: 15 },
    ],
    eindopdracht: 'Bouw een agent die elke dag één SEO-artikel genereert en publiceert op een WordPress-site.',
  },
  {
    slug: 'prompt-engineering',
    titel: 'Prompt Engineering Mastery',
    track: 'bouwen-met-claude',
    niveau: 'Beginner',
    prijs: 97,
    omschrijving: 'Van basis prompts naar professionele Claude-architectuur. Leer system prompts, XML-tags, chain-of-thought en multi-turn strategieën die andere cursussen niet leren.',
    watJeLeert: [
      'Hoe Claude écht werkt van binnen',
      'System prompts schrijven die consistent werken',
      'XML-tags gebruiken voor gestructureerde output',
      'Chain-of-thought activeren voor betere redenering',
      'Prompt-bibliotheken bouwen en hergebruiken',
    ],
    lessen: [
      { nummer: 1, titel: 'Hoe Claude denkt: tokenisatie en context uitgelegd', duur: 12 },
      { nummer: 2, titel: 'De anatomie van een goede prompt', duur: 15 },
      { nummer: 3, titel: 'System prompts schrijven die écht werken', duur: 20 },
      { nummer: 4, titel: 'XML-tags gebruiken voor gestructureerde output', duur: 20 },
      { nummer: 5, titel: 'Chain-of-thought: Claude laten nadenken', duur: 15 },
      { nummer: 6, titel: 'Few-shot prompting: voorbeelden geven', duur: 15 },
      { nummer: 7, titel: 'Multi-turn gesprekken structureren', duur: 20 },
      { nummer: 8, titel: 'Temperatuur en parameters begrijpen', duur: 12 },
      { nummer: 9, titel: 'Prompts testen en itereren', duur: 15 },
      { nummer: 10, titel: 'Een persoonlijke promptbibliotheek bouwen', duur: 15 },
    ],
    eindopdracht: 'Bouw een herbruikbare promptbibliotheek van 10 system prompts voor jouw vakgebied.',
  },

  // ── TRACK 2: AUTOMATION & AGENTS ────────────────────────────────
  {
    slug: 'n8n-automation',
    titel: 'n8n AI Automation',
    track: 'automation-agents',
    niveau: 'Beginner',
    prijs: 97,
    uitgelicht: true,
    omschrijving: 'Bouw krachtige no-code AI-workflows met n8n en Claude. Automatiseer e-mail, CRM, social media en bedrijfsprocessen zonder één regel code te schrijven.',
    watJeLeert: [
      'n8n installeren en zelfhosten',
      'Claude integreren als AI-brein in n8n-workflows',
      'E-mail, Slack en Google Sheets automatiseren',
      'AI-agents bouwen die zelfstandig beslissingen nemen',
      'Workflows verkopen als dienst',
    ],
    lessen: [
      { nummer: 1, titel: 'Wat is n8n en waarom geen Zapier of Make', duur: 10 },
      { nummer: 2, titel: 'n8n zelfhosten op Railway: stap voor stap', duur: 20 },
      { nummer: 3, titel: 'Je eerste workflow bouwen', duur: 15 },
      { nummer: 4, titel: 'Claude koppelen als AI-node in n8n', duur: 20 },
      { nummer: 5, titel: 'E-mail automatiseren: lezen, analyseren en beantwoorden', duur: 25 },
      { nummer: 6, titel: 'Google Sheets als database gebruiken', duur: 20 },
      { nummer: 7, titel: 'Webhook-triggers instellen', duur: 15 },
      { nummer: 8, titel: 'Een AI-agent bouwen die klantvragen beantwoordt', duur: 30 },
      { nummer: 9, titel: 'Social media automatiseren: LinkedIn en Instagram', duur: 25 },
      { nummer: 10, titel: 'RAG toevoegen: je agent kennis geven', duur: 20 },
      { nummer: 11, titel: 'Workflows debuggen en monitoren', duur: 15 },
      { nummer: 12, titel: 'Verkopen als dienst: prijsstelling en klanten vinden', duur: 20 },
    ],
    eindopdracht: 'Bouw een workflow die inkomende e-mails automatisch categoriseert en beantwoordt met Claude.',
  },
  {
    slug: 'rag-systemen',
    titel: 'RAG Systemen Bouwen',
    track: 'automation-agents',
    niveau: 'Gevorderd',
    prijs: 97,
    omschrijving: 'Retrieval-Augmented Generation: koppel je eigen kennisbank aan Claude. Bouw chatbots die antwoorden geven op basis van jouw documenten, website of database.',
    watJeLeert: [
      'Hoe RAG werkt: embeddings en vectordatabases',
      'Supabase of Pinecone opzetten als vectorstore',
      'Documenten chunken en embedden',
      'Een RAG-chatbot bouwen met Claude',
      'De chatbot deployen als widget op je website',
    ],
    lessen: [
      { nummer: 1, titel: 'Wat is RAG en wanneer gebruik je het', duur: 12 },
      { nummer: 2, titel: 'Embeddings uitgelegd: hoe tekst wordt omgezet naar getallen', duur: 15 },
      { nummer: 3, titel: 'Supabase opzetten als vectordatabase', duur: 20 },
      { nummer: 4, titel: 'Documenten chunken: strategie en best practices', duur: 20 },
      { nummer: 5, titel: 'Embeddings genereren en opslaan', duur: 25 },
      { nummer: 6, titel: 'Similarity search implementeren', duur: 20 },
      { nummer: 7, titel: 'Claude koppelen aan je vectorstore', duur: 25 },
      { nummer: 8, titel: 'Een RAG-chatbot bouwen met geheugen', duur: 30 },
      { nummer: 9, titel: 'De chatbot als widget op je website plaatsen', duur: 15 },
      { nummer: 10, titel: 'RAG-chatbot verkopen: use cases en tarieven', duur: 12 },
    ],
    eindopdracht: 'Bouw een chatbot die vragen beantwoordt op basis van jouw eigen PDF-documenten.',
  },
  {
    slug: 'voice-agents',
    titel: 'AI Voice Agents',
    track: 'automation-agents',
    niveau: 'Gevorderd',
    prijs: 97,
    omschrijving: 'Bouw AI-telefonisten die afspraken boeken, klantvragen beantwoorden en leads kwalificeren. Integreer ElevenLabs, Twilio en Claude in één systeem.',
    watJeLeert: [
      'ElevenLabs API voor realistische stemmen',
      'Twilio instellen voor telefonische integratie',
      'Conversatieflow bouwen voor voice agents',
      'Claude als brein van je telefonist',
      'Voice agents verkopen aan bedrijven',
    ],
    lessen: [
      { nummer: 1, titel: 'Voice agents uitgelegd: architectuur en mogelijkheden', duur: 12 },
      { nummer: 2, titel: 'ElevenLabs account en API instellen', duur: 15 },
      { nummer: 3, titel: 'Een stem klonen of kiezen in ElevenLabs', duur: 15 },
      { nummer: 4, titel: 'Twilio koppelen voor inkomende en uitgaande gesprekken', duur: 25 },
      { nummer: 5, titel: 'Conversatieflow ontwerpen met Claude', duur: 25 },
      { nummer: 6, titel: 'Afsprakenbeheer koppelen via Cal.com', duur: 20 },
      { nummer: 7, titel: 'De agent testen en verfijnen', duur: 20 },
      { nummer: 8, titel: 'Verkopen aan tandartspraktijken, restaurants en klinieken', duur: 15 },
    ],
    eindopdracht: 'Bouw een voice agent die afspraken boekt voor een fictieve kapper.',
  },
  {
    slug: 'lead-generatie',
    titel: 'AI Lead Generation Systemen',
    track: 'automation-agents',
    niveau: 'Gevorderd',
    prijs: 97,
    omschrijving: 'Bouw geautomatiseerde systemen die dagelijks gekwalificeerde leads vinden, verrijken en benaderen. Google Maps, LinkedIn en Apollo aangestuurd door Claude.',
    watJeLeert: [
      'Google Maps scrapen voor lokale bedrijven',
      'LinkedIn-data ophalen en verrijken',
      'Apollo.io koppelen voor e-mailverificatie',
      'Gepersonaliseerde outreach automatiseren met Claude',
      'Een lead-generatiesysteem verkopen als abonnement',
    ],
    lessen: [
      { nummer: 1, titel: 'Lead generation architectuur uitgelegd', duur: 10 },
      { nummer: 2, titel: 'Google Maps scrapen met Python', duur: 20 },
      { nummer: 3, titel: 'LinkedIn-data verrijken via Apify', duur: 20 },
      { nummer: 4, titel: 'Apollo.io API koppelen voor e-mailverificatie', duur: 15 },
      { nummer: 5, titel: 'Prospects scoren met Claude', duur: 25 },
      { nummer: 6, titel: 'Gepersonaliseerde e-mails genereren', duur: 20 },
      { nummer: 7, titel: 'Automatisch versturen via SMTP of Instantly', duur: 20 },
      { nummer: 8, titel: 'Resultaten bijhouden in Google Sheets', duur: 15 },
      { nummer: 9, titel: 'Verkopen als maandabonnement: €500–€2000/maand', duur: 15 },
    ],
    eindopdracht: 'Bouw een systeem dat dagelijks 50 gekwalificeerde leads vindt in een niche naar keuze.',
  },

  // ── TRACK 3: ONDERNEMEN MET AI ──────────────────────────────────
  {
    slug: 'vibe-coding',
    titel: 'Vibe Coding — Apps Bouwen Zonder Programmeren',
    track: 'ondernemen-met-ai',
    niveau: 'Beginner',
    prijs: 97,
    uitgelicht: true,
    omschrijving: 'Bouw een complete web-app in één dag zonder programmeerkennis. Lovable, Bolt en v0.dev gecombineerd met Claude Code voor ondernemers die snel willen lanceren.',
    watJeLeert: [
      'Lovable, Bolt en v0.dev vergelijken en kiezen',
      'Een SaaS-idee omzetten naar een werkende app',
      'Claude Code gebruiken voor aanpassingen',
      'Stripe koppelen voor betalingen',
      'Je app lanceren en eerste betalende gebruikers krijgen',
    ],
    lessen: [
      { nummer: 1, titel: 'Vibe coding uitgelegd: wat het is en wat niet', duur: 10 },
      { nummer: 2, titel: 'Lovable vs Bolt vs v0.dev: welke kies je', duur: 15 },
      { nummer: 3, titel: 'Je eerste app bouwen in Lovable', duur: 25 },
      { nummer: 4, titel: 'Claude Code gebruiken voor maatwerk', duur: 20 },
      { nummer: 5, titel: 'Database koppelen met Supabase', duur: 20 },
      { nummer: 6, titel: 'Authenticatie toevoegen', duur: 15 },
      { nummer: 7, titel: 'Stripe koppelen voor betalingen', duur: 20 },
      { nummer: 8, titel: 'Deployen op Vercel', duur: 10 },
      { nummer: 9, titel: 'Je eerste gebruikers werven', duur: 15 },
      { nummer: 10, titel: 'Van gratis naar betaald: conversieoptimalisatie', duur: 15 },
    ],
    eindopdracht: 'Lanceer een micro-SaaS met minimaal één betalende gebruiker.',
  },
  {
    slug: 'ai-ecommerce',
    titel: 'AI voor E-commerce',
    track: 'ondernemen-met-ai',
    niveau: 'Expert',
    prijs: 97,
    omschrijving: 'Automatiseer je webshop met Claude. Van productbeschrijvingen en Pinterest-content tot CRO-agents en klantenservice. Gebaseerd op ervaring met een webshop van €250k/maand omzet.',
    watJeLeert: [
      'Productbeschrijvingen automatisch genereren op schaal',
      'Pinterest-content pipeline bouwen',
      'CRO-agent bouwen die A/B-tests analyseert',
      'Klantenservice automatiseren met RAG',
      'Advertentieteksten genereren en testen',
    ],
    lessen: [
      { nummer: 1, titel: 'AI in e-commerce: waar zit de meeste waarde', duur: 12 },
      { nummer: 2, titel: 'Productbeschrijvingen genereren via Shopify API', duur: 20 },
      { nummer: 3, titel: 'SEO-geoptimaliseerde titels en meta-beschrijvingen', duur: 20 },
      { nummer: 4, titel: 'Pinterest-contentpipeline bouwen', duur: 25 },
      { nummer: 5, titel: 'Afbeeldingen automatisch voorzien van alt-tekst', duur: 15 },
      { nummer: 6, titel: 'Klantenservice-chatbot bouwen met RAG', duur: 30 },
      { nummer: 7, titel: 'Retourberichten automatisch verwerken', duur: 20 },
      { nummer: 8, titel: 'CRO-agent: heatmaps analyseren met Claude', duur: 25 },
      { nummer: 9, titel: 'Advertentieteksten genereren voor Meta en Pinterest', duur: 20 },
      { nummer: 10, titel: 'Prijsoptimalisatie automatiseren', duur: 20 },
      { nummer: 11, titel: 'Seizoensgebonden contentcalender automatiseren', duur: 15 },
      { nummer: 12, titel: 'Rapportagesysteem bouwen voor management', duur: 20 },
    ],
    eindopdracht: 'Bouw een volledig geautomatiseerde productpagina-generator voor een Shopify-winkel.',
  },
  {
    slug: 'verkoop-ai-tool',
    titel: 'Verkoop je AI-tool',
    track: 'ondernemen-met-ai',
    niveau: 'Beginner',
    prijs: 97,
    omschrijving: 'Van gebouwd naar verkocht. Leer hoe je je AI-tool prijst, een landingspagina maakt, Stripe integreert en je eerste betalende klanten vindt.',
    watJeLeert: [
      'Je tool correct prijzen (eenmalig, abonnement of op maat)',
      'Een converterende landingspagina bouwen met Claude',
      'Stripe Checkout integreren in 30 minuten',
      'Je eerste klanten vinden zonder advertentiebudget',
      'Van 1 naar 10 klanten schalen',
    ],
    lessen: [
      { nummer: 1, titel: 'Prijsstrategie: eenmalig vs abonnement vs licentie', duur: 12 },
      { nummer: 2, titel: 'Jouw waardepropositie formuleren', duur: 15 },
      { nummer: 3, titel: 'Een landingspagina bouwen met Claude Code', duur: 25 },
      { nummer: 4, titel: 'Stripe Checkout integreren', duur: 20 },
      { nummer: 5, titel: 'Copywriting voor technische producten', duur: 20 },
      { nummer: 6, titel: 'Je eerste klant vinden via LinkedIn', duur: 15 },
      { nummer: 7, titel: 'Cold outreach schrijven met Claude', duur: 15 },
      { nummer: 8, titel: 'Testimonials verzamelen en verwerken', duur: 10 },
      { nummer: 9, titel: 'Van 1 naar 10 klanten: wat verandert er', duur: 15 },
      { nummer: 10, titel: 'ZZP of BV: wanneer maak je de overstap', duur: 12 },
    ],
    eindopdracht: 'Lanceer een landingspagina voor je tool met een werkende Stripe-koppeling.',
  },
  {
    slug: 'ai-bureau',
    titel: 'AI Bureau Starten',
    track: 'ondernemen-met-ai',
    niveau: 'Expert',
    prijs: 97,
    omschrijving: 'Van freelancer naar AI-bureau. Bouw een schaalbaar aanbod, win klanten, lever projecten op en groei naar €10k+ per maand met AI-tools als dienst.',
    watJeLeert: [
      'Een schaalbaar dienstenaanbod bouwen',
      'Klanten werven via LinkedIn en cold outreach',
      'Projecten structureren van offerte tot oplevering',
      'Retainer-constructies opzetten voor vaste inkomsten',
      'Je eerste medewerker of subcontractor aannemen',
    ],
    lessen: [
      { nummer: 1, titel: 'Het AI-bureaumodel uitgelegd: kansen en valkuilen', duur: 12 },
      { nummer: 2, titel: 'Je niche kiezen: generalist vs specialist', duur: 15 },
      { nummer: 3, titel: 'Dienstenpakket samenstellen en prijzen', duur: 20 },
      { nummer: 4, titel: 'Je eerste klant winnen zonder netwerk', duur: 20 },
      { nummer: 5, titel: 'Offerte schrijven die converteert', duur: 15 },
      { nummer: 6, titel: 'Projectmanagement voor AI-implementaties', duur: 20 },
      { nummer: 7, titel: 'Retainers opzetten voor voorspelbaar inkomen', duur: 15 },
      { nummer: 8, titel: 'Kwaliteitscontrole en klantcommunicatie', duur: 15 },
      { nummer: 9, titel: 'Schalen: subcontractors of medewerkers', duur: 15 },
      { nummer: 10, titel: 'KVK, btw en ZZP vs BV voor AI-bureaus', duur: 15 },
    ],
    eindopdracht: 'Schrijf een volledige offerte voor een fictieve klant inclusief scope, timeline en prijs.',
  },

  // ── TRACK 4: AI SOCIAL MEDIA & ADS ──────────────────────────────
  {
    slug: 'ai-content-strategie',
    titel: 'AI Content Strategie voor Social Media',
    track: 'social-media-ads',
    niveau: 'Beginner',
    prijs: 97,
    omschrijving: 'Bouw een volledige social media contentstrategie die Claude voor je uitvoert. Van doelgroepanalyse en tone of voice tot een geautomatiseerde contentkalender die elke week klaarstaat zonder dat jij er naar omkijkt.',
    watJeLeert: [
      'Een doelgroepanalyse uitvoeren met Claude',
      'Een tone of voice document bouwen dat Claude altijd volgt',
      'Een contentkalender van 30 dagen genereren in één prompt',
      'Contenttypes bepalen per platform: TikTok, Instagram, Facebook, LinkedIn',
      'Een content-agent bouwen die wekelijks nieuwe ideeën genereert',
      'Prestaties analyseren en je strategie automatisch bijsturen',
    ],
    lessen: [
      { nummer: 1, titel: 'Wat is een AI-gedreven contentstrategie en waarom werkt het', duur: 10 },
      { nummer: 2, titel: 'Doelgroepanalyse met Claude: persona\'s bouwen', duur: 20 },
      { nummer: 3, titel: 'Tone of voice document schrijven dat Claude altijd volgt', duur: 20 },
      { nummer: 4, titel: 'Contentpijlers bepalen: waar ga je over praten', duur: 15 },
      { nummer: 5, titel: 'Een contentkalender van 30 dagen genereren in één prompt', duur: 25 },
      { nummer: 6, titel: 'Contenttypes per platform: wat werkt waar', duur: 20 },
      { nummer: 7, titel: 'Evergreen vs. trending content: hoe Claude het verschil maakt', duur: 15 },
      { nummer: 8, titel: 'Een content-ideeën agent bouwen die wekelijks levert', duur: 25 },
      { nummer: 9, titel: 'Prestaties analyseren met Claude: wat werkt en wat niet', duur: 20 },
      { nummer: 10, titel: 'Je strategie automatisch bijsturen op basis van data', duur: 15 },
    ],
    eindopdracht: 'Bouw een volledig geautomatiseerde contentkalender voor één maand inclusief tone of voice document en een wekelijkse ideeën-agent.',
  },
  {
    slug: 'tiktok-reels-scripts',
    titel: 'TikTok & Reels Scripts met Claude',
    track: 'social-media-ads',
    niveau: 'Beginner',
    prijs: 97,
    uitgelicht: true,
    omschrijving: 'Van nul naar virale hooks. Claude schrijft TikTok- en Reels-scripts, hooks en captions op schaal. Inclusief een agent die trending audio en formats analyseert en daar direct content omheen schrijft.',
    watJeLeert: [
      'De anatomie van een virale TikTok-hook begrijpen',
      'Claude instrueren om hooks te schrijven die stoppen met scrollen',
      'Scripts schrijven in jouw eigen stem via Claude',
      'Een bulkscript-generator bouwen voor 30 video\'s in één sessie',
      'Trending audio analyseren en content daarop afstemmen',
      'Captions en hashtags automatisch genereren per video',
    ],
    lessen: [
      { nummer: 1, titel: 'Waarom de eerste 3 seconden alles bepalen', duur: 10 },
      { nummer: 2, titel: 'De 7 meest effectieve hook-formules voor TikTok en Reels', duur: 20 },
      { nummer: 3, titel: 'Claude trainen op jouw tone of voice voor video-scripts', duur: 20 },
      { nummer: 4, titel: 'Een volledig TikTok-script schrijven met Claude', duur: 25 },
      { nummer: 5, titel: 'Bulkscripts genereren: 30 video-ideeën in één prompt', duur: 20 },
      { nummer: 6, titel: 'Trending formats analyseren: duet, stitch, POV, tutorial', duur: 15 },
      { nummer: 7, titel: 'Een trending audio-analyse agent bouwen', duur: 25 },
      { nummer: 8, titel: 'Captions schrijven die doorklikken stimuleren', duur: 15 },
      { nummer: 9, titel: 'Hashtag-strategie automatiseren met Claude', duur: 15 },
      { nummer: 10, titel: 'A/B-testen van hooks: welke werkt het beste', duur: 20 },
    ],
    eindopdracht: 'Genereer 30 volledige TikTok-scripts met hooks, body en CTA in jouw eigen tone of voice via een Claude-agent.',
  },
  {
    slug: 'meta-advertenties-ai',
    titel: 'Meta Advertenties met AI',
    track: 'social-media-ads',
    niveau: 'Gevorderd',
    prijs: 97,
    omschrijving: 'Genereer complete Meta-advertentiesets voor Facebook en Instagram met Claude. Van doelgroeponderzoek en copywriting tot A/B-test varianten en creatieve briefings — Claude als je vaste copywriter en strateeg.',
    watJeLeert: [
      'De structuur van een winnende Meta-advertentie begrijpen',
      'Doelgroepen onderzoeken en omschrijven met Claude',
      'Primaire tekst, koppen en beschrijvingen genereren op schaal',
      'Complete advertentiesets bouwen per funnel-fase',
      'A/B-test varianten genereren voor elke advertentie',
      'Creatieve briefings schrijven voor designers of HeyGen',
    ],
    lessen: [
      { nummer: 1, titel: 'Hoe Meta-advertenties werken: structuur en psychologie', duur: 12 },
      { nummer: 2, titel: 'Funnel-fases: awareness, consideration en conversie', duur: 15 },
      { nummer: 3, titel: 'Doelgroeponderzoek met Claude: wie zijn jouw klanten', duur: 20 },
      { nummer: 4, titel: 'De winnende advertentieformule: hook, body, CTA', duur: 20 },
      { nummer: 5, titel: 'Primaire tekst schrijven die converteert', duur: 25 },
      { nummer: 6, titel: 'Koppen en beschrijvingen genereren op schaal', duur: 20 },
      { nummer: 7, titel: 'Complete advertentieset bouwen per funnel-fase', duur: 25 },
      { nummer: 8, titel: 'A/B-test varianten genereren: 10 varianten per advertentie', duur: 20 },
      { nummer: 9, titel: 'Creatieve briefings schrijven voor video en beeld', duur: 15 },
      { nummer: 10, titel: 'Advertenties importeren in Meta Ads Manager', duur: 15 },
      { nummer: 11, titel: 'Resultaten analyseren met Claude: wat schaalt', duur: 20 },
      { nummer: 12, titel: 'Winnende advertenties automatisch herschrijven en verbeteren', duur: 20 },
    ],
    eindopdracht: 'Bouw een complete Meta-advertentieset voor één product of dienst met awareness, consideration en conversie-advertenties inclusief 5 A/B-test varianten per fase.',
  },
  {
    slug: 'tiktok-ads-ai',
    titel: 'TikTok Ads met AI',
    track: 'social-media-ads',
    niveau: 'Gevorderd',
    prijs: 97,
    omschrijving: 'Spark Ads, In-Feed Ads en TopView-hooks specifiek voor TikTok. Leer hoe je organische content omzet naar winstgevende betaalde advertenties met Claude als je TikTok-strateeg.',
    watJeLeert: [
      'Het verschil tussen TikTok Ads en Meta Ads begrijpen',
      'Spark Ads opzetten vanuit bestaande organische content',
      'In-Feed Ads scripts schrijven met Claude',
      'UGC-stijl advertenties bouwen zonder acteurs',
      'TikTok-doelgroepen onderzoeken en targeten',
      'Budgetstrategieën en biedmodellen begrijpen',
    ],
    lessen: [
      { nummer: 1, titel: 'TikTok Ads vs Meta Ads: wat werkt anders en waarom', duur: 12 },
      { nummer: 2, titel: 'TikTok Ads Manager: account instellen en structuur begrijpen', duur: 15 },
      { nummer: 3, titel: 'Spark Ads: organische posts omzetten naar advertenties', duur: 20 },
      { nummer: 4, titel: 'In-Feed Ads scripts schrijven met Claude', duur: 25 },
      { nummer: 5, titel: 'De perfecte TikTok-advertentie hook: eerste 3 seconden', duur: 20 },
      { nummer: 6, titel: 'UGC-stijl advertenties bouwen met HeyGen en Claude', duur: 25 },
      { nummer: 7, titel: 'Doelgroepen instellen op TikTok: interesses en lookalikes', duur: 20 },
      { nummer: 8, titel: 'Budgetstrategie: testen vs. schalen', duur: 15 },
      { nummer: 9, titel: 'Resultaten analyseren: welke metrics tellen echt', duur: 15 },
      { nummer: 10, titel: 'Winnende advertenties schalen en verliezers stoppen', duur: 15 },
    ],
    eindopdracht: 'Lanceer een Spark Ads campagne op basis van bestaande organische content en schrijf drie In-Feed Ads varianten met Claude.',
  },
  {
    slug: 'ai-video-productie',
    titel: 'AI Video Productie Pipeline',
    track: 'social-media-ads',
    niveau: 'Gevorderd',
    prijs: 97,
    omschrijving: 'Combineer HeyGen, CapCut en Claude tot een volledig geautomatiseerde videoproductiepipeline. Van script tot gepubliceerde video zonder cameraman, studio of videograaf — volledig autonoom.',
    watJeLeert: [
      'HeyGen instellen en een AI-avatar aanmaken',
      'Claude scripts laten schrijven die HeyGen direct kan inlezen',
      'Automatisch ondertitels toevoegen via CapCut of Whisper',
      'Een pipeline bouwen van script naar gepubliceerde video',
      'B-roll en visuals automatisch genereren',
      'Bulk-video productie: 10 video\'s per dag zonder handmatig werk',
    ],
    lessen: [
      { nummer: 1, titel: 'De AI-videoproductie pipeline uitgelegd: van script naar publish', duur: 10 },
      { nummer: 2, titel: 'HeyGen account aanmaken en je AI-avatar instellen', duur: 20 },
      { nummer: 3, titel: 'Je stem klonen in HeyGen voor authentieke video\'s', duur: 15 },
      { nummer: 4, titel: 'Claude scripts laten schrijven die HeyGen direct inleest', duur: 25 },
      { nummer: 5, titel: 'Automatisch video\'s genereren via de HeyGen API', duur: 25 },
      { nummer: 6, titel: 'Ondertitels toevoegen met Whisper of CapCut', duur: 20 },
      { nummer: 7, titel: 'B-roll automatisch genereren via Pexels of Runway', duur: 20 },
      { nummer: 8, titel: 'Video\'s automatisch bewerken met CapCut templates', duur: 20 },
      { nummer: 9, titel: 'Automatisch publiceren naar TikTok en Instagram via API', duur: 25 },
      { nummer: 10, titel: 'Bulk-productie: 10 video\'s per dag volledig autonoom', duur: 25 },
      { nummer: 11, titel: 'Kwaliteitscontrole inbouwen: Claude beoordeelt elke video', duur: 15 },
      { nummer: 12, titel: 'De pipeline verkopen als dienst aan bedrijven', duur: 15 },
    ],
    eindopdracht: 'Bouw een volledig geautomatiseerde pipeline die dagelijks één video genereert en publiceert naar TikTok en Instagram Reels zonder handmatige tussenkomst.',
  },
  {
    slug: 'social-media-agent',
    titel: 'Social Media Agent Bouwen',
    track: 'social-media-ads',
    niveau: 'Expert',
    prijs: 97,
    omschrijving: 'Bouw één autonome agent die dagelijks content genereert, plant en publiceert naar TikTok, Instagram en Facebook via de officiële APIs. Volledig autonoom — jij beheert de strategie, de agent doet de rest.',
    watJeLeert: [
      'De architectuur van een social media agent ontwerpen',
      'TikTok, Instagram Graph en Facebook API koppelen',
      'Een content-generator bouwen die dagelijks nieuwe posts maakt',
      'Automatisch plannen op de beste tijdstippen per platform',
      'Engagement monitoren en automatisch reageren op comments',
      'De agent zelflerend maken op basis van prestatiedata',
    ],
    lessen: [
      { nummer: 1, titel: 'Social media agent architectuur: hoe het systeem in elkaar zit', duur: 12 },
      { nummer: 2, titel: 'TikTok API koppelen: authenticatie en permissions', duur: 20 },
      { nummer: 3, titel: 'Instagram Graph API koppelen voor automatisch publiceren', duur: 20 },
      { nummer: 4, titel: 'Facebook API koppelen voor pagina-beheer', duur: 15 },
      { nummer: 5, titel: 'Content-generator bouwen: dagelijks nieuwe posts', duur: 25 },
      { nummer: 6, titel: 'Afbeeldingen en video\'s automatisch genereren per post', duur: 25 },
      { nummer: 7, titel: 'Slim plannen: beste tijdstippen per platform berekenen', duur: 20 },
      { nummer: 8, titel: 'Automatisch publiceren naar alle drie platformen', duur: 25 },
      { nummer: 9, titel: 'Engagement monitoren: likes, comments en shares bijhouden', duur: 20 },
      { nummer: 10, titel: 'Automatisch reageren op comments met Claude', duur: 20 },
      { nummer: 11, titel: 'De agent zelflerend maken: meer van wat werkt', duur: 25 },
      { nummer: 12, titel: 'De agent verkopen als white-label dienst aan bureaus', duur: 15 },
    ],
    eindopdracht: 'Bouw een volledig autonome social media agent die zeven dagen lang dagelijks content genereert en publiceert naar TikTok, Instagram en Facebook zonder handmatige tussenkomst.',
  },
]

export const bundels: Bundel[] = [
  {
    id: 'bundel-bouwen-met-claude',
    naam: 'Compleet pakket: Bouwen met Claude',
    omschrijving: 'Alle 6 cursussen uit Track 1 — van je eerste tool tot MCP-servers en content agents.',
    prijs: 397,
    cursusSlugs: cursussen.filter(c => c.track === 'bouwen-met-claude').map(c => c.slug),
  },
  {
    id: 'bundel-automation-agents',
    naam: 'Compleet pakket: Automation & Agents',
    omschrijving: 'Alle 4 cursussen uit Track 2 — n8n, RAG, voice agents en lead generation.',
    prijs: 297,
    cursusSlugs: cursussen.filter(c => c.track === 'automation-agents').map(c => c.slug),
  },
  {
    id: 'bundel-ondernemen-met-ai',
    naam: 'Compleet pakket: Ondernemen met AI',
    omschrijving: 'Alle 4 cursussen uit Track 3 — vibe coding, e-commerce, verkopen en je eigen AI-bureau.',
    prijs: 297,
    cursusSlugs: cursussen.filter(c => c.track === 'ondernemen-met-ai').map(c => c.slug),
  },
  {
    id: 'bundel-social-media-ads',
    naam: 'Compleet pakket: AI Social Media & Ads',
    omschrijving: 'Alle 6 cursussen uit Track 4 — van contentstrategie en TikTok-scripts tot advertenties en een autonome social media agent.',
    prijs: 397,
    cursusSlugs: cursussen.filter(c => c.track === 'social-media-ads').map(c => c.slug),
  },
  {
    id: 'bundel-alles-in-een',
    naam: 'Alles-in-één pakket',
    omschrijving: 'Alle 20 cursussen, alle tracks, alle toekomstige updates. De complete Clavify catalogus.',
    prijs: 997,
    cursusSlugs: cursussen.map(c => c.slug),
  },
]

// ── Helpers ─────────────────────────────────────────────────────

export function getCursus(slug: string): Cursus | undefined {
  return cursussen.find(c => c.slug === slug)
}

export function getTrack(id: TrackId): Track {
  return tracks.find(t => t.id === id)!
}

export function cursussenPerTrack(id: TrackId): Cursus[] {
  return cursussen.filter(c => c.track === id)
}

/** Werkelijke lesduur in minuten — de enige bron voor elke urenclaim. */
export function cursusMinuten(c: Cursus): number {
  return c.lessen.reduce((som, les) => som + les.duur, 0)
}

/** Uren met één decimaal, bv. 2.6. Nooit naar boven afronden. */
export function cursusUren(c: Cursus): number {
  return Math.round(cursusMinuten(c) / 6) / 10
}

const totaalMinuten = cursussen.reduce((som, c) => som + cursusMinuten(c), 0)

export const stats = {
  aantalCursussen: cursussen.length,
  aantalLessen: cursussen.reduce((sum, c) => sum + c.lessen.length, 0),
  totaalMinuten,
  // floor, want de UI zet er "+" achter — 63,7 uur → "63+"
  totaalUren: Math.floor(totaalMinuten / 60),
}
