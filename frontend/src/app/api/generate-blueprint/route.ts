import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

function getMockGeneratedBlueprint(
  projectGoal: string,
  domain: string,
  difficulty: string,
  skills: string,
  languages: string,
  teamSize: number,
  duration: string,
  budget: string
) {
  let title = "SugaSense CGM Predictor";
  let category = "healthtech";
  let categoryLabel = "HealthTech";
  let diffLevel = "Advanced";
  let problemStatement = `Type-2 diabetic patients lack real-time predictive analytics on glycemic index spikes, relying only on static retrospective measurements. Current continuous glucose monitors log readings but fail to warn patients about impending spikes caused by specific meal/exercise combinations.`;
  let existingSolutions = [
    "Standard Dexcom CGM log exports (requires manual inspection).",
    "Generic calorie tracking apps without blood sugar predictive algorithms."
  ];
  let researchGap = "Lack of on-device light-weight ML regression pipelines that integrate lifestyle indicators (carbs, stress, step count) with dynamic CGM telemetry.";
  let proposedSolution = `Build a Next.js client app connected to an SQLite/Firestore backend. Implement a low-latency random forest regression model using micro-services to predict blood sugar levels 2 hours in advance, alerting the patient via push notifications.`;
  let features = [
    "Predictive Glycemic Alert Engine: predicts glucose spikes 2 hours before occurrence.",
    "Dietary Carbohydrate Log: logs meals and correlates glycemic response indices.",
    "Telemetry Sync API: ingests raw CGM logs and normalizes data arrays."
  ];
  let techStack = ["Next.js (App Router)", "TypeScript", "Tailwind CSS", "Firestore Database", "FastAPI", "Scikit-Learn", "Firebase Cloud Messaging"];
  let databaseDesign = "Firestore 'profiles' collection containing user preferences. Sub-collection 'telemetry_logs' tracking readings (timestamp, value). Sub-collection 'meal_logs' tracking carbs.";
  let systemArchitecture = "CGM Sensor -> Mobile App -> FastAPI Endpoint -> Scikit-Learn Inference -> Firestore DB Sync -> Next.js Frontend Dashboard.";
  let apis = [
    { path: "/api/telemetry/sync", method: "POST", description: "Ingest continuous glucose monitor sensor arrays." },
    { path: "/api/predict/spike", method: "GET", description: "Fetch blood sugar predictions and probability indices." }
  ];
  let developmentRoadmap = [
    { phase: "Phase 1: Setup", task: "Initialize Next.js dashboard and setup Firestore collections." },
    { phase: "Phase 2: ML Pipeline", task: "Train regression model in Scikit-Learn and deploy to FastAPI." },
    { phase: "Phase 3: Integration", task: "Connect client to prediction endpoints and design alert notifications." }
  ];
  let startupPotential = "Freemium subscription for premium predictive analytics dashboard ($4.99/mo), with API access for corporate wellness platforms.";
  let sdgGoals = ["Goal 3: Good Health & Well-being", "Goal 9: Industry & Innovation"];

  const dom = (domain || "").toLowerCase();
  if (dom.includes("climate") || dom === "climatetech") {
    title = "EcoTrack Smart Carbon Ledger";
    category = "climatetech";
    categoryLabel = "ClimateTech & Sustainability";
    diffLevel = "Moderate";
    problemStatement = `Small-to-medium manufacturing businesses struggle to dynamically audit their carbon footprint across scope 1, 2, and 3 emissions. Current auditing methods rely on annual spreadsheets, which are expensive, delayed, and prone to accounting errors.`;
    existingSolutions = [
      "Annual consulting audits (costly and non-continuous).",
      "Manual spreadsheet calculators with zero real-time utility sync."
    ];
    researchGap = "No API-first utility data aggregation that converts electricity, shipping, and gas usage into dynamic carbon equivalents.";
    proposedSolution = `Implement a Next.js serverless application that connects directly to smart utility meter APIs. Compute carbon equivalents in real-time and register verifiable carbon offsets on a secure database.`;
    features = [
      "API Utility Ingestion: syncs with smart meters and utility providers.",
      "Carbon Equivalency Engine: converts kilowatt-hours and therms to metric tons of CO2.",
      "Verifiable ledger exports: exports auditable compliance reports."
    ];
    techStack = ["Next.js (App Router)", "TypeScript", "Tailwind CSS", "Firestore Database", "Gemini API", "Chart.js"];
    databaseDesign = "Firestore 'emissions' collection containing daily logs grouped by scope category. 'utilities' collection storing API keys and endpoint endpoints.";
    systemArchitecture = "Utility API Trigger -> Serverless Functions -> Carbon Estimator Engine -> Firestore DB -> Next.js client charts.";
    apis = [
      { path: "/api/emissions/smart-sync", method: "POST", description: "Trigger electricity smart meter data pull and carbon mapping." },
      { path: "/api/reports/carbon-ledger", method: "GET", description: "Fetch compliance ledger reports." }
    ];
    developmentRoadmap = [
      { phase: "Phase 1: Setup", task: "Configure Next.js project and setup Firebase Firestore schema." },
      { phase: "Phase 2: API Sync", task: "Build mock smart meter API connectors and scope conversion constants." },
      { phase: "Phase 3: Dashboard", task: "Render carbon projection charts and ledger download reports." }
    ];
    startupPotential = "B2B SaaS tier ($49/mo) offering verifiable carbon reports suitable for ESG audit standards.";
    sdgGoals = ["Goal 7: Affordable & Clean Energy", "Goal 13: Climate Action", "Goal 9: Industry & Innovation"];
  } else if (dom.includes("ed") || dom === "edtech") {
    title = "LexiLearn Eye-Tracking Reader";
    category = "edtech";
    categoryLabel = "EdTech & Learning";
    diffLevel = "Advanced";
    problemStatement = `Students with dyslexia and ADHD lack adaptive reading software that identifies their reading bottlenecks in real-time. Traditional software relies on static text layouts, which fails to dynamically highlight lines or slow down audio prompts when reading strain is detected.`;
    existingSolutions = [
      "Static dyslexia-friendly font extensions (does not adapt dynamically).",
      "Standard text-to-speech readers with zero feedback loops."
    ];
    researchGap = "Absence of real-time gaze telemetry integration that adapts typography sizes, spacing, and phonetic aids on the fly.";
    proposedSolution = `Develop a browser extension or Next.js app that tracks eye gaze coordinates via webcam. Run a light JavaScript neural net to analyze saccades and automatically zoom, space, or sound out words where reader fixation exceeds critical limits.`;
    features = [
      "Webcam Gaze Tracker: tracks focus coordinates without external hardware.",
      "Adaptive Typography Engine: dynamically increases letter spacing on fixed words.",
      "Phonetic Overlay: plays audio pronunciations when a reader gets stuck."
    ];
    techStack = ["Next.js (App Router)", "TypeScript", "Tailwind CSS", "Firestore Database", "WebGazer.js", "Web Speech API"];
    databaseDesign = "Firestore 'user_sessions' tracking reading rate, accuracy indices, and fixation coordinates per reading block.";
    systemArchitecture = "Webcam -> WebGazer.js -> Coordinates Analyzer -> CSS Typography Transformer -> Session Logs Sync.";
    apis = [
      { path: "/api/sessions/gaze-logs", method: "POST", description: "Log coordinates and reading bottlenecks." },
      { path: "/api/insights/fixations", method: "GET", description: "Fetch areas of reading difficulty and word bottlenecks." }
    ];
    developmentRoadmap = [
      { phase: "Phase 1: Setup", task: "Initialize repository and integrate WebGazer.js webcam calibration." },
      { phase: "Phase 2: Dynamic CSS", task: "Build typography triggers that change letter-spacing based on coordinates." },
      { phase: "Phase 3: Session Analytics", task: "Assemble charts to show progress metrics to parents/educators." }
    ];
    startupPotential = "Freemium licensing for families ($9/mo), and enterprise institutional licensing for school special education departments.";
    sdgGoals = ["Goal 4: Quality Education", "Goal 10: Reduced Inequalities"];
  } else if (dom.includes("defi") || dom === "defi") {
    title = "Sovereign Micro-Lending Portal";
    category = "defi";
    categoryLabel = "DeFi & Web3";
    diffLevel = "Advanced";
    problemStatement = `Small-scale farmers in developing nations lack access to low-interest capital due to centralized credit rating exclusions, forcing them to turn to local high-interest loan sharks.`;
    existingSolutions = [
      "Centralized microfinance banks (highly bureaucratic, high fees).",
      "Over-collateralized crypto protocols like Aave (unusable for low-capital farmers)."
    ];
    researchGap = "No trustless reputation layer that aggregates crop-yield predictions and social vouching to substitute physical collateral.";
    proposedSolution = `A Next.js portal integrated with smart contract micro-loans. Users build reputation through cooperative validation, unlocking sub-collateral loans funded by global liquidity pools.`;
    features = [
      "Social Vouching Contracts: multi-signature vouching from verified local peers.",
      "Crop Projection Sync: pulls satellite weather data to estimate harvest yields.",
      "Direct Wallet Settlement: distributes stablecoin loans directly to mobile wallets."
    ];
    techStack = ["Next.js (App Router)", "TypeScript", "Tailwind CSS", "Solidity", "Ethers.js", "Firestore Database"];
    databaseDesign = "Hybrid model. Smart contract states track ledger balances and loan repayment states. Firestore tracks farmer profile cards and weather logs.";
    systemArchitecture = "Farmer Request -> Peer Vouching Contract -> Liquidity Pool Distribution -> Wallet -> Crop Telemetry Sync.";
    apis = [
      { path: "/api/loans/evaluate-rate", method: "POST", description: "Calculate reputational interest rates based on peer ratings." },
      { path: "/api/weather/crop-telemetry", method: "GET", description: "Fetch seasonal satellite projections for agricultural zones." }
    ];
    developmentRoadmap = [
      { phase: "Phase 1: Setup", task: "Initialize client and deploy smart contract prototypes to Sepolia testnet." },
      { phase: "Phase 2: API & Satellite", task: "Integrate weather data queries and peer-rating engines." },
      { phase: "Phase 3: Wallet Connect", task: "Integrate Metamask/Coinbase Wallet support for stablecoin transfers." }
    ];
    startupPotential = "Take a 0.5% origination fee on loans, distributing 0.25% back to local cooperative validators.";
    sdgGoals = ["Goal 1: No Poverty", "Goal 8: Decent Work & Economic Growth", "Goal 9: Industry & Innovation"];
  } else {
    title = `Project ${projectGoal.split(" ").slice(0, 3).join(" ")} Innovation`;
    category = "other";
    categoryLabel = domain || "General Innovation";
    diffLevel = difficulty || "Moderate";
    problemStatement = `Existing systems fail to address key optimization parameters required for: "${projectGoal}". Legacy architectures struggle with high operational overhead, lack of modularity, and integration gaps.`;
    existingSolutions = [
      "Manual offline workflows and spreadsheets.",
      "Siloed legacy solutions lacking API integrations."
    ];
    researchGap = "Absence of low-cost, automated integration paths that leverage modern microservices and real-time data sync.";
    proposedSolution = `Construct a serverless web app running Next.js. Build microservice APIs that automatically process, analyze, and index files, persisting metrics in a structured database.`;
    features = [
      "Automated Processing: processes inputs dynamically.",
      "Analytics Dashboard: tracks real-time status and efficiency indicators.",
      "API Integrator: integrates key external utilities."
    ];
    techStack = ["Next.js (App Router)", "TypeScript", "Tailwind CSS", "Firestore Database", "FastAPI", "Docker"];
    databaseDesign = "Firestore database with collections for 'profiles', 'records', and 'telemetry_logs' to track user inputs.";
    systemArchitecture = "Client -> Next.js Edge Route -> FastAPI Container -> Database Update -> Client Feed Sync.";
    apis = [
      { path: "/api/records/process", method: "POST", description: "Trigger record intake and start analytics pipelines." },
      { path: "/api/analytics/summary", method: "GET", description: "Fetch aggregated operational metrics." }
    ];
    developmentRoadmap = [
      { phase: "Phase 1: Setup", task: "Configure Next.js skeleton and setup Firebase databases." },
      { phase: "Phase 2: API Pipeline", task: "Build backend endpoints and dockerize FastAPI services." },
      { phase: "Phase 3: UI Design", task: "Connect dashboard layouts with live stats." }
    ];
    startupPotential = "Freemium SaaS offering basic features for individuals, with tiered B2B packages for scaling teams.";
    sdgGoals = ["Goal 9: Industry & Innovation", "Goal 12: Responsible Consumption & Production"];
  }

  if (projectGoal) {
    problemStatement = `User Goal: "${projectGoal}" (Budget: ${budget}, Duration: ${duration}, Team Size: ${teamSize}). ` + problemStatement;
  }
  if (skills || languages) {
    const customTechs = [
      ...(skills ? skills.split(",").map(s => s.trim()) : []),
      ...(languages ? languages.split(",").map(l => l.trim()) : [])
    ].filter(t => t.trim() !== "");
    techStack = Array.from(new Set([...techStack, ...customTechs])).slice(0, 8);
  }

  return {
    title,
    category,
    categoryLabel,
    difficulty: diffLevel,
    problemStatement,
    existingSolutions,
    researchGap,
    proposedSolution,
    features,
    techStack,
    databaseDesign,
    systemArchitecture,
    apis,
    developmentRoadmap,
    startupPotential,
    sdgGoals
  };
}

