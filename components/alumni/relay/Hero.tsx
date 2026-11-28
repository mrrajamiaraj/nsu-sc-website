// The page opening: title and one line. No member counts on this page.
export function RelayHero() {
  return (
    <section aria-labelledby="alumni-heading" className="mx-auto max-w-[1280px] px-4 pb-10 pt-10 sm:px-6 lg:px-8 lg:pb-12 lg:pt-16">
      <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-[#3fcfca]/80">Alumni</p>
      <h1 id="alumni-heading" className="mt-4 text-[56px] !font-extrabold leading-[0.88] text-[#f5f1e8] md:text-[80px] lg:text-[104px]">
        Past panels
      </h1>
      <p className="mt-6 max-w-xl text-[18px] leading-relaxed text-[#f5f1e8]/70">Every panel that has run this club, one leg of the relay at a time. This is where the baton went.</p>
    </section>
  );
}
