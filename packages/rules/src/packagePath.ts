/** Resolve a package-relative path without the DOM URL base happy-dom installs. */
export function packagePath(relative: string): string {
  const meta = import.meta.url;
  if (!meta.startsWith("file://")) {
    throw new Error(`Expected a file URL, received ${meta}`);
  }
  const filePath = decodeURIComponent(meta.slice("file://".length));
  const srcDir = filePath.slice(0, filePath.lastIndexOf("/"));
  const root = srcDir.slice(0, srcDir.lastIndexOf("/"));
  return `${root}/${relative}`;
}
