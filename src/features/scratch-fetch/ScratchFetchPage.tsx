import { Link } from 'react-router'
import { Callout } from '@/docs/Callout'
import { CodeBlock, CodeCompare } from '@/docs/CodeBlock'
import { Example } from '@/docs/Example'
import { Page } from '@/docs/Page'
import { Prose, Section } from '@/docs/Section'
import { Step } from '@/docs/Step'
import { Table } from '@/docs/Table'
import { FetchAnatomy } from './examples/FetchAnatomy'
import fetchAnatomySrc from './examples/FetchAnatomy.tsx?raw'
import { FetchErrors } from './examples/FetchErrors'
import fetchErrorsSrc from './examples/FetchErrors.tsx?raw'
import { FetchMethods } from './examples/FetchMethods'
import fetchMethodsSrc from './examples/FetchMethods.tsx?raw'
import { FetchOnChange } from './examples/FetchOnChange'
import fetchOnChangeSrc from './examples/FetchOnChange.tsx?raw'
import { FetchOnMount } from './examples/FetchOnMount'
import fetchOnMountSrc from './examples/FetchOnMount.tsx?raw'
import { FetchStatusUnion } from './examples/FetchStatusUnion'
import fetchStatusUnionSrc from './examples/FetchStatusUnion.tsx?raw'
import { FetchWithQuery } from './examples/FetchWithQuery'
import fetchWithQuerySrc from './examples/FetchWithQuery.tsx?raw'

const DIR = 'src/features/scratch-fetch/examples'

