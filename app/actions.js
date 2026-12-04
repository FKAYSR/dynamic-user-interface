"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { getBoardSlug } from "@/components/navigation/boardUtils";

// Opretter en tom note og sender brugeren direkte til redigering af den.
export async function createNote(formData) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const supabase = await createClient();
  const boardIdValue = formData.get("boardId");
  if (boardIdValue !== null && typeof boardIdValue !== "string") {
    throw new Error("Ugyldig tavle.");
  }

  const labelIdValue = formData.get("labelId");
  if (labelIdValue !== null && typeof labelIdValue !== "string") {
    throw new Error("Ugyldig etiket.");
  }

  const boardId = boardIdValue || null;
  const labelId = labelIdValue || null;
  let board = null;
  if (boardId) {
    const { data, error: boardError } = await supabase
      .from("boards")
      .select("id, name")
      .eq("id", boardId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (boardError) throw boardError;
    if (!data) throw new Error("Tavlen blev ikke fundet.");
    board = data;
  }

  if (labelId) {
    const { data: label, error: labelError } = await supabase
      .from("labels")
      .select("id")
      .eq("id", labelId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (labelError) throw labelError;
    if (!label) throw new Error("Etiketten blev ikke fundet.");
  }

  const { data: note, error } = await supabase
    .from("notes")
    .insert({
      user_id: user.id,
      title: "",
      content: [],
      color: "standard",
      type: "text",
      pinned: false,
      archived: false,
      paper: "blank",
      board_id: boardId,
    })
    .select("id")
    .single();

  if (error) {
    throw new Error("Kunne ikke oprette den nye note.");
  }

  if (labelId) {
    const { error: labelLinkError } = await supabase
      .from("note_labels")
      .insert({ note_id: note.id, label_id: labelId });

    if (labelLinkError) {
      throw new Error("Kunne ikke knytte etiketten til den nye note.", {
        cause: labelLinkError,
      });
    }
  }

  revalidatePath("/");
  if (board) {
    revalidatePath(`/boards/${encodeURIComponent(getBoardSlug(board.name))}`);
  }
  redirect(`/note/${note.id}`);
}

