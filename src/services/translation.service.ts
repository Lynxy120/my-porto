import type {
  BilingualList,
  BilingualText,
} from "@/types/common";
import type {
  ExperienceTranslationFields,
  ITranslationService,
  ProjectTranslationFields,
} from "@/services/interfaces/translation.service";

export const GEMINI_MODEL = "gemini-2.5-flash";

const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

interface GeminiPart {
  text?: string;
}

interface GeminiCandidate {
  content?: {
    parts?: GeminiPart[];
  };
}

interface GeminiResponse {
  candidates?: GeminiCandidate[];
  error?: {
    message?: string;
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mergeText(
  source: BilingualText,
  translated: unknown,
): BilingualText {
  const record = isRecord(translated) ? translated : {};
  const en = typeof record.en === "string" ? record.en.trim() : "";

  return { id: source.id, en: en.length > 0 ? en : source.en };
}

function mergeList(
  source: BilingualList,
  translated: unknown,
): BilingualList {
  const record = isRecord(translated) ? translated : {};
  const en = Array.isArray(record.en)
    ? record.en
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter((item) => item.length > 0)
    : [];

  return { id: source.id, en: en.length > 0 ? en : source.en };
}

const PROJECT_RULES = `You are a bilingual technical editor for an AI, data analytics, and backend engineering portfolio.
Translate every Indonesian ("id") value into natural, concise, professional technical English for the matching "en" field.
Rules:
- Preserve all "id" values exactly as provided.
- Keep code identifiers, product names, library names, repository names, and standard technical acronyms unchanged (for example API, REST, LLM, RAG, SQL, Python, FastAPI, PostgreSQL, PyTorch, Docker).
- Translate meaning faithfully. Do not invent facts, metrics, or technologies.
- Preserve line breaks and list ordering.
- Return ONLY a valid JSON object that matches the exact structure of the source object.`;

async function requestJson(
  apiKey: string,
  prompt: string,
): Promise<unknown> {
  const response = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
    method: "POST",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        topP: 0.9,
        responseMimeType: "application/json",
      },
    }),
  });

  const payload = (await response.json().catch(() => null)) as
    | GeminiResponse
    | null;

  if (!response.ok) {
    throw new Error(
      payload?.error?.message ??
        `Gemini request failed with status ${response.status}.`,
    );
  }

  const text = payload?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text ?? "")
    .join("")
    .trim();

  if (!text) {
    throw new Error("Gemini returned an empty translation response.");
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new Error("Gemini returned a malformed JSON response.");
  }
}

export class GeminiTranslationService implements ITranslationService {
  constructor(
    private readonly apiKey: string | undefined = process.env.GEMINI_API_KEY,
  ) {}

  private requireApiKey(): string {
    if (!this.apiKey) {
      throw new Error(
        "GEMINI_API_KEY is not configured. Add it to the server environment before using auto-translate.",
      );
    }

    return this.apiKey;
  }

  async translateProject(
    source: ProjectTranslationFields,
  ): Promise<ProjectTranslationFields> {
    const apiKey = this.requireApiKey();
    const prompt = `${PROJECT_RULES}\n\nSource JSON:\n${JSON.stringify(source)}`;
    const translated = await requestJson(apiKey, prompt);
    const record = isRecord(translated) ? translated : {};
    const metrics = isRecord(record.metrics_strip) ? record.metrics_strip : {};

    return {
      title: mergeText(source.title, record.title),
      summary: mergeText(source.summary, record.summary),
      metrics_strip: {
        data_input: mergeText(source.metrics_strip.data_input, metrics.data_input),
        core_logic: mergeText(source.metrics_strip.core_logic, metrics.core_logic),
        impact: mergeText(source.metrics_strip.impact, metrics.impact),
      },
      problem_data: mergeText(source.problem_data, record.problem_data),
      pipeline_logic: mergeText(source.pipeline_logic, record.pipeline_logic),
      impact_result: mergeText(source.impact_result, record.impact_result),
    };
  }

  async translateExperience(
    source: ExperienceTranslationFields,
  ): Promise<ExperienceTranslationFields> {
    const apiKey = this.requireApiKey();
    const prompt = `${PROJECT_RULES}\n\nSource JSON:\n${JSON.stringify(source)}`;
    const translated = await requestJson(apiKey, prompt);
    const record = isRecord(translated) ? translated : {};

    return {
      role_title: mergeText(source.role_title, record.role_title),
      highlights: mergeList(source.highlights, record.highlights),
    };
  }
}
