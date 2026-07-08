import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

interface WeekSprint {
  weekNumber: number;
  weekTitle: string;
  tasks: string[];
  estimatedHours: number;
  deliverables: string[];
  dependencies: string[];
  milestones: string[];
}

interface SprintPlanResponse {
  weeks: WeekSprint[];
}

function getMockSprintPlan(
  projectGoal: string,
  techStack: string,
  teamSize: number
): SprintPlanResponse {
  const goalText = projectGoal || "general prototype software";
  const stackText = techStack || "Next.js, TypeScript, Tailwind, Firestore";
  const hoursPerDeveloper = 15; // Hackathon/sprint baseline hours per dev per week
  const weeklyHours = teamSize * hoursPerDeveloper;

  const weeks: WeekSprint[] = [
    {
      weekNumber: 1,
      weekTitle: "Foundation & Architecture Setup",
      tasks: [
        `Initialize the main application repository with the stack: ${stackText}.`,
        "Draft system architecture diagrams and map core data models.",
        `Configure local configurations for the goal: "${goalText}".`
      ],
      estimatedHours: Math.round(weeklyHours),
      deliverables: [
        "Github project repository initialized with ESLint/TypeScript settings.",
        "System flowcharts outlining user interaction states and AI pipelines."
      ],
      dependencies: [
        "Git repository administration credentials.",
        "Local software runtime setups."
      ],
      milestones: [
        "Project repository setup complete with mock routing active."
      ]
    },
    {
      weekNumber: 2,
      weekTitle: "Database Design & Authentication Pipelines",
      tasks: [
        "Build secure database schemas and collections mirroring user profile objects.",
        "Implement authorization workflows (sign in, sign up, token validations).",
        "Setup automated database sync hooks and configure indexes."
      ],
      estimatedHours: Math.round(weeklyHours * 1.1),
      deliverables: [
        "Firestore rules and schema validations active.",
        "Operational user authentication page (login, signup, session context)."
      ],
      dependencies: [
        "Database hosting access configurations.",
        "Auth provider client SDK initialization."
      ],
      milestones: [
        "Authentication framework active with secure database syncing."
      ]
    },
    {
      weekNumber: 3,
      weekTitle: "Core Business Logic & API Development",
      tasks: [
        `Construct backend endpoints tailored to process: "${goalText}".`,
        "Deploy APIs to serverless handlers and bind CORS rules.",
        "Implement data verification structures to sanitise incoming requests."
      ],
      estimatedHours: Math.round(weeklyHours * 1.2),
      deliverables: [
        "Tested API handlers deployed on staging ports.",
        "Integration unit tests verifying response payloads."
      ],
      dependencies: [
        "Staging backend hosting active.",
        "Data ingestion specifications verified."
      ],
      milestones: [
        "REST API endpoints fully functional on staging."
      ]
    },
    {
      weekNumber: 4,
      weekTitle: "Interactive Client Dashboard & State Integration",
      tasks: [
        "Create responsive, high-fidelity UI components matching wireframes.",
        "Integrate client-side fetch operations to bind API endpoints into dashboards.",
        "Implement dark/light visual states and dynamic page transitions."
      ],
      estimatedHours: Math.round(weeklyHours * 1.15),
      deliverables: [
        "Main user dashboard displaying real-time data visualisations.",
        "Filterable lists and detail modals active on the frontend views."
      ],
      dependencies: [
        "API endpoint documentation completed.",
        "Responsive theme context hooks active."
      ],
      milestones: [
        "Frontend dashboard fully integrated with functional backend APIs."
      ]
    },
    {
      weekNumber: 5,
      weekTitle: "QA Validation, Styling Refinement, and E2E Tests",
      tasks: [
        "Identify and fix layout glitches across standard mobile and tablet viewports.",
        "Run ESLint/TypeScript checks to clean unused imports and compile issues.",
        "Author E2E test scripts simulating standard user login-to-dashboard flows."
      ],
      estimatedHours: Math.round(weeklyHours * 0.9),
      deliverables: [
        "Clean lint reports containing 0 errors and warnings.",
        "End-to-End browser simulation scripts passing successfully."
      ],
      dependencies: [
        "All main page routes built.",
        "Simulation database accounts active."
      ],
      milestones: [
        "Quality assurance validations completed with full responsive stability."
      ]
    },
    {
      weekNumber: 6,
      weekTitle: "Production Deployments & Final Launch Preparation",
      tasks: [
        "Configure production hosting pipelines (Vercel, AWS, Cloud Run).",
        "Set up SSL, domain mapping, and final environment variables.",
        "Verify SEO tags, meta summaries, and launch page configurations."
      ],
      estimatedHours: Math.round(weeklyHours * 0.8),
      deliverables: [
        "Live production website URL deployed on secure edge networks.",
        "Environment configuration checklist (.env.example) documented."
      ],
      dependencies: [
        "Domain register control mappings.",
        "Production environment keys (API keys, Firestore certificates)."
      ],
      milestones: [
        "InnovateAI product officially deployed and live for production users!"
      ]
    }
  ];

  return { weeks };
}

