/**
 * Agent chat sidebar component.
 *
 * Renders a scrollable message history and a text input that submits user
 * messages to the GCR API. Responses are streamed from the backend and
 * appended incrementally to the last assistant message.
 */

import { Send } from 'lucide-react'
import { useRef, useEffect } from 'react'
import { useAgentChat } from '../../hooks/useAgentChat'

export function AgentChat() {
  const { conversationMessages, pendingUserInput, isStreaming, setInput, submitMessage } =
    useAgentChat()

  const messageListBottomRef = useRef<HTMLDivElement>(null)

  /** Scroll the message list to the bottom whenever new content arrives. */
  useEffect(() => {
    messageListBottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [conversationMessages])

  function handleFormSubmit(formEvent: React.FormEvent) {
    formEvent.preventDefault()
    submitMessage()
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="border-b border-neutral-800 px-4 py-3">
        <h1 className="text-sm font-semibold text-neutral-100">GCR Assistant</h1>
      </div>

      {/* Message history */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {conversationMessages.length === 0 && (
          <p className="text-xs text-neutral-500 text-center mt-8">
            Ask a question to get started.
          </p>
        )}

        {conversationMessages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                message.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-neutral-800 text-neutral-100'
              }`}
            >
              {message.content}
            </div>
          </div>
        ))}

        <div ref={messageListBottomRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleFormSubmit}
        className="border-t border-neutral-800 p-4 flex gap-2 items-end"
      >
        <textarea
          value={pendingUserInput}
          onChange={(changeEvent) => setInput(changeEvent.target.value)}
          onKeyDown={(keyEvent) => {
            if (keyEvent.key === 'Enter' && !keyEvent.shiftKey) {
              keyEvent.preventDefault()
              submitMessage()
            }
          }}
          placeholder="Ask the agent..."
          rows={1}
          disabled={isStreaming}
          className="flex-1 resize-none rounded-md bg-neutral-800 px-3 py-2 text-sm text-neutral-100
            placeholder-neutral-500 outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={isStreaming || !pendingUserInput.trim()}
          aria-label="Send message"
          className="shrink-0 rounded-md bg-blue-600 p-2 text-white hover:bg-blue-500
            disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  )
}
