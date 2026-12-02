import { Link } from 'react-router'
import { Callout } from '@/docs/Callout'
import { CodeBlock, CodeCompare } from '@/docs/CodeBlock'
import { Example } from '@/docs/Example'
import { Page } from '@/docs/Page'
import { Prose, Section } from '@/docs/Section'
import { Step } from '@/docs/Step'
import { Table } from '@/docs/Table'
import { ClickOutside } from './examples/ClickOutside'
import clickOutsideSrc from './examples/ClickOutside.tsx?raw'
import { DocumentTitle } from './examples/DocumentTitle'
import documentTitleSrc from './examples/DocumentTitle.tsx?raw'
import { EventBubbling } from './examples/EventBubbling'
import eventBubblingSrc from './examples/EventBubbling.tsx?raw'
import { GlobalShortcut } from './examples/GlobalShortcut'
import globalShortcutSrc from './examples/GlobalShortcut.tsx?raw'
import { KeyboardEvents } from './examples/KeyboardEvents'
import keyboardEventsSrc from './examples/KeyboardEvents.tsx?raw'
import { LocalStorageJson } from './examples/LocalStorageJson'
import localStorageJsonSrc from './examples/LocalStorageJson.tsx?raw'
import { LocalStorageText } from './examples/LocalStorageText'
import localStorageTextSrc from './examples/LocalStorageText.tsx?raw'
import { WindowSize } from './examples/WindowSize'
import windowSizeSrc from './examples/WindowSize.tsx?raw'

const DIR = 'src/features/scratch-browser/examples'

