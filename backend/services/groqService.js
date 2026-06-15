import Groq from "groq-sdk";

const getGroqClient = () => {
  if (!process.env.GROQ_API_KEY) return null;
  return new Groq({ apiKey: process.env.GROQ_API_KEY });
};

const buildPrompt = (resumeText, jobDescription, atsData) => {
  return `You are an expert ATS recruiter and resume analyst.

Analyze the following resume against the job description.

Current ATS Score Breakdown:
- Overall Score: ${atsData.atsScore}/100
- Skill Match: ${atsData.scoreBreakdown.skillScore}%
- Keyword Match: ${atsData.scoreBreakdown.keywordScore}%
- Experience Match: ${atsData.scoreBreakdown.experienceScore}%
- Education Match: ${atsData.scoreBreakdown.educationScore}%
- Formatting Score: ${atsData.scoreBreakdown.formattingScore}%
- Missing Skills: ${atsData.missingSkills.join(", ") || "None detected"}
- Missing Keywords: ${atsData.missingKeywords.join(", ") || "None detected"}

Return a JSON object with EXACTLY this structure (no markdown, no extra text):
{
  "strengths": ["strength 1", "strength 2", ...],
  "weaknesses": ["weakness 1", "weakness 2", ...],
  "missingKeywords": ["keyword 1", "keyword 2", ...],
  "missingSkills": ["skill 1", "skill 2", ...],
  "suggestions": ["suggestion 1", "suggestion 2", ...],
  "sectionFeedback": {
    "summary": "feedback on summary/objective section",
    "experience": "feedback on experience section",
    "skills": "feedback on skills section",
    "education": "feedback on education section",
    "formatting": "feedback on overall formatting"
  }
}

Resume:
${resumeText}

Job Description:
${jobDescription}`;
};

const parseAIResponse = (content) => {
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    throw new Error("No JSON found in response");
  } catch {
    return {
      strengths: ["Resume shows relevant experience"],
      weaknesses: ["Could not parse detailed AI feedback"],
      missingKeywords: [],
      missingSkills: [],
      suggestions: ["Review the job description and tailor your resume accordingly"],
      sectionFeedback: {
        summary: "Ensure your summary highlights key qualifications.",
        experience: "Add quantifiable achievements to experience bullets.",
        skills: "Include skills mentioned in the job description.",
        education: "List relevant degrees and certifications.",
        formatting: "Use clear section headers and consistent formatting.",
      },
    };
  }
};

export const generateAIFeedback = async (resumeText, jobDescription, atsData) => {
  const groq = getGroqClient();

  if (!groq) {
    return {
      strengths: atsData.matchedSkills.length
        ? [`Strong match in: ${atsData.matchedSkills.slice(0, 5).join(", ")}`]
        : ["Resume contains relevant content"],
      weaknesses: atsData.missingSkills.length
        ? [`Missing skills: ${atsData.missingSkills.slice(0, 5).join(", ")}`]
        : ["Some areas could be improved"],
      missingKeywords: atsData.missingKeywords,
      missingSkills: atsData.missingSkills,
      suggestions: [
        "Tailor your resume keywords to match the job description",
        "Add measurable achievements with numbers and percentages",
        "Include a dedicated skills section with relevant technologies",
        "Ensure experience section uses action verbs",
      ],
      sectionFeedback: {
        summary: "Add a compelling professional summary targeting this role.",
        experience: "Highlight achievements that align with job requirements.",
        skills: `Add missing skills: ${atsData.missingSkills.slice(0, 5).join(", ") || "review JD"}`,
        education: "Include relevant degrees and certifications.",
        formatting: "Use ATS-friendly formatting with standard section headers.",
      },
    };
  }

  const response = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [{ role: "user", content: buildPrompt(resumeText, jobDescription, atsData) }],
    temperature: 0.3,
    max_tokens: 2000,
  });

  const content = response.choices[0]?.message?.content || "";
  return parseAIResponse(content);
};
