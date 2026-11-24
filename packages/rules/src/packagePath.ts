/** Resolve a package-relative path without the DOM URL base happy-dom installs. */
export function packagePath(relative: string): string {
  const meta = import.meta.url;
  if (!meta.startsWith("file://")) {
    throw new Error(`Expected a file URL, received ${meta}`);
  }
  let filePath = decodeURIComponent(meta.slice("file://".length));
  // file:///C:/... leaves "/C:/..." after slicing "file://". Node then
  // resolves that against the current drive, producing C:\C:\... .
  // file:///home/... must keep its leading slash.
  if (/^\/[A-Za-z]:[\\/]/.test(filePath)) {
    filePath = filePath.slice(1);
  }
  const srcDir = filePath.slice(0, filePath.lastIndexOf("/"));
  const root = srcDir.slice(0, srcDir.lastIndexOf("/"));
  return `${root}/${relative}`;
}
