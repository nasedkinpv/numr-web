/* tslint:disable */
/* eslint-disable */

/**
 * WASM-compatible wrapper for the numr engine.
 */
export class WasmEngine {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Apply exchange rates from a JSON object: {"EUR": 0.92, "BTC": 95000, ...}.
     */
    apply_rates(rates_json: string): number;
    /**
     * Spellings of the cryptocurrencies registered on this engine, newline-separated,
     * for `tokenizeWithNames`.
     */
    configured_crypto_names(): string;
    /**
     * Evaluate a document and return results, totals, and variable names together.
     */
    eval_document_full(content: string): string;
    /**
     * Currency and rate-provider metadata from the core registry.
     */
    get_currency_catalog(): string;
    /**
     * Create an engine without filesystem or network I/O.
     */
    constructor();
    /**
     * Add a cryptocurrency to this engine only, as the native `[crypto]` config
     * does. `aliases_json` is a JSON array of strings (or empty). Returns the
     * skipped aliases as a JSON array. Rates for it are then accepted by
     * `apply_rates` under its code; the page maps it to a price provider.
     */
    register_crypto(code: string, aliases_json: string): string;
    /**
     * Set display-only decimal precision; None restores the default formatting.
     * Existing values keep their full precision for subsequent calculations.
     */
    set_decimal_places(decimals?: number | null): void;
}

/**
 * Initialize the browser panic hook once.
 */
export function init(): void;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_wasmengine_free: (a: number, b: number) => void;
    readonly wasmengine_apply_rates: (a: number, b: number, c: number, d: number) => void;
    readonly wasmengine_configured_crypto_names: (a: number, b: number) => void;
    readonly wasmengine_eval_document_full: (a: number, b: number, c: number, d: number) => void;
    readonly wasmengine_get_currency_catalog: (a: number, b: number) => void;
    readonly wasmengine_new: () => number;
    readonly wasmengine_register_crypto: (a: number, b: number, c: number, d: number, e: number, f: number) => void;
    readonly wasmengine_set_decimal_places: (a: number, b: number, c: number, d: number) => void;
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
