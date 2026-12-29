/* lucide no longer ships brand icons, so the GitHub mark is inlined */
const GitHubMark = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
  </svg>
);

const labelFor = (url, many) => {
  if (!many) return 'GitHub';
  const part = url.match(/frontend|backend|mobile|admin|api/i)?.[0];
  return part ? `GitHub: ${part.toLowerCase()}` : url.split('/').pop();
};

/** One button per public repository of a project. */
export default function RepoLinks({ project, className = '' }) {
  return project.github.map((url) => (
    <a
      key={url}
      href={url}
      target="_blank"
      rel="noreferrer"
      aria-label={`${project.title} on GitHub (${url.split('/').pop()})`}
      className={`inline-flex min-h-11 items-center gap-2.5 rounded-full border border-[var(--line-strong)] px-5 text-sm text-white transition-colors hover:border-primary-500 ${className}`}
    >
      <GitHubMark /> {labelFor(url, project.github.length > 1)}
    </a>
  ));
}