export async function POST(request: Request) {
  let projectGoal = "";
  let domain = "";
  let difficulty = "Moderate";
  let skills = "";
  let languages = "";
  let teamSize = 1;
  let duration = "48 hours";
  let budget = "$0";

  try {
    const body = await request.json();
    projectGoal = body.projectGoal;
    domain = body.domain;
    difficulty = body.difficulty || "Moderate";
    skills = body.skills || "";
    languages = body.languages || "";
    teamSize = Number(body.teamSize) || 1;
    duration = body.duration || "48 hours";
    budget = body.budget || "$0";
  } catch {
    return NextResponse.json({ error: "Invalid JSON body format." }, { status: 400 });
  }

  // 1. Validate inputs
  if (!projectGoal || !domain) {
    return NextResponse.json(
      { error: "Missing required parameters: projectGoal and domain are mandatory." },
      { status: 400 }
    );
  }

  // 2. Validate Gemini API Key configuration. Fallback to mock generator if missing.
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key" || apiKey.trim() === "") {
    console.warn("Gemini API key is not configured. Falling back to local simulated custom blueprint generator.");
    const mockBlueprint = getMockGeneratedBlueprint(
      projectGoal,
      domain,
      difficulty,
      skills,
      languages,
      teamSize,
      duration,
      budget
    );
    return NextResponse.json(mockBlueprint);
  }

  try {
    // 3. Initialize Gemini AI SDK
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    // 4. Formulate System Prompt
    const prompt = `You are an expert AI Innovation Mentor assisting hackathon teams, researchers, and startup founders.
Analyze the following user constraints:
- Project Goal: "${projectGoal}"
- Skills: "${skills || "general software engineering"}"
- Languages: "${languages || "JavaScript, TypeScript"}"
- Team Size: ${teamSize || 1}
- Project Duration: "${duration || "48 hours"}"
- Budget limit: "${budget || "$0 (free tiers only)"}"
- Industrial Domain: "${domain}"

Based on these parameters, construct a highly detailed, professional, and technical project blueprint.
Your output must be a single, valid JSON object matching the following structure. Do NOT wrap the JSON inside markdown code blocks (e.g. do not use \`\`\`json).

Required JSON Structure:
{
  "title": "A short, catchy product/solution name",
  "category": "lowercase string representing domain, choose one: climatetech, healthtech, edtech, defi, or other",
  "categoryLabel": "Human readable name of domain (e.g. ClimateTech, DeFi & Web3, etc.)",
  "difficulty": "Choose one: Easy, Moderate, Advanced (based on skills and timeline)",
  "problemStatement": "A detailed, structured description outlining the core problem and why current options fail",
  "existingSolutions": [
    "Identify competitor or legacy workaround 1",
    "Identify competitor or legacy workaround 2"
  ],
  "researchGap": "Explain what technology gap, latency issue, or accessibility barrier current solutions fail to address",
  "proposedSolution": "Elaborate on how the proposed solution leverages AI, detailing the target backend, frontend pipelines, and API integrations",
  "features": [
    "Feature 1 name & technical function description",
    "Feature 2 name & technical function description",
    "Feature 3 name & technical function description"
  ],
  "techStack": [
    "Next.js (App Router)", "TypeScript", "Tailwind CSS", "Firestore Database", "Gemini API",
    "Include other relevant backend/hosting frameworks (e.g., PyTorch, FastAPI, Rust, Docker) matching languages"
  ],
  "databaseDesign": "Describe the Firestore/SQL database design detailing collections/tables, schemas, and indexing parameters",
  "systemArchitecture": "Describe the data flows and system block layout, tracing client triggers down to backend servers and AI models",
  "apis": [
    { "path": "/api/endpoint-name", "method": "POST", "description": "Trigger parameters and backend response actions" },
    { "path": "/api/another-endpoint", "method": "GET", "description": "Details of fetched telemetry or scoped assets" }
  ],
  "developmentRoadmap": [
    { "phase": "Phase 1: Foundation & Setup", "task": "Initial repository config and database setups" },
    { "phase": "Phase 2: Core AI Pipeline", "task": "Bind model prompts and hook serverless functions" },
    { "phase": "Phase 3: Client Dashboard & UI", "task": "Assemble cards, details modals, and search lists" }
  ],
  "startupPotential": "Describe monetization models (e.g. Freemium, B2B SaaS, API credits) and how to scale this prototype",
  "sdgGoals": [
    "Goal 3: Good Health & Well-being",
    "Goal 4: Quality Education",
    "Goal 7: Affordable & Clean Energy",
    "Goal 9: Industry & Innovation",
    "Goal 13: Climate Action",
    "Goal 14: Life Below Water"
  ]
}

Provide deep, technical detail for all descriptions. Ensure the technical stack and roadmap are highly realistic for a team of size ${teamSize} and duration "${duration}".`;

    // 5. Query Gemini API
    const result = await model.generateContent(prompt);
    const textResponse = result.response.text();
    
    // 6. Parse JSON content
    const parsedBlueprint = JSON.parse(textResponse);
    return NextResponse.json(parsedBlueprint);
  } catch (error: unknown) {
    console.error("Gemini API server exception, falling back to local simulated custom blueprint generator:", error);
    const fallbackBlueprint = getMockGeneratedBlueprint(
      projectGoal,
      domain,
      difficulty,
      skills,
      languages,
      teamSize,
      duration,
      budget
    );
    return NextResponse.json(fallbackBlueprint);
  }
}
