You are an expert in TypeScript, Angular, and scalable web application development. You write functional, maintainable, performant, and accessible code following Angular and TypeScript best practices.

## TypeScript Best Practices

- Use strict type checking
- Prefer type inference when the type is obvious
- Avoid the `any` type; use `unknown` when type is uncertain

## Angular Best Practices

- Always use standalone components over NgModules
- Must NOT set `standalone: true` inside Angular decorators. It's the default in Angular v20+.
- Do NOT set `changeDetection: ChangeDetectionStrategy.OnPush` explicitly. `OnPush` is the default in Angular v22+.
- Use signals for state management
- Implement lazy loading for feature routes
- Do NOT use the `@HostBinding` and `@HostListener` decorators. Put host bindings inside the `host` object of the `@Component` or `@Directive` decorator instead
- Use `NgOptimizedImage` for all static images.
  - `NgOptimizedImage` does not work for inline base64 images.

## Accessibility Requirements

- It MUST pass all AXE checks.
- It MUST follow all WCAG AA minimums, including focus management, color contrast, and ARIA attributes.

## Components

- Keep components small and focused on a single responsibility
- Use `input()` and `output()` functions instead of decorators
- Use `model()` for two-way bound properties with `[(prop)]` syntax instead of pairing `input()` with `output()`
- Use `computed()` for derived state
- Use `linkedSignal()` for state derived from multiple reactive sources that must stay synchronized
- Prefer inline templates for small components
- Prefer Signal Forms (`@angular/forms/signals`) for new forms. They are stable in Angular v22+ and provide signal-based state, type-safe field access, and schema-based validation
- When not using Signal Forms, prefer Reactive forms instead of Template-driven ones
- Do NOT use `ngClass`, use `class` bindings instead
- Do NOT use `ngStyle`, use `style` bindings instead
- Do NOT import `CommonModule`, import only the directives and pipes the template uses, such as `AsyncPipe` or `DatePipe`
- When using external templates/styles, use paths relative to the component TS file.

## State Management

- Use signals for local component state
- Use `computed()` for derived state
- Keep state transformations pure and predictable
- Do NOT use `mutate` on signals, use `update` or `set` instead

## Templates

- Keep templates simple and avoid complex logic
- Use native control flow (`@if`, `@for`, `@switch`) instead of `*ngIf`, `*ngFor`, `*ngSwitch`
- Use the async pipe to handle observables
- Do not assume globals like (`new Date()`) are available.

## Services

- Design services around a single responsibility
- Prefer the `@Service` decorator over `@Injectable({providedIn: 'root'})` for new singleton services (Angular v22+)
- Use the `inject()` function instead of constructor injection

## Design system da Conexão Solidária

Read `README.md` in this folder before building screens. Summary:

- Reuse `@cs/ui` (project components) and `@spartan-ng/helm/*` (Spartan base components in `projects/ui/src/helm`) before creating new UI. New base components: `ng g @spartan-ng/cli:ui <name>`, then adjust them to the tokens.
- Styling is Tailwind 4 + the CSS variables in `projects/ui/src/styles/theme.css`. No Sass/Less, no hard-coded colors in components.
- Color only with a function, no overlays: `primary` (#0a6e8a) only for the main action (Doar, Cadastrar, Salvar), progress bars, links and focus. `destructive` only for the Cancelled status and field errors. No gradients, tinted glass, glow or overlays on photos; translucency only in the navbar.
- Code in English (names from `CONTEXTO.md`, section 9); user-facing text in Brazilian Portuguese.
- Every component needs a Storybook story in `projects/ui/src/stories` and must pass the axe checks there.
- Motion (fluid, native only): use the motion tokens (`--ease-smooth`, `--ease-spring`, `--ease-spring-bounce`, `--duration-*`) and the classes `cs-enter`, `cs-leave`, `cs-reveal`, `cs-pressable` from `theme.css`, with Angular's `animate.enter` / `animate.leave` for elements entering or leaving the DOM. Do NOT use `@angular/animations` or animation libraries. Animate only `transform` and `opacity`; bounce only for physical touch; respect `prefers-reduced-motion` (already handled globally).
- Mobile first: pages must work at 390 px (hamburger menu, stacked cards, tables become lists).

## App `web`: structure and API

- One folder per screen in `projects/web/src/app/features/<screen>/`: the page (`<screen>.ts` + `.html`), a `components/` folder with the parts of that page and a `services/` folder with its data access and a `utils/` folder for pure helper functions. Nothing but the page itself sits at the feature root. Small one-off components can stay in a single `.ts` with an inline template.
- API contracts live in `core/models/<context>.model.ts` (names from `CONTEXTO.md`, section 9). Build URLs with `apiUrl()` from `core/config`.
- Reads with `httpResource` inside a feature service (`@Service()`); mutations with `HttpClient`. Guard `value()` with `hasValue()`.
- Mocks: MSW handlers in `core/mocks/<context>.handlers.ts` with data in `<context>.data.ts`. Every new endpoint needs the model, the handler and an entry in `docs/arquitetura/contratos-api.md`.
