export type DocumentationCommand = {
  command: string;
  note?: string;
};

export type DocumentationBlock = {
  heading?: string;
  text?: string;
  commands?: DocumentationCommand[];
};

export type DocumentationSection = {
  id: string;
  title: string;
  blocks: DocumentationBlock[];
};
