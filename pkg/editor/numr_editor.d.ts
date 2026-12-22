/* tslint:disable */
/* eslint-disable */

/**
 * Return the UTF-16 offset where the executable expression ends.
 */
export function expressionPrefixUtf16Len(input: string): number;

/**
 * Initialize panic hook for better error messages in the browser console
 */
export function init(): void;

/**
 * Title of a separator line such as `# --- Home`; undefined for any other line.
 */
export function separatorTitle(input: string): string | undefined;

/**
 * Tokenize a line and return JSON array of tokens
 */
export function tokenize(input: string): string;

/**
 * Tokenize a line with known variables and the spellings of the
 * cryptocurrencies configured on the engine, both newline-separated.
 */
export function tokenizeWithNames(input: string, variable_names: string, currency_names: string): string;

/**
 * Tokenize a line and promote known variable references.
 */
export function tokenizeWithVariables(input: string, variable_names: string): string;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly expressionPrefixUtf16Len: (a: number, b: number) => number;
    readonly separatorTitle: (a: number, b: number, c: number) => void;
    readonly tokenize: (a: number, b: number, c: number) => void;
    readonly tokenizeWithNames: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => void;
    readonly tokenizeWithVariables: (a: number, b: number, c: number, d: number, e: number) => void;
    readonly init: () => void;
    readonly __wbindgen_export: (a: number, b: number, c: number) => void;
    readonly __wbindgen_export2: (a: number, b: number) => number;
    readonly __wbindgen_export3: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_add_to_stack_pointer: (a: number) => number;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
