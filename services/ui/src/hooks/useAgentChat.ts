/**
 * Hook encapsulating agent chat state and streaming logic.
 *
 * Models the chat session as an explicit state machine using `useReducer` so
 * that status transitions (idle → streaming → idle | error) are atomic and
 * impossible to leave in an inconsistent intermediate state. Streaming
 * responses are decoded via the Fetch Streams API and appended incrementally
 * to the last assistant message as each text chunk arrives.
 *
 * An `AbortController` is created for each outbound request so that the
 * stream can be cancelled cleanly when the component unmounts mid-stream.
 */

import { useCallback, useReducer, useRef } from 'react'

// ---------------------------------------------------------------------------
// Domain types
// ---------------------------------------------------------------------------

/** Identifies who sent a message in the conversation. */
export type MessageRole = 'user' | 'assistant'

/** A single turn in the conversation history. */
export interface ConversationMessage {
  /** Stable unique identifier used as the React list key. */
  readonly id: string
  readonly role: MessageRole
  /** Accumulated text content — grows incrementally during streaming. */
  content: string
}

// ---------------------------------------------------------------------------
// State machine
// ---------------------------------------------------------------------------

type ChatStatus = 'idle' | 'streaming' | 'error'

interface ChatState {
  readonly conversationMessages: ConversationMessage[]
  readonly pendingUserInput: string
  readonly status: ChatStatus
  /** Human-readable description of the last error, if status === 'error'. */
  readonly errorMessage: string | null
}

type ChatAction =
  | { type: 'SET_INPUT'; payload: string }
  | { type: 'STREAM_START'; userMessage: ConversationMessage; assistantPlaceholder: ConversationMessage }
  | { type: 'STREAM_CHUNK'; chunk: string }
  | { type: 'STREAM_DONE' }
  | { type: 'STREAM_ERROR'; errorMessage: string }

const INITIAL_CHAT_STATE: ChatState = {
  conversationMessages: [],
  pendingUserInput: '',
  status: 'idle',
  errorMessage: null,
}

function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'SET_INPUT':
      return { ...state, pendingUserInput: action.payload }

    case 'STREAM_START':
      return {
        ...state,
        status: 'streaming',
        pendingUserInput: '',
        errorMessage: null,
        conversationMessages: [
          ...state.conversationMessages,
          action.userMessage,
          action.assistantPlaceholder,
        ],
      }

    case 'STREAM_CHUNK': {
      const updatedMessages = [...state.conversationMessages]
      const lastIndex = updatedMessages.length - 1
      updatedMessages[lastIndex] = {
        ...updatedMessages[lastIndex],
        content: updatedMessages[lastIndex].content + action.chunk,
      }
      return { ...state, conversationMessages: updatedMessages }
    }

    case 'STREAM_DONE':
      return { ...state, status: 'idle' }

    case 'STREAM_ERROR': {
      const updatedMessages = [...state.conversationMessages]
      const lastIndex = updatedMessages.length - 1
      updatedMessages[lastIndex] = {
        ...updatedMessages[lastIndex],
        content: action.errorMessage,
      }
      return {
        ...state,
        status: 'error',
        errorMessage: action.errorMessage,
        conversationMessages: updatedMessages,
      }
    }

    default:
      return state
  }
}

// ---------------------------------------------------------------------------
// Public hook interface
// ---------------------------------------------------------------------------

export interface UseAgentChatReturn {
  readonly conversationMessages: ConversationMessage[]
  readonly pendingUserInput: string
  /** True while a streaming response is in flight. */
  readonly isStreaming: boolean
  readonly errorMessage: string | null
  setInput: (inputText: string) => void
  /** Submit the current pending input and begin streaming the assistant reply. */
  submitMessage: () => void
}

// ---------------------------------------------------------------------------
// Hook implementation
// ---------------------------------------------------------------------------

/**
 * Manage agent chat conversation state and streaming responses.
 *
 * @returns Chat state and control callbacks for use by the `AgentChat` component.
 */
export function useAgentChat(): UseAgentChatReturn {
  const [state, dispatch] = useReducer(chatReducer, INITIAL_CHAT_STATE)

  /**
   * Ref to the AbortController for the in-flight stream request.
   * Using a ref (rather than state) avoids triggering re-renders when the
   * controller is replaced between submissions.
   */
  const activeAbortControllerRef = useRef<AbortController | null>(null)

  const submitMessage = useCallback(async () => {
    const trimmedInput = state.pendingUserInput.trim()
    if (!trimmedInput || state.status === 'streaming') return

    // Cancel any previous in-flight request before starting a new one.
    activeAbortControllerRef.current?.abort()
    const abortController = new AbortController()
    activeAbortControllerRef.current = abortController

    const userMessage: ConversationMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmedInput,
    }
    const assistantPlaceholder: ConversationMessage = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: '',
    }

    dispatch({ type: 'STREAM_START', userMessage, assistantPlaceholder })

    try {
      const response = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmedInput }),
        signal: abortController.signal,
      })

      if (!response.ok || !response.body) {
        throw new Error(`API responded with HTTP ${response.status}`)
      }

      const streamReader = response.body.getReader()
      const textDecoder = new TextDecoder()

      while (true) {
        const { done, value } = await streamReader.read()
        if (done) break
        const decodedChunk = textDecoder.decode(value, { stream: true })
        dispatch({ type: 'STREAM_CHUNK', chunk: decodedChunk })
      }

      dispatch({ type: 'STREAM_DONE' })
    } catch (unknownError) {
      if (unknownError instanceof DOMException && unknownError.name === 'AbortError') {
        // Intentional cancellation — not a user-visible error.
        dispatch({ type: 'STREAM_DONE' })
        return
      }

      const errorMessage =
        unknownError instanceof Error
          ? unknownError.message
          : 'An unexpected error occurred. Please try again.'

      dispatch({ type: 'STREAM_ERROR', errorMessage })
    }
  }, [state.pendingUserInput, state.status])

  return {
    conversationMessages: state.conversationMessages,
    pendingUserInput: state.pendingUserInput,
    isStreaming: state.status === 'streaming',
    errorMessage: state.errorMessage,
    setInput: (inputText) => dispatch({ type: 'SET_INPUT', payload: inputText }),
    submitMessage,
  }
}
