import fs from "fs/promises";
import Analysis from "../models/Analysis.js";
import { extractTextFromFile, cleanResumeText } from "../services/parserService.js";
import { calculateATSScore } from "../services/atsService.js";
import { generateAIFeedback } from "../services/groqService.js";

export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please upload a resume file" });
    }

    const rawText = await extractTextFromFile(req.file.path, req.file.mimetype);
    const resumeText = cleanResumeText(rawText);

    if (!resumeText || resumeText.length < 50) {
      await fs.unlink(req.file.path).catch(() => {});
      return res.status(400).json({ message: "Could not extract sufficient text from resume" });
    }

    res.json({
      resumeName: req.file.originalname,
      resumeText,
      filePath: req.file.path,
    });
  } catch (error) {
    if (req.file?.path) await fs.unlink(req.file.path).catch(() => {});
    res.status(500).json({ message: error.message });
  }
};

export const analyzeResume = async (req, res) => {
  try {
    const { resumeText, resumeName, jobDescription } = req.body;

    if (!resumeText || !jobDescription) {
      return res.status(400).json({ message: "Resume text and job description are required" });
    }

    if (jobDescription.length < 50) {
      return res.status(400).json({ message: "Job description is too short" });
    }

    const atsData = calculateATSScore(resumeText, jobDescription);
    const aiFeedback = await generateAIFeedback(resumeText, jobDescription, atsData);

    const analysis = await Analysis.create({
      userId: req.user.id,
      resumeName: resumeName || "resume",
      jobDescription,
      atsScore: atsData.atsScore,
      scoreBreakdown: atsData.scoreBreakdown,
      strengths: aiFeedback.strengths,
      weaknesses: aiFeedback.weaknesses,
      missingKeywords: aiFeedback.missingKeywords.length
        ? aiFeedback.missingKeywords
        : atsData.missingKeywords,
      missingSkills: aiFeedback.missingSkills.length
        ? aiFeedback.missingSkills
        : atsData.missingSkills,
      suggestions: aiFeedback.suggestions,
      sectionFeedback: aiFeedback.sectionFeedback,
      resumeText,
    });

    res.status(201).json({
      _id: analysis._id,
      resumeName: analysis.resumeName,
      atsScore: analysis.atsScore,
      scoreBreakdown: analysis.scoreBreakdown,
      strengths: analysis.strengths,
      weaknesses: analysis.weaknesses,
      missingKeywords: analysis.missingKeywords,
      missingSkills: analysis.missingSkills,
      suggestions: analysis.suggestions,
      sectionFeedback: Object.fromEntries(analysis.sectionFeedback || new Map()),
      createdAt: analysis.createdAt,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getHistory = async (req, res) => {
  try {
    const analyses = await Analysis.find({ userId: req.user.id })
      .select("-resumeText")
      .sort({ createdAt: -1 });

    res.json(analyses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getReport = async (req, res) => {
  try {
    const analysis = await Analysis.findOne({
      _id: req.params.id,
      userId: req.user.id,
    }).select("-resumeText");

    if (!analysis) {
      return res.status(404).json({ message: "Analysis not found" });
    }

    res.json({
      ...analysis.toObject(),
      sectionFeedback: Object.fromEntries(analysis.sectionFeedback || new Map()),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const downloadReport = async (req, res) => {
  try {
    const analysis = await Analysis.findOne({
      _id: req.params.id,
      userId: req.user.id,
    }).select("-resumeText");

    if (!analysis) {
      return res.status(404).json({ message: "Analysis not found" });
    }

    const sectionFeedback = Object.fromEntries(analysis.sectionFeedback || new Map());

    const report = {
      resumeName: analysis.resumeName,
      atsScore: analysis.atsScore,
      scoreBreakdown: analysis.scoreBreakdown,
      strengths: analysis.strengths,
      weaknesses: analysis.weaknesses,
      missingKeywords: analysis.missingKeywords,
      missingSkills: analysis.missingSkills,
      suggestions: analysis.suggestions,
      sectionFeedback,
      analyzedAt: analysis.createdAt,
    };

    res.setHeader("Content-Type", "application/json");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="ats-report-${analysis._id}.json"`
    );
    res.json(report);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
