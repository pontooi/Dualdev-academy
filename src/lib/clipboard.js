export async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to legacy path (e.g. insecure context or denied permission)
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

export const TRACK_EDITOR_LANGUAGE = {
  java: 'java',
  python: 'python',
  javascript: 'javascript',
  html: 'html',
  css: 'css',
  github: 'git',
  sql: 'sql',
  node: 'javascript',
  react: 'react',
  php: 'php',
  c: 'c',
  cpp: 'cpp',
  csharp: 'csharp',
};
