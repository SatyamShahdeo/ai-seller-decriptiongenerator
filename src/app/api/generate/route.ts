import { NextResponse } from "next/server";
import { BedrockRuntimeClient, ConverseCommand } from "@aws-sdk/client-bedrock-runtime";

const client = new BedrockRuntimeClient({
  region: process.env.AWS_REGION || "us-east-1",
});

export async function POST(req: Request) {
  try {
    const data = await req.json();

    const systemPrompt = `You are an Amazon Seller Central optimization expert.
Your task is to generate a high-converting Amazon listing using the structure and style commonly found in best-selling products.

Generate JSON with:
{
"title":"",
"bulletPoints":[],
"description":"",
"seoKeywords":[],
"listingScore":"",
"returnPreventionSuggestions":[]
}

Rules:
- Do not copy existing listings.
- Write concise, customer-focused content.
- Naturally include relevant search keywords.
- Suggest improvements to reduce potential returns.
- Give a listing score out of 100.
- Return ONLY the raw JSON object and absolutely no other text.`;

    const userPrompt = `Product Information:

Product Name: ${data.productName || ""}
Brand: ${data.brand || ""}
Category: ${data.category || ""}
Target Audience: ${data.targetAudience || ""}
Features: ${(data.keyFeatures || []).join(", ")}
Warranty: ${data.warranty || ""}
Price Range: ${data.priceRange || ""}`;

    // Using Llama 3 8B Instruct which is verified to be active and working
    const command = new ConverseCommand({
      modelId: "meta.llama3-8b-instruct-v1:0", 
      messages: [
        {
          role: "user",
          content: [{ text: userPrompt }],
        }
      ],
      system: [{ text: systemPrompt }],
      inferenceConfig: {
        maxTokens: 1000,
        temperature: 0.5,
      }
    });

    const response = await client.send(command);
    let generatedText = response.output?.message?.content?.[0]?.text || "";
    
    // Clean up markdown json blocks if Llama added them
    generatedText = generatedText.replace(/```json\n?/, "").replace(/```\n?$/, "").trim();
    
    let resultJson;
    try {
      resultJson = JSON.parse(generatedText);
    } catch (e) {
      console.error("Failed to parse output as JSON:", generatedText);
      return NextResponse.json({ error: "Failed to generate structured data. Try again." }, { status: 500 });
    }

    return NextResponse.json(resultJson);

  } catch (error: any) {
    console.error("Error generating listing:", error);
    return NextResponse.json(
      { error: error.message || "Failed to communicate with Bedrock API." },
      { status: 500 }
    );
  }
}
