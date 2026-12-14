export function classes(...names: Array<string | false | undefined>) {
  return names.filter(Boolean).join(" ");
}
