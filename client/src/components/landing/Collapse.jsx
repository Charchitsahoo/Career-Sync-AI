// Opens and closes smoothly with CSS alone. Measuring the height in JavaScript
// would reset the scroll position and stop a jump to another section.
export default function Collapse({ isOpen, className = '', children, ...props }) {
  return (
    <div
      inert={!isOpen}
      className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out motion-reduce:transition-none ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'} ${className}`}
      {...props}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}
