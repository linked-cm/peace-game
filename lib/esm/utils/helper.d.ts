/**
 * Retries a function call if it fails, with a specified number of retries.
 *
 * @param fn
 * @param retries
 * @param delayMs
 * @returns
 */
export declare const withRetry: <T>(fn: () => Promise<T>, retries?: number, delayMs?: number) => Promise<T>;
/**
 * Capitalizes the first letter of each word in a string.
 * Example: "hello world" becomes "Hello World".
 * @param str
 * @returns
 */
export declare const capitalizeFirstLetterEachWords: (str: string) => string;
/**
 * Format display name currently used to support LinkedLiveUpdate
 * example: "hello world" becomes "Hello World".
 */
export declare const formatDisplayName: (...parts: Array<string | undefined>) => string;
export declare function fromNativeDate(nativeDate: Date): string;
export declare function toNativeDate(value: any): Date;
/** Android dev builds still point image URLs at localhost. Rewrite them to SITE_ROOT. */
export declare function replaceLocalhostWithSiteRoot(croppedImage: string): string;
/** Client-side upload name. Example: `photo.jpg` -> `photo_<time>_<random>.jpg`. */
export declare function generateUniqueFileName(originalName: string): string;
