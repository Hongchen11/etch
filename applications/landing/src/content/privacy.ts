export const PRIVACY_TITLE = "No network access";

export const PRIVACY_LEAD = "The compiler rejects it: no package declares the capability. Common secret patterns are redacted.";

export const PACKAGES = [
  { name: "etch.memory", capabilities: "none" },
  { name: "etch.capture", capabilities: "none" },
  { name: "etch.search", capabilities: "none" },
  { name: "etch.mcp", capabilities: "none" },
  { name: "etch.store", capabilities: "clock, files, stdio" },
  { name: "etch", capabilities: "clock, environment, files, stdio" },
] as const;
