import type { CareerEngineOutput } from "@shared/schema";

interface CareerInput {
  salary: number;
  industry: string;
  skills: string[];
  careerGoal: string;
  hoursForUpskilling: number;
}

const industrySkillMap: Record<string, string[]> = {
  Technology: ["Cloud Architecture", "System Design", "Machine Learning", "Data Engineering", "DevOps", "Product Management", "API Design"],
  "Finance & Banking": ["Financial Modeling", "Risk Analysis", "Data Analytics", "Regulatory Compliance", "Quantitative Analysis", "SQL", "Python"],
  Healthcare: ["Health Informatics", "Clinical Data Analysis", "Project Management", "Regulatory Affairs", "Telemedicine", "EHR Systems"],
  "Marketing & Advertising": ["SEO/SEM", "Data Analytics", "Content Strategy", "Marketing Automation", "A/B Testing", "CRM Management", "Brand Strategy"],
  Education: ["Curriculum Design", "EdTech Tools", "Data-Driven Instruction", "Grant Writing", "Educational Research", "Learning Management Systems"],
  Consulting: ["Business Strategy", "Data Analysis", "Financial Modeling", "Stakeholder Management", "Change Management", "Executive Presentations"],
  "Real Estate": ["Market Analysis", "Financial Modeling", "Negotiation", "Property Valuation", "Investment Analysis", "Real Estate Law"],
  "Media & Entertainment": ["Content Production", "Digital Marketing", "Audience Analytics", "Monetization Strategy", "Video Editing", "Social Media Strategy"],
  "Retail & E-Commerce": ["Supply Chain Management", "E-Commerce Platforms", "Customer Analytics", "Inventory Management", "Conversion Optimization", "UX Design"],
  "Non-Profit": ["Grant Writing", "Fundraising Strategy", "Program Evaluation", "Community Engagement", "Impact Measurement", "Volunteer Management"],
  Government: ["Policy Analysis", "Public Administration", "Budget Management", "Regulatory Compliance", "Data Governance", "Stakeholder Engagement"],
  Legal: ["Legal Research", "Contract Analysis", "Regulatory Compliance", "Legal Tech", "Risk Assessment", "Negotiation"],
  Engineering: ["Project Management", "CAD/Simulation", "Systems Engineering", "Quality Assurance", "Lean Manufacturing", "Technical Writing"],
  "Design & Creative": ["UX/UI Design", "Design Systems", "User Research", "Prototyping", "Brand Design", "Motion Graphics"],
  Other: ["Project Management", "Data Analysis", "Communication", "Leadership", "Strategic Planning", "Problem Solving"],
};

const industrySalaryMultipliers: Record<string, number> = {
  Technology: 0.18,
  "Finance & Banking": 0.15,
  Healthcare: 0.12,
  "Marketing & Advertising": 0.14,
  Education: 0.10,
  Consulting: 0.16,
  "Real Estate": 0.13,
  "Media & Entertainment": 0.12,
  "Retail & E-Commerce": 0.13,
  "Non-Profit": 0.09,
  Government: 0.08,
  Legal: 0.14,
  Engineering: 0.15,
  "Design & Creative": 0.14,
  Other: 0.12,
};

export function runCareerEngine(input: CareerInput): CareerEngineOutput {
  const { salary, industry, skills, careerGoal, hoursForUpskilling } = input;

  const industrySkills = industrySkillMap[industry] || industrySkillMap["Other"];
  const normalizedUserSkills = skills.map((s) => s.toLowerCase());

  const missingSkills = industrySkills.filter(
    (skill) => !normalizedUserSkills.some((us) => skill.toLowerCase().includes(us) || us.includes(skill.toLowerCase()))
  ).slice(0, 4);

  const baseMultiplier = industrySalaryMultipliers[industry] || 0.12;
  const hoursBoost = Math.min(hoursForUpskilling / 20, 1);
  const skillGapBoost = Math.min(missingSkills.length * 0.02, 0.08);
  const totalMultiplier = baseMultiplier * (0.7 + hoursBoost * 0.3) + skillGapBoost;
  const projectedSalaryIncrease = Math.round(salary * totalMultiplier);

  const roadmap = generateRoadmap(missingSkills, industry, careerGoal, hoursForUpskilling);

  const timelineSummary = `Over the next 12 months, dedicating ${hoursForUpskilling} hours per week to upskilling in ${industry}, you can work toward your goal of "${careerGoal}". Focus on building ${missingSkills.slice(0, 2).join(" and ")} skills for the highest career impact.`;

  return {
    roadmap,
    projectedSalaryIncrease,
    timelineSummary,
    missingSkills,
  };
}

function generateRoadmap(
  missingSkills: string[],
  industry: string,
  careerGoal: string,
  hoursPerWeek: number
): CareerEngineOutput["roadmap"] {
  const foundationSkill = missingSkills[0] || "Core Fundamentals";
  const intermediateSkill = missingSkills[1] || "Advanced Applications";
  const advancedSkill = missingSkills[2] || "Leadership & Strategy";

  const isIntensive = hoursPerWeek >= 10;
  const isCasual = hoursPerWeek <= 3;

  return [
    {
      phase: "Foundation Building",
      months: "Months 1-3",
      focus: `Build a strong foundation in ${foundationSkill} and establish learning habits with ${hoursPerWeek}h/week.`,
      actions: [
        `Complete an introductory course or certification in ${foundationSkill}`,
        `Set up a structured learning schedule (${hoursPerWeek}h/week)`,
        isIntensive
          ? "Start a hands-on project to apply what you're learning"
          : "Follow along with tutorials and practice exercises",
        `Join a ${industry} community or professional group for networking`,
        "Document your progress and key learnings weekly",
      ],
      milestones: [
        `${foundationSkill} fundamentals mastered`,
        "Learning routine established",
        isCasual ? "1 mini-project completed" : "1-2 projects completed",
      ],
    },
    {
      phase: "Skill Deepening",
      months: "Months 4-6",
      focus: `Deepen expertise in ${foundationSkill} while introducing ${intermediateSkill}. Start making your work visible.`,
      actions: [
        `Take an intermediate-level course in ${intermediateSkill}`,
        "Build a portfolio piece that demonstrates both skills",
        isIntensive
          ? "Contribute to open-source or volunteer for cross-functional projects"
          : "Apply skills to a real work challenge or side project",
        "Update your professional profile to reflect new capabilities",
        `Seek mentorship from someone who has achieved a similar goal to "${careerGoal}"`,
      ],
      milestones: [
        `${intermediateSkill} competency demonstrated`,
        "Portfolio piece completed",
        "Professional network expanded",
      ],
    },
    {
      phase: "Career Positioning",
      months: "Months 7-12",
      focus: `Position yourself for the career transition toward "${careerGoal}" by combining all skills and building visibility.`,
      actions: [
        `Develop advanced ${advancedSkill} capabilities through practice and projects`,
        "Present your expertise through writing, speaking, or internal demos",
        "Apply for stretch assignments or roles aligned with your career goal",
        "Negotiate compensation based on expanded skill set and demonstrated value",
        `Create a case study showcasing measurable impact using ${foundationSkill} and ${intermediateSkill}`,
      ],
      milestones: [
        "Ready for role transition or promotion conversation",
        "Comprehensive portfolio of work",
        "Measurable impact demonstrated",
        "Salary negotiation initiated",
      ],
    },
  ];
}
