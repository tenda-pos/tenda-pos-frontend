import { ref, onMounted, onUnmounted, type Ref } from 'vue'

export interface BarcodeScannerOptions {
  /** Time in ms to wait before clearing buffer (default: 50ms - typical scanner speed) */
  bufferTimeout?: number
  /** Minimum length to consider as barcode scan (default: 6) */
  minLength?: number
  /** Maximum length before clearing buffer (default: 50) */
  maxLength?: number
  /** Whether to auto-clear after detection (default: true) */
  autoClear?: boolean
  /** Callback when barcode is detected */
  onScan?: (barcode: string) => void
}

export interface BarcodeScanner {
  /** Current buffer content */
  buffer: Ref<string>
  /** Whether scanner is enabled */
  isEnabled: Ref<boolean>
  /** Enable scanner listening */
  enable: () => void
  /** Disable scanner listening */
  disable: () => void
  /** Clear buffer manually */
  clear: () => void
}

/**
 * Composable for handling barcode scanner input.
 * 
 * Barcode scanners typically act as keyboard devices, sending characters
 * rapidly followed by Enter. This composable detects such patterns.
 * 
 * Usage:
 * ```ts
 * const { buffer, enable, disable } = useBarcodeScanner({
 *   onScan: (barcode) => {
 *     console.log('Scanned:', barcode)
 *   }
 * })
 * ```
 */
export function useBarcodeScanner(options: BarcodeScannerOptions = {}): BarcodeScanner {
  const {
    bufferTimeout = 50,
    minLength = 6,
    maxLength = 50,
    autoClear = true,
    onScan
  } = options

  const buffer = ref('')
  const isEnabled = ref(true)
  let timeoutId: ReturnType<typeof setTimeout> | null = null
  let lastKeyTime = 0

  const clear = () => {
    buffer.value = ''
    if (timeoutId) {
      clearTimeout(timeoutId)
      timeoutId = null
    }
  }

  const enable = () => {
    isEnabled.value = true
  }

  const disable = () => {
    isEnabled.value = false
    clear()
  }

  const isInputElement = (element: Element | null): boolean => {
    if (!element) return false
    return (
      element.tagName === 'INPUT' ||
      element.tagName === 'TEXTAREA' ||
      (element as HTMLElement).isContentEditable
    )
  }

  const isPrintableChar = (event: KeyboardEvent): boolean => {
    return event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey
  }

  const processBarcode = (barcode: string): void => {
    if (barcode.length >= minLength) {
      onScan?.(barcode.trim())
    }
    if (autoClear) clear()
  }

  const handleBufferTimeout = (): void => {
    if (timeoutId) clearTimeout(timeoutId)
    timeoutId = setTimeout(() => {
      if (buffer.value.length >= minLength) {
        onScan?.(buffer.value.trim())
      }
      if (autoClear) clear()
    }, bufferTimeout * 2)
  }

  const handleInputFieldKeydown = (event: KeyboardEvent): void => {
    const now = Date.now()
    const timeSinceLastKey = now - lastKeyTime

    if (timeSinceLastKey > bufferTimeout) {
      clear()
    }

    lastKeyTime = now

    if (event.key === 'Enter' && buffer.value.length >= minLength) {
      event.preventDefault()
      processBarcode(buffer.value)
      return
    }

    if (isPrintableChar(event)) {
      buffer.value += event.key
    }
  }

  const handleGlobalKeydown = (event: KeyboardEvent): void => {
    const now = Date.now()
    const timeSinceLastKey = now - lastKeyTime

    if (timeSinceLastKey > bufferTimeout && buffer.value.length > 0) {
      clear()
    }

    lastKeyTime = now

    if (event.key === 'Enter') {
      processBarcode(buffer.value)
      return
    }

    if (isPrintableChar(event)) {
      buffer.value += event.key

      if (buffer.value.length > maxLength) {
        clear()
        return
      }

      handleBufferTimeout()
    }
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (!isEnabled.value) return

    const activeElement = document.activeElement

    if (isInputElement(activeElement)) {
      handleInputFieldKeydown(event)
    } else {
      handleGlobalKeydown(event)
    }
  }

  onMounted(() => {
    document.addEventListener('keydown', handleKeyDown)
  })

  onUnmounted(() => {
    document.removeEventListener('keydown', handleKeyDown)
    if (timeoutId) clearTimeout(timeoutId)
  })

  return {
    buffer,
    isEnabled,
    enable,
    disable,
    clear
  }
}

/**
 * Simulates a barcode scan for testing purposes.
 * Call this function to simulate scanner input.
 */
export function simulateBarcodeScan(barcode: string, delayMs = 10): Promise<void> {
  return new Promise((resolve) => {
    const chars = barcode.split('')
    let i = 0
    
    const sendChar = () => {
      if (i < chars.length) {
        const event = new KeyboardEvent('keydown', {
          key: chars[i],
          bubbles: true
        })
        document.dispatchEvent(event)
        i++
        setTimeout(sendChar, delayMs)
      } else {
        // Send Enter at the end
        const enterEvent = new KeyboardEvent('keydown', {
          key: 'Enter',
          bubbles: true
        })
        document.dispatchEvent(enterEvent)
        resolve()
      }
    }
    
    sendChar()
  })
}
