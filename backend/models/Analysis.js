import mongoose from "mongoose";

const analysisSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    resumeName: {
      type: String,
      required: true,
    },
    jobDescription: {
      type: String,
      required: true,
    },
    atsScore: {
      type: Number,
      required: true,
    },
    scoreBreakdown: {
      skillScore: Number,
      keywordScore: Number,
      experienceScore: Number,
      educationScore: Number,
      formattingScore: Number,
    },
    strengths: [String],
    weaknesses: [String],
    missingKeywords: [String],
    missingSkills: [String],
    suggestions: [String],
    sectionFeedback: {
      type: Map,
      of: String,
      default: {},
    },
    resumeText: {
      type: String,
      select: false,
    },
  },
  { timestamps: true }
);

const Analysis = mongoose.model("Analysis", analysisSchema);

export default Analysis;
