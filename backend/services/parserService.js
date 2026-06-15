import fs from "fs/promises";
import pdfParse from "pdf-parse";
import mammoth from "mammoth";

export const extractTextFromFile = async (filePath, mimetype) => {
  const buffer = await fs.readFile(filePath);

  if (mimetype === "application/pdf") {
    const data = await pdfParse(buffer);
    return data.text;
  }

  if (
    mimetype ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    mimetype === "application/msword"
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  throw new Error("Unsupported file type. Please upload PDF or DOCX.");
};

export const cleanResumeText = (text) => {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
};
