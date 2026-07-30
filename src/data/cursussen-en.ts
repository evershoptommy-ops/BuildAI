import { bundels, cursussen, tracks, type Bundel, type Cursus, type Track, type TrackId } from './cursussen'

// Engelse vertalingen van de cursusmetadata. Lesinhoud (MDX) blijft
// vooralsnog Nederlands; titels/omschrijvingen zijn hier volledig vertaald.

interface CursusVertaling {
  titel: string
  omschrijving: string
  watJeLeert: string[]
  eindopdracht: string
  lesTitels: string[] // op volgorde van lesnummer
}

export const tracksEn: Record<TrackId, { naam: string; tagline: string }> = {
  'bouwen-met-claude': { naam: 'Building with Claude', tagline: 'From your first tool to full AI agents' },
  'automation-agents': { naam: 'Automation & Agents', tagline: 'Workflows and systems that run themselves' },
  'ondernemen-met-ai': { naam: 'AI Entrepreneurship', tagline: 'From built to sold to scaled' },
  'social-media-ads': { naam: 'AI Social Media & Ads', tagline: 'Content, video and ads on autopilot' },
}

const vertalingen: Record<string, CursusVertaling> = {
  'eerste-ai-tool': {
    titel: 'Build Your First AI Tool',
    omschrijving: 'From zero to a working Chrome extension in one weekend. No coding experience required.',
    watJeLeert: [
      'Install and set up VS Code for AI development',
      'Your first conversation with Claude via the API',
      'Build a Chrome extension that summarizes text',
      'Publish your tool to the Chrome Web Store',
      'Find your first client for your extension',
    ],
    eindopdracht: 'Build a Chrome extension that summarizes LinkedIn profiles in 3 bullet points.',
    lesTitels: [
      'Welcome & what you\'ll build',
      'Installing VS Code + Claude Code',
      'Your first API call to Claude',
      'How Chrome extensions work: manifest.json explained',
      'Building the popup: HTML + CSS',
      'Connecting Claude to your extension',
      'Selecting text and sending it to Claude',
      'Testing and debugging your extension',
      'Publishing to the Chrome Web Store',
      'Your first client: where and how to sell this',
    ],
  },
  'ai-agents-claude': {
    titel: 'Building AI Agents with Claude',
    omschrijving: 'Build autonomous AI agents with the 3-layer architecture: plain-language directives → Claude as orchestrator → deterministic Python scripts with self-annealing loops.',
    watJeLeert: [
      'Understand and apply the 3-layer agent architecture',
      'Use Claude as an orchestrator',
      'Write Python execution scripts with error handling',
      'Build sub-agents and make them work together',
      'Deploy agents on a Raspberry Pi or VPS',
    ],
    eindopdracht: 'Build an agent that scrapes the news daily, summarizes it and emails it to you.',
    lesTitels: [
      'What is an AI agent? Architecture explained',
      'The 3-layer architecture: theory and practice',
      'Writing plain-language directives for Claude',
      'Claude as orchestrator: building system prompts',
      'Python execution scripts: the basics',
      'Self-annealing loops: recovering from errors automatically',
      'Building sub-agents: dividing the work',
      'Letting agents communicate via files or an API',
      'Adding memory to your agent',
      'Setting up logging and monitoring',
      'Deploying on a Raspberry Pi or VPS',
      'Selling your agent as a service',
    ],
  },
  'mcp-claude': {
    titel: 'Building MCP Servers with Claude',
    omschrijving: 'The Model Context Protocol is the standard for connecting Claude to external tools and services. Build your own MCP server and integrate it into VS Code and Claude Code.',
    watJeLeert: [
      'What MCP is and why it\'s becoming the standard',
      'Set up an MCP server in TypeScript',
      'Connect Claude to external APIs through MCP',
      'Define and publish your own MCP tools',
      'Integrate MCP into Claude Code workflows',
    ],
    eindopdracht: 'Build an MCP server that gives Claude access to your Google Drive.',
    lesTitels: [
      'What is MCP and why it matters',
      'MCP architecture: server, client and transport',
      'Your first MCP server in TypeScript',
      'Defining tools: schemas and handlers',
      'Connecting Claude to your MCP server',
      'Integrating an external API through MCP',
      'Error handling and validation in MCP',
      'Integrating MCP into Claude Code',
      'Publishing your MCP server to npm',
      'Selling MCP: use cases and pricing',
    ],
  },
  'seo-agent': {
    titel: 'SEO Agent with DataForSEO',
    omschrijving: 'Fully automate keyword research, content gaps and SEO reporting with Claude and the DataForSEO API.',
    watJeLeert: [
      'Set up and authenticate the DataForSEO API',
      'Automate keyword research with Claude',
      'Build a content gap analysis',
      'Generate automatic SEO reports as PDFs',
      'Sell the agent to marketing agencies',
    ],
    eindopdracht: 'Build an agent that generates a full weekly SEO report for a domain of your choice.',
    lesTitels: [
      'Creating a DataForSEO account and setting up API keys',
      'Exploring the DataForSEO API: endpoints and data',
      'Automating keyword research',
      'Fetching and analyzing SERP data with Claude',
      'Building a content gap analysis',
      'Automating competitor analysis',
      'Processing backlink data',
      'Generating automatic PDF reports',
      'Scheduling the agent with a cron job',
      'Selling to agencies: pitch and pricing',
    ],
  },
  'content-agent': {
    titel: 'Content Publishing Agent',
    omschrijving: 'Generate and publish content to WordPress and Shopify automatically with Claude agents. From keyword to published article without human intervention.',
    watJeLeert: [
      'Connect the WordPress REST API to Claude',
      'Use the Shopify Admin API for product copy',
      'Build a content generation pipeline',
      'Publish SEO-optimized articles automatically',
      'Fetch and add images automatically',
    ],
    eindopdracht: 'Build an agent that generates and publishes one SEO article per day on a WordPress site.',
    lesTitels: [
      'Setting up and authenticating the WordPress REST API',
      'Publishing your first article through the API',
      'Instructing Claude for SEO content',
      'Building the content pipeline: input → generated → published',
      'Fetching images via the Unsplash API',
      'Connecting the Shopify Admin API',
      'Generating product descriptions automatically',
      'Bulk publishing: 50 articles in one run',
      'Building in quality control',
      'Scaling: from 50 to 500 articles per week',
    ],
  },
  'prompt-engineering': {
    titel: 'Prompt Engineering Mastery',
    omschrijving: 'From basic prompts to professional Claude architecture. Learn system prompts, XML tags, chain-of-thought and multi-turn strategies other courses don\'t teach.',
    watJeLeert: [
      'How Claude really works under the hood',
      'Write system prompts that perform consistently',
      'Use XML tags for structured output',
      'Activate chain-of-thought for better reasoning',
      'Build and reuse prompt libraries',
    ],
    eindopdracht: 'Build a reusable prompt library of 10 system prompts for your field.',
    lesTitels: [
      'How Claude thinks: tokenization and context explained',
      'The anatomy of a good prompt',
      'Writing system prompts that actually work',
      'Using XML tags for structured output',
      'Chain-of-thought: making Claude reason',
      'Few-shot prompting: leading by example',
      'Structuring multi-turn conversations',
      'Understanding temperature and parameters',
      'Testing and iterating on prompts',
      'Building a personal prompt library',
    ],
  },
  'n8n-automation': {
    titel: 'n8n AI Automation',
    omschrijving: 'Build powerful no-code AI workflows with n8n and Claude. Automate email, CRM, social media and business processes without writing a single line of code.',
    watJeLeert: [
      'Install and self-host n8n',
      'Integrate Claude as the AI brain in n8n workflows',
      'Automate email, Slack and Google Sheets',
      'Build AI agents that make decisions on their own',
      'Sell workflows as a service',
    ],
    eindopdracht: 'Build a workflow that automatically categorizes and answers incoming email with Claude.',
    lesTitels: [
      'What is n8n and why not Zapier or Make',
      'Self-hosting n8n on Railway: step by step',
      'Building your first workflow',
      'Connecting Claude as an AI node in n8n',
      'Automating email: read, analyze and reply',
      'Using Google Sheets as a database',
      'Setting up webhook triggers',
      'Building an AI agent that answers customer questions',
      'Automating social media: LinkedIn and Instagram',
      'Adding RAG: giving your agent knowledge',
      'Debugging and monitoring workflows',
      'Selling as a service: pricing and finding clients',
    ],
  },
  'rag-systemen': {
    titel: 'Building RAG Systems',
    omschrijving: 'Retrieval-Augmented Generation: connect your own knowledge base to Claude. Build chatbots that answer from your documents, website or database.',
    watJeLeert: [
      'How RAG works: embeddings and vector databases',
      'Set up Supabase or Pinecone as a vector store',
      'Chunk and embed documents',
      'Build a RAG chatbot with Claude',
      'Deploy the chatbot as a widget on your website',
    ],
    eindopdracht: 'Build a chatbot that answers questions based on your own PDF documents.',
    lesTitels: [
      'What is RAG and when to use it',
      'Embeddings explained: how text becomes numbers',
      'Setting up Supabase as a vector database',
      'Chunking documents: strategy and best practices',
      'Generating and storing embeddings',
      'Implementing similarity search',
      'Connecting Claude to your vector store',
      'Building a RAG chatbot with memory',
      'Putting the chatbot on your website as a widget',
      'Selling RAG chatbots: use cases and rates',
    ],
  },
  'voice-agents': {
    titel: 'AI Voice Agents',
    omschrijving: 'Build AI receptionists that book appointments, answer customer questions and qualify leads. Integrate ElevenLabs, Twilio and Claude into one system.',
    watJeLeert: [
      'The ElevenLabs API for realistic voices',
      'Set up Twilio for phone integration',
      'Design conversation flows for voice agents',
      'Claude as the brain of your receptionist',
      'Sell voice agents to businesses',
    ],
    eindopdracht: 'Build a voice agent that books appointments for a fictional hair salon.',
    lesTitels: [
      'Voice agents explained: architecture and possibilities',
      'Setting up your ElevenLabs account and API',
      'Cloning or choosing a voice in ElevenLabs',
      'Connecting Twilio for inbound and outbound calls',
      'Designing conversation flows with Claude',
      'Connecting appointment booking via Cal.com',
      'Testing and refining the agent',
      'Selling to dental practices, restaurants and clinics',
    ],
  },
  'lead-generatie': {
    titel: 'AI Lead Generation Systems',
    omschrijving: 'Build automated systems that find, enrich and reach out to qualified leads every day. Google Maps, LinkedIn and Apollo, driven by Claude.',
    watJeLeert: [
      'Scrape Google Maps for local businesses',
      'Fetch and enrich LinkedIn data',
      'Connect Apollo.io for email verification',
      'Automate personalized outreach with Claude',
      'Sell a lead generation system as a subscription',
    ],
    eindopdracht: 'Build a system that finds 50 qualified leads per day in a niche of your choice.',
    lesTitels: [
      'Lead generation architecture explained',
      'Scraping Google Maps with Python',
      'Enriching LinkedIn data via Apify',
      'Connecting the Apollo.io API for email verification',
      'Scoring prospects with Claude',
      'Generating personalized emails',
      'Sending automatically via SMTP or Instantly',
      'Tracking results in Google Sheets',
      'Selling as a monthly subscription: €500–€2,000/month',
    ],
  },
  'vibe-coding': {
    titel: 'Vibe Coding — Building Apps Without Programming',
    omschrijving: 'Build a complete web app in one day without coding skills. Lovable, Bolt and v0.dev combined with Claude Code, for founders who want to launch fast.',
    watJeLeert: [
      'Compare and choose between Lovable, Bolt and v0.dev',
      'Turn a SaaS idea into a working app',
      'Use Claude Code for custom work',
      'Connect Stripe for payments',
      'Launch your app and get your first paying users',
    ],
    eindopdracht: 'Launch a micro-SaaS with at least one paying user.',
    lesTitels: [
      'Vibe coding explained: what it is and what it isn\'t',
      'Lovable vs Bolt vs v0.dev: which one to pick',
      'Building your first app in Lovable',
      'Using Claude Code for custom work',
      'Connecting a database with Supabase',
      'Adding authentication',
      'Connecting Stripe for payments',
      'Deploying on Vercel',
      'Getting your first users',
      'From free to paid: conversion optimization',
    ],
  },
  'ai-ecommerce': {
    titel: 'AI for E-commerce',
    omschrijving: 'Automate your online store with Claude. From product descriptions and Pinterest content to CRO agents and customer service. Based on experience running a €250k/month store.',
    watJeLeert: [
      'Generate product descriptions automatically at scale',
      'Build a Pinterest content pipeline',
      'Build a CRO agent that analyzes A/B tests',
      'Automate customer service with RAG',
      'Generate and test ad copy',
    ],
    eindopdracht: 'Build a fully automated product page generator for a Shopify store.',
    lesTitels: [
      'AI in e-commerce: where the real value is',
      'Generating product descriptions via the Shopify API',
      'SEO-optimized titles and meta descriptions',
      'Building a Pinterest content pipeline',
      'Adding alt text to images automatically',
      'Building a customer service chatbot with RAG',
      'Processing return requests automatically',
      'CRO agent: analyzing heatmaps with Claude',
      'Generating ad copy for Meta and Pinterest',
      'Automating price optimization',
      'Automating a seasonal content calendar',
      'Building a management reporting system',
    ],
  },
  'verkoop-ai-tool': {
    titel: 'Sell Your AI Tool',
    omschrijving: 'From built to sold. Learn how to price your AI tool, build a landing page, integrate Stripe and find your first paying clients.',
    watJeLeert: [
      'Price your tool correctly (one-time, subscription or custom)',
      'Build a converting landing page with Claude',
      'Integrate Stripe Checkout in 30 minutes',
      'Find your first clients without an ad budget',
      'Scale from 1 to 10 clients',
    ],
    eindopdracht: 'Launch a landing page for your tool with a working Stripe integration.',
    lesTitels: [
      'Pricing strategy: one-time vs subscription vs license',
      'Formulating your value proposition',
      'Building a landing page with Claude Code',
      'Integrating Stripe Checkout',
      'Copywriting for technical products',
      'Finding your first client through LinkedIn',
      'Writing cold outreach with Claude',
      'Collecting and using testimonials',
      'From 1 to 10 clients: what changes',
      'Sole proprietorship or company: when to make the switch',
    ],
  },
  'ai-bureau': {
    titel: 'Starting an AI Agency',
    omschrijving: 'From freelancer to AI agency. Build a scalable offer, win clients, deliver projects and grow to €10k+ per month with AI tools as a service.',
    watJeLeert: [
      'Build a scalable service offering',
      'Win clients through LinkedIn and cold outreach',
      'Structure projects from proposal to delivery',
      'Set up retainers for predictable income',
      'Hire your first employee or subcontractor',
    ],
    eindopdracht: 'Write a complete proposal for a fictional client including scope, timeline and price.',
    lesTitels: [
      'The AI agency model explained: opportunities and pitfalls',
      'Choosing your niche: generalist vs specialist',
      'Assembling and pricing your service packages',
      'Winning your first client without a network',
      'Writing proposals that convert',
      'Project management for AI implementations',
      'Setting up retainers for predictable income',
      'Quality control and client communication',
      'Scaling: subcontractors or employees',
      'Registration, VAT and legal structure for AI agencies',
    ],
  },
}