export default function ScratchFetchPage() {
  return (
    <Page
      title="Fetch da zero"
      lead="Chiamare un'API con fetch, scritto per intero: la Response, gli errori che fetch non lancia, il caricamento all'apertura con useEffect, l'annullamento, la query string, POST, PUT, PATCH e DELETE. Nessun hook o helper già pronto."
    >
      {/* ------------------------------------------------------------------ */}
      <Section id="anatomia" title="Com'è fatta una fetch">
        <Prose>
          <p>
            <code>fetch(url)</code> è una funzione del browser, non di React. Fa una richiesta HTTP e restituisce una{' '}
            <code>Promise</code>. Servono <strong>due</strong> <code>await</code>:
          </p>
          <ol>
            <li>
              <code>await fetch(url)</code> restituisce un oggetto <code>Response</code> appena arrivano status e
              header. Il corpo della risposta (il JSON) non è ancora stato letto;
            </li>
            <li>
              <code>await response.json()</code> legge il corpo e lo trasforma da testo JSON a oggetto JavaScript. Il
              corpo si può leggere <strong>una volta sola</strong>.
            </li>
          </ol>
        </Prose>
        <Example title="Response: status, ok, header e corpo" code={fetchAnatomySrc} file={`${DIR}/FetchAnatomy.tsx`} plain>
          <FetchAnatomy />
        </Example>
        <Table
          head={['Response', 'Cos’è']}
          rows={[
            ['`response.ok`', '`true` se lo status è tra 200 e 299'],
            ['`response.status`', 'Il codice HTTP: 200, 201, 204, 400, 404, 500...'],
            ['`response.headers.get("content-type")`', 'Un header della risposta (`string | null`)'],
            ['`await response.json()`', 'Il corpo come oggetto JS (tipo `any`). Lancia `SyntaxError` se non è JSON'],
            ['`await response.text()`', 'Il corpo come stringa, senza interpretarlo'],
            ['`await response.blob()`', 'Il corpo come file binario (immagini, PDF, download)'],
          ]}
        />
        <Callout variant="note" title="La fetch in un gestore di eventi non ha bisogno di useEffect">
          <p>
            Qui la richiesta parte da un click, quindi si scrive direttamente nel gestore <code>onClick</code> (o{' '}
            <code>onSubmit</code>). <code>useEffect</code> serve solo quando i dati vanno caricati{' '}
            <strong>perché il componente è apparso</strong>, o perché è cambiato qualcosa che il componente mostra:
            sezione <a href="#use-effect">più sotto</a>.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="errori" title="fetch non lancia errori su 404 e 500">
        <Prose>
          <p>
            È la trappola più comune. <code>fetch</code> va nel <code>catch</code> solo quando{' '}
            <strong>non arriva nessuna risposta</strong>: rete assente, dominio inesistente, CORS bloccato, richiesta
            annullata. Un 404 o un 500 sono risposte valide: <code>fetch</code> si risolve normalmente, con{' '}
            <code>response.ok</code> uguale a <code>false</code>. Il controllo va scritto a mano, ogni volta:
          </p>
        </Prose>
        <CodeBlock
          language="ts"
          code={`const response = await fetch(url)
if (!response.ok) {
  throw new Error(\`Errore HTTP \${response.status}\`) // now the catch below sees it
}
const data = await response.json()`}
        />
        <Example title="Quattro modi in cui una richiesta va storta" code={fetchErrorsSrc} file={`${DIR}/FetchErrors.tsx`} plain>
          <FetchErrors />
        </Example>
        <Table
          head={['Caso', 'fetch', 'response.ok', 'response.json()', 'Dove lo intercetti']}
          rows={[
            ['200 con JSON', 'Si risolve', '`true`', 'Riesce', '—'],
            ['404, 500...', 'Si risolve', '`false`', 'Dipende dal server', '`if (!response.ok) throw ...`'],
            ['Rete, DNS, CORS', 'Lancia `TypeError`', '—', '—', '`catch`'],
            ['Richiesta annullata', 'Lancia `AbortError`', '—', '—', '`catch` (di solito da ignorare)'],
            ['Corpo non JSON (HTML, vuoto)', 'Si risolve', 'Spesso `true`', 'Lancia `SyntaxError`', '`catch`'],
          ]}
        />
        <Callout variant="tip" title="Il catch riceve unknown">
          <p>
            In JavaScript si può lanciare qualsiasi cosa, anche una stringa. Per questo in TypeScript la variabile del{' '}
            <code>catch</code> è <code>unknown</code>, e prima di leggere <code>.message</code> va controllata:{' '}
            <code>err instanceof Error ? err.message : &apos;Errore sconosciuto&apos;</code>.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="use-effect" title="Caricare dati quando il componente appare">
        <Prose>
          <p>
            Per mostrare dati appena il componente compare (un profilo, una lista), la richiesta va in un{' '}
            <code>useEffect</code>. Il render deve restare puro: niente fetch direttamente nel corpo del componente,
            altrimenti partirebbe una richiesta a ogni render.
          </p>
        </Prose>
        <Step n={1} title="Tre stati: dati, caricamento, errore">
          <CodeBlock
            code={`const [user, setUser] = useState<User | null>(null) // null = not arrived yet
const [isLoading, setIsLoading] = useState(true)
const [error, setError] = useState<string | null>(null)`}
          />
        </Step>
        <Step n={2} title="Una funzione async dentro l'effetto">
          <Prose>
            <p>
              La funzione passata a <code>useEffect</code> non può essere <code>async</code>: deve restituire niente o una
              funzione di cleanup, mentre una funzione <code>async</code> restituisce sempre una Promise. Si dichiara una
              funzione <code>async</code> dentro e la si chiama subito.
            </p>
          </Prose>
          <CodeCompare
            bad={`useEffect(async () => {
  const response = await fetch(url)
  // ...
}, [])`}
            good={`useEffect(() => {
  async function load() {
    const response = await fetch(url)
    // ...
  }
  load()
}, [])`}
          />
        </Step>
        <Step n={3} title="try / catch / finally, poi un return per stato">
          <Prose>
            <p>
              Nel <code>try</code> salvi i dati, nel <code>catch</code> l'errore, nel <code>finally</code> spegni il
              caricamento in entrambi i casi. Nel JSX controlli gli stati in ordine: caricamento, errore, dati.
            </p>
          </Prose>
        </Step>
        <Example title="fetch in useEffect" code={fetchOnMountSrc} file={`${DIR}/FetchOnMount.tsx`} plain>
          <FetchOnMount />
        </Example>
        <Callout variant="note" title="In sviluppo la richiesta parte due volte">
          <p>
            Con <code>{'<StrictMode>'}</code>, in sviluppo React monta il componente, lo smonta e lo rimonta subito, per
            scoprire gli effetti senza cleanup. Nella scheda Network vedi due richieste: è normale, e in produzione non
            succede. Il cleanup con <code>AbortController</code> (prossimo esempio) annulla la prima.
          </p>
        </Callout>

        <Prose>
          <h3>Quando cambia un parametro: dipendenze e annullamento</h3>
          <p>
            Se l'URL dipende da uno stato o da una prop (un id), quel valore va nell'array delle dipendenze: l'effetto
            riparte a ogni cambio. Così però possono esserci più richieste in corso insieme, e non è detto che arrivino
            nell'ordine in cui sono partite. Se la risposta di #1 arriva dopo quella di #2, mostreresti l'utente
            sbagliato (<em>race condition</em>). La soluzione è <strong>annullare la richiesta vecchia</strong> nel
            cleanup:
          </p>
          <ol>
            <li>
              <code>const controller = new AbortController()</code> all'inizio dell'effetto;
            </li>
            <li>
              <code>fetch(url, {'{ signal: controller.signal }'})</code> collega la richiesta al controller;
            </li>
            <li>
              <code>return () =&gt; controller.abort()</code>: React chiama il cleanup prima di rieseguire l'effetto, e
              quando il componente sparisce;
            </li>
            <li>
              la fetch annullata lancia un <code>AbortError</code>: nel <code>catch</code> controlla{' '}
              <code>controller.signal.aborted</code> e non trattarlo come un errore.
            </li>
          </ol>
        </Prose>
        <Example title="Ricaricare quando cambia l'id, annullando la richiesta vecchia" code={fetchOnChangeSrc} file={`${DIR}/FetchOnChange.tsx`} plain>
          <FetchOnChange />
        </Example>
        <Callout variant="tip" title="Vuoi vedere la race condition?">
          <p>
            La pagina <Link to="/hooks-base#use-effect">Hook di base</Link> ha una demo con latenza casuale, in cui puoi
            disattivare l'annullamento e vedere la risposta vecchia sovrascrivere quella nuova.
          </p>
        </Callout>

        <Prose>
          <h3>Un solo stato invece di tre</h3>
          <p>
            Con tre <code>useState</code> separati nulla vieta combinazioni assurde, come caricamento ed errore insieme,
            e TypeScript non sa che i dati ci sono quando il caricamento è finito. Un'<strong>unione discriminata</strong>{' '}
            descrive gli stati possibili, uno alla volta: controllando <code>state.status</code>, TypeScript sa quali
            campi esistono.
          </p>
        </Prose>
        <Example title="Stato come unione: loading | error | success" code={fetchStatusUnionSrc} file={`${DIR}/FetchStatusUnion.tsx`} plain>
          <FetchStatusUnion />
        </Example>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="query-string" title="Parametri nell'URL: URLSearchParams">
        <Prose>
          <p>
            Filtri, ricerca e paginazione di solito vanno nella query string (<code>?userId=1&amp;_limit=3</code>).
            Concatenare le stringhe a mano funziona finché un valore non contiene uno spazio, una <code>&amp;</code> o una
            lettera accentata. <code>URLSearchParams</code> codifica tutto da solo. Qui la ricerca parte dall'invio di un
            form, quindi niente <code>useEffect</code>:
          </p>
        </Prose>
        <Example title="Form di ricerca → query string → fetch" code={fetchWithQuerySrc} file={`${DIR}/FetchWithQuery.tsx`} plain>
          <FetchWithQuery />
        </Example>
        <CodeBlock
          language="ts"
          code={`// From an object, in one line (values must be strings)
const params = new URLSearchParams({ q: 'caffè & latte', page: String(2) })
params.toString() // "q=caff%C3%A8+%26+latte&page=2"

// Or with the URL object
const url = new URL('https://api.example.com/search')
url.searchParams.set('q', 'caffè & latte')
fetch(url)`}
        />
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="metodi" title="Inviare dati: POST, PUT, PATCH, DELETE">
        <Prose>
          <p>
            Il secondo argomento di <code>fetch</code> è un oggetto di opzioni. Per inviare JSON servono sempre tre cose:
          </p>
          <ol>
            <li>
              <code>method</code>: <code>&apos;POST&apos;</code>, <code>&apos;PUT&apos;</code>,{' '}
              <code>&apos;PATCH&apos;</code> o <code>&apos;DELETE&apos;</code> (il default è <code>GET</code>);
            </li>
            <li>
              <code>headers: {"{ 'Content-Type': 'application/json' }"}</code>, per dire al server che il corpo è JSON;
            </li>
            <li>
              <code>body: JSON.stringify(dati)</code>: il corpo è una <strong>stringa</strong>. Un oggetto passato così
              com'è diventa il testo <code>&quot;[object Object]&quot;</code>.
            </li>
          </ol>
        </Prose>
        <Example title="I quattro metodi su JSONPlaceholder" code={fetchMethodsSrc} file={`${DIR}/FetchMethods.tsx`} plain>
          <FetchMethods />
        </Example>
        <Table
          head={['Metodo', 'Per', 'Body', 'Risposta tipica']}
          rows={[
            ['`GET`', 'Leggere', 'Nessuno', '200 + i dati'],
            ['`POST`', 'Creare', 'Il nuovo oggetto, senza `id`', '201 Created + l’oggetto creato, con il suo `id`'],
            ['`PUT`', 'Sostituire tutto', 'L’oggetto completo', '200 + l’oggetto aggiornato'],
            ['`PATCH`', 'Modificare alcuni campi', 'Solo i campi che cambiano', '200 + l’oggetto aggiornato'],
            ['`DELETE`', 'Eliminare', 'Nessuno', '200 o 204 No Content (nessun corpo: non chiamare `json()`)'],
          ]}
        />
        <Callout variant="warning" title="JSONPlaceholder finge di salvare">
          <p>
            L'API di prova risponde come se avesse salvato, ma non salva nulla: rileggendo <code>/posts/1</code> trovi i
            dati originali. Le risposte hanno comunque la forma giusta, quindi va benissimo per provare.
          </p>
        </Callout>
        <CodeBlock
          language="ts"
          code={`// Other common options
fetch(url, {
  headers: {
    Authorization: \`Bearer \${token}\`, // authentication
    Accept: 'application/json', // "I want JSON back"
  },
  credentials: 'include', // send cookies to another domain too
  signal: controller.signal, // cancellable
})

// Sending a file: FormData as body, and NO Content-Type (the browser sets it, with the boundary)
const formData = new FormData(form)
fetch('/upload', { method: 'POST', body: formData })`}
        />
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="then" title="async/await o .then()">
        <Prose>
          <p>Sono la stessa cosa scritta in due modi. Nelle guide vecchie trovi spesso la seconda forma:</p>
        </Prose>
        <div className="grid gap-4 lg:grid-cols-2">
          <CodeBlock
            language="ts"
            code={`try {
  const response = await fetch(url)
  if (!response.ok) throw new Error(\`HTTP \${response.status}\`)
  const data = await response.json()
  setData(data)
} catch (err) {
  setError(err)
}`}
          />
          <CodeBlock
            language="ts"
            code={`fetch(url)
  .then((response) => {
    if (!response.ok) throw new Error(\`HTTP \${response.status}\`)
    return response.json() // returned: the next .then waits for it
  })
  .then((data) => setData(data))
  .catch((err) => setError(err))`}
          />
        </div>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="errori-comuni" title="Errori comuni">
        <Table
          head={['Sintomo', 'Causa', 'Soluzione']}
          rows={[
            ['Un 404 viene mostrato come dati vuoti', 'Manca il controllo di `response.ok`', '`if (!response.ok) throw new Error(...)`'],
            ['`data` è una Promise', 'Manca `await` davanti a `response.json()`', '`const data = await response.json()`'],
            ['Il server riceve `[object Object]`', '`body: dati` invece di `JSON.stringify(dati)`', '`body: JSON.stringify(dati)`'],
            ['Il server non legge il body', 'Manca `Content-Type: application/json`', 'Aggiungi l’header'],
            ['Richieste infinite', 'fetch nel corpo del componente, o effetto senza array di dipendenze', 'Mettila in un gestore di eventi, o in `useEffect` con le dipendenze giuste'],
            ['Errore TypeScript su `useEffect(async () => ...)`', 'L’effetto restituirebbe una Promise', 'Funzione `async` dichiarata dentro e chiamata subito'],
            ['Dati vecchi che sovrascrivono i nuovi', 'Race condition', '`AbortController` e `controller.abort()` nel cleanup'],
            ['`SyntaxError: Unexpected token <`', 'La risposta è HTML (URL sbagliato, pagina di errore)', 'Controlla URL e `response.ok`'],
            ['`json()` fallisce dopo una DELETE', 'Risposta 204 senza corpo', 'Leggi il corpo solo se `status !== 204`'],
          ]}
        />
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="accorciare" title="Quando lo scrivi per la decima volta">
        <Prose>
          <p>
            Fetch, controllo di <code>ok</code>, <code>json()</code>: sono sempre le stesse righe. Quando ti sei stancato di
            ripeterle, raccoglile in una <strong>tua</strong> funzione, in un file del progetto (ad esempio{' '}
            <code>src/api.ts</code>). Non c'è niente di magico: è il codice di questa pagina, con un nome.
          </p>
        </Prose>
        <CodeBlock
          language="ts"
          filename="src/api.ts"
          code={`export async function getJson(url: string, signal?: AbortSignal) {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(\`Errore HTTP \${response.status}\`)
  return response.json()
}

export async function sendJson(url: string, method: 'POST' | 'PUT' | 'PATCH', body: unknown) {
  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!response.ok) throw new Error(\`Errore HTTP \${response.status}\`)
  return response.json()
}`}
        />
        <Prose>
          <p>Poi, in ordine:</p>
          <ul>
            <li>
              <Link to="/scratch-types">Tipizzare le risposte</Link>: queste funzioni restituiscono <code>any</code>. Come
              ottenere dati tipizzati e controllati, e come convertirli.
            </li>
            <li>
              <Link to="/scratch-recipe">Ricetta: form → API</Link>: form e POST insieme, dall'inizio alla fine.
            </li>
            <li>
              <Link to="/data-fetching">Data fetching</Link>: chiudere tutto questo in un custom hook, poi TanStack Query
              per cache e aggiornamenti.
            </li>
          </ul>
        </Prose>
      </Section>
    </Page>
  )
}
