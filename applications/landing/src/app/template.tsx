import type { ReactNode } from "react";

type TemplateProperties = {
  children: ReactNode;
};

export default function Template(properties: TemplateProperties): ReactNode {
  return <div className="page-enter">{properties.children}</div>;
}
