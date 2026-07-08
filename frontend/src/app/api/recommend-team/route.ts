import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

interface RoleRecommendation {
  name: string;
  status: "User Preferred" | "Recommended Partner";
  rationale: string;
  responsibilities: string[];
}

interface TeamRecommendationResponse {
  teamSize: number;
  roles: RoleRecommendation[];
  collaborationPlan: string;
  userRoleIntegration: string;
}

const ALLOWED_ROLES = [
  "Backend Developer",
  "Frontend Developer",
  "UI Designer",
  "AI Engineer",
  "Cloud Engineer",
  "Project Manager",
];

function getMockTeamRecommendation(
  skills: string,
  experience: string,
  interests: string,
  preferredRole: string
): TeamRecommendationResponse {
  const normRole = ALLOWED_ROLES.includes(preferredRole) ? preferredRole : "Frontend Developer";
  const userInterests = interests.toLowerCase();
  
  // Decide collaborators based on user inputs
  const roles: RoleRecommendation[] = [];
  
  // 1. Add User Preferred Role
  roles.push({
    name: normRole,
    status: "User Preferred",
    rationale: `This is your selected role. You will lead this discipline using your ${experience.toLowerCase()} level experience and skills in "${skills || "general software development"}".`,
    responsibilities: [
      `Design and implement the core components matching the ${normRole} domain.`,
      `Collaborate with team partners to integrate UI layouts and API bindings.`,
      `Help document the core architectural decisions for the prototype.`
    ]
  });

  // 2. Recommend collaborators depending on user's role and interests
  const isAiFocused = userInterests.includes("ai") || userInterests.includes("ml") || userInterests.includes("learning") || userInterests.includes("intelligence") || userInterests.includes("mentor") || userInterests.includes("predictive");
  
  // Recommend UI Designer if user is not UI Designer
  if (normRole !== "UI Designer") {
    roles.push({
      name: "UI Designer",
      status: "Recommended Partner",
      rationale: "Needed to draft user flows, wireframes, and design high-fidelity Figma mockups, ensuring a beautiful, intuitive interface.",
      responsibilities: [
        "Create responsive layouts, design assets, and accessibility patterns.",
        "Establish color systems, dark mode palettes, and component states.",
        "Deliver styling tokens and verify styling accuracy during assembly."
      ]
    });
  }

  // Recommend Backend if user is Frontend/UI/PM and needs databases/APIs
  if (normRole !== "Backend Developer" && normRole !== "Cloud Engineer") {
    roles.push({
      name: "Backend Developer",
      status: "Recommended Partner",
      rationale: "Required to construct robust database schemas, manage API servers, and securely process user business logic and authorizations.",
      responsibilities: [
        "Design and construct databases (Firestore, PostgreSQL) and setup indexes.",
        "Develop RESTful/GraphQL endpoints and configure server middleware.",
        "Implement secure token-based user authentication and route guards."
      ]
    });
  }

  // Recommend Frontend if user is Backend/Cloud/AI
  if (normRole !== "Frontend Developer" && normRole !== "UI Designer" && normRole !== "Project Manager") {
    roles.push({
      name: "Frontend Developer",
      status: "Recommended Partner",
      rationale: "Crucial for translating design wireframes into reactive, accessible Next.js web application views.",
      responsibilities: [
        "Assemble interactive web pages, layouts, and responsive state handlers.",
        "Bind API response objects into visual components and charts.",
        "Optimize Core Web Vitals, page rendering times, and client-side caching."
      ]
    });
  }

  // Recommend AI Engineer if interest or skills mentions AI
  if (normRole !== "AI Engineer" && isAiFocused) {
    roles.push({
      name: "AI Engineer",
      status: "Recommended Partner",
      rationale: "Required to integrate google generative models or customize low-latency prompt parameters and response schemas.",
      responsibilities: [
        "Implement AI chat mentors, generative agents, or prediction pipelines.",
        "Configure model generation settings, schemas, and fallback logic.",
        "Process, clean, and vectorize raw dataset logs to prepare embeddings."
      ]
    });
  }

  // Recommend Cloud Engineer if interests indicate scaling or cloud databases
  if (normRole !== "Cloud Engineer" && (userInterests.includes("scale") || userInterests.includes("cloud") || userInterests.includes("docker") || userInterests.includes("devops"))) {
    roles.push({
      name: "Cloud Engineer",
      status: "Recommended Partner",
      rationale: "Essential to deploy containerized services, build CI/CD pipelines, and configure secure hosting parameters.",
      responsibilities: [
        "Deploy APIs to serverless hosting networks (Vercel, AWS ECS, GCP Cloud Run).",
        "Setup automated build tasks and lint checks inside repo workflows.",
        "Monitor operational metrics, configure firewalls, and optimize server costs."
      ]
    });
  }

  // Recommend Project Manager if team size is growing and user is not PM
  if (normRole !== "Project Manager" && roles.length >= 3) {
    roles.push({
      name: "Project Manager",
      status: "Recommended Partner",
      rationale: "Helps define timelines, map scrum milestones, manage Git branch workflows, and keep milestones aligned.",
      responsibilities: [
        "Coordinate daily standups, clear technical blockers, and monitor scopes.",
        "Format product slides and prepare target audience user personas.",
        "Test feature user-flows and manage release tags."
      ]
    });
  }

  // Construct collaboration plan text
  const collaborationPlan = `Based on your ${experience.toLowerCase()} level of expertise, your team will benefit from an agile scrum workflow. You should hold short daily standup check-ins (10-15 mins) to synchronize progress. Start by mapping out Figma layouts (designed by the UI Designer) and establishing mock JSON structures between Frontend and Backend devs. This allows frontend work to proceed in parallel with API creation, culminating in seamless integrations in the final sprint phase.`;

  const userRoleIntegration = `As the ${normRole}, you will drive the core work items of your domain. You will need to coordinate closely with the ${roles[1]?.name || "other team members"} to sync interface specifications and ensure the ${interests || "prototype project"} requirements are met. Your skills in "${skills || "software engineering"}" will be directly leveraged in solving complex blockers.`;

  return {
    teamSize: roles.length,
    roles,
    collaborationPlan,
    userRoleIntegration,
  };
}

