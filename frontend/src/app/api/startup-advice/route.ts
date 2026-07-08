import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

interface Competitor {
  name: string;
  advantage: string;
}

interface SWOT {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

interface StartupAdviceResponse {
  businessModel: string;
  revenueStreams: string[];
  targetCustomers: string[];
  competitors: Competitor[];
  swot: SWOT;
  goToMarket: string[];
  investmentReadiness: string;
  pitchSummary: string;
  startupScore: number;
}

function getMockStartupAdvice(
  idea: string,
  industry: string,
  targetAudience: string
): StartupAdviceResponse {
  const normIndustry = industry || "Other";
  const userAudience = targetAudience || "General system users and business teams";
  const userIdea = idea || "A generic software service or SaaS application prototype";

  // Compute a dynamic score based on input completeness
  let score = 75;
  if (idea.length > 50) score += 5;
  if (targetAudience.length > 20) score += 5;
  if (industry !== "Other") score += 5;

  let businessModel = "B2B SaaS Subscription model";
  let revenueStreams = ["Tiered subscription packages for administrative users.", "Custom enterprise API volume rates."];
  let targetCustomers = [userAudience, "Project managers looking for automation.", "SME operational leads."];
  let competitors: Competitor[] = [
    { name: "Legacy Spreadsheets & Manual Auditing", advantage: "Real-time automated syncing reduces operational audits from weeks to seconds." },
    { name: "Enterprise Consultancy Groups", advantage: "Software-as-a-Service approach provides constant tracking at a fraction of standard consulting retainer rates." }
  ];
  const strengths = ["Low-cost serverless API integration paths.", "User-friendly client interface designs with seamless authentication."];
  const weaknesses = ["Heavy dependence on user prompt completeness or configuration schemas.", "Lack of native integration support for outdated enterprise databases."];
  const opportunities = ["Emerging regulatory compliance policies demanding audited reporting metrics.", "White-label partnerships with consulting brokers or agencies."];
  const threats = ["Fast-moving open-source alternatives in the Github repository directories.", "API changes or breaking updates from standard cloud providers."];
  let goToMarket = ["Leverage open-source developer indexes (Github, ProductHunt) to build initial developer traction.", "Partner with boutique audit agencies to provide software as a premium add-on value."];
  let investmentReadiness = "Viable for Seed funding round. Capital requirement: ~$150k to hires core engineers and finalize integrations.";
  const pitchSummary = `For ${userAudience} who struggle with manual administrative constraints, our solution implements automated serverless workflows to achieve goals like: "${userIdea}". Unlike legacy spreadsheets, our tool processes data in real-time to save hours.`;

  // Customise reports based on selected industry
  const ind = normIndustry.toLowerCase();
  if (ind.includes("health")) {
    businessModel = "B2B2C licensing & HIPAA-compliant subscription portals";
    revenueStreams = [
      "Patient monthly subscriptions for premium prediction forecasting graphs ($9.99/mo).",
      "Clinic-side portals for patient cohort tracking ($199/mo/doctor)."
    ];
    targetCustomers = [
      userAudience,
      "Endocrinologists and metabolic health clinics.",
      "Corporate wellness program administrators."
    ];
    competitors = [
      { name: "Dexcom/Abbott Retro App Exports", advantage: "Provides predictive trend alerts 2-3 hours in advance, rather than retrospective static logs." },
      { name: "Generic Fitness & Nutrition Loggers", advantage: "Correlates direct glycemic sensor telemetry with meals automatically rather than manual entries." }
    ];
    strengths.push("Direct Bluetooth syncing with Continuous Glucose Monitor (CGM) sensors.");
    weaknesses.push("Medical verification cycles and FDA clearance requirements for predictive software.");
    opportunities.push("Integrations with digital health insurance packages and wellness credit schemes.");
    threats.push("Stricter HIPAA data transit compliance parameters and hardware encryption locks.");
    goToMarket = [
      "Engage metabolic health micro-influencers and nutrition coaches to run pilot cohorts.",
      "Integrate with wellness benefits platforms to acquire B2B corporate users."
    ];
    investmentReadiness = "Highly fundable by Digital Health VCs. Requires a Pre-Seed of ~$250k to conduct clinical validation checks and lock HIPAA audits.";
  } else if (ind.includes("climate") || ind.includes("sustain")) {
    businessModel = "Enterprise Carbon Accounting SaaS & Transaction Commission";
    revenueStreams = [
      "Annual subscription tiers based on corporate revenue auditing sizes.",
      "Commission fees (2.5%) on offset purchases completed via the platform dashboard."
    ];
    targetCustomers = [
      userAudience,
      "Compliance officers at medium-sized manufacturing companies.",
      "Sustainability consulting agencies."
    ];
    competitors = [
      { name: "Manual GHG Excel sheets & Annual Consulting Audits", advantage: "Continuous real-time API utility metering vs. slow retroactive yearly consulting audits." },
      { name: "Generic Carbon Offsetting Portals", advantage: "Provides direct API auditing ledger documentation rather than unverified offset purchases." }
    ];
    strengths.push("Direct automated API utility meter data ingestion loops.");
    weaknesses.push("Complex Scope 3 supply-chain calculation variables that are difficult to automate.");
    opportunities.push("Emerging CSRD compliance regulations requiring verifiable carbon ledger audits.");
    threats.push("Fluctuations in global carbon credits prices and greenwashing allegations.");
    goToMarket = [
      "Target sustainability consulting agencies as channel distributors to reach SME clients.",
      "Establish active listings on carbon registries and green enterprise indexes."
    ];
    investmentReadiness = "Strong fit for Impact & ClimateTech VCs. Capital requirement: ~$200k to refine Scope 3 accounting models and partner with utility grids.";
  } else if (ind.includes("defi") || ind.includes("web3")) {
    businessModel = "Transaction protocol fees & API subscription gates";
    revenueStreams = [
      "Protocol transaction fee (0.15%) on all ledger transactions.",
      "Developer subscription rates to access full historical API queries."
    ];
    targetCustomers = [
      userAudience,
      "Decentralised finance liquidity providers.",
      "Smart-contract developers needing low-latency indexed blocks data."
    ];
    competitors = [
      { name: "Legacy Centralised Finance Indexes", advantage: "Trustless, decentralized ledgers with instant settlement and auditable transparent transaction history." },
      { name: "Manual Blockchain Explorers", advantage: "Automated alert pipelines and custom query hooks vs. manual transaction searches." }
    ];
    strengths.push("Low-latency Web3 API indexing mesh networks.");
    weaknesses.push("Dependence on gas price surges and structural smart-contract vulnerabilities.");
    opportunities.push("Cross-chain integrations with scaling protocols to reduce transaction barriers.");
    threats.push("Dynamic regulatory compliance shifts on decentralized asset listings.");
    goToMarket = [
      "Launch developer testnet incentives and bounty programs to build integration trust.",
      "Publish in DeFi research groups and distribute documentation on Twitter/Discord developer circles."
    ];
    investmentReadiness = "High token/equity funding potential from Web3 funds. Capital requirement: ~$300k to execute smart contract security audits.";
  }

  return {
    businessModel,
    revenueStreams,
    targetCustomers,
    competitors,
    swot: { strengths, weaknesses, opportunities, threats },
    goToMarket,
    investmentReadiness,
    pitchSummary,
    startupScore: score
  };
}

export async function POST(request: Request) {
  let idea = "";
  let industry = "Other";
  let targetAudience = "";

  try {
    const body = await request.json();
    idea = body.idea || "";
    industry = body.industry || "Other";
    targetAudience = body.targetAudience || "";
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body format." }, { status: 400 });
  }

  if (!idea) {
    return NextResponse.json({ error: "idea is required." }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key" || apiKey.trim() === "") {
    console.warn("Gemini API key is not configured for Startup Advisor. Using local programmatic generator.");
    const mockAdvice = getMockStartupAdvice(idea, industry, targetAudience);
    return NextResponse.json(mockAdvice);
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const prompt = `You are an expert Startup Advisor, venture capitalist, and business strategist.
Analyze the following startup parameters:
- Startup Idea/Goal: "${idea}"
- Target Industry Domain: "${industry}"
- Target Customers/Audience: "${targetAudience || "General Target Users"}"

Construct a highly professional, detailed business strategy report.
Your response must be a single, valid JSON object matching the following structure. Do NOT wrap the JSON inside markdown code blocks (e.g. do not use \`\`\`json).

Required JSON Structure:
{
  "businessModel": "Describe the primary business model (e.g. B2B SaaS, transactional marketplace, white-label API model) and how it creates value.",
  "revenueStreams": [
    "Revenue stream 1: pricing model details (e.g. Tiered subscriptions at $19/mo)",
    "Revenue stream 2: transaction commission rates, or enterprise customized models"
  ],
  "targetCustomers": [
    "Primary customer segment description",
    "Secondary beneficiary group description"
  ],
  "competitors": [
    { "name": "Competitor name or legacy workaround status (e.g. Manual spreadsheets)", "advantage": "Our core competitive edge or technological barrier against this competitor" },
    { "name": "Direct industry competitor", "advantage": "Explain how our AI integrations or low-latency architecture makes us better" }
  ],
  "swot": {
    "strengths": [
      "Key internal technology or architectural strength",
      "Strategic pricing or speed advantage"
    ],
    "weaknesses": [
      "Core internal constraints or database dependencies",
      "Regulatory audit barriers"
    ],
    "opportunities": [
      "Regulatory changes or integration partners",
      "Market expansion or white-label platforms"
    ],
    "threats": [
      "Alternative open-source repositories",
      "Cost spikes or host cloud server locks"
    ]
  },
  "goToMarket": [
    "Launch distribution channel 1 (e.g. developer listings, micro-influencer pilot program)",
    "Customer acquisition channel 2 (e.g. B2B consultants partnerships)"
  ],
  "investmentReadiness": "Evaluate how fundable this prototype is. Outline estimated capital requirements (e.g. Pre-Seed of ~$150k) and key technical targets required to unlock the seed stage.",
  "pitchSummary": "Write a high-impact elevator pitch aligning: Target Audience + Core Problem + Our AI Solution + Direct Benefits over competitor workarounds.",
  "startupScore": 85 // An integer between 1 and 100 representing the viability, engineering feasibility, and market readiness of this idea.
}

Generate deep, professional, and technical business details tailored specifically to the idea: "${idea}" and target industry: "${industry}".`;

    const result = await model.generateContent(prompt);
    const textResponse = result.response.text();
    const parsedAdvice = JSON.parse(textResponse);
    return NextResponse.json(parsedAdvice);
  } catch (error: unknown) {
    console.error("Gemini API exception in Startup Advisor, falling back to local simulation:", error);
    const fallbackAdvice = getMockStartupAdvice(idea, industry, targetAudience);
    return NextResponse.json(fallbackAdvice);
  }
}
