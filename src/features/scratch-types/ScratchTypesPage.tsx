import { Link } from 'react-router'
import { Callout } from '@/docs/Callout'
import { CodeBlock, CodeCompare } from '@/docs/CodeBlock'
import { Example } from '@/docs/Example'
import { Page } from '@/docs/Page'
import { Prose, Section } from '@/docs/Section'
import { Table } from '@/docs/Table'
import { ConvertManual } from './examples/ConvertManual'
import convertManualSrc from './examples/ConvertManual.tsx?raw'
import { ConvertZod } from './examples/ConvertZod'
import convertZodSrc from './examples/ConvertZod.tsx?raw'
import { FetchJsonDemo } from './examples/FetchJsonDemo'
import fetchJsonDemoSrc from './examples/FetchJsonDemo.tsx?raw'
import fetchJsonSrc from './examples/fetchJson.ts?raw'
import { TypedAnnotation } from './examples/TypedAnnotation'
import typedAnnotationSrc from './examples/TypedAnnotation.tsx?raw'
import { TypedRequest } from './examples/TypedRequest'
import typedRequestSrc from './examples/TypedRequest.tsx?raw'
import { TypeGuard } from './examples/TypeGuard'
import typeGuardSrc from './examples/TypeGuard.tsx?raw'
import { TypeLies } from './examples/TypeLies'
import typeLiesSrc from './examples/TypeLies.tsx?raw'
import { ZodArray } from './examples/ZodArray'
import zodArraySrc from './examples/ZodArray.tsx?raw'
import { ZodOptionalNullable } from './examples/ZodOptionalNullable'
import zodOptionalNullableSrc from './examples/ZodOptionalNullable.tsx?raw'
import { ZodPaginated } from './examples/ZodPaginated'
import zodPaginatedSrc from './examples/ZodPaginated.tsx?raw'
import { ZodUnion } from './examples/ZodUnion'
import zodUnionSrc from './examples/ZodUnion.tsx?raw'
import { ZodUser } from './examples/ZodUser'
import zodUserSrc from './examples/ZodUser.tsx?raw'

const DIR = 'src/features/scratch-types/examples'

