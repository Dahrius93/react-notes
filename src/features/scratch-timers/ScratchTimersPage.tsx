import { Link } from 'react-router'
import { Callout } from '@/docs/Callout'
import { CodeBlock, CodeCompare } from '@/docs/CodeBlock'
import { Example } from '@/docs/Example'
import { Exercise } from '@/docs/exercise/Exercise'
import { Page } from '@/docs/Page'
import { Prose, Section } from '@/docs/Section'
import { Step } from '@/docs/Step'
import { Table } from '@/docs/Table'
import { Clock } from './examples/Clock'
import clockSrc from './examples/Clock.tsx?raw'
import { Countdown } from './examples/Countdown'
import countdownSrc from './examples/Countdown.tsx?raw'
import { DebouncedSearch } from './examples/DebouncedSearch'
import debouncedSearchSrc from './examples/DebouncedSearch.tsx?raw'
import { DriftDemo } from './examples/DriftDemo'
import driftDemoSrc from './examples/DriftDemo.tsx?raw'
import { IntervalLeak } from './examples/IntervalLeak'
import intervalLeakSrc from './examples/IntervalLeak.tsx?raw'
import { StaleClosure } from './examples/StaleClosure'
import staleClosureSrc from './examples/StaleClosure.tsx?raw'
import { Stopwatch } from './examples/Stopwatch'
import stopwatchSrc from './examples/Stopwatch.tsx?raw'
import { TimeoutMessage } from './examples/TimeoutMessage'
import timeoutMessageSrc from './examples/TimeoutMessage.tsx?raw'
import { TimerIdStorage } from './examples/TimerIdStorage'
import timerIdStorageSrc from './examples/TimerIdStorage.tsx?raw'
import { Cronometro } from './exercise/Cronometro'
import cronometroStarter from './exercise/Cronometro.starter.tsx?raw'
import cronometroSrc from './exercise/Cronometro.tsx?raw'
import { cronometroTests } from './exercise/cronometroTests'

const DIR = 'src/features/scratch-timers/examples'

