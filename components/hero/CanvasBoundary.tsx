"use client";

import { Component, type ReactNode } from "react";

type Props = { onError: () => void; children: ReactNode };

/** Catches anything the WebGL canvas throws so the static fallback stays on screen. */
export class CanvasBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
