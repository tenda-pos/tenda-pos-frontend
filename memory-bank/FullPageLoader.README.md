# FullPageLoader Component

A full-page loading overlay component with an animated loading icon.

## Features

- Full-page overlay with semi-transparent white background
- Animated loading icon (pulse + rotate effect)
- Optional loading message with fade animation
- Cross-browser compatible CSS animations (includes `-webkit-` prefixes)
- High z-index (9999) to ensure it appears above all content

## Usage

### Using the Composable (Recommended)

```typescript
import { useFullPageLoader } from '@/composables/useFullPageLoader'

const { showLoader, hideLoader } = useFullPageLoader()

// Show loader with default message
showLoader()

// Show loader with custom message
showLoader('Loading data...')

// Hide loader
hideLoader()
```

### Example: Using in a Component

```vue
<script setup lang="ts">
import { useFullPageLoader } from '@/composables/useFullPageLoader'

const { showLoader, hideLoader } = useFullPageLoader()

const loadData = async () => {
  showLoader('Fetching data...')
  try {
    await fetchDataFromAPI()
  } finally {
    hideLoader()
  }
}
</script>
```

### Example: Using in Router Navigation Guards

```typescript
import { useFullPageLoader } from '@/composables/useFullPageLoader'

router.beforeEach((to, from, next) => {
  const { showLoader } = useFullPageLoader()
  showLoader('Loading page...')
  next()
})

router.afterEach(() => {
  const { hideLoader } = useFullPageLoader()
  hideLoader()
})
```

## Browser Compatibility

The component uses CSS animations with vendor prefixes for maximum compatibility:

- `@keyframes` and `@-webkit-keyframes` for animations
- `transform` and `-webkit-transform` for transformations
- `animation` and `-webkit-animation` for animation properties

These properties are supported in:
- Chrome/Edge: All versions
- Firefox: All versions
- Safari: All versions (including iOS Safari)
- Opera: All versions

## Animation Details

### Pulse-Rotate Animation
- Duration: 2 seconds
- Effect: Icon scales from 1 to 1.1 and rotates 360 degrees
- Opacity: Fades from 1 to 0.8 and back
- Timing: ease-in-out
- Loop: infinite

### Fade In/Out Animation (Message)
- Duration: 2 seconds
- Effect: Text fades from opacity 1 to 0.5 and back
- Timing: ease-in-out
- Loop: infinite

## Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| message | string | No | - | Optional loading message to display below the icon |

## Styling

The component uses scoped styles and cannot be customized from outside. To modify the appearance, edit the component's `<style>` section directly.
