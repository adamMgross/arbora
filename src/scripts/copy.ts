export function initCopyButtons(): void {
  document.querySelectorAll<HTMLElement>('.passage').forEach((passage) => {
    const button = document.createElement('button');
    button.className = 'copy-btn';
    button.type = 'button';
    button.textContent = 'Copy';
    button.setAttribute('aria-label', 'Copy passage to clipboard');
    const words = [...passage.children].map((part) => (part as HTMLElement).innerText.trim()).join('\n');
    button.addEventListener('click', () => {
      void navigator.clipboard.writeText(words).then(() => {
        button.textContent = 'Copied';
        setTimeout(() => (button.textContent = 'Copy'), 1500);
      });
    });
    passage.append(button);
  });
}
