// Tailwind classes shared by the sign-in form and Google button, so they match.
// Text boxes are pressed into the surface (neu-inset); buttons stick out and
// press in when clicked (neu-key). Both are defined in src/app/globals.css.
export const labelClass = "flex flex-col gap-2 text-sm font-medium";
export const inputClass =
  "neu-inset rounded-2xl px-4 py-2.5 text-base font-normal outline-none placeholder:text-ink-soft";
export const buttonClass = "neu-key-brand mt-2 rounded-full px-4 py-2.5 font-semibold";
export const errorClass = "text-sm text-danger";
