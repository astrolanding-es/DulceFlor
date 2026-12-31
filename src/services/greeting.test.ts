import { beforeEach, describe, expect, it, vi } from "vitest";

/** La cuenta de Supabase, en memoria. `null` = modo local, sin base de datos. */
let account: { user_metadata: Record<string, unknown> } | null;

vi.mock("./supabase", () => ({
  getSupabase: async () =>
    account && {
      auth: {
        getUser: async () => ({ data: { user: account }, error: null }),
        updateUser: async ({ data }: { data: Record<string, unknown> }) => {
          Object.assign(account!.user_metadata, data);
        },
      },
    },
}));

const { GREETING, closeGreeting, isGreetingPending } = await import("./greeting");

const NEW_YEAR = Date.parse("2026-12-31T12:00:00+01:00");

/** Un navegador recién estrenado (los tests corren en Node, sin localStorage). */
function newBrowser() {
  const map = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, value),
  });
}

describe("felicitación de Año Nuevo", () => {
  beforeEach(() => {
    account = { user_metadata: { display_name: "Dulce Flor" } };
    newBrowser();
  });

  it("una vez cerrada no vuelve, tampoco en otro dispositivo", async () => {
    expect(await isGreetingPending("dulceflor1", NEW_YEAR)).toBe(true);
    await closeGreeting("dulceflor1");
    expect(await isGreetingPending("dulceflor1", NEW_YEAR)).toBe(false);
    newBrowser();
    expect(await isGreetingPending("dulceflor1", NEW_YEAR)).toBe(false);
    expect(account!.user_metadata.display_name).toBe("Dulce Flor");
  });

  it("sin base de datos, cada cuenta la cierra en su navegador", async () => {
    account = null;
    await closeGreeting("dulceflor1");
    expect(await isGreetingPending("dulceflor1", NEW_YEAR)).toBe(false);
    expect(await isGreetingPending("dulceflor2", NEW_YEAR)).toBe(true);
  });

  it("deja de salir al acabar enero", async () => {
    expect(await isGreetingPending("dulceflor1", GREETING.until)).toBe(false);
  });
});
