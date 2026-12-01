/**
 * "Show contact publicly" for one person (contact_details.show_publicly, off by default).
 * Off: their email and phone are kept for the admins only, and the database refuses them to
 * visitors. On: they may appear on the public site.
 */
export function ShowContactToggle({ defaultChecked, what }: { defaultChecked: boolean; what: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-[10px] border border-hi/10 px-4 py-3">
      <input type="checkbox" name="showContactPublicly" defaultChecked={defaultChecked} className="mt-0.5 h-4 w-4 shrink-0 accent-[#3fcfca]" />
      <span>
        <span className="block text-[13px] font-semibold text-ink/85">Show contact publicly</span>
        <span className="mt-0.5 block text-[12px] leading-snug text-ink/55">
          Off by default. While it&rsquo;s off, {what} are visible to admins only. Turn it on only with the person&rsquo;s permission.
        </span>
      </span>
    </label>
  );
}
