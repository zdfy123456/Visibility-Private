import type { DemoLanguage, DemoPersona } from "@/lib/demo-command/demoCommandTypes";

type ClientPersonaSelectorProps = {
  personas: DemoPersona[];
  selectedPersonaId: string;
  language: DemoLanguage;
  onPersonaChange: (personaId: string) => void;
};

export function ClientPersonaSelector({
  personas,
  selectedPersonaId,
  language,
  onPersonaChange,
}: ClientPersonaSelectorProps) {
  const selected = personas.find((persona) => persona.id === selectedPersonaId) ?? personas[0];

  return (
    <section
      data-testid="client-persona-selector"
      className="rounded-xl border border-white/10 bg-white/[0.045] p-6 shadow-2xl shadow-black/20 lg:p-8"
    >
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-200/80">
          01 / Client Persona
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">
          {language === "cn" ? "客户类型选择" : "Client Persona Selector"}
        </h2>
        <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-300">
          {selected.description[language]}
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        {personas.map((persona) => {
          const active = persona.id === selectedPersonaId;

          return (
            <button
              key={persona.id}
              type="button"
              data-testid={`persona-${persona.id}`}
              onClick={() => onPersonaChange(persona.id)}
              className={[
                "rounded-lg border px-4 py-4 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300",
                active
                  ? "border-[#d6bd7f]/50 bg-[#d6bd7f]/15 text-amber-50"
                  : "border-white/10 bg-slate-950/35 text-slate-300 hover:border-white/20 hover:bg-white/[0.06]",
              ].join(" ")}
            >
              <span className="block text-sm font-semibold">{persona.label[language]}</span>
              <span className="mt-2 block text-xs leading-5 text-slate-400">
                {persona.priority[language]}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
