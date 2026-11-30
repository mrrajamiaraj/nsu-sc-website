/**
 * "Show contact publicly" for one person (contact_details.show_publicly, off by default).
 * Off: their email and phone are kept for the admins only, and the database refuses them to
 * visitors. On: they may appear on the public site.
 */
export function ShowContactToggle({ defaultChecked, what }: { defaultChecked: boolean; what: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-hi/15 bg-hi/5 px-4 py-3 text-sm text-ink/85">
      <input type="checkbox" name="showContactPublicly" defaultChecked={defaultChecked} className="mt-0.5 h-4 w-4 accent-blue-500" />
      <span>
        Show contact publicly
        <span className="mt-0.5 block text-xs text-ink/60">
          Off by default. When it&rsquo;s off, {what} are visible to admins only. Turn it on only with the person&rsquo;s permission.
        </span>
      </span>
    </label>
  );
}
