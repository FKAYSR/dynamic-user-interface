import { Suspense } from "react";
import { redirect, notFound } from "next/navigation";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import noteStyles from "../page.module.css";
import NotePage from "../page";

export const instant = false;

export const metadata = {
  title: "Note",
};

function NoteTransitionFallback() {
  return (
    <main
      className={noteStyles.screen}
      aria-label="Indlæser note"
      aria-busy="true"
    />
  );
}

// Henter en note, brugeren ejer, og giver den videre til noteeditoren. den videre til noteeditoren.
async function NoteContent({ params, searchParams }) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const [{ id }, query] = await Promise.all([params, searchParams]);
  const supabase = await createClient();
  const { data: note, error } = await supabase
    .from("notes")
    .select("id, title, content, color, paper, type")
    .eq("id", id)
    .eq("user_id", user.id)
    .is("deleted_at", null)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!note) {
    notFound();
  }

  return <NotePage initialNote={note} returnToHome={query?.fromSearch === "1"} />;
}

export default function SpecificNotePage({ params, searchParams }) {
  return (
    <Suspense fallback={<NoteTransitionFallback />}>
      <NoteContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
