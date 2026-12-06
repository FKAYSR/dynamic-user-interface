// Finder læsbar tekst i ældre og nyere formater for noteindhold.
export function getNoteText(content) {
  if (typeof content === "string") {
    return content;
  }

  if (Array.isArray(content)) {
    return content
      .map((item) => getNoteText(item))
      .filter(Boolean)
      .join("\n");
  }

  if (content && typeof content === "object") {
    return getNoteText(content.text ?? content.content);
  }

  return "";
}

// Omdanner gemt noteindhold til de blokke, noteeditoren arbejder med.
export function getNoteBlocks(content) {
  if (typeof content === "string" && content.startsWith("[")) {
    try {
      const parsed = JSON.parse(content);
      if (Array.isArray(parsed)) {
        content = parsed;
      }
    } catch {
      // Invalid JSON remains ordinary note text.
    }
  }

  if (Array.isArray(content)) {
    return content
      .map((block, index) => {
        if (typeof block === "string") {
          const legacyChecklist = block.match(/^-\s*\[([ xX])\]\s*(.*)$/);
          if (legacyChecklist) {
            return {
              id: index + 1,
              type: "checklist",
              text: legacyChecklist[2],
              checked: legacyChecklist[1].toLowerCase() === "x",
            };
          }

          return { id: index + 1, type: "paragraph", text: block, checked: false };
        }

        const text = getNoteText(block);
        const hasChecklistState = block && typeof block === "object"
          && ("checked" in block || block.type === "checklist");
        if (!text && !hasChecklistState) {
          return null;
        }

        return {
          id: block.id ?? index + 1,
          type: hasChecklistState ? "checklist" : "paragraph",
          text,
          checked: Boolean(block.checked),
          heading: block.heading,
          bold: Boolean(block.bold),
          italic: Boolean(block.italic),
          underline: Boolean(block.underline),
        };
      })
      .filter(Boolean);
  }

  const text = getNoteText(content);
  if (text) {
    return text
      .split("\n")
      .filter((line, index, lines) => line.length > 0 || lines.length === 1)
      .map((line, index) => ({
        id: index + 1,
        type: "paragraph",
        text: line,
        checked: false,
      }));
  }

  return [{ id: 1, type: "paragraph", text: "", checked: false }];
}