export default function ScratchBrowserPage() {
  return (
    <Page
      title="Eventi del browser e localStorage"
      lead="Tastiera, propagazione dei click, preventDefault. Poi gli eventi che non appartengono a un elemento di React (finestra, documento): addEventListener in un effetto, con il cleanup giusto. Scorciatoie globali, click fuori da un menu, titolo della scheda. Infine localStorage: leggere una volta, scrivere a ogni cambio, non fidarsi di quello che c'è dentro."
    >
      {/* ------------------------------------------------------------------ */}
      <Section id="tastiera" title="Tastiera">
        <Prose>
          <p>
            Sugli elementi si usa <code>onKeyDown</code>. Il tipo dell'evento è <code>KeyboardEvent</code>{' '}
            <strong>importato da react</strong>, con l'elemento tra parentesi angolari:{' '}
            <code>KeyboardEvent&lt;HTMLInputElement&gt;</code>. Per sapere quale tasto è stato premuto si confronta{' '}
            <code>event.key</code> con una stringa: <code>&apos;Enter&apos;</code>, <code>&apos;Escape&apos;</code>,{' '}
            <code>&apos;ArrowUp&apos;</code>, <code>&apos; &apos;</code> (lo spazio), <code>&apos;a&apos;</code>.
          </p>
        </Prose>
        <Example title="Invio, Esc, freccia su" code={keyboardEventsSrc} file={`${DIR}/KeyboardEvents.tsx`} plain>
          <KeyboardEvents />
        </Example>
        <Table
          head={['Proprietà', 'Cosa contiene', 'Esempio (tasto A con Shift)']}
          rows={[
            ['`event.key`', 'Il carattere prodotto, o il nome del tasto', '`"A"`'],
            ['`event.code`', 'Il tasto fisico, indipendente dal layout della tastiera', '`"KeyA"`'],
            ['`event.shiftKey`, `ctrlKey`, `altKey`, `metaKey`', 'I modificatori premuti insieme (`metaKey` = ⌘ su Mac)', '`shiftKey: true`'],
          ]}
        />
        <Callout variant="tip" title="Invio in un form: usa onSubmit">
          <p>
            Se il campo è dentro un <code>{'<form>'}</code>, Invio invia già il form: non serve <code>onKeyDown</code>,
            basta <code>onSubmit</code> (vedi <Link to="/scratch-form">Form da zero</Link>). <code>onKeyDown</code> serve
            per gli altri tasti, o per campi fuori da un form.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="propagazione" title="Propagazione e preventDefault">
        <Prose>
          <p>
            Un click su un bottone non resta al bottone: <strong>risale</strong> (<em>bubbling</em>) a tutti i suoi
            antenati, e ognuno che ha un <code>onClick</code> lo esegue, dal più interno al più esterno. Sono due metodi
            diversi, che spesso si confondono:
          </p>
        </Prose>
        <Table
          head={['Metodo', 'Cosa ferma', 'Uso tipico']}
          rows={[
            ['`event.stopPropagation()`', 'La risalita verso gli antenati', 'Un bottone dentro una card cliccabile'],
            ['`event.preventDefault()`', 'Il comportamento predefinito del browser', 'Form che ricarica la pagina, link che naviga, Invio, freccia'],
          ]}
        />
        <Example title="Bottone dentro due div, e un link" code={eventBubblingSrc} file={`${DIR}/EventBubbling.tsx`} plain>
          <EventBubbling />
        </Example>
        <Callout variant="note" title="target e currentTarget">
          <p>
            Durante la risalita, <code>event.target</code> è sempre l'elemento cliccato davvero (il bottone),{' '}
            <code>event.currentTarget</code> è l'elemento il cui gestore sta girando (il div). È il trucco usato nella{' '}
            <Link to="/scratch-conditional#modale">modale</Link> per chiudere solo cliccando sullo sfondo.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="window" title="Eventi della finestra: addEventListener in un effetto">
        <Prose>
          <p>
            <code>onClick</code> e simili funzionano solo sugli elementi che il componente disegna. Per{' '}
            <code>window</code> e <code>document</code> (ridimensionamento, tasti premuti ovunque, scroll, click in
            qualsiasi punto) si usa l'API del browser, <code>addEventListener</code>. React non sa niente di questi
            listener, quindi va fatto in un effetto, con il cleanup:
          </p>
        </Prose>
        <Step n={1} title="Una funzione con un nome, dentro l'effetto">
          <CodeBlock
            code={`useEffect(() => {
  function handleResize() {
    setSize({ width: window.innerWidth, height: window.innerHeight })
  }
  // ...
}, [])`}
          />
        </Step>
        <Step n={2} title="Aggiungi il listener, e toglilo nel cleanup con la STESSA funzione">
          <CodeBlock
            code={`  window.addEventListener('resize', handleResize)
  return () => window.removeEventListener('resize', handleResize)`}
          />
        </Step>
        <Example title="Dimensioni della finestra" code={windowSizeSrc} file={`${DIR}/WindowSize.tsx`} plain>
          <WindowSize />
        </Example>
        <CodeCompare
          bad={`window.addEventListener('resize', () => update())
// a NEW function: it was never added, nothing is removed
return () => window.removeEventListener('resize', () => update())`}
          good={`function handleResize() { update() }
window.addEventListener('resize', handleResize)
return () => window.removeEventListener('resize', handleResize)`}
        />
        <Callout variant="warning" title="Tipi diversi: KeyboardEvent di React e del DOM">
          <p>
            In <code>onKeyDown</code> ricevi l'evento di React (<code>{"import { type KeyboardEvent } from 'react'"}</code>
            ). In <code>window.addEventListener(&apos;keydown&apos;, ...)</code> ricevi l'evento del browser:{' '}
            <code>KeyboardEvent</code> <strong>senza import</strong>, il tipo globale del DOM. Se nello stesso file
            importi quello di React, il nome globale viene nascosto: lì il listener di <code>window</code> va tipizzato
            con <code>globalThis.KeyboardEvent</code>.
          </p>
        </Callout>

        <Prose>
          <h3>Scorciatoie da tastiera globali</h3>
          <p>
            Stesso schema, con <code>keydown</code> su <code>window</code>. Due dettagli: se l'utente sta scrivendo in
            un campo, <kbd>/</kbd> e <kbd>?</kbd> sono caratteri normali e vanno ignorati (si controlla{' '}
            <code>event.target</code>); per spostare il focus su un campo serve un ref all'elemento.
          </p>
        </Prose>
        <Example title="/ per cercare, ? per l'aiuto" code={globalShortcutSrc} file={`${DIR}/GlobalShortcut.tsx`} plain>
          <GlobalShortcut />
        </Example>

        <Prose>
          <h3>Chiudere un menu cliccando fuori</h3>
          <p>
            Il menu deve chiudersi con un click in qualsiasi punto della pagina, tranne che sul menu stesso. Quindi un
            listener su <code>document</code>, attivo solo mentre il menu è aperto (l'effetto dipende da{' '}
            <code>isOpen</code>), e un ref sul contenitore: <code>ref.current.contains(event.target)</code> dice se il
            click è avvenuto dentro.
          </p>
        </Prose>
        <Example title="Menu che si chiude cliccando fuori o con Esc" code={clickOutsideSrc} file={`${DIR}/ClickOutside.tsx`} plain>
          <ClickOutside />
        </Example>
        <Callout variant="note" title="Perché pointerdown e non click?">
          <p>
            <code>pointerdown</code> parte appena si preme (mouse, dito o penna), prima di <code>click</code>, che arriva
            al rilascio. Così il menu si chiude subito, anche se il click "esterno" apre qualcos'altro.
          </p>
        </Callout>

        <Prose>
          <h3>Il titolo della scheda</h3>
          <p>
            <code>document.title</code> è fuori da React: si aggiorna in un effetto. Il cleanup rimette il titolo di
            prima, sia quando il valore cambia di nuovo sia quando il componente sparisce.
          </p>
        </Prose>
        <Example title="Non letti nel titolo della scheda" code={documentTitleSrc} file={`${DIR}/DocumentTitle.tsx`} plain>
          <DocumentTitle />
        </Example>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="local-storage" title="localStorage: salvare nel browser">
        <Prose>
          <p>
            <code>localStorage</code> è un piccolo archivio chiave → valore del browser, separato per ogni sito, che
            sopravvive alla chiusura della pagina. È sincrono e contiene <strong>solo stringhe</strong>.
          </p>
        </Prose>
        <Table
          head={['Metodo', 'Cosa fa']}
          rows={[
            ['`localStorage.setItem(chiave, stringa)`', 'Salva (e sovrascrive)'],
            ['`localStorage.getItem(chiave)`', 'Legge. `null` se la chiave non esiste'],
            ['`localStorage.removeItem(chiave)`', 'Cancella una chiave'],
            ['`JSON.stringify(oggetto)` / `JSON.parse(stringa)`', 'Per salvare oggetti, array, numeri, booleani'],
          ]}
        />
        <Step n={1} title="Leggi una volta sola, nel valore iniziale di useState">
          <CodeBlock code={`const [note, setNote] = useState(() => localStorage.getItem(KEY) ?? '')`} />
          <Prose>
            <p>
              Con una funzione, React la chiama solo al primo render. Scrivendo{' '}
              <code>useState(localStorage.getItem(KEY))</code> la lettura avverrebbe a ogni render, e il risultato
              verrebbe buttato.
            </p>
          </Prose>
        </Step>
        <Step n={2} title="Scrivi a ogni cambio, in un effetto">
          <CodeBlock
            code={`useEffect(() => {
  localStorage.setItem(KEY, note)
}, [note])`}
          />
        </Step>
        <Example title="Un appunto che sopravvive al ricaricamento" code={localStorageTextSrc} file={`${DIR}/LocalStorageText.tsx`} plain>
          <LocalStorageText />
        </Example>

        <Prose>
          <h3>Oggetti: JSON e controllo della forma</h3>
          <p>
            Un oggetto si salva con <code>JSON.stringify</code> e si rilegge con <code>JSON.parse</code>. Ma quello che
            trovi in localStorage non è garantito: può essere stato scritto da una versione vecchia dell'app, modificato
            a mano, troncato. Quindi la lettura si protegge su due livelli:
          </p>
          <ol>
            <li>
              <code>JSON.parse</code> in un <code>try/catch</code>: lancia un errore se la stringa non è JSON valido;
            </li>
            <li>
              il risultato è <code>unknown</code>: una type guard (o uno schema Zod, vedi{' '}
              <Link to="/scratch-types">Tipizzare le risposte</Link>) controlla che abbia la forma giusta.
            </li>
          </ol>
          <p>In entrambi i casi, se qualcosa non va, si riparte dai valori predefiniti invece di rompere la pagina.</p>
        </Prose>
        <Example title="Impostazioni salvate come JSON" code={localStorageJsonSrc} file={`${DIR}/LocalStorageJson.tsx`} plain>
          <LocalStorageJson />
        </Example>
        <Callout variant="tip" title="Dove vederlo">
          <p>
            DevTools → scheda <em>Application</em> (Chrome) o <em>Archiviazione</em> (Firefox) → Local Storage: vedi e
            modifichi le chiavi a mano. Utile anche per provare i casi rotti.
          </p>
        </Callout>
        <Callout variant="note" title="Più schede aperte">
          <p>
            Se l'utente cambia il valore in un'altra scheda, questa non se ne accorge. Il browser però manda l'evento{' '}
            <code>storage</code> alle altre schede:
          </p>
          <CodeBlock
            code={`useEffect(() => {
  function handleStorage(event: StorageEvent) {
    if (event.key === KEY) setNote(event.newValue ?? '')
  }
  window.addEventListener('storage', handleStorage)
  return () => window.removeEventListener('storage', handleStorage)
}, [])`}
          />
        </Callout>
        <Callout variant="warning" title="Cosa non metterci">
          <p>
            Password, token di accesso e dati personali: qualsiasi script della pagina può leggere localStorage. E non è
            un database: pochi MB in tutto, solo stringhe, lettura e scrittura bloccano la pagina mentre avvengono.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="errori-comuni" title="Errori comuni">
        <Table
          head={['Sintomo', 'Causa', 'Soluzione']}
          rows={[
            ['Il listener continua a funzionare dopo aver lasciato la pagina', 'Manca il cleanup, o rimuove una funzione diversa', 'Funzione con nome, stessa in `add` e `remove`'],
            ['Cliccando un bottone si attiva anche la card che lo contiene', 'Il click risale agli antenati', '`event.stopPropagation()` nel bottone'],
            ['`stopPropagation` non impedisce al link di aprirsi', 'Sono due cose diverse', '`event.preventDefault()`'],
            ['La scorciatoia scatta mentre si scrive', 'Non controlla dove si trova il focus', 'Ignora se `event.target` è un campo'],
            ['Errore di tipo sull’evento di `window`', 'Usa il `KeyboardEvent` di React', 'Il tipo globale del DOM (`globalThis.KeyboardEvent`)'],
            ['localStorage contiene `[object Object]`', 'Salvato un oggetto senza `JSON.stringify`', '`setItem(KEY, JSON.stringify(dati))`'],
            ['La pagina si rompe all’avvio con `SyntaxError`', '`JSON.parse` su un valore rotto', '`try/catch` e valori predefiniti'],
            ['Il valore salvato viene sovrascritto con quello iniziale', 'Letto in un effetto invece che nel valore iniziale', '`useState(() => localStorage.getItem(...))`'],
          ]}
        />
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="riepilogo" title="Riepilogo">
        <Table
          head={['Voglio...', 'Scrivo']}
          rows={[
            ['Reagire a un tasto in un campo', '`onKeyDown={(e) => { if (e.key === \'Enter\') ... }}`'],
            ['Fermare la risalita di un click', '`event.stopPropagation()`'],
            ['Impedire al browser di fare la sua azione', '`event.preventDefault()`'],
            ['Ascoltare `window` o `document`', '`addEventListener` in `useEffect`, `removeEventListener` nel cleanup'],
            ['Capire se un click è dentro un elemento', '`ref.current.contains(event.target)`'],
            ['Salvare un valore tra una visita e l’altra', '`useState(() => leggi())` + `useEffect(() => scrivi(), [valore])`'],
            ['Salvare un oggetto', '`JSON.stringify`, e in lettura `try { JSON.parse } catch` + controllo della forma'],
          ]}
        />
      </Section>
    </Page>
  )
}
