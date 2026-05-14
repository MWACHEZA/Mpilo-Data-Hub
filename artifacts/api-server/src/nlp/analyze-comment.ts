import { openai } from "@workspace/integrations-openai-ai-server";

export type NLPResult = {
  languageDetected: string;
  sentiment: "positive" | "neutral" | "negative";
  translationEn: string | null;
};

const LANG_NAMES: Record<string, string> = {
  en: "English",
  sn: "Shona",
  nd: "Ndebele",
};

export async function analyzeComment(
  comment: string,
  surveyLanguage: string,
): Promise<NLPResult> {
  const langHint = LANG_NAMES[surveyLanguage] ?? "unknown";

  const response = await openai.chat.completions.create({
    model: "gpt-5-mini",
    max_completion_tokens: 300,
    messages: [
      {
        role: "system",
        content: `You are an NLP assistant for a hospital satisfaction survey system in Zimbabwe.
The survey supports English (en), Shona (sn), and Ndebele (nd).
The form was submitted in ${langHint}.

Analyse the given comment and respond ONLY with valid JSON in this exact format:
{
  "languageDetected": "<en|sn|nd|other>",
  "sentiment": "<positive|neutral|negative>",
  "translationEn": "<English translation, or null if already English>"
}

Rules:
- languageDetected: detect the actual language of the comment text (may differ from form language)
- sentiment: overall tone — positive (satisfied/happy), negative (dissatisfied/complaint), neutral (factual/mixed)
- translationEn: if the comment is NOT in English, provide a clear English translation; if it is English set to null
- Be concise in translation, preserve the meaning faithfully`,
      },
      {
        role: "user",
        content: comment,
      },
    ],
  });

  const raw = response.choices[0]?.message?.content ?? "{}";

  try {
    const parsed = JSON.parse(raw) as {
      languageDetected?: string;
      sentiment?: string;
      translationEn?: string | null;
    };
    return {
      languageDetected: parsed.languageDetected ?? surveyLanguage,
      sentiment: (["positive", "neutral", "negative"].includes(parsed.sentiment ?? "")
        ? parsed.sentiment
        : "neutral") as NLPResult["sentiment"],
      translationEn: parsed.translationEn ?? null,
    };
  } catch {
    return {
      languageDetected: surveyLanguage,
      sentiment: "neutral",
      translationEn: null,
    };
  }
}
