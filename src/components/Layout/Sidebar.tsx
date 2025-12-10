interface SidebarProps {
  isOpen: boolean
  onToggle: () => void
  position: 'left' | 'right'
  children: React.ReactNode
}

export default function Sidebar({ isOpen, onToggle, position, children }: SidebarProps) {
  return (
    <>
      {isOpen && (
        <div
          className={`w-64 bg-adobe-gray border-${position === 'left' ? 'r' : 'l'} border-adobe-light-gray overflow-y-auto`}
        >
          {children}
        </div>
      )}
      <button
        onClick={onToggle}
        className={`w-6 bg-adobe-light-gray hover:bg-adobe-gray border-${position === 'left' ? 'r' : 'l'} border-adobe-light-gray flex items-center justify-center text-white cursor-pointer transition-colors`}
        aria-label={isOpen ? 'Close sidebar' : 'Open sidebar'}
      >
        {position === 'left' ? (isOpen ? '◀' : '▶') : (isOpen ? '▶' : '◀')}
      </button>
    </>
  )
}

