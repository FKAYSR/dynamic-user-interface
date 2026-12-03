export default function groupNoteLabels(labels, links) {
  const labelsById = new Map(labels.map((label) => [label.id, label]));
  const labelsByNoteId = new Map();

  for (const link of links) {
    const label = labelsById.get(link.label_id);
    if (!label) continue;

    const noteLabels = labelsByNoteId.get(link.note_id) ?? [];
    noteLabels.push(label);
    labelsByNoteId.set(link.note_id, noteLabels);
  }

  for (const noteLabels of labelsByNoteId.values()) {
    noteLabels.sort((left, right) => left.name.localeCompare(right.name, "da-DK"));
  }

  return labelsByNoteId;
}
