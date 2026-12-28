// Cheat: Renders a floating capsule bottom navigation bar inspired by modern elderly-first health apps.
export default function BottomNav({ items, activeTab, onChange }) {
  return (
    <div className="fixed bottom-3 left-0 right-0 z-30 px-4 pointer-events-none pb-safe">
      <nav className="pointer-events-auto max-w-md mx-auto bg-white/95 backdrop-blur-md border border-[#EAE0F3] shadow-[0_14px_34px_-10px_rgba(62,23,97,0.22)] rounded-full p-1.5 flex items-center justify-between gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-2 px-1 rounded-full transition cursor-pointer ${
                active
                  ? 'bg-[#5B2A86] text-white shadow-sm'
                  : 'text-[#6D627C] hover:text-[#3B1760]'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 2} />
              <span className="text-[11px] font-semibold leading-none">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
