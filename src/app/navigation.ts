import type { ComponentType } from 'react'

export type NavItem = {
  path: string
  title: string
  summary: string
  /** Lazy import of the page (default export). Missing = section not written yet ("In arrivo"). */
  load?: () => Promise<{ default: ComponentType }>
}

export type NavGroup = {
  title: string
  items: NavItem[]
}

/**
 * Single source of truth for the sidebar, the home page and the routes.
 * Adding a page = adding an item here.
 */
export const navigation: NavGroup[] = [
  // The two "Da zero" groups: examples import only from react and zod, no helpers of this project
  {
    title: 'Da zero: le basi',
    items: [
      {
        path: 'scratch-props',
        title: 'Componenti e props',
        summary: 'Props tipizzate, children, figlio → padre, sollevare lo stato. Trappole: stato iniziale da una prop, componenti dentro componenti.',
        load: () => import('@/features/scratch-props/ScratchPropsPage'),
      },
      {
        path: 'scratch-conditional',
        title: 'Mostrare e nascondere',
        summary: '&&, ternario, return null, la trappola dello 0, hidden. Tab, accordion, modale e classi condizionali scritti a mano.',
        load: () => import('@/features/scratch-conditional/ScratchConditionalPage'),
      },
      {
        path: 'scratch-lists',
        title: 'Liste e oggetti nello stato',
        summary: 'map e key, aggiungere/togliere/modificare senza mutare, liste filtrate calcolate, selezione per id, oggetti annidati.',
        load: () => import('@/features/scratch-lists/ScratchListsPage'),
      },
      {
        path: 'scratch-timers',
        title: 'Timer e intervalli',
        summary: 'setTimeout e setInterval con cleanup, il contatore bloccato a 1, useRef per l’id. Cronometro, conto alla rovescia, debounce.',
        load: () => import('@/features/scratch-timers/ScratchTimersPage'),
      },
      {
        path: 'scratch-browser',
        title: 'Eventi del browser e localStorage',
        summary: 'Tastiera, propagazione, addEventListener con cleanup, click fuori, scorciatoie. localStorage con JSON sicuro.',
        load: () => import('@/features/scratch-browser/ScratchBrowserPage'),
      },
    ],
  },
  {
    title: 'Da zero: form e API',
    items: [
      {
        path: 'scratch-form',
        title: 'Form da zero',
        summary: 'Input controllati con useState, oppure FormData e Object.fromEntries all’invio. Tipi degli eventi, conversioni, Zod.',
        load: () => import('@/features/scratch-form/ScratchFormPage'),
      },
      {
        path: 'scratch-fetch',
        title: 'Fetch da zero',
        summary: 'fetch scritto per intero: Response, errori HTTP, useEffect e AbortController, query string, POST/PUT/PATCH/DELETE.',
        load: () => import('@/features/scratch-fetch/ScratchFetchPage'),
      },
      {
        path: 'scratch-types',
        title: 'Tipizzare le risposte',
        summary: 'Da any a dati sicuri: annotazioni, type guard, Zod. Liste, null, paginazione, unioni, conversioni DTO → modello.',
        load: () => import('@/features/scratch-types/ScratchTypesPage'),
      },
      {
        path: 'scratch-recipe',
        title: 'Ricetta: form → API',
        summary: 'Un form che fa una POST, passo per passo, con FormData e con useState. Più un form di modifica (GET + PATCH).',
        load: () => import('@/features/scratch-recipe/ScratchRecipePage'),
      },
    ],
  },
  {
    title: 'Fondamenti',
    items: [
      {
        path: 'hooks-base',
        title: 'Hook di base',
        summary: 'useState, useEffect e useRef: stato, effetti collaterali e riferimenti.',
        load: () => import('@/features/hooks-base/HooksBasePage'),
      },
      {
        path: 'custom-hooks',
        title: 'Custom hook',
        summary: 'Estrarre logica riutilizzabile in hook propri, con la libreria di hook del progetto.',
        load: () => import('@/features/custom-hooks/CustomHooksPage'),
      },
      {
        path: 'form-base',
        title: 'Form con gli hook base',
        summary: 'Un form completo con useState: input controllati, validazione, submit.',
        load: () => import('@/features/form-base/FormBasePage'),
      },
      {
        path: 'reducer',
        title: 'useReducer',
        summary: 'Stato complesso con azioni tipizzate e reducer puri.',
        load: () => import('@/features/reducer/ReducerPage'),
      },
      {
        path: 'context',
        title: 'Context',
        summary: 'Condividere stato senza prop drilling: provider e hook dedicati.',
        load: () => import('@/features/context/ContextPage'),
      },
      {
        path: 'performance',
        title: 'Performance',
        summary: 'memo, useMemo, useCallback e lo spostamento dello stato verso il basso.',
        load: () => import('@/features/performance/PerformancePage'),
      },
    ],
  },
  {
    title: 'Ecosistema',
    items: [
      {
        path: 'routing',
        title: 'React Router',
        summary: 'Installazione, Link e Route, route annidate, parametri e slug, query string, 404, route protette, loader e action.',
        load: () => import('@/features/routing/RoutingPage'),
      },
      {
        path: 'data-fetching',
        title: 'Data fetching',
        summary: 'fetch in useEffect scritto a mano, poi raccolto in useFetch, poi TanStack Query: cache, invalidazione, mutation.',
        load: () => import('@/features/data-fetching/DataFetchingPage'),
      },
      {
        path: 'forms-validation',
        title: 'Form e validazione',
        summary: 'React Hook Form con schemi Zod e tipi ricavati dallo schema.',
        load: () => import('@/features/forms-validation/FormsValidationPage'),
      },
    ],
  },
  {
    title: 'Avanzato',
    items: [
      {
        path: 'advanced-hooks',
        title: 'Hook avanzati',
        summary: 'useId, useTransition, useDeferredValue, useLayoutEffect, use, useActionState, useOptimistic.',
        load: () => import('@/features/advanced-hooks/AdvancedHooksPage'),
      },
      {
        path: 'patterns',
        title: 'Pattern',
        summary: 'Error Boundary, Suspense, lazy, portali, compound component, componenti generici, ref come prop.',
        load: () => import('@/features/patterns/PatternsPage'),
      },
    ],
  },
  {
    title: 'Progetto',
    items: [
      {
        path: 'architecture',
        title: 'Architettura',
        summary: 'Struttura per funzionalità, dove mettere tipi, hook e servizi, convenzioni.',
        load: () => import('@/features/architecture/ArchitecturePage'),
      },
      {
        path: 'testing',
        title: 'Testing con Vitest',
        summary: 'Testing Library, test di componenti, hook, form e chiamate di rete.',
        load: () => import('@/features/testing/TestingPage'),
      },
    ],
  },
]

export const navItems: NavItem[] = navigation.flatMap((group) => group.items)
