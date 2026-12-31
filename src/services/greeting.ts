/**
 * Felicitación de Año Nuevo de AstroLanding en el panel. Sale hasta que esa
 * cuenta la cierra, o como mucho hasta que acaba enero.
 *
 * El cierre se guarda en los datos de la cuenta de Supabase, para que no
 * vuelva a salir en otro dispositivo, y también en este navegador, que es lo
 * único que hay en el modo local (ver src/services/auth.ts).
 */
import { getSupabase } from "./supabase";

export const GREETING = {
  id: "feliz-2027",
  until: Date.parse("2027-02-01T00:00:00+01:00"),
};

const storageKey = (username: string) => `dulce-flor:${GREETING.id}:${username}`;

export async function isGreetingPending(username: string, now = Date.now()): Promise<boolean> {
  if (now >= GREETING.until) return false;
  try {
    if (localStorage.getItem(storageKey(username))) return false;
  } catch {
    // Sin almacenamiento en el navegador, decide la cuenta.
  }
  const supabase = await getSupabase();
  if (!supabase) return true;
  // getUser pregunta al servidor: la sesión de esta pestaña no sabe si ya se cerró en otro dispositivo.
  const { data, error } = await supabase.auth.getUser();
  return !error && data.user.user_metadata?.greeting_closed !== GREETING.id;
}

export async function closeGreeting(username: string): Promise<void> {
  try {
    localStorage.setItem(storageKey(username), "1");
  } catch {
    // Ver isGreetingPending.
  }
  const supabase = await getSupabase();
  // `data` se suma a lo que ya tenga la cuenta (p. ej. display_name); no lo sustituye.
  await supabase?.auth.updateUser({ data: { greeting_closed: GREETING.id } });
}