export async function POST(request: Request) {
  let projectGoal = "";
  let techStack = "";
  let teamSize = 1;

  try {
    const body = await request.json();
    projectGoal = body.projectGoal || "";
    techStack = body.techStack || "";
    teamSize = Number(body.teamSize) || 1;
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body format." }, { status: 400 });
  }

  if (!projectGoal) {
    return NextResponse.json({ error: "projectGoal is required." }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key" || apiKey.trim() === "") {
    console.warn("Gemini API key is not configured for Sprint Planner. Using local programmatic generator.");
    const mockPlan = getMockSprintPlan(projectGoal, techStack, teamSize);
    return NextResponse.json(mockPlan);
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const prompt = `You are an expert Agile Scrum Coach and technical director.
Analyze the following project parameters for a 6-week sprint planner:
- Project Goal/Description: "${projectGoal}"
- Technology Stack: "${techStack || "Next.js, TypeScript, Tailwind, Firestore"}"
- Team Size: ${teamSize}

Construct a highly professional development sprint schedule tracking Week 1 through Week 6.
Your response must be a single, valid JSON object matching the following structure. Do NOT wrap the JSON inside markdown code blocks (e.g. do not use \`\`\`json).

Required JSON Structure:
{
  "weeks": [
    {
      "weekNumber": 1, // number (1, 2, 3, 4, 5, 6)
      "weekTitle": "A short, descriptive theme for this week (e.g. Database & Authentication Setup)",
      "tasks": [
        "Detailed task 1 tailored specifically to the project goal: ${projectGoal}",
        "Detailed task 2 matching the tech stack: ${techStack}",
        "Detailed task 3 focusing on engineering architecture"
      ],
      "estimatedHours": 45, // realistic total hours based on team size (${teamSize}) and timeline
      "deliverables": [
        "Deliverable 1: tangible codebase output or configuration file",
        "Deliverable 2: structural diagram or interface design asset"
      ],
      "dependencies": [
        "Internal/External dependency 1 (e.g. API keys setup, UI drafts, third-party libraries)"
      ],
      "milestones": [
        "The primary weekly sprint milestone description"
      ]
    }
  ]
}

Generate detailed, highly specific tasks for exactly 6 weeks. Tailor the deliverables, dependencies, and tasks directly to the goal: "${projectGoal}" and technology stack: "${techStack}".`;

    const result = await model.generateContent(prompt);
    const textResponse = result.response.text();
    const parsedPlan = JSON.parse(textResponse);
    return NextResponse.json(parsedPlan);
  } catch (error: unknown) {
    console.error("Gemini API exception in Sprint Planner, falling back to local simulation:", error);
    const fallbackPlan = getMockSprintPlan(projectGoal, techStack, teamSize);
    return NextResponse.json(fallbackPlan);
  }
}
