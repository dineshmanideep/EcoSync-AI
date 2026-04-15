import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
dotenv.config({ path: "../backend/.env" });

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function listModels() {
  try {
    const models = await genAI.getGenerativeModel({ model: "gemini-1.5-flash" }); // Just to test
    console.log("Testing with gemini-1.5-flash...");
    
    // There isn't a direct 'listModels' in the simple SDK, it's usually via the client.
    // But we can check if it fails.
  } catch (e) {
    console.error(e);
  }
}

listModels();
