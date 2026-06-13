import { NextResponse } from "next/server";
import { BedrockRuntimeClient, ConverseCommand } from "@aws-sdk/client-bedrock-runtime";

const client = new BedrockRuntimeClient({
  region: process.env.AWS_REGION || "us-east-1",
});

export async function POST(req: Request) {
  try {
    const data = await req.json();

    const systemPrompt = `You are an expert e-commerce copywriter. Your task is to generate an optimized resale listing based on seller product details.
Please format your response EXACTLY as a JSON object with the following keys, and nothing else (no markdown blocks, no intro text):
{
  "title": "A catchy, SEO-friendly product title.",
  "description": "A compelling product description emphasizing the value.",
  "highlights": ["Highlight 1", "Highlight 2", "Highlight 3"],
  "targetAudienceAppeal": "A short summary explaining why the target audience will love this.",
  "seoListing": "The full HTML/text listing optimized for SEO and readability."
}`;

    const userPrompt = `Here are the product details:\n${JSON.stringify(data, null, 2)}`;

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
