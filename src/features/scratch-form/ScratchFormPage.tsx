import { Link } from 'react-router'
import { Callout } from '@/docs/Callout'
import { CodeBlock, CodeCompare } from '@/docs/CodeBlock'
import { Example } from '@/docs/Example'
import { Page } from '@/docs/Page'
import { Prose, Section } from '@/docs/Section'
import { Step } from '@/docs/Step'
import { Table } from '@/docs/Table'
import { ControlledFieldTypes } from './examples/ControlledFieldTypes'
import controlledFieldTypesSrc from './examples/ControlledFieldTypes.tsx?raw'
import { ControlledInput } from './examples/ControlledInput'
import controlledInputSrc from './examples/ControlledInput.tsx?raw'
import { ControlledObject } from './examples/ControlledObject'
import controlledObjectSrc from './examples/ControlledObject.tsx?raw'
import { ControlledValidation } from './examples/ControlledValidation'
import controlledValidationSrc from './examples/ControlledValidation.tsx?raw'
import { FirstForm } from './examples/FirstForm'
import firstFormSrc from './examples/FirstForm.tsx?raw'
import { FormAction } from './examples/FormAction'
import formActionSrc from './examples/FormAction.tsx?raw'
import { FormDataMethods } from './examples/FormDataMethods'
import formDataMethodsSrc from './examples/FormDataMethods.tsx?raw'
import { FormDataTyped } from './examples/FormDataTyped'
import formDataTypedSrc from './examples/FormDataTyped.tsx?raw'
import { FormDataZod } from './examples/FormDataZod'
import formDataZodSrc from './examples/FormDataZod.tsx?raw'
import { FromEntriesPitfalls } from './examples/FromEntriesPitfalls'
import fromEntriesPitfallsSrc from './examples/FromEntriesPitfalls.tsx?raw'

const DIR = 'src/features/scratch-form/examples'

