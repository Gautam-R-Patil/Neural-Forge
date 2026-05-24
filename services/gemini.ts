import { GoogleGenAI, Type } from "@google/genai";
import { RefinedDataItem, RefinedDataType } from '../types';

export const hasApiKey = (): boolean => !!process.env.API_KEY;
// FIX: Use gemini-2.0-flash-exp for tools & speed
const MODEL_ID = 'gemini-2.0-flash-exp';

// --- PROMPT CONSTANTS ---
const TRUTH_HIERARCHY_PROMPT = `
### TRUTH HIERARCHY (The "Nuclear" Rule):
1. **TIER 1 (Source Data):** Absolute Truth. If the context mentions specific numbers, physics, or constraints, they override ALL external knowledge.
2. **TIER 2 (Inferred Logic):** Deductions must be explicitly traced back to Tier 1 facts.
3. **TIER 3 (External/General):** Only use to fill gaps where Tier 1 is silent. Mark as "General Knowledge".
`;

const DISTRIBUTION_PROMPT = `
### OUTPUT DISTRIBUTION (The 60/30/10 Rule):
- **60% Analysis:** Pure data extraction and fact verification from the context.
- **30% Synthesis:** Connecting dots, identifying patterns, and second-order effects.
- **10% Strategy:** Forward-looking advice or actionable next steps based on the synthesis.
`;

// --- LEGACY: Comparison Logic for ABTester (Preserved & Upgraded) ---
export const generateComparison = async (
  userQuery: string, 
  specialistContext: string
): Promise<{ standard: string; specialized: string }> => {
  if (!process.env.API_KEY) {
    return {
      standard: "API Key missing.",
      specialized: "API Key missing."
    };
  }
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // 1. Standard Generation (Baseline)
  let standardText = "";
  try {
    const standardResp = await ai.models.generateContent({
      model: MODEL_ID,
      contents: userQuery,
    });
    standardText = standardResp.text || "No response.";
  } catch (e) { standardText = "Error."; }

  // 2. Specialized Generation (With 60/30/10 Rule)
  let specializedText = "";
  try {
    const prompt = `
    ${TRUTH_HIERARCHY_PROMPT}
    ${DISTRIBUTION_PROMPT}

    CONTEXT DATA:
    ${specialistContext}

    USER QUERY: 
    "${userQuery}"

    INSTRUCTIONS:
    Return your response strictly as a JSON object matching this schema:
    {
      "analysis": "String (The 60% factual breakdown)",
      "synthesis": "String (The 30% logic layer)",
      "strategy": "String (The 10% forward-looking advice)",
      "confidenceScore": Number (0-100 based on Tier 1 data availability)
    }
    `;

    const specializedResp = await ai.models.generateContent({
      model: MODEL_ID, 
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    // Parse and Format JSON for Display
    const rawText = specializedResp.text || "{}";
    const data = JSON.parse(rawText);
    
    specializedText = `### 📊 ANALYSIS (60%)\n${data.analysis || "No analysis provided."}\n\n### 🧠 SYNTHESIS (30%)\n${data.synthesis || "No synthesis provided."}\n\n### 🚀 STRATEGY (10%)\n${data.strategy || "No strategy provided."}\n\n**Confidence Score:** ${data.confidenceScore}%`;
    
  } catch (e) { 
    console.error("Specialized Gen Error", e);
    specializedText = "Error generating specialized response."; 
  }

  return { standard: standardText, specialized: specializedText };
};

// --- HELPER: ROBUST JSON PARSER v2 (The "Nuclear" Fix) ---
const cleanAndParseJson = (text: string): any[] => {
  // 1. Try raw parse first
  try { return JSON.parse(text); } catch (e) {}

  let clean = text;
  // 2. Strip Markdown
  clean = clean.replace(/```json\s*|```/g, "").trim();
  
  // 3. Fix "Double Stringified" JSON
  if (clean.startsWith('"') && clean.endsWith('"')) {
      try { clean = JSON.parse(clean); } catch (e) {}
  }

  // 4. NUCLEAR FIX: Replace ALL control chars with spaces
  // This prevents the "Bad control character" crash completely.
  clean = clean.replace(/[\n\r\t]/g, " ");

  // 5. Final Parse Attempt
  try {
    const parsed = JSON.parse(clean);
    return Array.isArray(parsed) ? parsed : [parsed];
  } catch (e) {
    console.warn("JSON Parse v2 Failed. Snippet:", clean.substring(0, 100));
    return []; // Return empty to prevent app crash
  }
};

// --- MOCK DATA GENERATOR (Fallback) ---
const generateMockChunk = (chunkIndex: number, filename: string, enableResearch: boolean): RefinedDataItem[] => {
  return []; // Simplified for this update
};

// --- CORE GENERATION LOGIC ---
const generateBatch = async (
  ai: GoogleGenAI,
  prompt: string,
  systemPrompt: string,
  mode: 'standard' | 'research',
  filename: string,
  chunkIndex: number,
  realChunkText: string,
  researchBriefing: string
): Promise<RefinedDataItem[]> => {
    
    // Request Simplified JSON
    const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: prompt,
        config: {
            systemInstruction: systemPrompt,
            responseMimeType: "application/json"
        }
    });

    // Use Nuclear Parser
    const rawData = cleanAndParseJson(response.text || "[]");
    if (rawData.length === 0) return [];

    return rawData.map((item: any, idx: number) => {
        let type: RefinedDataType = 'vision_fact';
        
        // STRICT 60/30/10 DISTRIBUTION ENFORCEMENT
        if (mode === 'research') {
            if (idx < 12) type = 'vision_fact';      // 60% Type A: Fact Anchor
            else if (idx < 18) type = 'hybrid';      // 30% Type B: Paradox
            else type = 'agent';                     // 10% Type C: Blind Scenario
        } else {
            if (idx < 12) type = 'vision_fact';
            else if (idx < 18) type = 'text_extraction';
            else type = 'adversarial';
        }

        // STITCHING: Combine Thinking + Answer manually for internal representation
        const modelContent = `### Thought Process:\n${item.thought_process}\n\n### Answer:\n${item.answer}`;
        
        return {
            id: Math.random().toString(36).substr(2, 9),
            type: type,
            instruction: item.question,
            response: modelContent,
            context_snippet: `Chunk ${chunkIndex + 1}`,
            meta: { source_file: filename, confidence: 0.95 },
            messages: [
                { 
                  role: "user", 
                  content: `Context: ${realChunkText.substring(0, 1000)}...\n\nQuestion: ${item.question}` 
                },
                { role: "model", content: modelContent }
            ]
        };
    });
};

