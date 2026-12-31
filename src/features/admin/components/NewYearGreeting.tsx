/**
 * Felicitación de Año Nuevo de AstroLanding: el 2027 en velas sobre una tarta.
 * Al soplarlas (o con la X) se cierra y no vuelve a salir (ver services/greeting.ts).
 */
import * as React from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { closeGreeting, isGreetingPending } from "@/services/greeting";

/** Cifra, posición y altura de la mecha: el 2 y el 0 son curvos y el 7 plano. */
const CANDLES = [
  { digit: "2", x: 45, flame: 30 },
  { digit: "0", x: 95, flame: 24 },
  { digit: "2", x: 145, flame: 30 },
  { digit: "7", x: 195, flame: 26 },
];

export default function NewYearGreeting({ username }: { username: string }) {
  const [state, setState] = React.useState<"hidden" | "lit" | "blown">("hidden");

  React.useEffect(() => {
    let alive = true;
    void isGreetingPending(username).then((pending) => {
      if (alive && pending) setState("lit");
    });
    return () => {
      alive = false;
    };
  }, [username]);

  // Un momento para ver el humo antes de recoger la tarta.
  React.useEffect(() => {
    if (state !== "blown") return;
    const timer = setTimeout(() => setState("hidden"), 1600);
    return () => clearTimeout(timer);
  }, [state]);

  if (state === "hidden") return null;
  const blown = state === "blown";

  function close(next: "hidden" | "blown") {
    setState(next);
    void closeGreeting(username);
  }

  return (
    <section
      aria-labelledby="felicitacion"
      className="vintage-frame relative mb-6 grid items-center gap-x-10 gap-y-5 bg-blush/60 p-5 pt-8 sm:grid-cols-[auto_1fr] sm:p-8 print:hidden"
    >
      <svg viewBox="0 0 240 156" aria-hidden="true" className="w-56 justify-self-center sm:w-64">
        {CANDLES.map(({ digit, x, flame }, i) => (
          <g key={x}>
            <path d={`M${x} ${flame + 14}v12`} className="stroke-cocoa" strokeWidth="2" strokeLinecap="round" />
            <path
              d={`M${x} ${flame - 12}c5 8 8 12 8 17a8 8 0 0 1-16 0c0-5 3-9 8-17z`}
              style={{ transitionDelay: `${i * 110}ms` }}
              className={cn(
                "origin-bottom fill-[#f2b13c] transition duration-300 [transform-box:fill-box]",
                blown && "scale-0 opacity-0"
              )}
            />
            <path
              d={`M${x} ${flame + 10}c-6-6 6-10 0-16s4-8 1-14`}
              style={{ transitionDelay: `${i * 110 + 200}ms` }}
              className={cn(
                "fill-none stroke-muted-foreground/60 opacity-0 transition duration-700",
                blown && "-translate-y-1 opacity-100"
              )}
              strokeWidth="2"
              strokeLinecap="round"
            />
            <text
              x={x}
              y="116"
              textAnchor="middle"
              fontSize="88"
              fontWeight="700"
              className="fill-primary font-display lining-nums"
            >
              {digit}
            </text>
          </g>
        ))}
        <path d="M8 122h224v34H8z" className="fill-secondary" />
        <path
          d="M8 112h224a6 6 0 0 1 6 6v10c0 8-14 8-14 0 0-5-12-5-12 0v8c0 9-16 9-16 0v-6c0-6-14-6-14 0 0 9-18 9-18 0 0-5-12-5-12 0v10c0 9-16 9-16 0v-9c0-6-14-6-14 0v3c0 9-18 9-18 0v-5c0-5-12-5-12 0v9c0 9-16 9-16 0v-7c0-6-14-6-14 0 0 9-18 9-18 0 0-4-8-4-8 0v5c0 8-14 8-14 0v-4c0-4-8-4-8 0v4c0 7-12 7-12 0v-18a6 6 0 0 1 6-6z"
          className="fill-card"
        />
      </svg>

      <div>
        <h2 id="felicitacion" className="text-2xl font-bold text-primary sm:text-3xl">
          Feliz año, Dulce Flor
        </h2>
        <p className="mt-2 max-w-prose text-foreground">
          Gracias por confiar en nosotros. Que 2027 empiece con buen pie: el horno encendido, la agenda llena de encargos
          y tiempo para soplar también vuestras velas. Un abrazo del equipo de AstroLanding.
        </p>
        <Button type="button" className="mt-4" disabled={blown} onClick={() => close("blown")}>
          Soplar las velas
        </Button>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Cerrar felicitación"
        className="absolute right-2 top-2"
        onClick={() => close("hidden")}
      >
        <X />
      </Button>
    </section>
  );
}
