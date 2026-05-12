# Responsive Design Guidelines

## Breakpoints

| Breakpoint | Width | Description |
|------------|-------|-------------|
| `sm` | 640px | Small devices (phones) |
| `md` | 768px | Medium devices (tablets) |
| `lg` | 1024px | Large devices (laptops) |
| `xl` | 1280px | Extra large devices (desktops) |

## Grid Patterns

### Single Column (Mobile Default)
```
grid-cols-1
```

### Responsive Grids
```
grid-cols-1 md:grid-cols-2 lg:grid-cols-3
```

### Flex Direction
```
flex-col md:flex-row
```

## Touch Targets

All interactive elements meet minimum 44px × 44px touch targets:
- Buttons: `px-4 py-2` (minimum)
- Icon buttons: `p-2` with 40px+ icons
- Form inputs: `py-2` minimum

## Table Handling

Tables use `overflow-x-auto` wrapper for horizontal scrolling on small screens:
```html
<div class="overflow-x-auto">
  <table class="min-w-full">...</table>
</div>
```

## Modal Handling

Modals are responsive with max-width constraints:
- Small modals: `max-w-sm`
- Medium modals: `max-w-md`
- Large modals: `max-w-lg`
- Full screen on mobile: `w-full mx-4`

## Device Testing

Verified on:
- iPhone SE (375px)
- iPhone 12/13/14 (390px)
- iPad Mini (768px)
- iPad Pro (1024px)
- Android phones (360px-414px)
- Android tablets (800px-1200px)
