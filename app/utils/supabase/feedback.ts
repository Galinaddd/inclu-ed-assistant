import type { SupabaseClient } from "@supabase/supabase-js";

export const FEEDBACK_MIN_LENGTH = 5;
export const FEEDBACK_MAX_LENGTH = 2000;

interface FeedbackInput {
  userId: string;
  userEmail: string | null;
  message: string;
}

// Записує відгук у public.feedback разом із роллю автора з profiles
export async function insertFeedback(
  supabase: SupabaseClient,
  { userId, userEmail, message }: FeedbackInput,
) {
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();

  const { error } = await supabase.from("feedback").insert({
    user_id: userId,
    user_email: userEmail,
    user_role: profile?.role ?? null,
    message,
  });

  if (error) {
    console.error("❌ feedback insert:", error);
    throw new Error("Не вдалося надіслати. Спробуйте ще раз трохи пізніше.");
  }
}