export default function ScratchTimersPage() {
  return (
    <Page
      title="Timer e intervalli"
      lead="setTimeout e setInterval dentro un componente React: dove avviarli, come fermarli, dove salvare l'id, perché un contatore si blocca a 1. Poi le ricette complete: orologio, cronometro con i giri, conto alla rovescia, ricerca che aspetta la fine della digitazione."
    >
      {/* ------------------------------------------------------------------ */}
      <Section id="basi" title="Le quattro funzioni del browser">
        <Prose>
          <p>
            I timer non sono di React: sono funzioni del browser. React non sa che esistono, quindi{' '}
            <strong>fermarli è compito tuo</strong>. Ognuna restituisce un <strong>id</strong> (un numero), che serve
            solo per cancellarla.
          </p>
        </Prose>
        <Table
          head={['Funzione', 'Cosa fa', 'Si ferma con']}
          rows={[
            ['`setTimeout(fn, ms)`', 'Chiama `fn` una volta, dopo `ms` millisecondi', '`clearTimeout(id)`'],
            ['`setInterval(fn, ms)`', 'Chiama `fn` ogni `ms` millisecondi, per sempre', '`clearInterval(id)`'],
          ]}
        />
        <CodeBlock
          language="ts"
          code={`const timeoutId = setTimeout(() => console.log('dopo 2 secondi'), 2000)
clearTimeout(timeoutId) // cancelled before it fires: nothing happens

const intervalId = setInterval(() => console.log('ogni secondo'), 1000)
clearInterval(intervalId) // without this line it goes on until the page is closed`}
        />
        <Prose>
          <p>In un componente ci sono solo due posti dove avviare un timer:</p>
          <ul>
            <li>
              in un <strong>gestore di eventi</strong> (<code>onClick</code>...), quando parte per un'azione
              dell'utente: "mostra il messaggio per 2 secondi";
            </li>
            <li>
              in un <strong>
                <code>useEffect</code>
              </strong>
              , quando deve girare finché il componente è sullo schermo, o finché vale una certa condizione:
              "aggiorna l'orologio ogni secondo", "conta mentre il cronometro è avviato".
            </li>
          </ul>
          <p>
            Mai nel corpo del componente: il corpo gira a ogni render, e ogni render avvierebbe un timer in più.
          </p>
        </Prose>
        <Callout variant="note" title="Il tipo dell'id">
          <p>
            Nel browser l'id è un <code>number</code>. Se nel progetto sono installati anche i tipi di Node (
            <code>@types/node</code>), TypeScript può pensare che <code>setTimeout</code> sia quello di Node, che
            restituisce un oggetto <code>Timeout</code>. Per evitare dubbi, quando salvi l'id in una variabile tipizzata
            usa <code>window.setTimeout</code> (restituisce sempre <code>number</code>) oppure{' '}
            <code>ReturnType&lt;typeof setTimeout&gt;</code>, che va bene in entrambi i casi.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="timeout" title="Una volta sola: setTimeout">
        <Prose>
          <p>
            Il caso tipico: un messaggio "Salvato!" che sparisce da solo. Il timer parte dal click, quindi si scrive nel
            gestore. Due dettagli che si dimenticano spesso:
          </p>
          <ol>
            <li>
              se l'utente clicca di nuovo prima dei 2 secondi, il primo timer è ancora vivo e nasconderebbe il secondo
              messaggio troppo presto: <strong>prima di avviarne uno nuovo, cancella il vecchio</strong>;
            </li>
            <li>
              se il componente sparisce mentre il timer aspetta, il timer va cancellato: un <code>useEffect</code> con
              solo il cleanup (la funzione restituita) fa esattamente questo.
            </li>
          </ol>
          <p>
            Per cancellare il vecchio timer serve il suo id, che deve sopravvivere tra un render e l'altro: si salva in
            un <code>useRef</code> (perché, lo vediamo <a href="#dove-salvare-id">più sotto</a>).
          </p>
        </Prose>
        <Example title="Messaggio che sparisce dopo 2 secondi" code={timeoutMessageSrc} file={`${DIR}/TimeoutMessage.tsx`} plain>
          <TimeoutMessage />
        </Example>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="interval" title="Ripetere: setInterval in un effetto">
        <Step n={1} title="Avvia l'intervallo nel setup dell'effetto">
          <CodeBlock
            code={`useEffect(() => {
  const intervalId = setInterval(() => setNow(new Date()), 1000)
  // ...
}, [])`}
          />
        </Step>
        <Step n={2} title="Restituisci una funzione che lo ferma (il cleanup)">
          <CodeBlock
            code={`useEffect(() => {
  const intervalId = setInterval(() => setNow(new Date()), 1000)
  return () => clearInterval(intervalId)
}, [])`}
          />
          <Prose>
            <p>
              React chiama il cleanup quando il componente sparisce, e anche prima di rieseguire l'effetto se cambia
              una dipendenza. L'id non ha bisogno di un ref: setup e cleanup sono nella stessa funzione, quindi la
              costante <code>intervalId</code> è visibile a entrambi.
            </p>
          </Prose>
        </Step>
        <Step n={3} title="Scegli le dipendenze">
          <Prose>
            <p>
              <code>[]</code> vuol dire "una volta sola, quando il componente appare": dopo, è l'intervallo stesso a
              far andare avanti le cose. Con <code>[isRunning]</code> l'effetto si riesegue (cleanup del vecchio
              intervallo, setup del nuovo) ogni volta che <code>isRunning</code> cambia: è così che si fa partire e
              fermare un intervallo con uno stato, come nel cronometro più sotto.
            </p>
          </Prose>
        </Step>
        <Example title="Orologio" code={clockSrc} file={`${DIR}/Clock.tsx`} plain>
          <Clock />
        </Example>

        <Prose>
          <h3>Cosa succede senza cleanup</h3>
          <p>
            L'intervallo non sa niente del componente: se il componente sparisce, l'intervallo continua. Qui il
            pulsante sostituisce il Ticker con uno nuovo (cambia la <code>key</code>, quindi React smonta il vecchio e
            monta il nuovo). Togli la spunta "Con cleanup" e sostituiscilo qualche volta: i Ticker smontati continuano a
            scrivere, e i tick aumentano a ogni sostituzione.
          </p>
        </Prose>
        <Example title="Intervalli che restano vivi" code={intervalLeakSrc} file={`${DIR}/IntervalLeak.tsx`} plain>
          <IntervalLeak />
        </Example>
        <Callout variant="note" title="Perché senza cleanup il Ticker #1 scrive due volte fin dall'inizio?">
          <p>
            In sviluppo, con <code>{'<StrictMode>'}</code>, React monta ogni componente, lo smonta e lo rimonta subito,
            proprio per far emergere gli effetti senza cleanup. Con il cleanup il primo intervallo viene fermato e non
            te ne accorgi; senza, ne restano due. In produzione non succede, ma il bug c'è comunque: si vede appena il
            componente viene smontato. Gli intervalli rimasti vivi si fermano solo ricaricando la pagina.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="bloccato-a-uno" title="Il contatore che si blocca a 1">
        <Prose>
          <p>
            È l'errore più famoso con gli intervalli. Il contatore a sinistra passa da 0 a 1 e lì resta, anche se
            l'intervallo continua a girare.
          </p>
        </Prose>
        <Example title="Tre modi di aggiornare un contatore da un intervallo" code={staleClosureSrc} file={`${DIR}/StaleClosure.tsx`} plain>
          <StaleClosure />
        </Example>
        <Prose>
          <p>Perché succede:</p>
          <ol>
            <li>
              ogni render è una chiamata della funzione del componente, con i <strong>suoi</strong> valori:{' '}
              <code>count</code> è una costante che nel primo render vale 0;
            </li>
            <li>
              la funzione passata a <code>setInterval</code> è stata creata durante il primo render, e ricorda (
              <em>closure</em>) il <code>count</code> di quel render: 0;
            </li>
            <li>
              con dipendenze <code>[]</code> l'effetto non si riesegue mai, quindi l'intervallo usa per sempre quella
              prima funzione: <code>setCount(0 + 1)</code>, <code>setCount(0 + 1)</code>...
            </li>
          </ol>
          <p>
            La soluzione giusta è la <strong>funzione di aggiornamento</strong>:{' '}
            <code>setCount(current =&gt; current + 1)</code>. Non dice "metti 1", dice "prendi il valore attuale e
            aggiungi 1": il valore attuale lo passa React, la funzione non deve ricordarlo. Mettere <code>count</code>{' '}
            nelle dipendenze funziona, ma distrugge e ricrea l'intervallo a ogni cambio.
          </p>
        </Prose>
        <CodeCompare
          bad={`useEffect(() => {
  const id = setInterval(() => {
    setCount(count + 1) // count of the first render, forever
  }, 1000)
  return () => clearInterval(id)
}, [])`}
          good={`useEffect(() => {
  const id = setInterval(() => {
    setCount((c) => c + 1) // React passes the current value
  }, 1000)
  return () => clearInterval(id)
}, [])`}
        />
        <Callout variant="tip" title="Il linter lo trova per te">
          <p>
            La regola <code>exhaustive-deps</code> (attiva in questo progetto) segnala{' '}
            <em>missing dependency: &apos;count&apos;</em>. Nell'esempio è zittita apposta, con un commento. In un
            progetto vero, quando la vedi, quasi sempre la soluzione è la funzione di aggiornamento.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="dove-salvare-id" title="Dove salvare l'id del timer">
        <Prose>
          <p>
            Quando avvii un timer in un gestore (Avvia) e lo fermi in un altro (Ferma), l'id deve passare da una
            funzione all'altra <strong>attraverso più render</strong>. Una variabile normale non basta: la funzione del
            componente viene rieseguita a ogni render, e ogni volta la variabile rinasce vuota.
          </p>
        </Prose>
        <Example title="Variabile normale contro useRef" code={timerIdStorageSrc} file={`${DIR}/TimerIdStorage.tsx`} plain>
          <TimerIdStorage />
        </Example>
        <Table
          head={['Dove', 'Sopravvive ai render?', 'Cambiarlo causa un render?', 'Per l’id di un timer']}
          rows={[
            ['`let id` nel componente', 'No: rinasce a ogni render', 'No', '✗ Si perde'],
            ['`useState`', 'Sì', 'Sì', 'Funziona, ma causa render inutili: l’id non si vede sullo schermo'],
            ['`useRef`', 'Sì', 'No', '✓ La scelta giusta'],
            ['`const id` dentro un `useEffect`', 'Vive quanto l’effetto', '—', '✓ Se avvio e stop sono setup e cleanup dello stesso effetto'],
          ]}
        />
        <Callout variant="tip" title="Spesso il ref non serve">
          <p>
            Se puoi descrivere "acceso o spento" con uno stato (<code>isRunning</code>), metti l'intervallo in un
            effetto che dipende da quello stato: setup e cleanup condividono la costante, e il ref sparisce. È lo stile
            del cronometro qui sotto. Il ref serve quando il timer parte e si ferma da gestori diversi, come nel
            messaggio "Salvato!".
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="cronometro" title="Ricetta: cronometro con i giri">
        <Prose>
          <p>
            Viene spontaneo fare un intervallo ogni 10 ms e aggiungere 10 a un contatore. Non funziona:{' '}
            <strong>un intervallo non è un orologio</strong>. Il browser lo chiama "appena può, non prima di 10 ms":
            se la pagina è occupata, o la scheda è in background (lì il browser rallenta gli intervalli fino a uno al
            secondo, o meno), i tick arrivano in ritardo o saltano. Contandoli si perde tempo.
          </p>
          <p>
            La regola: <strong>l'intervallo serve solo a ridisegnare, il tempo si misura con l'orologio</strong>. Salvi
            l'istante di partenza (<code>Date.now()</code>) e a ogni tick calcoli <code>adesso − partenza</code>.
          </p>
        </Prose>
        <Example title="Contare i tick contro leggere l'orologio" code={driftDemoSrc} file={`${DIR}/DriftDemo.tsx`} plain>
          <DriftDemo />
        </Example>
        <Prose>
          <p>
            Avvialo e premi "Blocca la pagina per 1 secondo": il conteggio dei tick resta indietro di circa un secondo,
            l'orologio no. Lo stesso succede se passi a un'altra scheda per qualche secondo e poi torni.
          </p>
          <h3>Lo stato del cronometro</h3>
          <p>Il cronometro completo tiene nello stato solo i dati che non si possono calcolare:</p>
        </Prose>
        <Table
          head={['Stato', 'Significato']}
          rows={[
            ['`startedAt: number | null`', 'Quando è partita la corsa attuale. `null` = fermo'],
            ['`elapsedBefore: number`', 'Il tempo accumulato dalle corse precedenti (prima dell’ultima pausa)'],
            ['`now: number`', '"Adesso", aggiornato dall’intervallo: è ciò che fa muovere le cifre'],
            ['`laps: number[]`', 'Il totale al momento di ogni giro'],
          ]}
        />
        <Prose>
          <p>
            Tutto il resto si calcola durante il render: <code>isRunning = startedAt !== null</code>,{' '}
            <code>elapsed = elapsedBefore + (now − startedAt)</code>, il tempo del singolo giro. L'intervallo vive in un
            effetto che dipende da <code>startedAt</code>: Avvia lo imposta e l'effetto parte; Pausa lo rimette a{' '}
            <code>null</code> e il cleanup ferma l'intervallo.
          </p>
        </Prose>
        <Example title="Cronometro" code={stopwatchSrc} file={`${DIR}/Stopwatch.tsx`} plain>
          <Stopwatch />
        </Example>
        <Callout variant="note" title="Formattare il tempo">
          <p>
            <code>padStart(2, &apos;0&apos;)</code> aggiunge lo zero davanti (<code>5</code> → <code>05</code>).{' '}
            <code>tabular-nums</code> (la classe <code>.display</code>) dà a tutte le cifre la stessa larghezza, così il
            numero non "balla" mentre cambia.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="conto-alla-rovescia" title="Ricetta: conto alla rovescia">
        <Prose>
          <p>
            Stessa idea, al contrario: alla partenza calcoli <strong>quando finirà</strong> (
            <code>endsAt = Date.now() + durata</code>) e a ogni tick mostri <code>endsAt − adesso</code>. In pausa salvi
            il tempo rimasto; alla ripresa calcoli un nuovo <code>endsAt</code>. Quando l'intervallo vede che il tempo è
            finito, si ferma da solo.
          </p>
          <p>
            "In corso", "in pausa", "finito" e "fermo" non sono stati separati: si ricavano da <code>endsAt</code> e{' '}
            <code>pausedRemaining</code>. Meno stati da tenere allineati, meno combinazioni impossibili.
          </p>
        </Prose>
        <Example title="Conto alla rovescia" code={countdownSrc} file={`${DIR}/Countdown.tsx`} plain>
          <Countdown />
        </Example>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="debounce" title="Ricetta: aspettare che l'utente smetta di scrivere">
        <Prose>
          <p>
            Una ricerca che chiama il server a ogni tasto fa dieci richieste per una parola. Il <em>debounce</em> le
            riduce a una: si aspetta una pausa nella digitazione. Con un effetto e un <code>setTimeout</code> sono poche
            righe:
          </p>
          <ol>
            <li>
              a ogni cambio di <code>query</code> l'effetto avvia un timer di 500 ms;
            </li>
            <li>
              se arriva un altro tasto prima dei 500 ms, React esegue il cleanup (che cancella il timer) e riavvia
              l'effetto con un timer nuovo;
            </li>
            <li>
              solo quando l'utente si ferma per 500 ms un timer arriva alla fine e copia <code>query</code> in{' '}
              <code>debouncedQuery</code>. La ricerca usa questo secondo valore.
            </li>
          </ol>
        </Prose>
        <Example title="Ricerca con debounce" code={debouncedSearchSrc} file={`${DIR}/DebouncedSearch.tsx`} plain>
          <DebouncedSearch />
        </Example>
        <Callout variant="tip" title="Con una fetch vera">
          <p>
            Al posto del filtro metti un secondo effetto che dipende da <code>debouncedQuery</code> e fa la fetch con un{' '}
            <code>AbortController</code>, come in <Link to="/scratch-fetch#use-effect">Fetch da zero</Link>.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="errori-comuni" title="Errori comuni">
        <Table
          head={['Sintomo', 'Causa', 'Soluzione']}
          rows={[
            ['Il timer va sempre più veloce', 'Un intervallo nuovo a ogni render o a ogni click, senza fermare il vecchio', 'Cleanup nell’effetto; nei gestori, controlla il ref prima di avviarne un altro'],
            ['Il contatore si blocca a 1', 'Closure: l’intervallo vede lo stato del primo render', '`setCount(c => c + 1)`'],
            ['Il pulsante Ferma non ferma', 'Id salvato in una variabile normale', '`useRef`'],
            ['Il timer continua dopo aver cambiato pagina', 'Manca il cleanup', '`return () => clearInterval(id)`'],
            ['Il cronometro perde secondi', 'Conta i tick invece di leggere l’orologio', '`Date.now() − partenza`'],
            ['Il messaggio sparisce troppo presto al secondo click', 'Il primo timeout è ancora vivo', '`clearTimeout` prima di avviarne uno nuovo'],
            ['Errore di tipo: `Timeout` non è assegnabile a `number`', 'Tipi di Node nel progetto', '`window.setTimeout` o `ReturnType<typeof setTimeout>`'],
          ]}
        />
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="riepilogo" title="Riepilogo">
        <Table
          head={['Voglio...', 'Scrivo']}
          rows={[
            ['Fare qualcosa tra N ms, dopo un click', '`setTimeout` nel gestore, id in un `useRef`, cleanup al smontaggio'],
            ['Ripetere qualcosa finché il componente è visibile', '`setInterval` in `useEffect(..., [])` con `return () => clearInterval(id)`'],
            ['Avviare e fermare un intervallo', 'Uno stato (`isRunning`, `startedAt`) nelle dipendenze dell’effetto'],
            ['Aggiornare uno stato da un timer', '`setX(prev => ...)`'],
            ['Misurare il tempo', '`Date.now()` all’inizio e a ogni tick; l’intervallo serve solo a ridisegnare'],
            ['Aspettare che l’utente smetta di scrivere', 'Effetto su `query` con `setTimeout` e `clearTimeout` nel cleanup'],
          ]}
        />
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="esercizio" title="Esercizio: il cronometro">
        <Prose>
          <p>
            Ora prova tu. Scrivi il codice nell'editor qui sotto: l'anteprima si aggiorna mentre scrivi, e "Esegui i
            test" controlla i requisiti uno per uno. Il codice resta salvato nel browser, anche se ricarichi la pagina.
          </p>
        </Prose>
        <Exercise
          id="scratch-timers:cronometro"
          title="il cronometro"
          componentName="Cronometro"
          starter={cronometroStarter}
          solution={{ code: cronometroSrc, Component: Cronometro }}
          tests={cronometroTests}
          hints={[
            <p key="state">
              Tre stati: <code>startedAt: number | null</code> (quando è partita la corsa, <code>null</code> = fermo),{' '}
              <code>elapsedBefore</code> (il tempo delle corse precedenti) e <code>now</code>. Il tempo trascorso è{' '}
              <code>elapsedBefore + (now − startedAt)</code> mentre va, <code>elapsedBefore</code> da fermo.
            </p>,
            <p key="effect">
              L'effetto dipende da <code>startedAt</code>: se è <code>null</code> esce subito, altrimenti avvia{' '}
              <code>setInterval(() =&gt; setNow(Date.now()), 100)</code> e nel <code>return</code> lo ferma con{' '}
              <code>clearInterval</code>. Così pausa, azzera e smontaggio fermano l'intervallo da soli.
            </p>,
            <p key="handlers">
              In <code>start</code> imposta sia <code>startedAt</code> sia <code>now</code> a <code>Date.now()</code>. In{' '}
              <code>pause</code> aggiungi a <code>elapsedBefore</code> il tempo della corsa (
              <code>Date.now() − startedAt</code>) e rimetti <code>startedAt</code> a <code>null</code>. Il primo pulsante
              è <code>Pausa</code> se <code>isRunning</code>, altrimenti <code>Riprendi</code> o <code>Avvia</code> a
              seconda di <code>elapsed &gt; 0</code>.
            </p>,
          ]}
        >
          <p>
            Costruisci un cronometro con Avvia, Pausa, Riprendi e Azzera. Prova senza guardare la{' '}
            <a href="#cronometro">ricetta qui sopra</a>; se ti blocchi, apri i suggerimenti in fondo.
          </p>
          <ul>
            <li>
              Il tempo è nel formato <code>00:00.0</code> (minuti, secondi, decimi): <code>formatTime</code> è già
              pronta. Si aggiorna ogni decimo di secondo.
            </li>
            <li>
              Da fermo a zero c'è <strong>Avvia</strong>; mentre il tempo scorre <strong>Pausa</strong>; in pausa{' '}
              <strong>Riprendi</strong>, che continua da dove eri rimasto.
            </li>
            <li>
              <strong>Azzera</strong> riporta a <code>00:00.0</code> e ferma il cronometro. Con il tempo a zero è
              disabilitato.
            </li>
            <li>
              Il tempo si misura con <code>Date.now()</code>: l'intervallo serve solo a ridisegnare.
            </li>
            <li>Un solo intervallo alla volta, fermato quando metti in pausa, azzeri o il componente sparisce.</li>
          </ul>
        </Exercise>
      </Section>
    </Page>
  )
}
