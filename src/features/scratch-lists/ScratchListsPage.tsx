import { Callout } from '@/docs/Callout'
import { CodeBlock, CodeCompare } from '@/docs/CodeBlock'
import { Example } from '@/docs/Example'
import { Page } from '@/docs/Page'
import { Prose, Section } from '@/docs/Section'
import { Table } from '@/docs/Table'
import { ArrayOperations } from './examples/ArrayOperations'
import arrayOperationsSrc from './examples/ArrayOperations.tsx?raw'
import { CartQuantities } from './examples/CartQuantities'
import cartQuantitiesSrc from './examples/CartQuantities.tsx?raw'
import { DerivedList } from './examples/DerivedList'
import derivedListSrc from './examples/DerivedList.tsx?raw'
import { KeyPitfall } from './examples/KeyPitfall'
import keyPitfallSrc from './examples/KeyPitfall.tsx?raw'
import { MutationBug } from './examples/MutationBug'
import mutationBugSrc from './examples/MutationBug.tsx?raw'
import { NestedObject } from './examples/NestedObject'
import nestedObjectSrc from './examples/NestedObject.tsx?raw'
import { RenderList } from './examples/RenderList'
import renderListSrc from './examples/RenderList.tsx?raw'
import { SelectionById } from './examples/SelectionById'
import selectionByIdSrc from './examples/SelectionById.tsx?raw'

const DIR = 'src/features/scratch-lists/examples'

