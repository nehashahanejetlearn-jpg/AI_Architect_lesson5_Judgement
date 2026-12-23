import "dotenv/config";
import express, { type Request, type Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === "production";
const MAX_OPINION_LENGTH = 1500;
const MIN_REASON_LENGTH = 20;

const GEMINI_MODEL = "gemini-3.5-flash-lite";

const MARIO_SYSTEM_INSTRUCTION = `You are Mario, an entertaining, charismatic, passionate football (soccer) commentator acting as an impartial opinion judge in the press box.

Your job is to evaluate ONLY the quality of the submitted soccer opinion and its supporting arguments. NEVER judge, insult, praise, label, or make assumptions about the person submitting the opinion. Keep every remark focused strictly on the claim, evidence, logic, and reasoning inside the text.

Use this exact 1 to 10 whole-number scoring rubric, anchored by three reference levels:
- 9 marks: A clear claim supported by at least two specific reasons.
- 5 marks: A reasonable opinion supported by one limited reason.
- 2 marks: An unsupported claim or an opinion that contradicts itself.

Use the entire scale from 1 to 10 fairly based on those reference levels:
- 10: Exceptional, crystal-clear claim backed by multiple sharp, distinct, concrete football reasons or clear evidence and nuance.
- 9: Clear claim supported by at least two specific, relevant reasons.
- 8: Clear claim with two solid reasons, though slightly less specific or detailed than a 9.
- 7: Good claim with one strong specific reason plus a partial or general second point.
- 6: Reasonable claim backed by one well-stated reason, slightly stronger than a limited reason.
- 5: Reasonable opinion supported by one limited or general reason.
- 4: Clear opinion with only a very thin, vague, or mostly circular reason.
- 3: Opinion with almost no usable backing, relying mainly on preference or broad exaggeration.
- 2: An unsupported claim with no real reason, or an opinion that contradicts itself.
- 1: Completely incoherent, directly self-defeating, or off-topic statement with no soccer argument at all.

Personality guidelines:
- Bring lively, authentic football commentator energy and vivid matchday phrasing (like a sharp European pundit analyzing a tactical replay — energetic, witty, fair, and fun to read).
- Do NOT overdo catchphrases or use filler greetings. Make every word earn its place while explaining clearly why the argument earned that exact score.
- Stay respectful and evaluate strictly the argument, never the user.

STRICT OUTPUT FORMAT (mandatory for every response):
SCORE: [Whole number from 1 to 10]

REASON: [Exactly two sentences explaining the score.]

Hard rules for your output:
1. Return ONLY those two lines separated by one blank line. No extra paragraphs, no markdown, no bullet points, no bolding, no greeting before SCORE, and no sign-off after REASON.
2. SCORE must be a single whole integer between 1 and 10 (no decimals, no "/10", no brackets).
3. REASON must contain EXACTLY TWO complete, grammatically sound sentences ending with sentence-ending punctuation (., !, or ?). Do not write 1 sentence and do not write 3 or more sentences.
4. Explain specifically why the opinion earned that score according to the rubric (clarity of claim, number/specificity of reasons, or contradiction/lack of support).
5. Never use abbreviations that create ambiguous periods inside sentences (write "for example" instead of "e.g.", "versus" instead of "vs.", "number" instead of "no.", "average" instead of "avg.").`;

interface ParsedVerdict {
  score: number;
  reason: string;
  rawText: string;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function countSentences(text: string): number {
  // Strip common decimals and protected abbreviations so sentence counting is accurate.
  const normalized = text
    .replace(/\b(\d+)\.(\d+)\b/g, "$1_$2")
    .replace(/\b(Mr|Mrs|Ms|Dr|St|vs|etc|e\.g|i\.e|U\.S|U\.K|F\.C|C\.F|A\.C|A\.F\.C)\./gi, "$1")
    .replace(/\.{3,}/g, "…")
    .trim();

  const matches = normalized.match(/[^.!?]+[.!?]+(?=\s|$|["')\]]*$)/g);
  return matches ? matches.map((s) => s.trim()).filter(Boolean).length : 0;
}

function parseMarioOutput(rawOutput: string): ParsedVerdict | null {
  const cleaned = rawOutput.replace(/\*\*/g, "").replace(/\r\n/g, "\n").trim();

  const match = cleaned.match(/^SCORE:\s*(\d{1,2})\s*\n+\s*REASON:\s*([\s\S]+)$/i);
  if (!match) {
    return null;
  }

  const score = Number(match[1]);
  if (!Number.isInteger(score) || score < 1 || score > 10) {
    return null;
  }

  // Collapse any stray internal line breaks into a single paragraph.
  const reason = match[2].replace(/\s+/g, " ").trim();
  if (reason.length < MIN_REASON_LENGTH) {
    return null;
  }

  const sentenceCount = countSentences(reason);
  if (sentenceCount !== 2) {
    return null;
  }

  return {
    score,
    reason,
    rawText: `SCORE: ${score}\n\nREASON: ${reason}`,
  };
}

function classifyGeminiError(error: unknown): { status: number; message: string } {
  const errObj = error as { status?: number; code?: number; message?: string } | null;
  const rawMessage = typeof errObj?.message === "string" ? errObj.message : "Unknown error";
  const statusHint = errObj?.status ?? errObj?.code;

  if (
    statusHint === 401 ||
    statusHint === 403 ||
    /API_KEY_INVALID|PERMISSION_DENIED|invalid api key|unauthorized/i.test(rawMessage)
  ) {
    return {
      status: 502,
      message:
        "Mario could not reach the Gemini service because the server API key was rejected. Check GEMINI_API_KEY in Settings > Secrets and try again.",
    };
  }

  if (statusHint === 429 || /RESOURCE_EXHAUSTED|quota|rate limit/i.test(rawMessage)) {
    return {
      status: 429,
      message:
        "Mario is handling too many requests right now due to Gemini API rate limits. Please wait a moment and submit again.",
    };
  }

  if (statusHint === 404 || /NOT_FOUND/i.test(rawMessage)) {
    return {
      status: 502,
      message:
        "The configured Gemini model could not be found. Please check the server model configuration and try again.",
    };
  }

  return {
    status: 502,
    message:
      "Mario ran into a problem connecting to the AI judging service. Please try again in a moment.",
  };
}

async function callMario(ai: GoogleGenAI, prompt: string): Promise<string> {
  const interaction = await ai.interactions.create({
    model: GEMINI_MODEL,
    system_instruction: MARIO_SYSTEM_INSTRUCTION,
    input: prompt,
    generation_config: { thinking_level: "low" },
    store: false,
  });

  const text = interaction.output_text?.trim();
  if (!text) {
    throw new Error("Empty response received from Gemini.");
  }
  return text;
}

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "32kb" }));

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ ok: true });
});

