import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { getBoardSlug } from "@/components/navigation/boardUtils";

// Henter brugerens tavler og notens valgte tavle.
export async function GET(request, { params }) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const supabase = await createClient();
  const [{ data: note, error: noteError }, { data: boards, error: boardsError }] =
    await Promise.all([
      supabase
        .from("notes")
        .select("id,board_id")
        .eq("id", id)
        .eq("user_id", user.id)
        .is("deleted_at", null)
        .maybeSingle(),
      supabase
        .from("boards")
        .select("id,name,color,created_at,last_accessed_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
    ]);

  if (noteError) {
    return NextResponse.json({ error: "Could not load note" }, { status: 500 });
  }
  if (!note) {
    return NextResponse.json({ error: "Note not found" }, { status: 404 });
  }
  if (boardsError) {
    return NextResponse.json({ error: "Could not load boards" }, { status: 500 });
  }

  return NextResponse.json({
    boards: boards ?? [],
    selectedBoardId: note.board_id,
  });
}

// Gemmer én tavle (eller ingen tavle) på noten.
export async function PATCH(request, { params }) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (
    !body
    || !Object.hasOwn(body, "boardId")
    || (
      body.boardId !== null
      && (typeof body.boardId !== "string" || !body.boardId)
    )
  ) {
    return NextResponse.json({ error: "Invalid board ID" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: note, error: noteError } = await supabase
    .from("notes")
    .select("id,board_id")
    .eq("id", id)
    .eq("user_id", user.id)
    .is("deleted_at", null)
    .maybeSingle();

  if (noteError) {
    return NextResponse.json({ error: "Could not load note" }, { status: 500 });
  }
  if (!note) {
    return NextResponse.json({ error: "Note not found" }, { status: 404 });
  }

  let selectedBoard = null;
  if (body.boardId !== null) {
    const { data: board, error: boardError } = await supabase
      .from("boards")
      .select("id,name")
      .eq("id", body.boardId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (boardError) {
      return NextResponse.json({ error: "Could not load board" }, { status: 500 });
    }
    if (!board) {
      return NextResponse.json({ error: "Board not found" }, { status: 404 });
    }
    selectedBoard = board;
  }

  let previousBoard = null;
  if (note.board_id && note.board_id !== body.boardId) {
    const { data: board, error: previousBoardError } = await supabase
      .from("boards")
      .select("id,name")
      .eq("id", note.board_id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (previousBoardError) {
      return NextResponse.json({ error: "Could not load previous board" }, { status: 500 });
    }
    previousBoard = board;
  }

  const { data: updatedNote, error: updateError } = await supabase
    .from("notes")
    .update({ board_id: body.boardId })
    .eq("id", id)
    .eq("user_id", user.id)
    .is("deleted_at", null)
    .select("id,board_id")
    .maybeSingle();

  if (updateError) {
    return NextResponse.json({ error: "Could not update note board" }, { status: 500 });
  }
  if (!updatedNote) {
    return NextResponse.json({ error: "Note not found" }, { status: 404 });
  }

  for (const board of [previousBoard, selectedBoard].filter(Boolean)) {
    revalidatePath(`/boards/${encodeURIComponent(getBoardSlug(board.name))}`);
  }

  revalidatePath("/");
  revalidatePath(`/note/${id}`);
  return NextResponse.json({ boardId: updatedNote.board_id });
}