export default function ScratchListsPage() {
  return (
    <Page
      title="Liste e oggetti nello stato"
      lead="Mostrare una lista con map e key, poi cambiarla senza mutarla: aggiungere, togliere, modificare, spostare, ordinare. Perché push non aggiorna lo schermo, perché filtri e ordinamenti non vanno nello stato, perché si salva l'id selezionato e non l'oggetto, come aggiornare un oggetto annidato e un dizionario."
    >
      {/* ------------------------------------------------------------------ */}
      <Section id="map-e-key" title="Mostrare una lista: map e key">
        <Prose>
          <p>
            JSX accetta un array di elementi e li mostra uno dopo l'altro. Per passare da un array di dati a un array di
            elementi si usa <code>.map()</code>. Ogni elemento prodotto da un <code>map</code> vuole una prop{' '}
            <code>key</code>: un valore <strong>unico tra i fratelli e stabile nel tempo</strong>, di solito l'id del
            dato.
          </p>
        </Prose>
        <Example title="Lista, tabella, lista vuota" code={renderListSrc} file={`${DIR}/RenderList.tsx`} plain>
          <RenderList />
        </Example>
        <Callout variant="note" title="A cosa serve la key">
          <p>
            Quando la lista cambia, React confronta la vecchia e la nuova per capire cosa è stato aggiunto, tolto o
            spostato. La key è il "nome" di ogni elemento in questo confronto: stessa key = stesso elemento, che conserva
            il suo stato e il suo DOM. Va sull'elemento più esterno restituito dal <code>map</code> (qui{' '}
            <code>{'<li>'}</code> o <code>{'<tr>'}</code>), non dentro.
          </p>
        </Callout>

        <Prose>
          <h3>Perché non l'indice</h3>
          <p>
            L'indice è unico ma <strong>non stabile</strong>: se aggiungi un elemento in cima, tutti gli indici
            scalano di uno. Per React l'elemento con key 0 è sempre "lo stesso", quindi il nuovo ospite eredita il campo
            che apparteneva ad Anna.
          </p>
        </Prose>
        <Example title="key={index} contro key={id}" code={keyPitfallSrc} file={`${DIR}/KeyPitfall.tsx`} plain>
          <KeyPitfall />
        </Example>
        <Table
          head={['Key', 'Va bene?']}
          rows={[
            ['`item.id` dal server o dal database', '✓ Sempre'],
            ['`crypto.randomUUID()` assegnato quando crei l’elemento, e salvato con lui', '✓'],
            ['L’indice `index`', 'Solo se la lista non viene mai riordinata, filtrata o modificata in mezzo'],
            ['`crypto.randomUUID()` o `Math.random()` dentro il `map`', '✗ Una key nuova a ogni render: ricrea tutto ogni volta'],
          ]}
        />
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="non-mutare" title="La regola: non modificare, sostituire">
        <Prose>
          <p>
            Dopo un <code>setState</code> React confronta il valore nuovo con il vecchio usando <code>===</code>, cioè
            controlla se è <strong>lo stesso oggetto</strong>, non se il contenuto è uguale. Se modifichi l'array che
            è già nello stato (<code>push</code>, <code>splice</code>, <code>arr[i] = x</code>) e lo ripassi a{' '}
            <code>setState</code>, per React è lo stesso array: niente render, e lo schermo resta indietro rispetto ai
            dati.
          </p>
        </Prose>
        <Example title="push contro spread" code={mutationBugSrc} file={`${DIR}/MutationBug.tsx`} plain>
          <MutationBug />
        </Example>
        <Prose>
          <p>
            Per questo nello stato si usano solo operazioni che <strong>restituiscono un array nuovo</strong>. Ognuna
            delle operazioni che modificano ha la sua versione che crea una copia:
          </p>
        </Prose>
        <Table
          head={['Voglio...', '✗ Modifica l’originale', '✓ Restituisce un array nuovo']}
          rows={[
            ['Aggiungere in fondo', '`arr.push(x)`', '`[...arr, x]`'],
            ['Aggiungere in cima', '`arr.unshift(x)`', '`[x, ...arr]`'],
            ['Inserire in posizione `i`', '`arr.splice(i, 0, x)`', '`arr.toSpliced(i, 0, x)`'],
            ['Togliere', '`arr.splice(i, 1)`', '`arr.filter(item => item.id !== id)`'],
            ['Sostituire un elemento', '`arr[i] = x`', '`arr.map(item => item.id === id ? x : item)` o `arr.with(i, x)`'],
            ['Ordinare', '`arr.sort(...)`', '`arr.toSorted(...)`'],
            ['Invertire', '`arr.reverse()`', '`arr.toReversed()`'],
            ['Cambiare un campo di un oggetto', '`obj.done = true`', '`{ ...obj, done: true }`'],
          ]}
        />
        <Callout variant="tip" title="Su una copia puoi fare quello che vuoi">
          <p>
            La regola vale per l'array <strong>che è nello stato</strong>. Se prima fai una copia (
            <code>const copy = [...items]</code>), la copia è tua: puoi usare <code>copy[i] = x</code> o{' '}
            <code>copy.push()</code> e poi passarla a <code>setItems(copy)</code>. È quello che fa "sposta su/giù" qui
            sotto. Attenzione: <code>[...items]</code> copia l'array ma non gli oggetti dentro, che restano gli stessi.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="operazioni" title="Tutte le operazioni in un esempio">
        <Prose>
          <p>
            Una lista della spesa con ogni operazione, ciascuna in una funzione di una o due righe: aggiungere (in fondo
            o in cima), spuntare e rinominare (<code>map</code>), eliminare (<code>filter</code>), spostare (copia e
            scambio), ordinare (<code>toSorted</code>), eliminare i completati.
          </p>
        </Prose>
        <Example title="Lista della spesa" code={arrayOperationsSrc} file={`${DIR}/ArrayOperations.tsx`} plain>
          <ArrayOperations />
        </Example>
        <Prose>
          <p>
            Lo schema di <code>map</code> per modificare un solo elemento si legge così: "per ogni elemento, se è quello
            giusto restituisci una copia con il campo cambiato, altrimenti restituisci l'elemento com'è".
          </p>
        </Prose>
        <CodeBlock
          language="ts"
          code={`items.map((item) =>
  item.id === id
    ? { ...item, done: !item.done } // the one to change: a new object
    : item, // all the others: the same object as before
)`}
        />
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="liste-derivate" title="Filtri e ordinamenti: calcolati, non salvati">
        <Prose>
          <p>
            Viene spontaneo creare uno stato <code>filteredProducts</code> e aggiornarlo in un <code>useEffect</code>{' '}
            quando cambia il filtro. Non serve, ed è una fonte di bug: due stati da tenere allineati, un render in più,
            un momento in cui la lista mostrata è vecchia. Nello stato vanno solo <strong>le scelte dell'utente</strong>{' '}
            (testo, categoria, ordinamento). La lista visibile si calcola durante il render.
          </p>
        </Prose>
        <Example title="Ricerca, categoria, disponibilità, ordinamento" code={derivedListSrc} file={`${DIR}/DerivedList.tsx`} plain>
          <DerivedList />
        </Example>
        <CodeCompare
          bad={`const [query, setQuery] = useState('')
const [visible, setVisible] = useState(PRODUCTS)

useEffect(() => {
  setVisible(PRODUCTS.filter((p) => p.name.includes(query)))
}, [query])`}
          good={`const [query, setQuery] = useState('')

// recomputed at every render: always up to date
const visible = PRODUCTS.filter((p) => p.name.includes(query))`}
        />
        <Callout variant="note" title="E se il calcolo è lento?">
          <p>
            Filtrare qualche centinaio di elementi richiede frazioni di millisecondo. Solo se misuri un calcolo davvero
            lento (decine di migliaia di elementi, operazioni pesanti) si avvolge in <code>useMemo</code>: è un
            dettaglio di prestazioni, non cambia il ragionamento.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="selezione" title="Elemento selezionato: salva l'id">
        <Prose>
          <p>
            Se salvi nello stato l'<strong>oggetto</strong> selezionato, salvi una fotografia: quando l'elemento cambia
            nella lista, la fotografia resta com'era. Se salvi l'<strong>id</strong> e cerchi l'oggetto nella lista a
            ogni render (<code>contacts.find(...)</code>), vedi sempre la versione aggiornata. Seleziona un contatto e
            cambiagli il nome.
          </p>
        </Prose>
        <Example title="Oggetto contro id" code={selectionByIdSrc} file={`${DIR}/SelectionById.tsx`} plain>
          <SelectionById />
        </Example>
        <Callout variant="tip" title="Bonus: l'elemento eliminato">
          <p>
            Con l'id, se l'elemento selezionato viene eliminato, <code>find</code> restituisce <code>undefined</code> e
            il dettaglio sparisce da solo. Con l'oggetto, il dettaglio continuerebbe a mostrare un elemento che non
            esiste più.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="oggetti-annidati" title="Oggetti annidati">
        <Prose>
          <p>
            La regola è la stessa degli array: niente <code>profile.address.city = &apos;Roma&apos;</code>. Si copia{' '}
            <strong>ogni livello</strong> sulla strada verso il campo da cambiare: il profilo, poi l'indirizzo, poi si
            sostituisce la città. I livelli non toccati (<code>preferences</code>, <code>tags</code>) vengono copiati
            dallo spread così come sono.
          </p>
        </Prose>
        <Example title="Profilo con indirizzo, preferenze e tag" code={nestedObjectSrc} file={`${DIR}/NestedObject.tsx`} plain>
          <NestedObject />
        </Example>
        <CodeCompare
          bad={`profile.address.city = city // mutation: no re-render
setProfile(profile)

setProfile({ ...profile, city }) // adds a NEW "city" at the top level`}
          good={`setProfile({
  ...profile,
  address: { ...profile.address, city },
})`}
        />
        <Callout variant="note" title="Quando l'annidamento diventa troppo">
          <p>
            Tre o quattro livelli di spread sono il segnale che la forma dello stato è scomoda. Spesso conviene
            appiattirla (stati separati: <code>address</code> in un suo <code>useState</code>) o passare a{' '}
            <code>useReducer</code>, che raccoglie gli aggiornamenti in un posto solo.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="dizionario" title="Un oggetto come dizionario">
        <Prose>
          <p>
            Per associare un valore a ogni id (quantità nel carrello, voti, elementi aperti) basta un oggetto:{' '}
            <code>Record&lt;string, number&gt;</code>. Si aggiorna con lo spread e una <em>computed property</em>:{' '}
            <code>{'{ ...quantities, [id]: 3 }'}</code>. Le parentesi quadre vogliono dire "la proprietà che si chiama
            come il valore di <code>id</code>", non "la proprietà id". Un id assente si legge come <code>undefined</code>,
            da cui il <code>?? 0</code>.
          </p>
        </Prose>
        <Example title="Quantità nel carrello" code={cartQuantitiesSrc} file={`${DIR}/CartQuantities.tsx`} plain>
          <CartQuantities />
        </Example>
        <Callout variant="tip" title="reduce per i totali">
          <p>
            <code>lines.reduce((sum, line) =&gt; sum + line.price, 0)</code>: parte da <code>0</code> e per ogni
            elemento aggiunge qualcosa al risultato accumulato. Anche i totali si calcolano durante il render, non si
            salvano.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="errori-comuni" title="Errori comuni">
        <Table
          head={['Sintomo', 'Causa', 'Soluzione']}
          rows={[
            ['Avviso "Each child in a list should have a unique key"', 'Manca `key` sugli elementi del `map`', '`key={item.id}` sull’elemento più esterno'],
            ['I campi di testo "saltano" da una riga all’altra', '`key={index}` con una lista che cambia', '`key={item.id}`'],
            ['Clicco e non cambia niente, poi cambia tutto insieme', '`push`/`splice`/assegnazione sullo stato', 'Array nuovo: spread, `filter`, `map`, `toSorted`'],
            ['La lista filtrata mostra dati vecchi', 'Lista filtrata copiata in uno stato', 'Calcolala durante il render'],
            ['Il dettaglio non segue le modifiche', 'Oggetto selezionato salvato nello stato', 'Salva l’id e usa `find`'],
            ['Il campo annidato non si aggiorna, o compare in cima', 'Spread di un solo livello', 'Copia ogni livello: `{ ...a, b: { ...a.b, c } }`'],
            ['`sort` cambia anche la lista originale', '`sort` modifica l’array', '`toSorted`'],
          ]}
        />
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="riepilogo" title="Riepilogo">
        <Table
          head={['Voglio...', 'Scrivo']}
          rows={[
            ['Mostrare una lista', '`{items.map(item => <li key={item.id}>...</li>)}`'],
            ['Aggiungere', '`setItems([...items, nuovo])`'],
            ['Togliere', '`setItems(items.filter(i => i.id !== id))`'],
            ['Modificare un elemento', '`setItems(items.map(i => i.id === id ? { ...i, campo } : i))`'],
            ['Ordinare', '`setItems(items.toSorted(confronto))`'],
            ['Mostrare una lista filtrata', '`const visibili = items.filter(...)` nel corpo del componente'],
            ['Ricordare la selezione', '`useState<number | null>(null)` con l’id, poi `items.find(...)`'],
            ['Cambiare un campo annidato', '`{ ...obj, livello: { ...obj.livello, campo } }`'],
            ['Un valore per ogni id', '`Record<string, T>` e `{ ...dict, [id]: valore }`'],
          ]}
        />
      </Section>
    </Page>
  )
}
