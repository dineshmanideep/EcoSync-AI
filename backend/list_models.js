import dotenv from "dotenv";
dotenv.config();

const API_KEY = process.env.GEMINI_API_KEY;

async function listVisibleModels() {
  if (!API_KEY) {
    console.error("❌ No GEMINI_API_KEY found in .env");
    return;
  }

  const url = `https://generativelanguage.googleapis.com/v1/models?key=${API_KEY}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.error) {
      console.error("❌ API Error:", data.error.message);
      return;
    }

    if (!data.models) {
      console.log("No models found in response:", JSON.stringify(data));
      return;
    }

    console.log("\n✅ AVAILABLE MODELS FOR YOUR KEY:");
    console.log("==================================");
    data.models.forEach(m => {
      // Check if it supports content generation
      if (m.supportedGenerationMethods && m.supportedGenerationMethods.includes("generateContent")) {
        console.log(`- ${m.name.replace('models/', '')} [${m.displayName}]`);
      }
    });
    console.log("==================================\n");
  } catch (error) {
    console.error("❌ Fetch Error:", error.message);
  }
}

listVisibleModels();
