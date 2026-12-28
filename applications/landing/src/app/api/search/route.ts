import { createFromSource } from "fumadocs-core/search/server";

import { documentationSource } from "@/documentation/source";

export const { GET } = createFromSource(documentationSource);
