import { Callout } from '@/docs/Callout'
import { CodeBlock, CodeCompare } from '@/docs/CodeBlock'
import { Example } from '@/docs/Example'
import { Page } from '@/docs/Page'
import { Prose, Section } from '@/docs/Section'
import { Step } from '@/docs/Step'
import { Table } from '@/docs/Table'
import { CallbackProp } from './examples/CallbackProp'
import callbackPropSrc from './examples/CallbackProp.tsx?raw'
import { ChildrenProp } from './examples/ChildrenProp'
import childrenPropSrc from './examples/ChildrenProp.tsx?raw'
import { FirstComponent } from './examples/FirstComponent'
import firstComponentSrc from './examples/FirstComponent.tsx?raw'
import { LiftingState } from './examples/LiftingState'
import liftingStateSrc from './examples/LiftingState.tsx?raw'
import { NestedDefinition } from './examples/NestedDefinition'
import nestedDefinitionSrc from './examples/NestedDefinition.tsx?raw'
import { PassThroughProps } from './examples/PassThroughProps'
import passThroughPropsSrc from './examples/PassThroughProps.tsx?raw'
import { PropToState } from './examples/PropToState'
import propToStateSrc from './examples/PropToState.tsx?raw'
import { TypedProps } from './examples/TypedProps'
import typedPropsSrc from './examples/TypedProps.tsx?raw'

const DIR = 'src/features/scratch-props/examples'