// ── TRACK 4: AI SOCIAL MEDIA & ADS ──────────────────────────────
Object.assign(vertalingen, {
  'ai-content-strategie': {
    titel: 'AI Content Strategy for Social Media',
    omschrijving: 'Build a complete social media content strategy that Claude executes for you. From audience analysis and tone of voice to an automated content calendar that\'s ready every week without you lifting a finger.',
    watJeLeert: [
      'Run an audience analysis with Claude',
      'Build a tone of voice document Claude always follows',
      'Generate a 30-day content calendar in a single prompt',
      'Choose content types per platform: TikTok, Instagram, Facebook, LinkedIn',
      'Build a content agent that generates fresh ideas every week',
      'Analyze performance and adjust your strategy automatically',
    ],
    eindopdracht: 'Build a fully automated one-month content calendar including a tone of voice document and a weekly ideas agent.',
    lesTitels: [
      'What an AI-driven content strategy is and why it works',
      'Audience analysis with Claude: building personas',
      'Writing a tone of voice document Claude always follows',
      'Choosing content pillars: what you\'ll talk about',
      'Generating a 30-day content calendar in one prompt',
      'Content types per platform: what works where',
      'Evergreen vs. trending content: how Claude tells the difference',
      'Building a content ideas agent that delivers weekly',
      'Analyzing performance with Claude: what works and what doesn\'t',
      'Adjusting your strategy automatically based on data',
    ],
  },
  'tiktok-reels-scripts': {
    titel: 'TikTok & Reels Scripts with Claude',
    omschrijving: 'From zero to viral hooks. Claude writes TikTok and Reels scripts, hooks and captions at scale. Including an agent that analyzes trending audio and formats and writes content around them instantly.',
    watJeLeert: [
      'Understand the anatomy of a viral TikTok hook',
      'Instruct Claude to write hooks that stop the scroll',
      'Write scripts in your own voice with Claude',
      'Build a bulk script generator for 30 videos in one session',
      'Analyze trending audio and align your content with it',
      'Generate captions and hashtags automatically per video',
    ],
    eindopdracht: 'Generate 30 complete TikTok scripts with hooks, body and CTA in your own tone of voice through a Claude agent.',
    lesTitels: [
      'Why the first 3 seconds decide everything',
      'The 7 most effective hook formulas for TikTok and Reels',
      'Training Claude on your tone of voice for video scripts',
      'Writing a complete TikTok script with Claude',
      'Generating bulk scripts: 30 video ideas in one prompt',
      'Analyzing trending formats: duet, stitch, POV, tutorial',
      'Building a trending audio analysis agent',
      'Writing captions that drive clicks',
      'Automating your hashtag strategy with Claude',
      'A/B testing hooks: which one performs best',
    ],
  },
  'meta-advertenties-ai': {
    titel: 'Meta Ads with AI',
    omschrijving: 'Generate complete Meta ad sets for Facebook and Instagram with Claude. From audience research and copywriting to A/B test variants and creative briefs — Claude as your in-house copywriter and strategist.',
    watJeLeert: [
      'Understand the structure of a winning Meta ad',
      'Research and describe audiences with Claude',
      'Generate primary text, headlines and descriptions at scale',
      'Build complete ad sets per funnel stage',
      'Generate A/B test variants for every ad',
      'Write creative briefs for designers or HeyGen',
    ],
    eindopdracht: 'Build a complete Meta ad set for one product or service with awareness, consideration and conversion ads, including 5 A/B test variants per stage.',
    lesTitels: [
      'How Meta ads work: structure and psychology',
      'Funnel stages: awareness, consideration and conversion',
      'Audience research with Claude: who are your customers',
      'The winning ad formula: hook, body, CTA',
      'Writing primary text that converts',
      'Generating headlines and descriptions at scale',
      'Building a complete ad set per funnel stage',
      'Generating A/B test variants: 10 variants per ad',
      'Writing creative briefs for video and imagery',
      'Importing ads into Meta Ads Manager',
      'Analyzing results with Claude: what scales',
      'Automatically rewriting and improving winning ads',
    ],
  },
  'tiktok-ads-ai': {
    titel: 'TikTok Ads with AI',
    omschrijving: 'Spark Ads, In-Feed Ads and TopView hooks built specifically for TikTok. Learn how to turn organic content into profitable paid ads with Claude as your TikTok strategist.',
    watJeLeert: [
      'Understand the difference between TikTok Ads and Meta Ads',
      'Set up Spark Ads from existing organic content',
      'Write In-Feed Ads scripts with Claude',
      'Build UGC-style ads without actors',
      'Research and target TikTok audiences',
      'Understand budget strategies and bidding models',
    ],
    eindopdracht: 'Launch a Spark Ads campaign based on existing organic content and write three In-Feed Ads variants with Claude.',
    lesTitels: [
      'TikTok Ads vs Meta Ads: what works differently and why',
      'TikTok Ads Manager: setting up your account and understanding the structure',
      'Spark Ads: turning organic posts into ads',
      'Writing In-Feed Ads scripts with Claude',
      'The perfect TikTok ad hook: the first 3 seconds',
      'Building UGC-style ads with HeyGen and Claude',
      'Setting up TikTok audiences: interests and lookalikes',
      'Budget strategy: testing vs. scaling',
      'Analyzing results: which metrics really matter',
      'Scaling winning ads and stopping losers',
    ],
  },
  'ai-video-productie': {
    titel: 'AI Video Production Pipeline',
    omschrijving: 'Combine HeyGen, CapCut and Claude into a fully automated video production pipeline. From script to published video without a camera operator, studio or videographer — fully autonomous.',
    watJeLeert: [
      'Set up HeyGen and create an AI avatar',
      'Have Claude write scripts HeyGen can read directly',
      'Add subtitles automatically with CapCut or Whisper',
      'Build a pipeline from script to published video',
      'Generate b-roll and visuals automatically',
      'Bulk video production: 10 videos a day without manual work',
    ],
    eindopdracht: 'Build a fully automated pipeline that generates and publishes one video daily to TikTok and Instagram Reels without manual intervention.',
    lesTitels: [
      'The AI video production pipeline explained: from script to publish',
      'Creating a HeyGen account and setting up your AI avatar',
      'Cloning your voice in HeyGen for authentic videos',
      'Having Claude write scripts HeyGen reads directly',
      'Generating videos automatically through the HeyGen API',
      'Adding subtitles with Whisper or CapCut',
      'Generating b-roll automatically with Pexels or Runway',
      'Editing videos automatically with CapCut templates',
      'Publishing automatically to TikTok and Instagram via API',
      'Bulk production: 10 videos a day fully autonomous',
      'Building in quality control: Claude reviews every video',
      'Selling the pipeline as a service to businesses',
    ],
  },
  'social-media-agent': {
    titel: 'Building a Social Media Agent',
    omschrijving: 'Build one autonomous agent that generates, schedules and publishes content daily to TikTok, Instagram and Facebook through the official APIs. Fully autonomous — you manage the strategy, the agent does the rest.',
    watJeLeert: [
      'Design the architecture of a social media agent',
      'Connect the TikTok, Instagram Graph and Facebook APIs',
      'Build a content generator that creates new posts daily',
      'Schedule automatically at the best times per platform',
      'Monitor engagement and respond to comments automatically',
      'Make the agent self-learning based on performance data',
    ],
    eindopdracht: 'Build a fully autonomous social media agent that generates and publishes content daily to TikTok, Instagram and Facebook for seven days straight without manual intervention.',
    lesTitels: [
      'Social media agent architecture: how the system fits together',
      'Connecting the TikTok API: authentication and permissions',
      'Connecting the Instagram Graph API for automatic publishing',
      'Connecting the Facebook API for page management',
      'Building the content generator: new posts every day',
      'Generating images and videos automatically per post',
      'Smart scheduling: calculating the best times per platform',
      'Publishing automatically to all three platforms',
      'Monitoring engagement: tracking likes, comments and shares',
      'Responding to comments automatically with Claude',
      'Making the agent self-learning: more of what works',
      'Selling the agent as a white-label service to agencies',
    ],
  },
} satisfies Record<string, CursusVertaling>)

