"use client";

import { useState } from "react";
import "./page.module.css"; // We'll keep this if we want module styles, or just use globals

export default function Home() {
  const [inputJson, setInputJson] = useState(`{
  "productName": "Sony WH-1000XM5",
  "condition": "Excellent",
  "batteryHealth": "99%",
  "scratches": "None",
  "boxOpened": true,
  "accessories": ["Charging Cable", "Carrying Case"]
}`);
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError("");
    setResult(null);

    try {
      // Basic JSON validation
      JSON.parse(inputJson);
      
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: inputJson, // Send the raw string which is already JSON
      });

      if (!response.ok) {
        throw new Error("Failed to generate listing. Check API and AWS credentials.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="container animate-in">
      <header style={{ marginBottom: "3rem", textAlign: "center" }}>
        <h1>Smart Listing Generator</h1>
        <p style={{ color: "var(--text-secondary)", marginTop: "0.5rem" }}>
          Paste inspection data to automatically generate optimized resale listings.
        </p>
      </header>

      <main style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem", alignItems: "start" }}>
        {/* Input Section */}
        <section className="glass-panel">
          <h2 style={{ marginBottom: "1rem", fontSize: "1.2rem", color: "var(--text-secondary)" }}>
            Inspection Data (JSON)
          </h2>
          <textarea
            className="input-field"
            rows={15}
            value={inputJson}
            onChange={(e) => setInputJson(e.target.value)}
            spellCheck={false}
          />
          <button 
            className="btn-primary" 
            style={{ width: "100%", marginTop: "1rem" }}
            onClick={handleGenerate}
            disabled={isGenerating}
          >
            {isGenerating ? "Generating..." : "Generate Listing"}
          </button>
          
          {error && (
            <div style={{ marginTop: "1rem", color: "var(--error-color)", padding: "1rem", background: "rgba(239, 68, 68, 0.1)", borderRadius: "var(--radius-sm)" }}>
              {error}
            </div>
          )}
        </section>

        {/* Results Section */}
        <section className={`glass-panel ${isGenerating ? 'loading-pulse' : ''}`} style={{ minHeight: "400px" }}>
          <h2 style={{ marginBottom: "1rem", fontSize: "1.2rem", color: "var(--text-secondary)" }}>
            Generated Listing
          </h2>
          
          {!isGenerating && !result && !error && (
            <div style={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "center", color: "var(--text-secondary)", opacity: 0.5 }}>
              Awaiting input...
            </div>
          )}

          {isGenerating && (
            <div style={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "center", color: "var(--accent-color)" }}>
              Analyzing data with Amazon Bedrock...
            </div>
          )}

          {result && (
            <div className="animate-in" style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <div>
                <h3 style={{ fontSize: "0.9rem", textTransform: "uppercase", color: "var(--accent-color)", marginBottom: "0.5rem" }}>Product Title</h3>
                <div style={{ fontSize: "1.5rem", fontWeight: 600 }}>{result.title}</div>
              </div>
              
              <div>
                <h3 style={{ fontSize: "0.9rem", textTransform: "uppercase", color: "var(--accent-color)", marginBottom: "0.5rem" }}>Description</h3>
                <p style={{ lineHeight: 1.6 }}>{result.description}</p>
              </div>

              <div>
                <h3 style={{ fontSize: "0.9rem", textTransform: "uppercase", color: "var(--accent-color)", marginBottom: "0.5rem" }}>Key Highlights</h3>
                <ul style={{ paddingLeft: "1.2rem", lineHeight: 1.6 }}>
                  {result.highlights?.map((hl: string, i: number) => (
                    <li key={i}>{hl}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 style={{ fontSize: "0.9rem", textTransform: "uppercase", color: "var(--accent-color)", marginBottom: "0.5rem" }}>Condition Summary</h3>
                <p style={{ lineHeight: 1.6 }}>{result.conditionSummary}</p>
              </div>

              <div>
                <h3 style={{ fontSize: "0.9rem", textTransform: "uppercase", color: "var(--accent-color)", marginBottom: "0.5rem" }}>SEO Listing</h3>
                <div style={{ background: "var(--input-bg)", padding: "1rem", borderRadius: "var(--radius-sm)", border: "1px solid var(--input-border)", whiteSpace: "pre-wrap", fontFamily: "var(--font-geist-mono)", fontSize: "0.9rem" }}>
                  {result.seoListing}
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