export default function ScratchFormPage() {
  return (
    <Page
      title="Form da zero"
      lead="Come funziona un form in React, senza scorciatoie: input controllati con useState, oppure nessuno stato e i dati letti all'invio con FormData e Object.fromEntries. Ogni esempio importa solo da react (e da zod, dove serve)."
    >
      {/* ------------------------------------------------------------------ */}
      <Section id="come-funziona" title="Come funziona un form">
        <Prose>
          <p>
            Un <code>{'<form>'}</code> HTML sa già fare tutto da solo: quando premi un pulsante di invio, o Invio dentro
            un campo, il browser raccoglie i campi che hanno un attributo <code>name</code>, li manda all'indirizzo di{' '}
            <code>action</code> e <strong>ricarica la pagina</strong>. In un'app React la ricarica non va bene: perderesti
            tutto lo stato. Quindi:
          </p>
          <ol>
            <li>
              ascolti l'evento <code>onSubmit</code> sul <code>{'<form>'}</code> (non il click sul pulsante: così funziona
              anche il tasto Invio);
            </li>
            <li>
              chiami <code>event.preventDefault()</code> per fermare la ricarica;
            </li>
            <li>prendi i valori dei campi e ci fai quello che serve, di solito una fetch.</li>
          </ol>
          <p>
            Per il punto 3 ci sono due strade, ed è la scelta principale quando scrivi un form:
          </p>
          <ul>
            <li>
              <strong>controllato</strong>: ogni campo ha uno stato React, aggiornato a ogni tasto. All'invio i valori
              sono già nello stato;
            </li>
            <li>
              <strong>non controllato</strong>: nessuno stato. I valori restano nel DOM, e all'invio li leggi tutti
              insieme con <code>new FormData(form)</code>.
            </li>
          </ul>
          <p>Il form più piccolo possibile, con la seconda strada:</p>
        </Prose>
        <Example title="Il primo form" code={firstFormSrc} file={`${DIR}/FirstForm.tsx`} plain>
          <FirstForm />
        </Example>

        <Prose>
          <h3>I tipi degli eventi</h3>
          <p>
            Ogni gestore riceve un evento di React, con un tipo diverso a seconda dell'elemento. Il parametro tra{' '}
            <code>{'< >'}</code> è l'elemento su cui hai messo il gestore, e diventa il tipo di{' '}
            <code>event.currentTarget</code>.
          </p>
        </Prose>
        <Table
          head={['Gestore', 'Tipo del parametro', 'Cosa ci leggi']}
          rows={[
            ['`<form onSubmit>`', '`SubmitEvent<HTMLFormElement>`', '`event.currentTarget` (il form), `event.submitter` (il pulsante premuto)'],
            ['`<input onChange>`', '`ChangeEvent<HTMLInputElement>`', '`event.target.value`, `event.target.checked`, `event.target.name`'],
            ['`<select onChange>`', '`ChangeEvent<HTMLSelectElement>`', '`event.target.value`'],
            ['`<textarea onChange>`', '`ChangeEvent<HTMLTextAreaElement>`', '`event.target.value`'],
            ['`<button onClick>`', '`MouseEvent<HTMLButtonElement>`', 'Raramente serve: di solito il gestore non usa l’evento'],
          ]}
        />
        <CodeBlock
          code={`import type { ChangeEvent, SubmitEvent } from 'react'

// Handler written apart: the type must be written by hand
function handleSubmit(event: SubmitEvent<HTMLFormElement>) { ... }
function handleChange(event: ChangeEvent<HTMLInputElement>) { ... }

// Inline handler: TypeScript infers the type from where it is used, nothing to write
<input onChange={(e) => setName(e.target.value)} />`}
        />
        <Callout variant="warning" title="FormEvent è deprecato">
          <p>
            Molte guide usano <code>FormEvent&lt;HTMLFormElement&gt;</code> per <code>onSubmit</code>. Con{' '}
            <code>@types/react</code> 19.2 e successivi è deprecato: il tipo giusto è{' '}
            <code>SubmitEvent&lt;HTMLFormElement&gt;</code>. Funziona ancora, ma l'editor lo mostra barrato. Un trucco
            per non sbagliare: scrivi prima il gestore inline, passa il mouse sul parametro e copia il tipo che ti mostra
            l'editor.
          </p>
        </Callout>
        <Callout variant="danger" title="Ogni <button> in un form invia il form">
          <p>
            Il <code>type</code> di default di un <code>{'<button>'}</code> dentro un form è <code>submit</code>. Un
            pulsante &quot;Annulla&quot; o &quot;Aggiungi riga&quot; senza <code>type=&quot;button&quot;</code> invia il
            form. Scrivi sempre il <code>type</code>: <code>submit</code>, <code>button</code> o <code>reset</code>.
          </p>
        </Callout>
        <Callout variant="note" title="currentTarget o target?">
          <p>
            <code>event.currentTarget</code> è l'elemento <strong>su cui hai messo il gestore</strong>: in{' '}
            <code>onSubmit</code> è sempre il form. <code>event.target</code> è l'elemento dove l'evento è{' '}
            <strong>nato</strong>, che può essere un figlio. Per <code>new FormData(...)</code> usa{' '}
            <code>currentTarget</code>. In <code>onChange</code> su un input i due coincidono, e si usa{' '}
            <code>target</code> per abitudine.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="controllato" title="Modo 1: input controllati con useState">
        <Step n={1} title="Uno stato per il valore del campo">
          <CodeBlock code={`const [name, setName] = useState('') // '' and never undefined`} />
        </Step>
        <Step n={2} title="value mostra lo stato, onChange lo aggiorna">
          <Prose>
            <p>
              A ogni tasto React chiama <code>onChange</code>. Il nuovo testo è in <code>event.target.value</code>: lo
              salvi nello stato, React ri-renderizza e l'input mostra il nuovo <code>value</code>. Senza{' '}
              <code>onChange</code> l'input sarebbe bloccato, perché mostrerebbe sempre lo stesso stato.
            </p>
          </Prose>
          <CodeBlock code={`<input value={name} onChange={(e) => setName(e.target.value)} />`} />
        </Step>
        <Step n={3} title="Usa lo stato dove vuoi">
          <Prose>
            <p>
              Lo stato è sempre aggiornato: puoi mostrarlo, validarlo mentre l'utente scrive, trasformarlo, oppure
              cambiarlo da codice (svuotare il campo, riempirlo con un valore).
            </p>
          </Prose>
        </Step>
        <Example title="Un input controllato" code={controlledInputSrc} file={`${DIR}/ControlledInput.tsx`} plain>
          <ControlledInput />
        </Example>

        <Prose>
          <h3>Tutti i tipi di campo</h3>
          <p>
            Ogni tipo di campo ha la sua coppia &quot;prop che mostra lo stato&quot; / &quot;proprietà da leggere in{' '}
            <code>onChange</code>&quot;:
          </p>
        </Prose>
        <Table
          head={['Campo', 'Tipo dello stato', 'Prop', 'In onChange leggi']}
          rows={[
            ['`<input>` testo, email, password', '`string`', '`value`', '`e.target.value`'],
            ['`<input type="number">`', '`string` (!)', '`value`', '`e.target.value`, converti con `Number()` all’invio'],
            ['`<textarea>`', '`string`', '`value`', '`e.target.value`'],
            ['`<select>`', '`string`', '`value` sul `<select>`', '`e.target.value` (il value dell’`<option>` scelta)'],
            ['Checkbox singola', '`boolean`', '`checked`', '`e.target.checked`'],
            ['Gruppo di radio', '`string`', '`checked={stato === "valore"}`', '`e.target.value`'],
            ['Più checkbox', '`string[]`', '`checked={stato.includes(valore)}`', '`e.target.checked`, poi aggiungi/togli dall’array'],
          ]}
        />
        <Example title="Ogni tipo di campo, controllato" code={controlledFieldTypesSrc} file={`${DIR}/ControlledFieldTypes.tsx`} plain>
          <ControlledFieldTypes />
        </Example>
        <Callout variant="tip" title="Perché l'età è una stringa">
          <p>
            Anche con <code>type=&quot;number&quot;</code>, <code>e.target.value</code> è una stringa. Tienila così nello
            stato: se la convertissi subito, cancellando il campo otterresti <code>Number(&apos;&apos;)</code>, cioè{' '}
            <code>0</code>, e l'utente non riuscirebbe più a svuotarlo. Converti all'invio, gestendo a parte il caso del
            campo vuoto.
          </p>
        </Callout>

        <Prose>
          <h3>Un solo stato per tutto il form</h3>
          <p>
            Con molti campi, uno <code>useState</code> per campo diventa lungo. Si usa un oggetto con un tipo, più{' '}
            <strong>un solo</strong> <code>handleChange</code>: l'attributo <code>name</code> dell'input dice quale chiave
            aggiornare. <code>{'{ ...prev, [name]: value }'}</code> copia l'oggetto e sostituisce una sola chiave. Le
            parentesi quadre sono una <em>chiave calcolata</em>: usano il valore della variabile come nome della chiave.
          </p>
        </Prose>
        <Example title="Un oggetto per tutti i campi" code={controlledObjectSrc} file={`${DIR}/ControlledObject.tsx`} plain>
          <ControlledObject />
        </Example>
        <Prose>
          <p>Due cose da notare nel codice:</p>
          <ul>
            <li>
              ci sono <strong>due tipi</strong>: <code>FormValues</code> descrive cosa c'è nel form (stringhe), mentre{' '}
              <code>Signup</code> descrive cosa invii (numeri, <code>null</code>). La conversione avviene in un punto solo,
              all'invio;
            </li>
            <li>
              TypeScript non controlla che l'attributo <code>name</code> sia una chiave di <code>FormValues</code>: un
              errore di battitura crea una chiave nuova senza dare errori. Il JSON sotto il form aiuta ad accorgersene.
            </li>
          </ul>
        </Prose>

        <Prose>
          <h3>Validare e mostrare gli errori</h3>
          <p>
            Gli errori <strong>non sono stato</strong>: si calcolano dai valori a ogni render con una funzione normale. Lo
            stato serve solo a ricordare <em>se mostrarli</em>, cioè se l'utente ha già provato a inviare.
          </p>
        </Prose>
        <Example title="Errori calcolati dai valori" code={controlledValidationSrc} file={`${DIR}/ControlledValidation.tsx`} plain>
          <ControlledValidation />
        </Example>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="formdata" title="Modo 2: senza stato, con FormData">
        <Prose>
          <p>
            Nessun <code>useState</code> per i campi: il browser tiene già i valori. Li leggi una volta sola, all'invio.
          </p>
        </Prose>
        <Step n={1} title="Dai un name a ogni campo">
          <Prose>
            <p>
              <code>FormData</code> vede solo i campi con <code>name</code>. Il valore iniziale si dà con{' '}
              <code>defaultValue</code> (o <code>defaultChecked</code> per checkbox e radio), non con <code>value</code>:
              <code>value</code> senza <code>onChange</code> bloccherebbe il campo.
            </p>
          </Prose>
          <CodeBlock
            code={`<input name="email" type="email" defaultValue="ada@example.com" />
<input name="newsletter" type="checkbox" defaultChecked />`}
          />
        </Step>
        <Step n={2} title="All'invio, crea un FormData dal form">
          <CodeBlock
            code={`function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
  event.preventDefault()
  const formData = new FormData(event.currentTarget) // a snapshot of every named field
}`}
          />
        </Step>
        <Step n={3} title="Leggi i valori">
          <Prose>
            <p>
              Il tipo di ogni valore è <code>FormDataEntryValue</code>, cioè <code>string | File</code>. I numeri sono
              stringhe, le checkbox non spuntate non ci sono proprio. Prova a spuntare e togliere le caselle e guarda cosa
              cambia:
            </p>
          </Prose>
        </Step>
        <Example title="Cosa restituisce ogni metodo di FormData" code={formDataMethodsSrc} file={`${DIR}/FormDataMethods.tsx`} plain>
          <FormDataMethods />
        </Example>
        <Table
          head={['Metodo', 'Restituisce', 'Quando']}
          rows={[
            ['`formData.get(name)`', '`string | File | null`', 'Un campo con un solo valore. `null` se il campo non c’è (o è una checkbox non spuntata)'],
            ['`formData.getAll(name)`', '`(string | File)[]`', 'Più campi con lo stesso `name` (checkbox multiple, `<select multiple>`)'],
            ['`formData.has(name)`', '`boolean`', 'Checkbox singola: c’è solo se è spuntata'],
            ['`Object.fromEntries(formData)`', '`{ [k: string]: string | File }`', 'Tutti i campi semplici in un oggetto, in una riga'],
            ['`formData.set(name, value)` / `append`', '`void`', 'Aggiungere o cambiare valori prima di inviarli (es. upload)'],
            ['`[...formData.entries()]`', '`[string, string | File][]`', 'Tutte le coppie, anche i duplicati: utile per il debug'],
          ]}
        />

        <Prose>
          <h3>Object.fromEntries: comodo, con quattro trappole</h3>
          <p>
            <code>Object.fromEntries</code> trasforma un elenco di coppie <code>[chiave, valore]</code> in un oggetto, e
            un <code>FormData</code> è proprio un elenco di coppie. Una riga e hai tutto il form. Ma:
          </p>
          <ol>
            <li>
              <strong>il tipo</strong> è <code>{'{ [k: string]: FormDataEntryValue }'}</code>: TypeScript non sa quali
              chiavi ci sono, e ogni valore può essere <code>string | File</code>;
            </li>
            <li>
              <strong>i numeri sono stringhe</strong>: <code>age: &quot;36&quot;</code>;
            </li>
            <li>
              <strong>le checkbox non spuntate mancano</strong>: niente <code>newsletter: false</code>, la chiave non
              esiste. Una checkbox spuntata vale <code>&quot;on&quot;</code>, non <code>true</code>;
            </li>
            <li>
              <strong>con più valori per lo stesso name resta solo l'ultimo</strong>: due argomenti spuntati diventano
              uno.
            </li>
          </ol>
        </Prose>
        <Example title="Object.fromEntries contro la lettura campo per campo" code={fromEntriesPitfallsSrc} file={`${DIR}/FromEntriesPitfalls.tsx`} plain>
          <FromEntriesPitfalls />
        </Example>
        <Callout variant="danger" title="Non risolvere con un cast">
          <p>
            <code>Object.fromEntries(formData) as Signup</code> compila, ma è falso: <code>age</code> resta una stringa
            e <code>newsletter</code> può mancare. Il cast zittisce TypeScript, non converte nulla. I dati vanno{' '}
            <strong>letti e convertiti</strong>: a mano (prossimo esempio) o con uno schema Zod (quello dopo).
          </p>
        </Callout>

        <Prose>
          <h3>Da FormData a dati tipizzati, a mano</h3>
          <p>
            Una funzione normale, fuori dal componente, prende il <code>FormData</code> e restituisce{' '}
            <strong>o</strong> i dati tipizzati <strong>o</strong> gli errori. Il tipo di ritorno è un'unione
            discriminata: finché non controlli <code>result.ok</code>, TypeScript non ti lascia usare{' '}
            <code>result.data</code>.
          </p>
        </Prose>
        <Example title="readSignup(formData): lettura, conversione, validazione" code={formDataTypedSrc} file={`${DIR}/FormDataTyped.tsx`} plain>
          <FormDataTyped />
        </Example>

        <Prose>
          <h3>Lo stesso, con Zod</h3>
          <p>
            Uno schema Zod fa tre cose insieme: descrive la forma dei dati, li valida e ne ricava il tipo (
            <code>z.infer</code>). Il componente costruisce un oggetto grezzo (<code>fromEntries</code> più le correzioni
            per checkbox e valori multipli), poi <code>safeParse</code> lo valida e lo converte. Per gli schemi base vedi
            la tabella nella pagina <Link to="/forms-validation#zod">Form e validazione</Link>.
          </p>
        </Prose>
        <Example title="FormData + Object.fromEntries + Zod" code={formDataZodSrc} file={`${DIR}/FormDataZod.tsx`} plain>
          <FormDataZod />
        </Example>
        <Table
          head={['Zod', 'Cosa fa']}
          rows={[
            ['`Schema.safeParse(dati)`', '`{ success: true, data }` oppure `{ success: false, error }`. Non lancia mai'],
            ['`Schema.parse(dati)`', 'Restituisce `data` o lancia uno `ZodError`. Utile dentro un `try`'],
            ['`z.infer<typeof Schema>`', 'Il tipo TypeScript dei dati validati'],
            ['`z.flattenError(error).fieldErrors`', '`{ campo: ["messaggio", ...] }`: pronto da mostrare accanto ai campi'],
            ['`.transform(Number)`', 'Converte il valore dopo averlo validato'],
            ['`.pipe(altroSchema)`', 'Valida il risultato della trasformazione con un altro schema'],
          ]}
        />

        <Callout variant="danger" title="Dopo un await, currentTarget non c'è più">
          <p>
            React azzera <code>event.currentTarget</code> appena il gestore termina la sua parte sincrona. Se il gestore è{' '}
            <code>async</code>, salva il form in una variabile <strong>prima</strong> del primo <code>await</code>:
          </p>
        </Callout>
        <CodeCompare
          bad={`async function handleSubmit(event) {
  event.preventDefault()
  await saveData(new FormData(event.currentTarget))
  event.currentTarget.reset() // 💥 currentTarget is null here
}`}
          good={`async function handleSubmit(event) {
  event.preventDefault()
  const form = event.currentTarget // save it first
  await saveData(new FormData(form))
  form.reset()
}`}
        />
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="form-action" title="Modo 3: <form action> di React 19">
        <Prose>
          <p>
            React 19 permette di passare una <strong>funzione</strong> all'attributo <code>action</code> del form. È il
            modo 2 senza la parte ripetitiva: la funzione riceve direttamente il <code>FormData</code>, senza evento e
            senza <code>preventDefault</code>. Può essere <code>async</code>, e quando finisce React{' '}
            <strong>svuota da solo</strong> i campi non controllati.
          </p>
        </Prose>
        <Example title="action={fn}" code={formActionSrc} file={`${DIR}/FormAction.tsx`} plain>
          <FormAction />
        </Example>
        <Callout variant="note" title="Stato di invio ed errori">
          <p>
            Per sapere se l'action è in corso (pulsante disabilitato, &quot;Invio…&quot;) e per restituire errori dalla
            funzione ci sono <code>useFormStatus</code> e <code>useActionState</code>: li trovi nella pagina{' '}
            <Link to="/advanced-hooks">Hook avanzati</Link>. Il reset automatico ha un difetto: in caso di errore
            l'utente perde quello che aveva scritto. Per questo, con la validazione, spesso si preferisce il modo 2.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="un-campo" title="Leggere un solo campo: useRef">
        <Prose>
          <p>
            Se ti serve il valore di un campo fuori dall'invio, ad esempio un pulsante &quot;Cerca&quot; accanto a un
            input, puoi tenere un riferimento all'elemento DOM con <code>useRef</code> e leggere{' '}
            <code>.value</code> quando serve. Anche questo è un input non controllato.
          </p>
        </Prose>
        <CodeBlock
          code={`const inputRef = useRef<HTMLInputElement>(null)

function search() {
  const text = inputRef.current?.value ?? '' // read the DOM, only now
  console.log(text)
}

<input ref={inputRef} defaultValue="react" />
<button type="button" onClick={search}>Cerca</button>`}
        />
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="scegliere" title="Quale usare">
        <Table
          head={['', 'Controllato (useState)', 'FormData (onSubmit)', '<form action>']}
          rows={[
            ['Dove stanno i valori', 'Nello stato React', 'Nel DOM, letti all’invio', 'Nel DOM, passati alla funzione'],
            ['Re-render mentre scrivi', 'A ogni tasto', 'Nessuno', 'Nessuno'],
            ['Valore iniziale', '`useState(valore)`', '`defaultValue` / `defaultChecked`', '`defaultValue` / `defaultChecked`'],
            ['Reagire mentre l’utente scrive (contatori, campi che dipendono da altri, formattazione)', 'Sì', 'No', 'No'],
            ['Validazione', 'Mentre scrivi o all’invio', 'All’invio', 'All’invio'],
            ['Reset', '`setValues(iniziali)`', '`form.reset()`', 'Automatico'],
            ['Tipi', 'Il tipo dello stato', 'Da convertire: `string | File`', 'Da convertire: `string | File`'],
            ['Scegli quando', 'L’interfaccia dipende dai valori', 'Form semplice: ti servono i dati solo alla fine', 'Come FormData, con React 19 e `useActionState`'],
          ]}
        />
        <Callout variant="tip" title="Regola pratica">
          <p>
            Parti da FormData: meno codice e nessuno stato da tenere sincronizzato. Passa a un campo controllato solo
            quando l'interfaccia deve reagire a quel valore mentre l'utente scrive. Si possono anche mescolare: un campo
            controllato e gli altri letti con FormData.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="errori-comuni" title="Errori comuni">
        <Table
          head={['Sintomo', 'Causa', 'Soluzione']}
          rows={[
            ['Il campo non si può modificare', '`value` senza `onChange`', 'Aggiungi `onChange`, oppure usa `defaultValue`'],
            ['Warning “uncontrolled to controlled”', 'Stato iniziale `undefined` o `null`', 'Inizializza con `\'\'` (o `false` per le checkbox)'],
            ['Il campo non arriva in FormData', 'Manca l’attributo `name`', 'Aggiungi `name`'],
            ['La checkbox non arriva in FormData', 'Non spuntata: non viene inviata', 'Usa `formData.has(name)`'],
            ['Di più checkbox arriva solo l’ultima', '`get()` o `Object.fromEntries`', 'Usa `formData.getAll(name)`'],
            ['Il campo vuoto diventa 0', '`Number(\'\')` è `0`', 'Controlla la stringa vuota prima di convertire'],
            ['Checkbox controllata che non cambia', 'Hai usato `value` / `e.target.value`', 'Usa `checked` / `e.target.checked`'],
            ['La pagina si ricarica', 'Manca `event.preventDefault()`', 'Chiamalo come prima riga di `onSubmit`'],
            ['“Annulla” invia il form', '`<button>` senza `type`', '`type="button"`'],
            ['`currentTarget` è `null`', 'Letto dopo un `await`', 'Salvalo in una variabile prima'],
          ]}
        />
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="prossimi-passi" title="Prossimi passi">
        <Prose>
          <ul>
            <li>
              <Link to="/scratch-fetch">Fetch da zero</Link>: come si fa una richiesta, e come si gestiscono loading ed
              errori.
            </li>
            <li>
              <Link to="/scratch-recipe">Ricetta: form → API</Link>: questo form e una fetch POST, insieme, passo per
              passo.
            </li>
            <li>
              <Link to="/form-base">Form con gli hook base</Link>: quando i form sono tanti, come raccogliere questo codice
              in un custom hook.
            </li>
            <li>
              <Link to="/forms-validation">Form e validazione</Link>: React Hook Form, la libreria che fa tutto questo per
              te.
            </li>
          </ul>
        </Prose>
      </Section>
    </Page>
  )
}
