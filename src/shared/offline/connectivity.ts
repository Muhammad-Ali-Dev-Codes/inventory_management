type ConnectivityListener = (isOnline: boolean) => void

class ConnectivityDetector {
  private listeners: Set<ConnectivityListener> = new Set()
  private _isOnline: boolean = typeof navigator !== "undefined" ? navigator.onLine : true

  constructor() {
    if (typeof window === "undefined") return

    this._isOnline = navigator.onLine

    window.addEventListener("online", this.handleOnline)
    window.addEventListener("offline", this.handleOffline)
  }

  get isOnline(): boolean {
    return this._isOnline
  }

  private handleOnline = () => {
    this._isOnline = true
    this.notify()
  }

  private handleOffline = () => {
    this._isOnline = false
    this.notify()
  }

  private notify() {
    for (const listener of this.listeners) {
      try {
        listener(this._isOnline)
      } catch {
        // listener error should not break other listeners
      }
    }
  }

  subscribe(listener: ConnectivityListener): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  destroy() {
    if (typeof window === "undefined") return
    window.removeEventListener("online", this.handleOnline)
    window.removeEventListener("offline", this.handleOffline)
    this.listeners.clear()
  }
}

let instance: ConnectivityDetector | null = null

export function getConnectivity(): ConnectivityDetector {
  if (!instance) {
    instance = new ConnectivityDetector()
  }
  return instance
}