export default function ScratchTypesPage() {
  return (
    <Page
      title="Tipizzare le risposte"
      lead="response.json() restituisce any: come trasformarlo in dati tipizzati, controllati e convertiti. Tre livelli (annotazione, type guard, Zod), le forme tipiche delle risposte, le conversioni dal formato dell'API a quello dell'app, i tipi di quello che invii e degli errori."
    >
      {/* ------------------------------------------------------------------ */}
      <Section id="problema" title="Il punto di partenza: any">
        <Prose>
          <p>
            Il JSON arriva dalla rete come testo. TypeScript non può sapere cosa contiene, quindi{' '}
            <code>response.json()</code> restituisce <code>Promise&lt;any&gt;</code>. Con <code>any</code> il controllo
            dei tipi è <strong>spento</strong>: puoi scrivere qualsiasi cosa e non vedi errori né suggerimenti. Peggio
            ancora, <code>any</code> &quot;contagia&quot; tutto quello che tocca.
          </p>
        </Prose>
        <CodeBlock
          language="ts"
          code={`const data = await response.json() // any

data.nmae // no error (typo)
data.name.toFixed(2) // no error (name is a string: crashes at runtime)
const city = data.address.city // city is any too: the problem spreads
setUser(data) // accepted whatever the state type is`}
        />
        <Prose>
          <p>Per uscire da <code>any</code> ci sono tre livelli, dal più veloce al più sicuro:</p>
        </Prose>
        <Table
          head={['Livello', 'Come', 'Controllo a runtime', 'Quando']}
          rows={[
            ['1. Annotazione', '`const user: User = await response.json()`', 'Nessuno: ti fidi dell’API', 'API tua, stabile; prototipi'],
            ['2. `unknown` + type guard', '`if (isUser(data)) ...`', 'Sì, scritto a mano', 'Pochi campi, nessuna libreria'],
            ['3. Schema Zod', '`UserSchema.parse(data)`', 'Sì, completo e con messaggi', 'Il default consigliato: API esterne, dati da convertire'],
          ]}
        />
        <Callout variant="note" title="Perché gli esempi partono da un pulsante">
          <p>
            Per restare sui tipi, in questa pagina le richieste partono da un click. In un componente che carica i dati
            appena compare le metteresti in un <code>useEffect</code> con <code>AbortController</code>, come in{' '}
            <Link to="/scratch-fetch#use-effect">Fetch da zero</Link>: la parte sui tipi non cambia.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="annotazione" title="Livello 1: dichiarare il tipo">
        <Prose>
          <p>
            Scrivi un <code>type</code> che descrive il JSON e lo assegni al risultato di <code>json()</code>. Da quel
            momento hai autocompletamento ed errori su ogni campo. Basta descrivere i campi che usi: quelli in più ci sono
            ancora a runtime, ma TypeScript non li vede.
          </p>
        </Prose>
        <Example title="Un tipo per la risposta" code={typedAnnotationSrc} file={`${DIR}/TypedAnnotation.tsx`} plain>
          <TypedAnnotation />
        </Example>
        <Prose>
          <p>Tre modi di scriverlo, tutti equivalenti, e tutti senza alcun controllo:</p>
        </Prose>
        <CodeBlock
          language="ts"
          code={`const user: User = await response.json() // annotation (the most common)
const user = (await response.json()) as User // cast with as
const user = await (response.json() as Promise<User>) // cast on the promise`}
        />
        <Prose>
          <h3>Il tipo è una promessa, non un controllo</h3>
          <p>
            I tipi TypeScript spariscono quando il codice viene compilato: nel browser non esistono. Assegnare{' '}
            <code>any</code> a <code>User</code> vuol dire &quot;fidati, è un User&quot;. Se l'API cambia, il codice
            compila lo stesso e si rompe a runtime, spesso lontano dalla fetch. Prova con un JSON in cui il backend ha
            cambiato formato: <code>id</code> stringa, <code>mail</code> al posto di <code>email</code>, niente{' '}
            <code>address</code>.
          </p>
        </Prose>
        <Example title="Il tipo dice User, i dati no" code={typeLiesSrc} file={`${DIR}/TypeLies.tsx`} plain>
          <TypeLies />
        </Example>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="type-guard" title="Livello 2: unknown e type guard">
        <Prose>
          <p>
            <code>unknown</code> è l'opposto di <code>any</code>: dice &quot;non so cosa sia&quot;, e TypeScript non ti
            lascia usarlo finché non lo controlli. Assegna il risultato di <code>json()</code> a una variabile{' '}
            <code>unknown</code>, poi controllalo con un <strong>type guard</strong>: una funzione che restituisce{' '}
            <code>boolean</code> e ha come tipo di ritorno <code>value is User</code>. Dove restituisce{' '}
            <code>true</code>, TypeScript tratta il valore come <code>User</code>.
          </p>
        </Prose>
        <Example title="unknown + isUser()" code={typeGuardSrc} file={`${DIR}/TypeGuard.tsx`} plain>
          <TypeGuard />
        </Example>
        <Table
          head={['Controllo', 'Cosa sa TypeScript dopo']}
          rows={[
            ['`typeof x === "string"`', '`x` è `string` (anche `number`, `boolean`, `object`, `undefined`)'],
            ['`typeof x === "object" && x !== null`', '`x` è un oggetto (`typeof null` è `"object"`!)'],
            ['`"name" in x`', '`x` ha la proprietà `name` (di tipo `unknown`)'],
            ['`Array.isArray(x)`', '`x` è un array (`any[]`)'],
            ['`x instanceof Date`', '`x` è un `Date`'],
            ['`isUser(x)`', '`x` è `User`, se la funzione ha tipo di ritorno `x is User`'],
          ]}
        />
        <Callout variant="warning" title="Funziona, ma non scala">
          <p>
            Il type guard controlla davvero, ma sono sei righe per quattro campi, gli errori dicono solo &quot;forma non
            prevista&quot; e il tipo è scritto due volte (nel <code>type</code> e nei controlli): se ne aggiorni uno e
            dimentichi l'altro, TypeScript non se ne accorge. È proprio il problema che risolve Zod.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="zod" title="Livello 3: uno schema Zod">
        <Prose>
          <p>
            Con Zod scrivi la forma dei dati <strong>una volta</strong>, come schema. Dallo schema ottieni:
          </p>
          <ul>
            <li>
              il <strong>controllo a runtime</strong>: <code>schema.parse(dati)</code> o{' '}
              <code>schema.safeParse(dati)</code>;
            </li>
            <li>
              il <strong>tipo TypeScript</strong>: <code>z.infer&lt;typeof schema&gt;</code>, sempre allineato al
              controllo;
            </li>
            <li>
              <strong>messaggi chiari</strong> su cosa non va e dove;
            </li>
            <li>
              solo i campi dichiarati: quelli in più vengono <strong>scartati</strong>.
            </li>
          </ul>
        </Prose>
        <CodeBlock language="bash" code="npm install zod" />
        <Example title="Schema, z.infer e safeParse" code={zodUserSrc} file={`${DIR}/ZodUser.tsx`} plain>
          <ZodUser />
        </Example>
        <Table
          head={['', '`parse(dati)`', '`safeParse(dati)`']}
          rows={[
            ['Dati validi', 'Restituisce i dati tipizzati', '`{ success: true, data }`'],
            ['Dati non validi', 'Lancia uno `ZodError`', '`{ success: false, error }`'],
            ['Si usa', 'Dentro un `try`, insieme agli altri errori della fetch', 'Quando vuoi gestire l’errore di forma a parte'],
          ]}
        />
        <Table
          head={['JSON', 'Schema Zod', 'Tipo TypeScript']}
          rows={[
            ['`"Ada"`', '`z.string()`', '`string`'],
            ['`42`, `4.5`', '`z.number()` (`.int()` per gli interi)', '`number`'],
            ['`true`', '`z.boolean()`', '`boolean`'],
            ['`"ada@x.it"`', '`z.email()` (anche `z.url()`, `z.uuid()`)', '`string`'],
            ['`"2026-11-28T09:15:00Z"`', '`z.iso.datetime()`', '`string` (vedi le conversioni)'],
            ['`"shipped"`', '`z.enum(["pending", "shipped"])`', '`"pending" | "shipped"`'],
            ['`"ok"` e basta', '`z.literal("ok")`', '`"ok"`'],
            ['`{ ... }`', '`z.object({ ... })`', '`{ ... }`'],
            ['`[ ... ]`', '`z.array(schema)`', '`T[]`'],
            ['`null` ammesso', '`.nullable()`', '`T | null`'],
            ['campo che può mancare', '`.optional()`', '`T | undefined` (chiave con `?`)'],
            ['entrambi', '`.nullish()`', '`T | null | undefined`'],
            ['valore se manca', '`.default(valore)`', '`T`'],
          ]}
        />
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="forme" title="Le forme tipiche delle risposte">
        <Prose>
          <p>
            Gli esempi che seguono, tranne il primo, leggono file JSON statici di questo progetto (<code>public/api/</code>
            ). Hanno le forme che JSONPlaceholder non ha: campi <code>null</code>, paginazione, unioni, date, snake_case.
          </p>
          <h3>Una lista</h3>
          <p>
            Lo schema descrive <strong>un</strong> elemento; <code>z.array(schema)</code> descrive la lista. Lo stato
            parte da un array vuoto invece che da <code>null</code>, così <code>.map</code> funziona subito.
          </p>
        </Prose>
        <Example title="z.array" code={zodArraySrc} file={`${DIR}/ZodArray.tsx`} plain>
          <ZodArray />
        </Example>

        <Prose>
          <h3>Oggetti annidati, campi null e campi mancanti</h3>
          <p>
            <code>null</code> e &quot;campo mancante&quot; sono due cose diverse, e anche nel JSX si gestiscono in modo
            diverso. Nell'esempio, <code>discount</code> c'è sempre ma può essere <code>null</code>; <code>tags</code> a
            volte non c'è proprio; <code>seller</code> è un oggetto con un suo schema.
          </p>
        </Prose>
        <Example title="nullable, optional, oggetti annidati" code={zodOptionalNullableSrc} file={`${DIR}/ZodOptionalNullable.tsx`} plain>
          <ZodOptionalNullable />
        </Example>
        <Table
          head={['Operatore', 'Esempio', 'Significato']}
          rows={[
            ['`?.`', '`product.tags?.length`', 'Se `tags` è `null`/`undefined` si ferma e dà `undefined`, invece di lanciare un errore'],
            ['`??`', '`rating ?? "n.d."`', 'Usa il valore a destra solo se a sinistra c’è `null` o `undefined` (non con `0` o `""`)'],
            ['`||`', '`name || "anonimo"`', 'Usa il valore a destra con qualsiasi valore falsy: `0`, `""`, `false`, `null`, `undefined`'],
            ['`!== null`', '`discount !== null ? ... : ...`', 'Controllo esplicito: `if (discount)` scarterebbe anche lo sconto `0`'],
          ]}
        />

        <Prose>
          <h3>Liste paginate: la busta e i generici</h3>
          <p>
            Molte API restituiscono le liste dentro una &quot;busta&quot; sempre uguale (<code>items</code>,{' '}
            <code>page</code>, <code>total_pages</code>...), in cui cambia solo il tipo degli elementi. Invece di
            riscriverla per ogni risorsa, scrivi una funzione che riceve lo schema dell'elemento e restituisce lo schema
            della pagina. Il parametro <code>&lt;Item extends z.ZodType&gt;</code> è un <strong>generico</strong>:
            &quot;un qualsiasi schema Zod, lo decide chi chiama la funzione&quot;.
          </p>
        </Prose>
        <Example title="Busta di paginazione generica" code={zodPaginatedSrc} file={`${DIR}/ZodPaginated.tsx`} plain>
          <ZodPaginated />
        </Example>
        <Prose>
          <p>Lo stesso concetto con TypeScript puro, senza Zod e senza controllo a runtime:</p>
        </Prose>
        <CodeBlock
          language="ts"
          code={`// T is a type parameter: a "hole" filled when you use the type
type Page<T> = {
  items: T[]
  page: number
  total_pages: number
  total_items: number
}

const data: Page<Product> = await response.json()
const data: Page<User> = await response.json() // same envelope, other items`}
        />

        <Prose>
          <h3>Risposte con forme diverse: unioni discriminate</h3>
          <p>
            Alcune API rispondono con forme diverse a seconda dell'esito, distinte da un campo comune (qui{' '}
            <code>status</code>). <code>z.discriminatedUnion</code> sceglie lo schema giusto guardando quel campo; nel
            JSX, controllando <code>status</code>, TypeScript sa quali altri campi esistono.
          </p>
        </Prose>
        <Example title="z.discriminatedUnion + z.enum" code={zodUnionSrc} file={`${DIR}/ZodUnion.tsx`} plain>
          <ZodUnion />
        </Example>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="convertire" title="Convertire: dal formato dell'API a quello dell'app">
        <Prose>
          <p>
            Spesso il formato dell'API non è quello comodo nell'app: chiavi in <code>snake_case</code>, date come
            stringhe (JSON non ha un tipo data), numeri come stringhe per non perdere decimali, codici da tradurre in
            etichette. La regola:
          </p>
          <ol>
            <li>
              due tipi distinti: il <strong>DTO</strong> (Data Transfer Object, il formato dell'API) e il{' '}
              <strong>modello</strong> (il formato dell'app);
            </li>
            <li>
              una funzione che converte, chiamata <strong>subito dopo la fetch</strong>;
            </li>
            <li>il resto dell'app usa solo il modello e non sa nulla del formato dell'API.</li>
          </ol>
          <p>
            Se domani l'API rinomina un campo, cambi solo la conversione. Il JSON di partenza è questo:
          </p>
        </Prose>
        <CodeBlock
          language="json"
          filename="public/api/orders.json (un elemento)"
          code={`{
  "order_id": 1001,
  "customer_name": "Ada Lovelace",
  "created_at": "2026-11-28T09:15:00Z",
  "shipped_at": "2026-11-29T16:40:00Z",
  "total_amount": "49.90",
  "status": "shipped"
}`}
        />
        <Prose>
          <h3>A mano: due tipi e una funzione</h3>
        </Prose>
        <Example title="OrderDto → toOrder() → Order" code={convertManualSrc} file={`${DIR}/ConvertManual.tsx`} plain>
          <ConvertManual />
        </Example>
        <Prose>
          <h3>Con Zod: validare e convertire in un passo</h3>
          <p>
            <code>.transform(fn)</code> si applica dopo la validazione: riceve i dati già controllati e restituisce quello
            che vuoi. Uno schema con trasformazioni ha due tipi: <code>z.input</code> (cosa entra, il DTO) e{' '}
            <code>z.output</code> (cosa esce, il modello). <code>z.infer</code> è lo stesso di <code>z.output</code>.
          </p>
        </Prose>
        <Example title="z.object(...).transform(...)" code={convertZodSrc} file={`${DIR}/ConvertZod.tsx`} plain>
          <ConvertZod />
        </Example>
        <Table
          head={['Conversione', 'A mano', 'Zod, su un singolo campo']}
          rows={[
            ['Stringa ISO → `Date`', '`new Date(dto.created_at)`', '`z.iso.datetime().transform((s) => new Date(s))`'],
            ['Stringa → numero', '`Number(dto.total)`', '`z.string().transform(Number)`, oppure `z.coerce.number()`'],
            ['`null` → valore di default', '`dto.tags ?? []`', '`z.array(z.string()).nullable().transform((t) => t ?? [])`'],
            ['Campo mancante → default', '`dto.tags ?? []`', '`z.array(z.string()).default([])`'],
            ['Codice → etichetta', '`labels[dto.status]`', '`z.enum([...]).transform((s) => labels[s])`'],
            ['Rinominare le chiavi', 'Nuovo oggetto nella funzione', '`.transform()` sull’intero `z.object`'],
          ]}
        />
        <Callout variant="danger" title="Date nello stato e JSON.stringify">
          <p>
            Un <code>Date</code> non sopravvive a <code>JSON.stringify</code>: diventa di nuovo una stringa. Se salvi il
            modello in <code>localStorage</code> o lo rimandi al server, devi riconvertire (<code>date.toISOString()</code>
            ). È un'altra ragione per avere due tipi e convertire solo ai bordi.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="richieste" title="Tipizzare quello che invii">
        <Prose>
          <p>
            Il corpo di una POST o di una PATCH non è la risorsa intera: manca l'<code>id</code>, che crea il server, e in
            una PATCH mandi solo i campi che cambiano. Questi tipi si <strong>ricavano</strong> da quello della risorsa con
            gli utility type di TypeScript, così restano allineati da soli:
          </p>
        </Prose>
        <Table
          head={['Utility type', 'Risultato', 'Per']}
          rows={[
            ['`Omit<Post, "id">`', 'Tutti i campi tranne `id`', 'Body della POST'],
            ['`Partial<T>`', 'Tutti i campi diventano opzionali', 'Body della PATCH (`Partial<Omit<Post, "id">>`)'],
            ['`Pick<Post, "title" | "body">`', 'Solo i campi elencati', 'Un form che modifica solo alcuni campi'],
            ['`Required<T>`', 'Tutti i campi diventano obbligatori', 'L’opposto di `Partial`'],
            ['`Post["status"]`', 'Il tipo di un campo', 'Riusare il tipo di un campo altrove'],
          ]}
        />
        <Example title="Input tipizzato, output controllato" code={typedRequestSrc} file={`${DIR}/TypedRequest.tsx`} plain>
          <TypedRequest />
        </Example>
        <Prose>
          <p>
            Lo stesso vale per gli schemi: <code>PostSchema.omit({'{ id: true }'})</code>,{' '}
            <code>PostSchema.partial()</code> e <code>PostSchema.pick({'{ title: true }'})</code> creano nuovi schemi da
            quello di partenza, utili per validare un form prima di inviarlo.
          </p>
        </Prose>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="errori" title="Tipizzare gli errori">
        <Prose>
          <p>
            Nel <code>catch</code> la variabile è <code>unknown</code>: si può lanciare qualsiasi cosa. E molte API, in
            caso di errore, restituiscono un corpo JSON con dettagli utili (<code>{'{ message, errors }'}</code>) che vale
            la pena mostrare. Entrambe le cose si gestiscono con gli stessi strumenti visti sopra:
          </p>
        </Prose>
        <CodeBlock
          language="ts"
          code={`// 1. The error body of the API, described with a schema
const ApiErrorSchema = z.object({
  message: z.string(),
  errors: z.record(z.string(), z.array(z.string())).optional(), // { email: ['Già in uso'] }
})

// 2. An error class that carries status and details
class ApiError extends Error {
  status: number
  fieldErrors: Record<string, string[]>

  constructor(status: number, message: string, fieldErrors: Record<string, string[]> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

// 3. When !response.ok, read the body (if it is the expected shape) before throwing
if (!response.ok) {
  const body = ApiErrorSchema.safeParse(await response.json().catch(() => null))
  throw body.success
    ? new ApiError(response.status, body.data.message, body.data.errors)
    : new ApiError(response.status, \`Errore HTTP \${response.status}\`)
}

// 4. In the catch: narrow unknown step by step
catch (err) {
  if (err instanceof ApiError && err.status === 422) setFieldErrors(err.fieldErrors)
  else if (err instanceof Error) setError(err.message)
  else setError('Errore sconosciuto')
}`}
        />
        <Callout variant="note" title="ZodError è un Error">
          <p>
            Se usi <code>parse</code> e la risposta ha la forma sbagliata, arriva nel <code>catch</code> uno{' '}
            <code>ZodError</code>, che è una sottoclasse di <code>Error</code>: <code>err instanceof Error</code> lo
            prende. Per distinguerlo usa <code>err instanceof z.ZodError</code> e, per un messaggio leggibile,{' '}
            <code>z.prettifyError(err)</code>.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="tutto-insieme" title="Tutto in una funzione">
        <Prose>
          <p>
            Quando hai capito i passaggi, puoi scriverli una volta sola in una funzione generica: riceve l'URL e lo schema,
            e restituisce il tipo prodotto dallo schema. Sono le righe di questa pagina, con un nome. La scrivi tu, nel
            tuo progetto:
          </p>
        </Prose>
        <CodeBlock code={fetchJsonSrc} language="ts" filename={`${DIR}/fetchJson.ts`} />
        <Example title="Una funzione per chiamata: URL + schema" code={fetchJsonDemoSrc} file={`${DIR}/FetchJsonDemo.tsx`} plain>
          <FetchJsonDemo />
        </Example>
        <CodeCompare
          bad={`// The generic only on the return type: a cast in disguise
async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url)
  return response.json() // any → T, nothing checked
}
const user = await fetchJson<User>(url)`}
          good={`// The type comes from the schema that checks the data
async function fetchJson<S extends z.ZodType>(
  url: string,
  schema: S,
): Promise<z.output<S>> {
  const response = await fetch(url)
  return schema.parse(await response.json())
}
const user = await fetchJson(url, UserSchema)`}
        />
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="riepilogo" title="Riepilogo">
        <Table
          head={['Ti serve', 'Scrivi']}
          rows={[
            ['Un tipo veloce, senza controlli', '`const data: User = await response.json()`'],
            ['Un valore da controllare prima di usarlo', '`const data: unknown = await response.json()`'],
            ['Un controllo a mano', '`function isUser(x: unknown): x is User`'],
            ['Schema + tipo + controllo', '`const S = z.object({...})`, `type T = z.infer<typeof S>`, `S.parse(data)`'],
            ['Una lista', '`z.array(S)` → `T[]`'],
            ['Campi `null` / mancanti', '`.nullable()` / `.optional()`, poi `!== null`, `?.`, `??` nel JSX'],
            ['Forme diverse', '`z.discriminatedUnion("status", [...])`, poi `if (x.status === ...)`'],
            ['Busta generica', '`function pageSchema<I extends z.ZodType>(item: I)` o `type Page<T>`'],
            ['Convertire', '`DTO → toModel(dto)`, oppure `.transform()` con `z.input` / `z.output`'],
            ['Il body di una richiesta', '`Omit<T, "id">`, `Partial<...>`, `Pick<...>`'],
            ['Errori', '`catch (err: unknown)` → `instanceof`, schema per il corpo di errore'],
          ]}
        />
        <Prose>
          <p>
            Per mettere insieme form, fetch e tipi: <Link to="/scratch-recipe">Ricetta: form → API</Link>.
          </p>
        </Prose>
      </Section>
    </Page>
  )
}
