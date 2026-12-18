import rawTokens from "../tokens/tokens.json" with { type: "json" };

export type BrandTokens = typeof rawTokens;
export const TOKENS: BrandTokens = rawTokens;
export const COLORS = TOKENS.colors;
export const PROJECT_COLORS = TOKENS.projects;
export const FONTS = TOKENS.fonts;
export const SEAL_RULES = TOKENS.seal;
