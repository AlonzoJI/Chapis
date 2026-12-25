// Lets a link on another page send the visitor to a section of the home page
// without putting #section in the URL. The link saves the section id here;
// the home page reads it once on arrival and scrolls there.

const KEY = 'chapis_scroll_to_v1';

export function setPendingScroll(section: string) {
  try {
    sessionStorage.setItem(KEY, section);
  } catch {
    // Blocked storage: the visitor lands at the top instead.
  }
}

export function takePendingScroll(): string | null {
  try {
    const section = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return section;
  } catch {
    return null;
  }
}