export async function POST(request: Request) {
  let skills = "";
  let experience = "Intermediate";
  let interests = "";
  let preferredRole = "";

  try {
    const body = await request.json();
    skills = body.skills || "";
    experience = body.experience || "Intermediate";
    interests = body.interests || "";
    preferredRole = body.preferredRole || "";
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body format." }, { status: 400 });
  }

  if (!preferredRole) {
    return NextResponse.json({ error: "preferredRole is required." }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key" || apiKey.trim() === "") {
    console.warn("Gemini API key is not configured for Team Builder. Using local programmatic generator.");
    const mockTeam = getMockTeamRecommendation(skills, experience, interests, preferredRole);
    return NextResponse.json(mockTeam);
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const prompt = `You are an expert technical director and agile scrum advisor assisting developer teams and founders.
Analyze the following user profile inputs for a team assembly request:
- User Skills: "${skills || "general programming"}"
- Experience Level: "${experience}"
- Project/Domain Interests: "${interests || "general tech prototype"}"
- Preferred Role of User: "${preferredRole}"

Construct a highly professional AI Team Recommendation detailing a collaborative team.
The team roles must be chosen only from this allowed list:
- Backend Developer
- Frontend Developer
- UI Designer
- AI Engineer
- Cloud Engineer
- Project Manager

Your response must be a single, valid JSON object matching the following structure. Do NOT wrap the JSON inside markdown code blocks (e.g. do not use \`\`\`json).

Required JSON Structure:
{
  "teamSize": 4, // Number representing total team size (User Preferred Role + Recommended Partners)
  "roles": [
    {
      "name": "One of the allowed roles (e.g. Backend Developer)",
      "status": "Set to 'User Preferred' for the user's role, and 'Recommended Partner' for collaborators",
      "rationale": "Detail explaining why this specific collaborator is needed based on the user's skills/timeline/experience/interests",
      "responsibilities": [
        "Responsibility 1: specific task details",
        "Responsibility 2: specific integration actions",
        "Responsibility 3: other milestone actions"
      ]
    }
  ],
  "collaborationPlan": "A highly detailed, professional paragraph outlining how the team members should collaborate, coordinate daily sprints, manage API syncing, and finalize integrations.",
  "userRoleIntegration": "A detailed paragraph explaining how the user's selected role (${preferredRole}) fits into this team, detailing key collaboration partners and responsibilities."
}

Ensure all role lists are fully detailed and customized to the user's interests: "${interests}". If they have AI interests, recommend an AI Engineer. If they have Cloud/scaling interests, recommend a Cloud Engineer. Provide at least 3-4 roles in the team for a robust setup.`;

    const result = await model.generateContent(prompt);
    const textResponse = result.response.text();
    const parsedRecommendation = JSON.parse(textResponse);
    return NextResponse.json(parsedRecommendation);
  } catch (error: unknown) {
    console.error("Gemini API exception in Team Builder, falling back to local simulation:", error);
    const fallbackTeam = getMockTeamRecommendation(skills, experience, interests, preferredRole);
    return NextResponse.json(fallbackTeam);
  }
}
