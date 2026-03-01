# Tenda POS Design System

## Color Palette

### Primary Colors
- **Primary Orange**: #FF622A
  - Light: #FFE5D7
  - Dark: #E54A00
- **Secondary Green**: #356C30
  - Light: #D9EFE3
  - Dark: #2B5627
- **Third Light Green**: #ACBA56
  - Light: #E4EBB9
  - Dark: #8FA047
- **Fourth Teal**: #339EA5
  - Light: #DFF4F5
  - Dark: #2B7F85

### Neutral Colors
- **Primary Text**: #2a2a2a
- **Secondary Text**: #4a4a4a
- **Background**: #F9FAFB
- **White**: #FFFFFF
- **Gray Scale**: #F3F4F6 to #111827

## Typography

### Font Family
- **Primary**: Inter, system-ui, sans-serif
- **Monospace**: JetBrains Mono, monospace

### Font Sizes
- **xs**: 0.75rem (12px)
- **sm**: 0.875rem (14px)
- **base**: 1rem (16px)
- **lg**: 1.125rem (18px)
- **xl**: 1.25rem (20px)
- **2xl**: 1.5rem (24px)
- **3xl**: 1.875rem (30px)
- **4xl**: 2.25rem (36px)

### Font Weights
- **normal**: 400
- **medium**: 500
- **semibold**: 600
- **bold**: 700

## Spacing

### Scale
- **0**: 0
- **1**: 0.25rem (4px)
- **2**: 0.5rem (8px)
- **3**: 0.75rem (12px)
- **4**: 1rem (16px)
- **5**: 1.25rem (20px)
- **6**: 1.5rem (24px)
- **8**: 2rem (32px)
- **10**: 2.5rem (40px)
- **12**: 3rem (48px)
- **16**: 4rem (64px)
- **20**: 5rem (80px)

## Layout

### Container
- **Max Width**: 1280px
- **Padding**: 1rem (mobile), 2rem (desktop)

### Grid
- **12-column system**
- **Gap**: 1rem
- **Responsive breakpoints**:
  - sm: 640px
  - md: 768px
  - lg: 1024px
  - xl: 1280px
  - 2xl: 1536px

## Components

### Buttons

#### Primary Button
```css
.btn-primary {
  background: linear-gradient(135deg, #FF622A 0%, #E54A00 100%);
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-weight: 500;
  transition: all 0.2s;
}

.btn-primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(255, 98, 42, 0.3);
}
```

#### Secondary Button
```css
.btn-secondary {
  background: #356C30;
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-weight: 500;
}
```

### Cards
```css
.card {
  background: white;
  border-radius: 0.75rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  padding: 1.5rem;
  border: 1px solid #F3F4F6;
}

.card-header {
  border-bottom: 1px solid #F3F4F6;
  padding-bottom: 1rem;
  margin-bottom: 1rem;
}
```

### Forms
```css
.input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid #E5E7EB;
  border-radius: 0.5rem;
  font-size: 1rem;
  transition: all 0.2s;
}

.input:focus {
  outline: none;
  border-color: #FF622A;
  box-shadow: 0 0 0 3px rgba(255, 98, 42, 0.1);
}
```

## Icons

### Icon Library
- **Primary**: Tabler Icons
- **Size**: 1.25rem (20px) default
- **Colors**: Inherit current text color

### Common Icons
- **Menu**: ti-menu-2
- **Search**: ti-search
- **Cart**: ti-shopping-cart
- **User**: ti-user
- **Settings**: ti-settings
- **Logout**: ti-logout

## Animations

### Transitions
```css
.transition-all {
  transition: all 0.2s ease-in-out;
}

.transition-colors {
  transition: color 0.2s, background-color 0.2s;
}
```

### Keyframes
```css
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from { 
    opacity: 0;
    transform: translateY(10px);
  }
  to { 
    opacity: 1;
    transform: translateY(0);
  }
}
```

## Responsive Design

### Mobile First
- Base styles for mobile (320px+)
- Enhance for tablet (768px+)
- Optimize for desktop (1024px+)

### Breakpoints
```css
/* Mobile */
@media (min-width: 640px) {
  /* sm */
}

/* Tablet */
@media (min-width: 768px) {
  /* md */
}

/* Desktop */
@media (min-width: 1024px) {
  /* lg */
}

/* Large Desktop */
@media (min-width: 1280px) {
  /* xl */
}
```

## Dark Mode

### Color Adjustments
- **Background**: #111827
- **Surface**: #1F2937
- **Text**: #F9FAFB
- **Border**: #374151

## Accessibility

### Contrast Ratios
- **Normal text**: 4.5:1 minimum
- **Large text**: 3:1 minimum
- **Non-text elements**: 3:1 minimum

### Focus States
```css
.focus-visible {
  outline: 2px solid #FF622A;
  outline-offset: 2px;
}
```

### Screen Readers
- Use semantic HTML
- Provide alt text for images
- Use ARIA labels where needed
- Ensure keyboard navigation

## Print Styles

```css
@media print {
  .no-print {
    display: none !important;
  }
  
  .print-break {
    page-break-after: always;
  }
  
  body {
    font-size: 12pt;
    line-height: 1.4;
  }
}
```

## Component Library Structure

```
src/components/
├── ui/              # Basic UI components
│   ├── Button.vue
│   ├── Input.vue
│   ├── Card.vue
│   └── Modal.vue
├── layout/          # Layout components
│   ├── Header.vue
│   ├── Sidebar.vue
│   └── Footer.vue
├── business/        # Business logic components
│   ├── ProductCard.vue
│   ├── OrderItem.vue
│   └── UserProfile.vue
└── forms/           # Form components
    ├── LoginForm.vue
    ├── ProductForm.vue
    └── OrderForm.vue
```

## Design Tokens

### Spacing Tokens
```css
:root {
  --space-xs: 0.25rem;
  --space-sm: 0.5rem;
  --space-md: 1rem;
  --space-lg: 1.5rem;
  --space-xl: 2rem;
}
```

### Color Tokens
```css
:root {
  --color-primary: #FF622A;
  --color-primary-light: #FFE5D7;
  --color-primary-dark: #E54A00;
  --color-secondary: #356C30;
  --color-text: #2a2a2a;
  --color-text-secondary: #4a4a4a;
}
```

### Typography Tokens
```css
:root {
  --font-size-xs: 0.75rem;
  --font-size-sm: 0.875rem;
  --font-size-base: 1rem;
  --font-size-lg: 1.125rem;
  --font-size-xl: 1.25rem;
  
  --font-weight-normal: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;
}
```
