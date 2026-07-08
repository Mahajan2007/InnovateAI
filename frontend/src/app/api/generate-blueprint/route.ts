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
  budget: string,
  targetUsers?: string,
  sdgPreference?: string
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
  let innovationScore = 88;
  let expectedImpact = `Empowers type-2 diabetic users to manage glycemic responses proactively, reducing glucose spike events by an estimated 30-40% through real-time notifications.`;

  // New mock variables!
  let srsFunctional = [
    "Real-time data synchronization with CGM devices via BLE/API.",
    "Customizable push alert configurations for high/low thresholds.",
    "Daily meal logging and automatic carbon/carb calculation metrics."
  ];
  let srsNonFunctional = [
    "Predictive algorithm latency should remain under 500ms per trigger.",
    "Patient health records must be fully encrypted at rest (AES-256) and in transit (TLS 1.3).",
    "Availability score of at least 99.9%."
  ];
  let authFlow = "Client requests token via Firebase Authentication (email/password or Google Provider) -> Returns JWT token payload -> Sent as Bearer Header to FastAPI Server -> Server validates token using Firebase Admin SDK SDK -> Grants API action privileges.";
  let folderStructure = `├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── dashboard/
│   │   │   └── problems/
│   │   ├── components/
│   │   └── context/
├── backend/
│   ├── main.py
│   ├── models/
│   └── utils/
├── Dockerfile
└── README.md`;
  let deploymentArch = "Deploy Next.js application on Vercel Edge Server network. Deploy the Python/FastAPI microservices in a containerized environment (AWS ECS or GCP Cloud Run) connected to Firebase Firestore instances.";
  let testingStrategy = "Unit tests: PyTest for ML endpoint calculations, Jest for React component status. Integration: SuperTest for backend API validations. E2E: Playwright scripts mapping the user login, onboarding, and dashboard operations.";
  let estimatedCost = "- Next.js Frontend (Vercel): $0 (Free Hobby Tier)\n- Database (Firestore): $0 (under 50k reads/writes daily)\n- API Server (FastAPI on Cloud Run): ~$15/mo\n- Google Cloud Messaging & Auth: $0 (Free tiers)\n- Total MVP budget: ~$15/month";
  let futureEnhancements = [
    "Native iOS/Android build variants using React Native codebase.",
    "Dynamic meal barcode scanner API integrations to log nutrition automatically.",
    "Peer-to-peer data sharing features for endocrinologists and clinics."
  ];

  const dom = (domain || "").toLowerCase();
  if (dom.includes("climate") || dom === "climatetech") {
    title = "EcoTrack Carbon Ledger";
    category = "climatetech";
    categoryLabel = "ClimateTech & Sustainability";
    diffLevel = "Moderate";
    problemStatement = `Small-to-medium businesses struggle to dynamically audit Scope 1, 2, and 3 carbon emissions, relying on slow, outdated yearly spreadsheets.`;
    existingSolutions = [
      "Annual consulting audits (highly expensive and non-continuous).",
      "Manual spreadsheet calculators without real-time API bindings."
    ];
    researchGap = "No API-first utility data aggregation converting dynamic electricity, shipping, and gas usage into verifiable carbon equivalents.";
    proposedSolution = `Develop a Next.js serverless application that connects directly to smart utility meter APIs. Compute carbon equivalents in real-time and register verifiable carbon offsets on a secure database.`;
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
    innovationScore = 82;
    expectedImpact = `Allows small B2B companies to cut audit overhead by 70% and dynamically adjust operations to achieve scope 1 & 2 reductions of up to 15% annually.`;
    
    srsFunctional = [
      "Dynamic connection to national utility APIs for real-time readings.",
      "Scope 1, 2, and 3 categorization based on GHG Protocol rules.",
      "Voucher generation for carbon offset purchasing integration."
    ];
    srsNonFunctional = [
      "Ledger generation must complete in under 3 seconds.",
      "Double-spend validation on custom carbon credits blocks concurrent transactions.",
      "Responsive UI matching accessible Tailwind patterns."
    ];
    authFlow = "User authenticates on Vercel app via Auth0 / Firebase -> Auth context updates -> JWT passes user ID to ledger server -> Ledger verifies read permission parameters.";
    folderStructure = `├── src/
│   ├── app/
│   ├── components/
│   └── lib/
│       ├── carbon_calculator.ts
│       └── utility_api.ts
├── firestore.rules
└── tailwind.config.js`;
    deploymentArch = "Host next.js frontend on Vercel. Schedule cron-job endpoints via GitHub Actions to fetch smart meter API telemetry. Store indices in Firebase Firestore.";
    testingStrategy = "Unit tests: Jest tests verifying formula conversions. Integration tests: Mocking smart meter payloads. E2E: Cypress test verifying ledger offset purchases.";
    estimatedCost = "- Next.js (Vercel): $0\n- Cloud Functions (Utility crons): ~$5/mo\n- Firestore Database: ~$8/mo\n- Total MVP budget: ~$13/month";
    futureEnhancements = [
      "Integration with public blockchains to tokenize carbon vouchers.",
      "Machine learning models forecasting carbon spikes based on weather."
    ];
  } else if (dom.includes("ed") || dom === "edtech") {
    title = "LexiLearn Gaze Adapter";
    category = "edtech";
    categoryLabel = "EdTech & Learning";
    diffLevel = "Advanced";
    problemStatement = `Students with dyslexia and ADHD lack adaptive reading software that identifies their reading bottlenecks in real-time, relying only on static layouts.`;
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
    innovationScore = 91;
    expectedImpact = `Enables dyslexic students to improve reading speeds by 25% within 3 weeks of regular use, reducing frustration thresholds significantly.`;

    srsFunctional = [
      "Real-time gaze calibration using 9 focus anchors.",
      "Dynamic typography rendering adjustments (line-height, letter-spacing).",
      "Educator progress tracking portal showing session stats."
    ];
    srsNonFunctional = [
      "Webcam data processing is executed client-side only (for child privacy compliance).",
      "Calibration completion should require less than 15 seconds.",
      "UI elements must respect strict accessibility guidelines (WCAG 2.1 AA)."
    ];
    authFlow = "Firebase authentication with anonymous student options -> Session ID mapped on local memory -> syncs anonymized metrics back to teacher-managed Firestore document.";
    folderStructure = `├── public/
│   └── webgazer.js
├── src/
│   ├── app/
│   │   ├── classroom/
│   │   └── student/
│   ├── components/
│   │   ├── GazeCalibrator.tsx
│   │   └── ReaderView.tsx
│   └── lib/`;
    deploymentArch = "Deploy WebApp on Vercel. Process WebGazer coordinates in client-side Web Workers. Sync stats asynchronously to Firestore.";
    testingStrategy = "Unit tests: Jest verifying typography state triggers. E2E: Playwright simulating webcam gaze coordinate streams to trigger layout adjustments.";
    estimatedCost = "- Next.js (Vercel): $0\n- Firebase Firestore (Anonymous data): ~$10/mo\n- Web calibration assets: $0\n- Total MVP budget: ~$10/month";
    futureEnhancements = [
      "Speech-to-text pronunciation validation using HuggingFace models.",
      "Multilingual reading translation support for non-native speakers."
    ];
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
    innovationScore = 89;
    expectedImpact = `Allows unbanked rural farmers to access microloans under 5% interest rate, leading to 2x agricultural yield capacities via investment.`;

    srsFunctional = [
      "Wallet integration supporting Metamask, WalletConnect, and Phantom.",
      "Decentralized peer review rating contract execution.",
      "Dynamic weather telemetry fetch updates via weather APIs."
    ];
    srsNonFunctional = [
      "Smart contract audits verifying zero re-entrancy threats.",
      "Transaction speed under 10 seconds on layer-2 rollup.",
      "Optimized smart contract compilation to ensure low gas fees."
    ];
    authFlow = "User connects Ethereum wallet (EIP-1193) -> Server requests message signature -> Verifies signer on client side -> Exposes token matching wallet coordinates.";
    folderStructure = `├── contracts/
│   ├── MicroLending.sol
│   └── VouchingRegistry.sol
├── hardhat.config.js
├── src/
│   └── app/`;
    deploymentArch = "Deploy Solidity contracts on Arbitrum/Polygon chains. Deploy Next.js web application on Vercel. Sync farmer ratings metrics in Firebase Firestore.";
    testingStrategy = "Unit tests: Hardhat tests in Solidity verifying contract logic. E2E: Metamask simulation verification scripts using Synpress.";
    estimatedCost = "- Next.js (Vercel): $0\n- Contract deployment gas: ~$30 (one-time on L2)\n- Firestore rating indexes: $0\n- Total MVP budget: ~$5/month";
    futureEnhancements = [
      "Parametric crop insurance contracts linked to oracle weather triggers.",
      "Governance DAO governance voting controls for cooperative groups."
    ];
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
    innovationScore = 80;
    expectedImpact = `Solves custom client challenges, tracking up to 50% productivity improvements for targeted administrative flows.`;

    srsFunctional = [
      "Automated records tracking and ingestion.",
      "Status updates notification alerts.",
      "Real-time visual charts rendering datasets."
    ];
    srsNonFunctional = [
      "API response speed under 300ms.",
      "99.9% uptime validation.",
      "Highly responsive Tailwind layout."
    ];
    authFlow = "Firebase authentication with token persistence -> JWT verified inside Next.js serverless functions.";
    folderStructure = `├── src/
│   ├── app/
│   ├── components/
│   └── lib/`;
    deploymentArch = "Deploy Next.js application on Vercel. Host database index in Firestore Cloud.";
    testingStrategy = "Unit tests: Jest verifying components. Integration: Mocking router calls. E2E: Playwright user onboarding flows.";
    estimatedCost = "- Next.js (Vercel): $0\n- Firestore Database: $0\n- Total MVP budget: ~$0/month";
    futureEnhancements = [
      "Automatic PDF report exporter tools.",
      "Slack/Discord integration hooks."
    ];
  }

  if (projectGoal) {
    problemStatement = `User Goal: "${projectGoal}" (Budget: ${budget}, Duration: ${duration}, Team Size: ${teamSize}). Target Users: ${targetUsers || "General Users"}. ` + problemStatement;
  }
  
  if (sdgPreference && sdgPreference !== "None" && !sdgGoals.includes(sdgPreference)) {
    sdgGoals = [sdgPreference, ...sdgGoals.slice(0, 2)];
  }

  if (skills || languages) {
    const customTechs = [
      ...(skills ? skills.split(",").map(s => s.trim()) : []),
      ...(languages ? languages.split(",").map(l => l.trim()) : [])
    ].filter(t => t.trim() !== "");
    techStack = Array.from(new Set([...techStack, ...customTechs])).slice(0, 8);
  }

  let recommendations = [];
  if (category === "healthtech") {
    recommendations = [
      {
        title: "PhysioNet MIMIC-IV Clinical Database",
        type: "Public Dataset",
        link: "https://physionet.org/content/mimiciv/2.2/",
        fitExplanation: "Essential for training robust blood sugar, pressure, and heart rate telemetry ML models."
      },
      {
        title: "CDC National Health and Nutrition Examination Survey (NHANES)",
        type: "Government Open Data",
        link: "https://www.cdc.gov/nchs/nhanes/index.htm",
        fitExplanation: "Provides baseline stats on dietary patterns and metabolic indicators to calibrate predictions."
      },
      {
        title: "Continuous Glucose Monitoring (CGM) Dataset",
        type: "Kaggle Dataset",
        link: "https://www.kaggle.com/datasets/cgm-raw-glucose",
        fitExplanation: "Ideal dataset containing raw blood glucose readings to pre-train prediction algorithms."
      },
      {
        title: "Dexcom Share API & FDA MyDevice API Client",
        type: "API",
        link: "https://developer.dexcom.com/",
        fitExplanation: "Connects custom dashboards directly to consumer continuous glucose monitors."
      },
      {
        title: "awesome-digital-health GitHub Index",
        type: "GitHub Repository",
        link: "https://github.com/dilemar/awesome-digital-health",
        fitExplanation: "Standard repository containing tools, libraries, and open-source models for health informatics."
      },
      {
        title: "LSTM Recurrent Neural Networks for Glycemic Forecasts (Endocrine Review)",
        type: "Research Paper",
        link: "https://pubmed.ncbi.nlm.nih.gov/",
        fitExplanation: "Foundational research for mapping the network parameters and prediction intervals."
      },
      {
        title: "HL7 FHIR (Fast Healthcare Interoperability Resources) Specification",
        type: "Documentation",
        link: "https://hl7.org/fhir/",
        fitExplanation: "Industry standard reference to structure database entries for health interoperability."
      }
    ];
  } else if (category === "climatetech") {
    recommendations = [
      {
        title: "EDGAR Global Greenhouse Gas Emissions Database",
        type: "Public Dataset",
        link: "https://edgar.jrc.ec.europa.eu/",
        fitExplanation: "Crucial baseline database of carbon indicators to compare local offsets against global benchmarks."
      },
      {
        title: "US EPA Greenhouse Gas Equivalencies Calculator Database",
        type: "Government Open Data",
        link: "https://www.epa.gov/energy/greenhouse-gas-equivalencies-calculator",
        fitExplanation: "Standardized conversion factors to calculate Scope 1, 2, and 3 emission impacts."
      },
      {
        title: "Carbon Emissions and Offset Projects Ledger",
        type: "Kaggle Dataset",
        link: "https://www.kaggle.com/datasets/carbon-emissions-offset",
        fitExplanation: "Dataset mapping global carbon offsets and pricing indexes to build pricing models."
      },
      {
        title: "OpenClimate API & WattTime Grid Emissions API",
        type: "API",
        link: "https://www.watttime.org/api-documentation/",
        fitExplanation: "Fetches real-time carbon intensity indices of utility grids dynamically."
      },
      {
        title: "awesome-climate-tech Developer Resources",
        type: "GitHub Repository",
        link: "https://github.com/trentmc/awesome-climate-tech",
        fitExplanation: "Repository of climate calculators, utility APIs, and emission converters."
      },
      {
        title: "Standardizing Scope Emissions Audit Logs (Sustainability Journal)",
        type: "Research Paper",
        link: "https://www.mdpi.com/journal/sustainability",
        fitExplanation: "Informs compliance logic and verification auditing formats."
      },
      {
        title: "The Greenhouse Gas Protocol (GHG Corporate Accounting Standard)",
        type: "Documentation",
        link: "https://ghgprotocol.org/",
        fitExplanation: "The gold-standard standard specifying how Scope emissions must be recorded."
      }
    ];
  } else {
    recommendations = [
      {
        title: "World Bank Open Development Indicators",
        type: "Public Dataset",
        link: "https://datacatalog.worldbank.org/search/dataset/0037712",
        fitExplanation: "Provides macro-economic and educational datasets to evaluate socioeconomic parameters."
      },
      {
        title: "Data.gov Municipal Utility Registers",
        type: "Government Open Data",
        link: "https://www.data.gov/",
        fitExplanation: "Source of civic registers to evaluate user demographic parameters."
      },
      {
        title: "General System Performance and Ingestion Telemetry Logs",
        type: "Kaggle Dataset",
        link: "https://www.kaggle.com/datasets",
        fitExplanation: "Sample metrics database to simulate telemetry sync pipelines."
      },
      {
        title: "Google Gemini API Documentation & SDK",
        type: "API",
        link: "https://ai.google.dev/gemini-api/docs",
        fitExplanation: "Integrates the core AI model for custom blueprint synthesis."
      },
      {
        title: "awesome-nextjs-boilerplates",
        type: "GitHub Repository",
        link: "https://github.com/unicodeveloper/awesome-nextjs",
        fitExplanation: "Preconfigured project folders to boot the base prototype cleanly."
      },
      {
        title: "Low-latency database synchronization in edge networks (IEEE Trans)",
        type: "Research Paper",
        link: "https://ieeexplore.ieee.org/",
        fitExplanation: "Research detailing Firestore-like cached sync flows."
      },
      {
        title: "Next.js App Router & Server Actions Reference Guide",
        type: "Documentation",
        link: "https://nextjs.org/docs",
        fitExplanation: "Guide detailing components, rendering modes, and page pre-rendering structures."
      }
    ];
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
    sdgGoals,
    innovationScore,
    expectedImpact,
    srsFunctional,
    srsNonFunctional,
    authFlow,
    folderStructure,
    deploymentArch,
    testingStrategy,
    estimatedCost,
    futureEnhancements,
    recommendations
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
  let targetUsers = "";
  let sdgPreference = "";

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
    targetUsers = body.targetUsers || "";
    sdgPreference = body.sdgPreference || "";
  } catch {
    return NextResponse.json({ error: "Invalid JSON body format." }, { status: 400 });
  }

  if (!projectGoal || !domain) {
    return NextResponse.json(
      { error: "Missing required parameters: projectGoal and domain are mandatory." },
      { status: 400 }
    );
  }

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
      budget,
      targetUsers,
      sdgPreference
    );
    return NextResponse.json(mockBlueprint);
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const prompt = `You are an expert AI Innovation Mentor assisting hackathon teams, researchers, and startup founders.
Analyze the following user constraints:
- Project Goal: "${projectGoal}"
- Target Users: "${targetUsers || "General Beneficiaries"}"
- Skills: "${skills || "general software engineering"}"
- Languages: "${languages || "JavaScript, TypeScript"}"
- Team Size: ${teamSize || 1}
- Project Duration: "${duration || "48 hours"}"
- Budget limit: "${budget || "$0 (free tiers only)"}"
- Industrial Domain: "${domain}"
- Aligned SDG Goal Preference: "${sdgPreference || "None"}"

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
  "innovationScore": 85, // An integer between 1 and 100 representing novelty and engineering sophistication
  "expectedImpact": "A detailed summary explaining the qualitative/quantitative expected impact of this solution on target users and SDG targets",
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
    "Include matching SDG goals e.g. Goal 3: Good Health & Well-being, Goal 13: Climate Action"
  ],
  "srsFunctional": [
    "Identify critical functional requirement 1",
    "Identify critical functional requirement 2"
  ],
  "srsNonFunctional": [
    "Identify critical performance or security requirement 1",
    "Identify critical performance or security requirement 2"
  ],
  "authFlow": "Describe the authentication and authorization flow step-by-step",
  "folderStructure": "Describe the key folders and files layout in the repository (e.g. code tree style)",
  "deploymentArch": "Detail how this is hosted (Vercel, Cloud Run, AWS) and scaled dynamically",
  "testingStrategy": "Define unit, integration, and E2E testing protocols suitable for this system",
  "estimatedCost": "Breakdown the estimated monthly operational and MVP creation costs",
  "futureEnhancements": [
    "Identify post-MVP roadmap milestone 1",
    "Identify post-MVP roadmap milestone 2"
  ],
  "recommendations": [
    {
      "title": "Title/name of the reference resource (e.g. USDA FoodData Central)",
      "type": "Must be exactly one of: Public Dataset, Government Open Data, Kaggle Dataset, API, GitHub Repository, Research Paper, Documentation",
      "link": "A valid direct HTTPS link to access this resource",
      "fitExplanation": "Provide a detailed explanation of why this resource fits the generated project scope and how the developers should utilize it."
    }
  ]
}

Ensure the 'recommendations' array contains exactly 7 items, with exactly one item for each of the following types: 'Public Dataset', 'Government Open Data', 'Kaggle Dataset', 'API', 'GitHub Repository', 'Research Paper', 'Documentation'.

Provide deep, technical detail for all descriptions. Ensure the technical stack and roadmap are highly realistic for a team of size ${teamSize} and duration "${duration}".`;

    const result = await model.generateContent(prompt);
    const textResponse = result.response.text();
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
      budget,
      targetUsers,
      sdgPreference
    );
    return NextResponse.json(fallbackBlueprint);
  }
}
