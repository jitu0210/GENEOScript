import { useRef, useState, useCallback } from 'react'

const MAX_HISTORY = 100

export function useUndoRedo(initialValue = '') {
  const stack = useRef([initialValue])
  const ptr   = useRef(0)
  const timer = useRef(null)
  const [ptrState, setPtrState] = useState(0)

  const push = useCallback((val) => {
    stack.current = stack.current.slice(0, ptr.current + 1)
    if (stack.current[ptr.current] === val) return
    stack.current.push(val)
    if (stack.current.length > MAX_HISTORY) {
      stack.current.shift()
    } else {
      ptr.current++
    }
    setPtrState(ptr.current)
  }, [])

  const schedulePush = useCallback((val) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => push(val), 600)
  }, [push])

  const undo = useCallback(() => {
    if (ptr.current <= 0) return undefined
    clearTimeout(timer.current)
    ptr.current--
    setPtrState(ptr.current)
    return stack.current[ptr.current]
  }, [])

  const redo = useCallback(() => {
    if (ptr.current >= stack.current.length - 1) return undefined
    clearTimeout(timer.current)
    ptr.current++
    setPtrState(ptr.current)
    return stack.current[ptr.current]
  }, [])

  return {
    schedulePush,
    undo,
    redo,
    canUndo: ptrState > 0,
    canRedo: ptrState < stack.current.length - 1,
  }
}
