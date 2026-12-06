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

async function NoteContent({ id, searchParams }) {
  const [user, query] = await Promise.all([getCurrentUser(), searchParams]);
  if (!user) {
    redirect("/login");
  }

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

export default async function SpecificNotePage({ params, searchParams }) {
  const { id } = await params;

  return (
    <Suspense fallback={<NoteTransitionFallback />}>
      <NoteContent id={id} searchParams={searchParams} />
    </Suspense>
  );
}
