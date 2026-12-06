import NoteCollectionPage from "@/components/note/NoteCollectionPage";

export const instant = false;

export const metadata = {
  title: "Arkiv",
};

// Viser brugerens arkiverede noter.
export default function ArchivePage() {
  return (
    <NoteCollectionPage
      title="Arkiv"
      collection="archive"
      navigationKey="archive"
    />
  );
}
