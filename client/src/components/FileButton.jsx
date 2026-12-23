import { useRef } from 'react';

// A normal button that opens the file picker.
export default function FileButton({ onSelect, children, ...buttonProps }) {
  const inputRef = useRef(null);

  function handleChange(event) {
    const [file] = event.target.files;
    event.target.value = ''; // lets the same file be chosen again
    if (file) onSelect(file);
  }

  return (
    <>
      <button type="button" onClick={() => inputRef.current.click()} {...buttonProps}>
        {children}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx"
        onChange={handleChange}
        aria-label={buttonProps['aria-label'] || 'Resume file'}
        tabIndex={-1}
        className="hidden"
      />
    </>
  );
}