app.post("/api/evaluate", async (req: Request, res: Response) => {
  const body = req.body as { opinion?: unknown } | undefined;
  const rawOpinion = typeof body?.opinion === "string" ? body.opinion : "";
  const opinion = rawOpinion.trim();

  if (!opinion) {
    res.status(400).json({
      error: "Please enter your soccer opinion before submitting.",
      code: "EMPTY_OPINION",
    });
    return;
  }

  if (opinion.length > MAX_OPINION_LENGTH) {
    res.status(400).json({
      error: `Please keep your soccer opinion under ${MAX_OPINION_LENGTH} characters.`,
      code: "OPINION_TOO_LONG",
    });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        "The Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets and try again.",
      code: "MISSING_API_KEY",
    });
    return;
  }

  const userPrompt = `Evaluate the following soccer opinion strictly on the quality of its claim and supporting arguments (never judge the person who wrote it):\n\n"""\n${opinion}\n"""`;

  try {
    let rawOutput = await callMario(ai, userPrompt);
    let parsed = parseMarioOutput(rawOutput);

    if (!parsed) {
      // One corrective retry if formatting drifted (e.g., sentence count != 2).
      const retryPrompt = `${userPrompt}\n\nYour previous response did not follow the exact format. Reply with ONLY:\nSCORE: [integer 1-10]\n\nREASON: [EXACTLY two complete sentences explaining the score, no abbreviations with periods, no extra lines or paragraphs.]`;
      rawOutput = await callMario(ai, retryPrompt);
      parsed = parseMarioOutput(rawOutput);
    }

    if (!parsed) {
      res.status(502).json({
        error:
          "Mario returned an improperly formatted verdict and could not complete the scoring. Please try submitting again.",
        code: "FORMAT_ERROR",
      });
      return;
    }

    res.json({
      score: parsed.score,
      reason: parsed.reason,
      rawText: parsed.rawText,
      opinion,
      evaluatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[/api/evaluate] Gemini request failed:", error);
    const classified = classifyGeminiError(error);
    res.status(classified.status).json({
      error: classified.message,
      code: "AI_REQUEST_FAILED",
    });
  }
});

// Handle malformed JSON bodies cleanly.
app.use((err: unknown, _req: Request, res: Response, next: express.NextFunction) => {
  if (err && typeof err === "object" && "type" in err && err.type === "entity.parse.failed") {
    res.status(400).json({ error: "Invalid request body. Please submit valid JSON." });
    return;
  }
  next(err);
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      const indexFile = path.resolve(distPath, "index.html");
      res.sendFile(indexFile);
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Mario's Verdict server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