// --- MAIN FUNCTION ---
export const generateRefinedData = async (
  filename: string,
  fileType: string,
  chunkIndex: number,
  totalChunks: number,
  enableResearch: boolean = false,
  realChunkText: string
): Promise<RefinedDataItem[]> => {
  
  if (!process.env.API_KEY) {
    await new Promise(r => setTimeout(r, 600)); 
    return generateMockChunk(chunkIndex, filename, enableResearch);
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const mode = enableResearch ? 'research' : 'standard';
  let researchBriefing = "N/A (Standard Mode)";

  // 1. EXECUTE RESEARCH (If Enabled)
  if (mode === 'research') {
       try {
            const researchResp = await ai.models.generateContent({
                model: MODEL_ID,
                contents: `Identify top 3 technical entities in this text: "${realChunkText.substring(0, 500)}...". Search google for their current version/status. Return a 2-sentence briefing.`,
                config: { tools: [{googleSearch: {}}] }
            });
            researchBriefing = researchResp.text || "Research returned no data.";
            console.log("DEBUG RESEARCH CONTEXT:", researchBriefing); // PROOF OF LIFE
        } catch (e) {
            console.warn("Research tool failed.", e);
            researchBriefing = "Research Unavailable";
        }
  }

  // 2. CONSTRUCT DYNAMIC SYSTEM PROMPT (STRICT 60/30/10)
  const distInstructions = `
### MANDATORY QUESTION DISTRIBUTION (Batch of 20):
1. **Questions 1-12 (Tier 1 - 60%): Type A - The "Fact Anchor" (Memorization).**
   - Goal: Force the model to memorize specific entities, numbers, and dates.
   - Prompt Style: "In [Specific Case], what material was produced?"

2. **Questions 13-18 (Tier 2 - 30%): Type B - The "Paradox" (Reasoning).**
   - Goal: Explain counter-intuitive outcomes.
   - Prompt Style: "The text states X, yet Y occurred. Explain the mechanism."

3. **Questions 19-20 (Tier 3 - 10%): Type C - The "Blind Scenario" (Transfer Learning).**
   - Goal: Apply logic to a hypothetical constraint.
   - Prompt Style: "If a factory faces [Conditions], but lacks [Constraint], what is the outcome?"
`;

  const systemPrompt = `
# ROLE
You are a "Forensic Data Extractor" & "Reasoning Architect".

# INPUT CONTEXT
1. **Source Text:** ${realChunkText.substring(0, 100)}...
2. **Research Briefing:** ${researchBriefing.substring(0, 100)}...

${distInstructions}

${TRUTH_HIERARCHY_PROMPT}

# OUTPUT FORMAT RULE
Return a **SINGLE-LINE** JSON Array of objects.
Do NOT use newlines or tabs inside the JSON values. Use literal '\\n' for line breaks.
Example: [{"question": "...", "thought_process": "Step 1: ...\\nStep 2: ...", "answer": "..."}]

# THOUGHT PROCESS RULES (Strict Format)
Every answer must include a numbered thought process:
Step 1 [Internal Retrieval]: Explicitly state "Recall specific details of {Entity} from knowledge base."
Step 2 [Constraint Check]: Identify specific constraints.
Step 3 [Logic Application]: Apply the rule to constraints.
Step 4 [Synthesis]: Conclusion.
`;

  const fullPrompt = `${systemPrompt}\n\n# FULL SOURCE TEXT:\n${realChunkText}\n\n# FULL RESEARCH BRIEFING:\n${researchBriefing}`;

  // Execute
  let allGeneratedItems: RefinedDataItem[] = [];
  try {
      const batchItems = await generateBatch(ai, fullPrompt, systemPrompt, mode, filename, chunkIndex, realChunkText, researchBriefing);
      allGeneratedItems = [...allGeneratedItems, ...batchItems];
  } catch (e) {
      console.error("Batch Generation Failed", e);
  }

  return allGeneratedItems;
}