import { z } from 'zod'

/**
 * Everything this page does, in one function: fetch, ok check, JSON, validation, conversion.
 * Generic: the return type is the output type of the schema you pass.
 *
 * <Schema extends z.ZodType> = "Schema is some Zod schema, the caller decides which one"
 * z.output<Schema>           = "the type of the data that schema produces"
 */
export async function fetchJson<Schema extends z.ZodType>(
  url: string,
  schema: Schema,
  init?: RequestInit,
): Promise<z.output<Schema>> {
  const response = await fetch(url, init)
  if (!response.ok) throw new Error(`Errore HTTP ${response.status}`)
  const json: unknown = await response.json()
  return schema.parse(json)
}
