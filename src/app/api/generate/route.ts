import { NextResponse } from "next/server";
import { BedrockRuntimeClient, ConverseCommand } from "@aws-sdk/client-bedrock-runtime";

const client = new BedrockRuntimeClient({
  region: process.env.APP_AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.APP_AWS_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.APP_AWS_SECRET_ACCESS_KEY || process.env.AWS_SECRET_ACCESS_KEY || "",
  }
});

export async function POST(req: Request) {
  try {
    const data = await req.json();

    const systemPrompt = `You are an Amazon Seller Copilot.

Generate JSON with the following exact keys:
{
"title":"",
"bulletPoints":[],
"description":"",
"seoKeywords":[],
"listingScore":0,
"potentialMisunderstandings":[],
"returnPreventionSuggestions":[]
}

Rules:
- Generate an Optimized Title.
- Generate exactly Five Bullet Points.
- Generate a Product Description.
- Generate a list of SEO Keywords.
- Give a Listing Score (0–100).
- Identify Potential customer misunderstandings that could lead to returns.
- Provide Suggestions to reduce those returns.
- Return ONLY the raw JSON object and absolutely no other text.`;

    const userPrompt = `Based on the following product details:

Product Name: ${data.productName || ""}
Brand: ${data.brand || ""}
Category: ${data.category || ""}
Target Audience: ${data.targetAudience || ""}
Features: ${(data.keyFeatures || []).join(", ")}
Warranty: ${data.warranty || ""}
Price Range: ${data.priceRange || ""}`;

    // Using Llama 3 70B Instruct which is much smarter and guarantees valid JSON syntax
    const command = new ConverseCommand({
      modelId: "meta.llama3-70b-instruct-v1:0", 
      messages: [
        {
          role: "user",
          content: [{ text: userPrompt }],
        }
      ],
      system: [{ text: systemPrompt }],
      inferenceConfig: {
        maxTokens: 2000,
        temperature: 0.3,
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
