import { createClient } from "@supabase/supabase-js";

// Both values are safe to share: the database rules decide what this key can read.
// Never put the secret key (sb_secret_...) in this file.
const url = "https://zwxjkxibafxfhbppjzhj.supabase.co";
const publishableKey = "sb_publishable_jUPtswZtvB9_VMI6w-yTAA_5fmOb4ou";

export const supabase = createClient(url, publishableKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});