"use client";

import { useState } from "react";
import "./page.module.css";

export default function Home() {
  const [formData, setFormData] = useState({
    productName: "",
    brand: "",
    category: "",
    targetAudience: "",
    keyFeatures: "",
    warranty: "",
    priceRange: ""
  });
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  const handleChange = (e: any) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError("");
    setResult(null);

    try {
      const payload = {
        ...formData,
        keyFeatures: formData.keyFeatures.split(',').map(f => f.trim()).filter(Boolean)
      };

      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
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
          Enter product details to automatically generate optimized resale listings.
        </p>
      </header>

      <main style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem", alignItems: "start" }}>
        {/* Input Section */}
        <section className="glass-panel">
          <h2 style={{ marginBottom: "1.5rem", fontSize: "1.2rem", color: "var(--text-secondary)" }}>
            Product Details
          </h2>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div>
              <label style={{ display: "block", marginBottom: "0.3rem", fontSize: "0.9rem", color: "var(--text-secondary)" }}>Product Name</label>
              <input type="text" name="productName" value={formData.productName} onChange={handleChange} className="input-field" placeholder="e.g. Sony WH-1000XM5" />
            </div>
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div>
                <label style={{ display: "block", marginBottom: "0.3rem", fontSize: "0.9rem", color: "var(--text-secondary)" }}>Brand</label>
                <input type="text" name="brand" value={formData.brand} onChange={handleChange} className="input-field" placeholder="e.g. Sony" />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "0.3rem", fontSize: "0.9rem", color: "var(--text-secondary)" }}>Category</label>
                <input type="text" name="category" value={formData.category} onChange={handleChange} className="input-field" placeholder="e.g. Electronics" />
              </div>
            </div>

            <div>
              <label style={{ display: "block", marginBottom: "0.3rem", fontSize: "0.9rem", color: "var(--text-secondary)" }}>Target Audience</label>
              <input type="text" name="targetAudience" value={formData.targetAudience} onChange={handleChange} className="input-field" placeholder="e.g. Audiophiles, Commuters" />
            </div>

            <div>
              <label style={{ display: "block", marginBottom: "0.3rem", fontSize: "0.9rem", color: "var(--text-secondary)" }}>Key Features (comma separated)</label>
              <textarea name="keyFeatures" value={formData.keyFeatures} onChange={handleChange} className="input-field" rows={3} placeholder="e.g. Noise Cancelling, 30hr battery, Bluetooth 5.2" />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div>
                <label style={{ display: "block", marginBottom: "0.3rem", fontSize: "0.9rem", color: "var(--text-secondary)" }}>Warranty</label>
                <input type="text" name="warranty" value={formData.warranty} onChange={handleChange} className="input-field" placeholder="e.g. 1 Year Manufacturer" />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "0.3rem", fontSize: "0.9rem", color: "var(--text-secondary)" }}>Price Range</label>
                <input type="text" name="priceRange" value={formData.priceRange} onChange={handleChange} className="input-field" placeholder="e.g. $250 - $300" />
              </div>
            </div>
          </div>

          <button 
            className="btn-primary" 
            style={{ width: "100%", marginTop: "1.5rem" }}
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
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
                <div>
                  <h3 style={{ fontSize: "0.9rem", textTransform: "uppercase", color: "var(--accent-color)", marginBottom: "0.5rem" }}>Product Title</h3>
                  <div style={{ fontSize: "1.3rem", fontWeight: 600 }}>{result.title}</div>
                </div>
                {result.listingScore && (
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", textTransform: "uppercase" }}>Listing Score</div>
                    <div style={{ fontSize: "1.8rem", fontWeight: "bold", color: "var(--accent-color)" }}>{result.listingScore}<span style={{fontSize: "1rem", color: "var(--text-secondary)"}}>/100</span></div>
                  </div>
                )}
              </div>
              
              {result.bulletPoints && result.bulletPoints.length > 0 && (
                <div>
                  <h3 style={{ fontSize: "0.9rem", textTransform: "uppercase", color: "var(--accent-color)", marginBottom: "0.5rem" }}>Bullet Points</h3>
                  <ul style={{ paddingLeft: "1.2rem", lineHeight: 1.6 }}>
                    {result.bulletPoints.map((bp: string, i: number) => (
                      <li key={i} style={{ marginBottom: "0.5rem" }}>{bp}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.description && (
                <div>
                  <h3 style={{ fontSize: "0.9rem", textTransform: "uppercase", color: "var(--accent-color)", marginBottom: "0.5rem" }}>Product Description</h3>
                  <p style={{ lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{result.description}</p>
                </div>
              )}

              {result.seoKeywords && result.seoKeywords.length > 0 && (
                <div>
                  <h3 style={{ fontSize: "0.9rem", textTransform: "uppercase", color: "var(--accent-color)", marginBottom: "0.5rem" }}>SEO Keywords</h3>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    {result.seoKeywords.map((kw: string, i: number) => (
                      <span key={i} style={{ background: "var(--input-bg)", padding: "0.3rem 0.6rem", borderRadius: "var(--radius-sm)", border: "1px solid var(--input-border)", fontSize: "0.85rem" }}>
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {result.potentialMisunderstandings && result.potentialMisunderstandings.length > 0 && (
                <div>
                  <h3 style={{ fontSize: "0.9rem", textTransform: "uppercase", color: "var(--error-color)", marginBottom: "0.5rem" }}>Potential Misunderstandings (Risk of Return)</h3>
                  <ul style={{ paddingLeft: "1.2rem", lineHeight: 1.6 }}>
                    {result.potentialMisunderstandings.map((mis: string, i: number) => (
                      <li key={i}>{mis}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.returnPreventionSuggestions && result.returnPreventionSuggestions.length > 0 && (
                <div>
                  <h3 style={{ fontSize: "0.9rem", textTransform: "uppercase", color: "var(--accent-color)", marginBottom: "0.5rem" }}>Return Prevention Suggestions</h3>
                  <ul style={{ paddingLeft: "1.2rem", lineHeight: 1.6 }}>
                    {result.returnPreventionSuggestions.map((sug: string, i: number) => (
                      <li key={i}>{sug}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