// Levert de cursus met vertaalde velden voor de gevraagde locale.
// Valt terug op het Nederlands als er (nog) geen vertaling is.
export function vertaalCursus(cursus: Cursus, locale: string): Cursus {
  if (locale !== 'en') return cursus
  const v = vertalingen[cursus.slug]
  if (!v) return cursus
  return {
    ...cursus,
    titel: v.titel,
    omschrijving: v.omschrijving,
    watJeLeert: v.watJeLeert,
    eindopdracht: v.eindopdracht,
    lessen: cursus.lessen.map((les, i) => ({ ...les, titel: v.lesTitels[i] ?? les.titel })),
  }
}

export function vertaalTrack(track: Track, locale: string): Track {
  if (locale !== 'en') return track
  const v = tracksEn[track.id]
  return { ...track, naam: v.naam, tagline: v.tagline }
}

export function cursussenVoorLocale(locale: string): Cursus[] {
  return cursussen.map(c => vertaalCursus(c, locale))
}

export function tracksVoorLocale(locale: string): Track[] {
  return tracks.map(t => vertaalTrack(t, locale))
}

const bundelsEn: Record<string, { naam: string; omschrijving: string }> = {
  'bundel-bouwen-met-claude': {
    naam: 'Complete bundle: Building with Claude',
    omschrijving: 'All 6 courses from Track 1 — from your first tool to MCP servers and content agents.',
  },
  'bundel-automation-agents': {
    naam: 'Complete bundle: Automation & Agents',
    omschrijving: 'All 4 courses from Track 2 — n8n, RAG, voice agents and lead generation.',
  },
  'bundel-ondernemen-met-ai': {
    naam: 'Complete bundle: AI Entrepreneurship',
    omschrijving: 'All 4 courses from Track 3 — vibe coding, e-commerce, selling and your own AI agency.',
  },
  'bundel-social-media-ads': {
    naam: 'Complete bundle: AI Social Media & Ads',
    omschrijving: 'All 6 courses from Track 4 — from content strategy and TikTok scripts to ads and an autonomous social media agent.',
  },
  'bundel-alles-in-een': {
    naam: 'All-in-one bundle',
    omschrijving: 'All 20 courses, every track, all future updates. The complete Clavify catalog.',
  },
}

export function vertaalBundel(bundel: Bundel, locale: string): Bundel {
  if (locale !== 'en') return bundel
  const v = bundelsEn[bundel.id]
  if (!v) return bundel
  return { ...bundel, naam: v.naam, omschrijving: v.omschrijving }
}

export function bundelsVoorLocale(locale: string): Bundel[] {
  return bundels.map(b => vertaalBundel(b, locale))
}
