import fs from "fs";
import readline from "readline";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

// Load document (our "knowledge base")
const knowledge = fs.readFileSync("knowledge.txt", "utf-8");

// Setup CLI input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function askQuestion() {
  rl.question("Ask a question: ", async (question) => {
    try {
      if (!question.trim()) {
        console.log("Please enter a valid question.");
        return askQuestion();
      }

      // RAG-style prompt
      const prompt = `
      Use the following company testing standards to answer the question.

      Context:
      ${knowledge}

      Question:
      ${question}
      `;

      const result = await model.generateContent(prompt);
      const response = result.response.text();

      console.log("\nAnswer:\n", response);
      console.log("\n---------------------------\n");

      askQuestion();
    } catch (error) {
      console.error("Error:", error.message);
      rl.close();
    }
  });
}

askQuestion();
