import { createClient } from "@supabase/supabase-js";

// Both values are safe to share: the database rules decide what this key can read.
// Never put the secret key (sb_secret_...) in this file.
export const url = "https://zwxjkxibafxfhbppjzhj.supabase.co";
export const publishableKey = "sb_publishable_jUPtswZtvB9_VMI6w-yTAA_5fmOb4ou";

export const supabase = createClient(url, publishableKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});


// The staff sign-in cookie: scripts on the page can't read it, and it only travels over https
export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
};