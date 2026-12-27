import { Component, type ReactNode } from 'react'

interface Props {
  fallback: ReactNode
  onError?: () => void
  children: ReactNode
}

/** Keeps one broken part (a chunk that did not load, WebGL refused at start) from taking the whole page down. */
export class ErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  componentDidCatch() {
    this.props.onError?.()
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
