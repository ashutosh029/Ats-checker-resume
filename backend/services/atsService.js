const COMMON_SKILLS = [
  "javascript", "typescript", "python", "java", "c++", "c#", "ruby", "go", "rust",
  "react", "angular", "vue", "next.js", "node.js", "express", "django", "flask",
  "spring", "mongodb", "postgresql", "mysql", "redis", "aws", "azure", "gcp",
  "docker", "kubernetes", "ci/cd", "git", "graphql", "rest api", "html", "css",
  "tailwind", "sass", "machine learning", "deep learning", "tensorflow", "pytorch",
  "data analysis", "sql", "nosql", "agile", "scrum", "jira", "figma", "linux",
  "microservices", "api", "testing", "jest", "cypress", "selenium", "devops",
  "terraform", "ansible", "kafka", "rabbitmq", "elasticsearch", "spark", "hadoop",
  "tableau", "power bi", "excel", "communication", "leadership", "problem solving",
  "project management", "ui/ux", "responsive design", "seo", "analytics",
];

const EDUCATION_KEYWORDS = [
  "bachelor", "master", "phd", "doctorate", "mba", "b.tech", "m.tech", "b.e",
  "m.e", "bsc", "msc", "degree", "university", "college", "certification",
  "certified", "diploma", "associate",
];

const EXPERIENCE_PATTERNS = [
  /\d+\+?\s*years?\s*(of\s*)?(experience|exp)/gi,
  /experience\s*:\s*\d+/gi,
  /senior|junior|lead|manager|director|intern/gi,
];

const normalizeText = (text) => text.toLowerCase().replace(/[^\w\s+#.]/g, " ");

const extractKeywords = (text) => {
  const words = normalizeText(text).split(/\s+/).filter((w) => w.length > 2);
  const unique = [...new Set(words)];
  return unique;
};

const extractSkills = (text) => {
  const normalized = normalizeText(text);
  return COMMON_SKILLS.filter((skill) => normalized.includes(skill));
};

const calculateMatchScore = (sourceItems, targetItems) => {
  if (targetItems.length === 0) return 100;
  const matched = targetItems.filter((item) => sourceItems.includes(item));
  return Math.round((matched.length / targetItems.length) * 100);
};

const calculateExperienceScore = (resumeText, jobDescription) => {
  const jdLower = jobDescription.toLowerCase();
  const resumeLower = resumeText.toLowerCase();

  const yearMatch = jdLower.match(/(\d+)\+?\s*years?/);
  const requiredYears = yearMatch ? parseInt(yearMatch[1], 10) : null;

  const resumeYearMatch = resumeLower.match(/(\d+)\+?\s*years?/);
  const resumeYears = resumeYearMatch ? parseInt(resumeYearMatch[1], 10) : 0;

  let score = 70;

  if (requiredYears) {
    if (resumeYears >= requiredYears) score = 100;
    else if (resumeYears >= requiredYears * 0.7) score = 80;
    else if (resumeYears >= requiredYears * 0.5) score = 60;
    else score = 40;
  }

  const hasExperienceTerms = EXPERIENCE_PATTERNS.some((pattern) =>
    pattern.test(resumeText)
  );
  if (hasExperienceTerms) score = Math.min(100, score + 10);

  return score;
};

const calculateEducationScore = (resumeText, jobDescription) => {
  const resumeLower = resumeText.toLowerCase();
  const jdLower = jobDescription.toLowerCase();

  const jdEducation = EDUCATION_KEYWORDS.filter((kw) => jdLower.includes(kw));
  if (jdEducation.length === 0) return 85;

  const resumeEducation = EDUCATION_KEYWORDS.filter((kw) =>
    resumeLower.includes(kw)
  );
  return calculateMatchScore(resumeEducation, jdEducation);
};

const calculateFormattingScore = (resumeText) => {
  let score = 100;
  const lines = resumeText.split("\n");

  if (resumeText.length < 200) score -= 30;
  if (lines.length < 10) score -= 15;
  if (!/experience|work history|employment/i.test(resumeText)) score -= 15;
  if (!/education|academic/i.test(resumeText)) score -= 10;
  if (!/skills|technical/i.test(resumeText)) score -= 10;
  if (resumeText.length > 8000) score -= 10;

  return Math.max(0, score);
};

export const calculateATSScore = (resumeText, jobDescription) => {
  const resumeSkills = extractSkills(resumeText);
  const jdSkills = extractSkills(jobDescription);

  const resumeKeywords = extractKeywords(resumeText);
  const jdKeywords = extractKeywords(jobDescription).slice(0, 50);

  const skillScore = calculateMatchScore(resumeSkills, jdSkills);
  const keywordScore = calculateMatchScore(resumeKeywords, jdKeywords);
  const experienceScore = calculateExperienceScore(resumeText, jobDescription);
  const educationScore = calculateEducationScore(resumeText, jobDescription);
  const formattingScore = calculateFormattingScore(resumeText);

  const atsScore = Math.round(
    skillScore * 0.4 +
      keywordScore * 0.25 +
      experienceScore * 0.15 +
      educationScore * 0.1 +
      formattingScore * 0.1
  );

  const missingSkills = jdSkills.filter((skill) => !resumeSkills.includes(skill));
  const missingKeywords = jdKeywords
    .filter((kw) => !resumeKeywords.includes(kw))
    .slice(0, 15);

  return {
    atsScore: Math.min(100, Math.max(0, atsScore)),
    scoreBreakdown: {
      skillScore,
      keywordScore,
      experienceScore,
      educationScore,
      formattingScore,
    },
    missingSkills,
    missingKeywords,
    matchedSkills: resumeSkills.filter((s) => jdSkills.includes(s)),
  };
};
