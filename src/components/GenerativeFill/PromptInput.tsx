interface PromptInputProps {
  prompt: string
  suggestions: string[]
  onPromptChange: (prompt: string) => void
  onSuggestionClick: (suggestion: string) => void
}

export default function PromptInput({
  prompt,
  suggestions,
  onPromptChange,
  onSuggestionClick,
}: PromptInputProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-2">
        Describe what you want to generate
      </label>
      <textarea
        value={prompt}
        onChange={(e) => onPromptChange(e.target.value)}
        placeholder="e.g., 'Remove person', 'Add mountain landscape', 'Extend background'"
        className="w-full p-3 bg-adobe-dark border border-adobe-light-gray rounded text-white placeholder-gray-500 resize-none"
        rows={3}
      />

      {suggestions.length > 0 && (
        <div className="mt-3">
          <p className="text-xs text-gray-400 mb-2">Suggestions:</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => onSuggestionClick(suggestion)}
                className="px-3 py-1 bg-adobe-light-gray hover:bg-adobe-gray rounded text-sm text-gray-300 hover:text-white transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

