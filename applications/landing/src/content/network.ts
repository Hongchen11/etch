export const NETWORK_TITLE = "No network access";

export const NETWORK_LEAD = "No package declares the capability, so the compiler rejects it. Common secret patterns are redacted.";

export const NETWORK_BOUNDARY_LABEL = "Your machine";

export const NETWORK_OUTSIDE_LABEL = "Network";

export const PACKAGES = [
  { name: "etch.memory", capabilities: [] },
  { name: "etch.capture", capabilities: [] },
  { name: "etch.search", capabilities: [] },
  { name: "etch.mcp", capabilities: [] },
  { name: "etch.setup", capabilities: [] },
  { name: "etch.store", capabilities: ["clock", "files", "stdio"] },
  { name: "etch", capabilities: ["clock", "environment", "files", "stdio"] },
] as const;
