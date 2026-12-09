// Turns a browser's "user agent" (a long text every browser sends to say what
// it is) into something people recognise, like "Chrome on Windows".

export function describeDevice(userAgent: string | null | undefined): string {
  if (!userAgent) return "Unknown device";
  // Order matters: Edge and Opera also say "Chrome", and Chrome also says "Safari".
  const browser =
    [
      ["Edg/", "Edge"],
      ["OPR/", "Opera"],
      ["Firefox/", "Firefox"],
      ["Chrome/", "Chrome"],
      ["CriOS/", "Chrome"],
      ["Safari/", "Safari"],
    ].find(([marker]) => userAgent.includes(marker))?.[1] ?? "Browser";
  // iPhones and iPads say "like Mac OS X" and Android says "Linux", so check those first.
  const system =
    [
      ["iPhone", "iPhone"],
      ["iPad", "iPad"],
      ["Android", "Android"],
      ["Windows", "Windows"],
      ["Mac OS X", "Mac"],
      ["CrOS", "ChromeOS"],
      ["Linux", "Linux"],
    ].find(([marker]) => userAgent.includes(marker))?.[1] ?? "unknown system";
  return `${browser} on ${system}`;
}
