import { Link } from 'react-router'
import { Callout } from '@/docs/Callout'
import { CodeBlock } from '@/docs/CodeBlock'
import { Example } from '@/docs/Example'
import { Page } from '@/docs/Page'
import { Prose, Section } from '@/docs/Section'
import { Step } from '@/docs/Step'
import { Table } from '@/docs/Table'
import { EditPostForm } from './examples/EditPostForm'
import editPostFormSrc from './examples/EditPostForm.tsx?raw'
import { NewPostForm } from './examples/NewPostForm'
import newPostFormSrc from './examples/NewPostForm.tsx?raw'
import { NewPostFormControlled } from './examples/NewPostFormControlled'
import newPostFormControlledSrc from './examples/NewPostFormControlled.tsx?raw'
import newPostFormTestSrc from './examples/__tests__/NewPostForm.test.tsx?raw'

const DIR = 'src/features/scratch-recipe/examples'

export default function ScratchRecipePage() {
  return (
    <Page
      title="Ricetta: form → API"
      lead="Un form che invia i dati a un'API, dall'inizio alla fine e in un solo file: schema dei dati, funzione che chiama l'API, lettura e validazione dei campi, stato di invio, errori del server, risultato. Poi la stessa cosa con useState, e un form di modifica che prima carica i dati."
    >
      {/* ------------------------------------------------------------------ */}
      <Section id="obiettivo" title="Cosa costruiamo">
        <Prose>
          <p>
            Un form &quot;Nuovo post&quot; che fa una <code>POST</code> su JSONPlaceholder. Mette insieme le tre pagine
            precedenti: <Link to="/scratch-form">Form da zero</Link> (FormData), <Link to="/scratch-fetch">Fetch da zero</Link>{' '}
            (POST ed errori) e <Link to="/scratch-types">Tipizzare le risposte</Link> (Zod). Il risultato deve:
          </p>
          <ul>
            <li>non inviare nulla se i campi non sono validi, e dire cosa correggere accanto a ogni campo;</li>
            <li>mostrare che l'invio è in corso, e impedire il doppio invio;</li>
            <li>se il server risponde con un errore, dirlo senza cancellare quello che l'utente ha scritto;</li>
            <li>se va bene, mostrare la risposta e svuotare il form.</li>
          </ul>
          <p>Prima il componente finito da provare, poi la spiegazione, un passo alla volta.</p>
        </Prose>
        <Example title="Nuovo post (FormData + Zod + fetch)" code={newPostFormSrc} file={`${DIR}/NewPostForm.tsx`} plain>
          <NewPostForm />
        </Example>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="passi" title="Passo per passo">
        <Step n={1} title="Descrivi i dati: cosa invii e cosa ricevi">
          <Prose>
            <p>
              Due schemi. <code>NewPostSchema</code> controlla il form <em>prima</em> dell'invio, e converte
              l'autore da stringa (il <code>value</code> di una <code>{'<option>'}</code> è sempre una stringa) a
              numero. <code>PostSchema</code> controlla la risposta <em>dopo</em>. I tipi si ricavano dagli schemi.
            </p>
          </Prose>
          <CodeBlock
            language="ts"
            code={`const NewPostSchema = z.object({
  title: z.string().trim().min(3, 'Almeno 3 caratteri'),
  body: z.string().trim().min(1, 'Scrivi il testo del post'),
  userId: z.string().min(1, 'Scegli un autore').transform(Number),
})
type NewPost = z.infer<typeof NewPostSchema> // userId: number

const PostSchema = z.object({ id: z.number(), title: z.string(), body: z.string(), userId: z.number() })
type Post = z.infer<typeof PostSchema>`}
          />
        </Step>

        <Step n={2} title="Una funzione per la chiamata, fuori dal componente">
          <Prose>
            <p>
              Riceve dati tipizzati, restituisce dati tipizzati e controllati, lancia un errore se qualcosa va storto. Non
              sa nulla di React: si legge e si testa da sola.
            </p>
          </Prose>
          <CodeBlock
            language="ts"
            code={`async function createPost(input: NewPost): Promise<Post> {
  const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!response.ok) throw new Error(\`Il server ha risposto \${response.status}\`)
  return PostSchema.parse(await response.json())
}`}
          />
        </Step>

        <Step n={3} title="Il form in HTML: un name per ogni campo">
          <Prose>
            <p>
              I <code>name</code> devono essere uguali alle chiavi dello schema: <code>Object.fromEntries</code> li usa
              come chiavi. <code>noValidate</code> spegne i fumetti del browser, perché gli errori li mostriamo noi.
            </p>
          </Prose>
          <CodeBlock
            code={`<form onSubmit={handleSubmit} noValidate>
  <label>
    Titolo
    <input name="title" />
  </label>
  <label>
    Testo
    <textarea name="body" rows={3} />
  </label>
  <label>
    Autore
    <select name="userId" defaultValue="">
      <option value="">Scegli…</option>
      <option value="1">Leanne Graham</option>
    </select>
  </label>
  <button type="submit">Pubblica</button>
</form>`}
          />
          <Callout variant="warning" title="Un'option disabled non viene inviata">
            <p>
              Se il segnaposto &quot;Scegli…&quot; è <code>{'<option disabled>'}</code> e resta selezionato, il campo
              non compare per niente nel <code>FormData</code>: arriva <code>undefined</code> invece di{' '}
              <code>&apos;&apos;</code>, e Zod mostra un messaggio generico al posto del tuo. Lascia il segnaposto
              abilitato con <code>value=&quot;&quot;</code>.
            </p>
          </Callout>
        </Step>

        <Step n={4} title="Lo stato: solo quello che il form non sa già">
          <Prose>
            <p>
              I valori dei campi stanno nel DOM, quindi nello stato va solo quello che serve all'interfaccia:
            </p>
          </Prose>
          <CodeBlock
            code={`const [fieldErrors, setFieldErrors] = useState<FieldErrors>({}) // errors next to the fields
const [isSubmitting, setIsSubmitting] = useState(false) // request in progress
const [serverError, setServerError] = useState<string | null>(null) // the request failed
const [created, setCreated] = useState<Post | null>(null) // the answer`}
          />
        </Step>

        <Step n={5} title="handleSubmit: sette righe che contano">
          <CodeBlock
            code={`async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
  event.preventDefault() // a. no page reload
  const form = event.currentTarget // b. save it BEFORE any await
  if (isSubmitting) return // c. no double submit

  // d. read + validate: invalid → errors, and no request
  const result = NewPostSchema.safeParse(Object.fromEntries(new FormData(form)))
  if (!result.success) {
    setFieldErrors(z.flattenError(result.error).fieldErrors)
    return
  }
  setFieldErrors({})

  // e. send
  setIsSubmitting(true)
  setServerError(null)
  try {
    const post = await createPost(result.data) // result.data: NewPost, userId already a number
    setCreated(post) // f. success: show the answer...
    form.reset() // ...and empty the form
  } catch (err) {
    // g. failure: the fields keep their values, the user can retry
    setServerError(err instanceof Error ? err.message : 'Invio non riuscito')
  } finally {
    setIsSubmitting(false) // in both cases
  }
}`}
          />
        </Step>

        <Step n={6} title="Mostra lo stato nel JSX">
          <CodeBlock
            code={`<input name="title" aria-invalid={fieldErrors.title !== undefined} />
{fieldErrors.title && <span className="error">{fieldErrors.title[0]}</span>}

{serverError && <p role="alert">{serverError}</p>}

<button type="submit" disabled={isSubmitting}>
  {isSubmitting ? 'Pubblicazione…' : 'Pubblica'}
</button>

{created && <pre>{JSON.stringify(created, null, 2)}</pre>}`}
          />
          <Prose>
            <p>
              <code>aria-invalid</code> segnala il campo sbagliato agli screen reader (e qui gli dà il bordo rosso);{' '}
              <code>role=&quot;alert&quot;</code> fa leggere subito il messaggio d'errore.
            </p>
          </Prose>
        </Step>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="controllato" title="La stessa ricetta con useState">
        <Prose>
          <p>
            Schemi e <code>createPost</code> non cambiano. Cambia dove stanno i valori: nello stato, aggiornati a ogni
            tasto. In cambio puoi <strong>reagire mentre l'utente scrive</strong>: qui un contatore di caratteri,
            un'anteprima e gli errori che spariscono appena il campo diventa valido. La validazione è{' '}
            <strong>derivata</strong>: <code>safeParse(values)</code> gira a ogni render, e lo stato{' '}
            <code>submitted</code> decide solo se mostrare gli errori.
          </p>
        </Prose>
        <Example title="Nuovo post (useState + Zod + fetch)" code={newPostFormControlledSrc} file={`${DIR}/NewPostFormControlled.tsx`} plain>
          <NewPostFormControlled />
        </Example>
        <Table
          head={['', 'FormData', 'useState']}
          rows={[
            ['Valori', 'Nel DOM, letti all’invio con `Object.fromEntries(new FormData(form))`', 'In `values`, aggiornati da `handleChange`'],
            ['Tipo dei valori del form', 'Non serve', '`z.input<typeof NewPostSchema>` (le stringhe prima della conversione)'],
            ['Quando si valida', 'All’invio', 'A ogni render (derivato), mostrato dopo il primo invio'],
            ['Reset', '`form.reset()`', '`setValues(initialValues)`'],
            ['In più', '—', 'Contatore, anteprima, errori che si aggiornano mentre scrivi'],
          ]}
        />
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="modifica" title="Un form di modifica: GET, poi PATCH">
        <Prose>
          <p>Per modificare un dato che esiste già, il form deve partire dai valori attuali:</p>
          <ol>
            <li>
              al montaggio, una <code>GET</code> in <code>useEffect</code> carica il post;
            </li>
            <li>
              il form viene renderizzato <strong>solo quando i dati sono arrivati</strong>, con i valori in{' '}
              <code>defaultValue</code>. <code>defaultValue</code> viene letto solo al primo render del campo: se il
              form comparisse prima, vuoto, l'arrivo dei dati non lo riempirebbe;
            </li>
            <li>
              all'invio, una <code>PATCH</code> con i soli campi del form. La risposta del server diventa il nuovo{' '}
              <code>post</code>;
            </li>
            <li>
              <code>{'<button type="reset">'}</code> riporta i campi ai <code>defaultValue</code> senza una riga di
              JavaScript.
            </li>
          </ol>
        </Prose>
        <Example title="Modifica post (GET + defaultValue + PATCH)" code={editPostFormSrc} file={`${DIR}/EditPostForm.tsx`} plain>
          <EditPostForm />
        </Example>
        <Callout variant="tip" title="key per ripartire da zero">
          <p>
            Se lo stesso componente può modificare post diversi (ad esempio da una lista), metti{' '}
            <code>key={'{post.id}'}</code> sul form: quando cambia l'id, React crea un form nuovo e legge i nuovi{' '}
            <code>defaultValue</code>. Senza <code>key</code> resterebbero i valori del post precedente.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="test" title="Testarlo">
        <Prose>
          <p>
            Il test usa il form come un utente: trova i campi dall'etichetta, scrive, clicca. Al posto della rete c'è un{' '}
            <code>fetch</code> finto (<code>vi.stubGlobal</code>) che restituisce una <code>Response</code> vera, quindi il
            componente esegue esattamente lo stesso codice che esegue nel browser.
          </p>
        </Prose>
        <CodeBlock code={newPostFormTestSrc} filename={`${DIR}/__tests__/NewPostForm.test.tsx`} />
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="checklist" title="Checklist">
        <Table
          head={['', 'Fatto con']}
          rows={[
            ['La pagina non si ricarica', '`event.preventDefault()`'],
            ['Il form è disponibile dopo l’`await`', '`const form = event.currentTarget` prima'],
            ['Ogni campo ha un `name` uguale alla chiave dello schema', '`<input name="title">`'],
            ['I dati sono validati e convertiti prima dell’invio', '`NewPostSchema.safeParse(...)`'],
            ['Gli errori sono accanto ai campi', '`z.flattenError(error).fieldErrors`'],
            ['Nessun doppio invio', '`isSubmitting` + `disabled`'],
            ['Il body è JSON', '`JSON.stringify` + `Content-Type`'],
            ['Gli status d’errore sono errori', '`if (!response.ok) throw`'],
            ['La risposta è controllata', '`PostSchema.parse(...)`'],
            ['In caso di errore il form non si svuota', '`form.reset()` solo nel ramo di successo'],
            ['Lo stato di invio torna sempre a `false`', '`finally`'],
          ]}
        />
        <Prose>
          <p>
            Quando di form così ne hai tanti, lo stesso codice si può raccogliere in un custom hook (
            <Link to="/form-base#use-simple-form">Form con gli hook base</Link>) o affidare a una libreria (
            <Link to="/forms-validation">React Hook Form</Link>); la gestione delle richieste, a{' '}
            <Link to="/data-fetching">TanStack Query</Link> con <code>useMutation</code>. Adesso sai cosa fanno al posto
            tuo.
          </p>
        </Prose>
      </Section>
    </Page>
  )
}