export default function ScratchPropsPage() {
  return (
    <Page
      title="Componenti e props"
      lead="Cos'è un componente, come gli passi i dati, come li tipizzi, children, come un figlio avvisa il padre, dove mettere lo stato quando lo usano in due. Più tre trappole: lo stato iniziale preso da una prop, i componenti definiti dentro altri componenti, le props passate a un elemento HTML."
    >
      {/* ------------------------------------------------------------------ */}
      <Section id="componente" title="Un componente è una funzione">
        <Prose>
          <p>
            Un componente è una funzione JavaScript che restituisce JSX. Ogni volta che scrivi{' '}
            <code>{'<Greeting />'}</code> React chiama la funzione e mette sullo schermo quello che restituisce. Le{' '}
            <strong>props</strong> sono i suoi argomenti: React raccoglie gli attributi scritti nel tag in un unico
            oggetto e lo passa come primo parametro.
          </p>
        </Prose>
        <Example title="Componenti con e senza props" code={firstComponentSrc} file={`${DIR}/FirstComponent.tsx`} plain>
          <FirstComponent />
        </Example>
        <Table
          head={['Regola', 'Perché']}
          rows={[
            ['Il nome inizia con la maiuscola', '`<card>` è un tag HTML, `<Card>` è un componente: React li distingue così'],
            ['Restituisce un solo elemento radice', 'Più elementi vanno avvolti in un `<div>` o in un frammento `<>...</>`'],
            ['Le props si leggono, non si modificano', 'Appartengono al padre: per cambiarle il figlio chiede al padre (sezione "Figlio → padre")'],
            ['È una funzione pura durante il render', 'Stesse props e stesso stato → stesso JSX. Fetch e timer vanno in gestori o effetti'],
          ]}
        />
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="tipizzare" title="Tipizzare le props">
        <Step n={1} title="Scrivi il tipo dell'oggetto props">
          <CodeBlock
            language="ts"
            code={`type ProductCardProps = {
  name: string
  price: number
  currency?: 'EUR' | 'USD' // optional
  onSale?: boolean
}`}
          />
        </Step>
        <Step n={2} title="Usalo sul parametro, con la destrutturazione e i valori predefiniti">
          <CodeBlock code={`function ProductCard({ name, price, currency = 'EUR', onSale = false }: ProductCardProps) {`} />
        </Step>
        <Step n={3} title="Passa le props: stringhe tra virgolette, il resto tra graffe">
          <CodeBlock code={`<ProductCard name="Mouse" price={19} onSale />`} />
        </Step>
        <Example title="Props obbligatorie, opzionali e con valore predefinito" code={typedPropsSrc} file={`${DIR}/TypedProps.tsx`} plain>
          <TypedProps />
        </Example>
        <Table
          head={['Nel tipo', 'Nel tag', 'Valore ricevuto']}
          rows={[
            ['`name: string`', '`name="Mouse"`', '`"Mouse"`'],
            ['`price: number`', '`price={19}` (non `price="19"`, che è una stringa)', '`19`'],
            ['`onSale?: boolean`', '`onSale`', '`true`'],
            ['`onSale?: boolean`', 'non scritta', '`undefined`, o il valore predefinito se c’è'],
            ['`tags?: string[]`', '`tags={[\'a\', \'b\']}`', '`[\'a\', \'b\']`'],
            ['`onSelect: (id: number) => void`', '`onSelect={handleSelect}`', 'la funzione'],
          ]}
        />
        <Callout variant="note" title="type o interface?">
          <p>
            Per le props vanno bene entrambi. In questo progetto si usa <code>type</code>, che permette anche unioni (
            <code>{"'EUR' | 'USD'"}</code>) e intersezioni (<code>A &amp; B</code>). Il nome di solito è{' '}
            <code>NomeComponenteProps</code>. Per un componente piccolo usato in un solo file si può scrivere il tipo
            direttamente: <code>{'function Goodbye({ name }: { name: string })'}</code>.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="children" title="children: il contenuto tra i tag">
        <Prose>
          <p>
            Tutto quello che scrivi <strong>tra</strong> <code>{'<Panel>'}</code> e <code>{'</Panel>'}</code> arriva
            nella prop <code>children</code>. Il tipo è <code>ReactNode</code>: testo, numeri, elementi, altri
            componenti, array, <code>null</code>. Serve per i componenti "contenitore" (card, pannelli, modali, layout)
            che decidono la cornice ma non il contenuto.
          </p>
        </Prose>
        <Example title="Un contenitore che accetta qualsiasi contenuto" code={childrenPropSrc} file={`${DIR}/ChildrenProp.tsx`} plain>
          <ChildrenProp />
        </Example>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="figlio-padre" title="Figlio → padre: passare una funzione">
        <Prose>
          <p>
            I dati scendono: il padre passa le props al figlio. Il figlio non può modificare lo stato del padre (non lo
            vede nemmeno). Per avvisarlo che è successo qualcosa, il padre gli passa una <strong>funzione</strong>, e
            il figlio la chiama con i dati che servono.
          </p>
        </Prose>
        <Step n={1} title="Nel tipo del figlio, una prop che è una funzione">
          <CodeBlock language="ts" code={`type ColorPickerProps = {
  selected: string
  onSelect: (color: string) => void // "on" + event
}`} />
        </Step>
        <Step n={2} title="Il figlio la chiama quando succede qualcosa">
          <CodeBlock code={`<button onClick={() => onSelect(color)}>{color}</button>`} />
        </Step>
        <Step n={3} title="Il padre decide cosa fare">
          <CodeBlock code={`function handleSelect(newColor: string) { // "handle" + event
  setColor(newColor)
}

<ColorPicker selected={color} onSelect={handleSelect} />`} />
        </Step>
        <Example title="Il figlio sceglie, il padre aggiorna lo stato" code={callbackPropSrc} file={`${DIR}/CallbackProp.tsx`} plain>
          <CallbackProp />
        </Example>
        <CodeCompare
          bad={`// Calls the function DURING the render,
// not on click (and loops if it sets state)
<button onClick={onSelect(color)}>`}
          good={`// Passes a function that will run on click
<button onClick={() => onSelect(color)}>`}
        />
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="sollevare-stato" title="Sollevare lo stato">
        <Prose>
          <p>
            Due componenti fratelli non si vedono: lo stato di uno è invisibile all'altro. Quando entrambi hanno
            bisogno dello stesso dato (il testo della ricerca serve al campo e alla lista), lo stato si sposta{' '}
            <strong>nel padre comune più vicino</strong>, e scende ai figli come prop:
          </p>
          <ol>
            <li>
              togli lo <code>useState</code> dal figlio;
            </li>
            <li>
              al suo posto il figlio riceve <code>value</code> e <code>onChange</code> come props;
            </li>
            <li>
              lo <code>useState</code> va nel padre, che passa <code>value={'{query}'}</code> al campo e{' '}
              <code>query={'{query}'}</code> alla lista.
            </li>
          </ol>
        </Prose>
        <Example title="La ricerca: stato nel figlio contro stato nel padre" code={liftingStateSrc} file={`${DIR}/LiftingState.tsx`} plain>
          <LiftingState />
        </Example>
        <Callout variant="tip" title="Componente controllato">
          <p>
            Dopo questo spostamento <code>SearchBox</code> è un componente <em>controllato</em>: non ha stato, mostra il
            valore che riceve e segnala i cambi. È lo stesso schema di <code>{'<input value onChange>'}</code>, applicato
            a un tuo componente.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="prop-come-stato-iniziale" title="Trappola: lo stato iniziale preso da una prop">
        <Prose>
          <p>
            <code>useState(initialName)</code> usa la prop <strong>solo al primo render</strong>. Se poi il padre passa
            un altro valore, lo stato non cambia: il componente mostra ancora quello vecchio. Se il campo deve ripartire
            quando cambia la persona, dai al componente una <code>key</code> legata alla persona: con una key diversa
            React lo considera un componente nuovo e crea lo stato da zero.
          </p>
        </Prose>
        <Example title="Cambiare persona: senza e con key" code={propToStateSrc} file={`${DIR}/PropToState.tsx`} plain>
          <PropToState />
        </Example>
        <Callout variant="tip" title="Ti serve davvero lo stato?">
          <p>
            Se il componente si limita a <strong>mostrare</strong> la prop, non copiarla nello stato: usala direttamente.
            Lo stato serve solo se il componente la deve poter modificare per conto suo, come qui il campo di testo.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="dentro-altri-componenti" title="Trappola: componenti definiti dentro altri componenti">
        <Prose>
          <p>
            Il corpo di un componente gira a ogni render. Se dentro c'è <code>function InnerField()</code>, a ogni
            render nasce una funzione <strong>nuova</strong>, e per React un componente diverso: smonta il vecchio (con
            il suo stato e il suo DOM) e monta il nuovo. Scrivi nel campo a sinistra: perde il focus a ogni tasto.
          </p>
        </Prose>
        <Example title="Dentro contro fuori" code={nestedDefinitionSrc} file={`${DIR}/NestedDefinition.tsx`} plain>
          <NestedDefinition />
        </Example>
        <Prose>
          <p>
            Regola: i componenti si definiscono sempre <strong>al livello più alto del file</strong>, mai dentro un altro
            componente. Quello che servirebbe "da dentro" (qui <code>text</code> e <code>setText</code>) si passa come
            prop.
          </p>
        </Prose>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="props-html" title="Passare props a un elemento HTML">
        <Prose>
          <p>
            Un tuo <code>MyButton</code> dovrebbe accettare tutto quello che accetta un <code>{'<button>'}</code> (
            <code>onClick</code>, <code>disabled</code>, <code>title</code>, <code>aria-*</code>...) senza riscriverlo
            nel tipo. Servono due cose:
          </p>
          <ul>
            <li>
              <code>{"ComponentProps<'button'>"}</code>: il tipo di tutte le props di <code>{'<button>'}</code>, a cui
              aggiungi le tue con <code>&amp;</code>;
            </li>
            <li>
              <code>...rest</code> nella destrutturazione raccoglie le props che non hai nominato, e{' '}
              <code>{'{...rest}'}</code> le passa all'elemento.
            </li>
          </ul>
        </Prose>
        <Example title="Un bottone che accetta tutte le props di <button>" code={passThroughPropsSrc} file={`${DIR}/PassThroughProps.tsx`} plain>
          <PassThroughProps />
        </Example>
        <Callout variant="note" title="L'ordine conta">
          <p>
            In <code>{'<button type={type} {...rest} />'}</code>, se <code>rest</code> contenesse <code>type</code>{' '}
            vincerebbe lui, perché viene dopo. Qui non può succedere: <code>type</code> e <code>className</code> sono
            stati tolti da <code>rest</code> nominandoli nella destrutturazione.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="errori-comuni" title="Errori comuni">
        <Table
          head={['Sintomo', 'Causa', 'Soluzione']}
          rows={[
            ['Il componente non appare, o React avvisa di un tag sconosciuto', 'Nome con la minuscola', 'Maiuscola: `Card`, non `card`'],
            ['`price.toFixed is not a function`', '`price="19"` passa una stringa', '`price={19}`'],
            ['La funzione parte durante il render, o loop infinito', '`onClick={onSelect(x)}`', '`onClick={() => onSelect(x)}`'],
            ['Il figlio "modifica" una prop e non succede niente', 'Le props sono in sola lettura', 'Una funzione del padre (`onChange`) che aggiorna il suo stato'],
            ['Due fratelli non vedono lo stesso dato', 'Lo stato è in uno dei due', 'Spostalo nel padre comune'],
            ['Il componente mostra ancora i dati vecchi', '`useState(prop)` legge la prop solo al primo render', 'Usa la prop direttamente, o una `key`'],
            ['Un campo perde il focus a ogni tasto', 'Componente definito dentro un altro', 'Definiscilo al livello più alto del file'],
          ]}
        />
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="riepilogo" title="Riepilogo">
        <Table
          head={['Voglio...', 'Scrivo']}
          rows={[
            ['Passare dati a un componente', '`<Card title="..." count={3} />`, letti con `function Card({ title, count }: CardProps)`'],
            ['Una prop facoltativa', '`label?: string` nel tipo, `label = \'Invia\'` nella destrutturazione'],
            ['Un contenitore', '`children: ReactNode`'],
            ['Avvisare il padre', 'Prop `onX: (dato) => void`, chiamata dal figlio'],
            ['Condividere uno stato tra fratelli', '`useState` nel padre comune, giù come props'],
            ['Ripartire da zero quando cambia un dato', '`key={dato.id}` sul componente'],
            ['Accettare tutte le props di un elemento HTML', '`ComponentProps<\'button\'> & { ... }` e `{...rest}`'],
          ]}
        />
      </Section>
    </Page>
  )
}
