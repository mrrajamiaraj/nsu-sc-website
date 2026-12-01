// One field style for every admin input: 44px, the deep background, a hairline border, teal
// focus with a soft glow, red when aria-invalid. Works in both themes (tokens).
export const FIELD =
  "w-full rounded-[10px] border border-hi/10 bg-deep px-3.5 text-[15px] text-hi placeholder:text-ink/40 transition-[border-color,box-shadow] duration-150 focus:border-accent focus:outline-none focus:shadow-[0_0_0_3px_rgb(var(--c-accent)/0.18)] aria-[invalid=true]:border-[#F87171] disabled:cursor-not-allowed disabled:opacity-60";
