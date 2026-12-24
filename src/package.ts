import { linkedPackage } from '@_linked/core/utils/Package';
import { createLinkedComponentFn } from '@_linked/react/utils/LinkedComponent';

export const peaceGamePackageName = '@linked.cm/peace-game' as const;
/** @deprecated use peaceGamePackageName */
export const irlcgPackageName = peaceGamePackageName;
export const irlcgPackageBaseUri = 'https://linked.cm/' as const;

const registration = linkedPackage(peaceGamePackageName, {
  baseUri: irlcgPackageBaseUri,
});

export const {
  getPackageShape,
  registerOntologies,
  linkedShape,
  linkedUtil,
  packageExports,
  packageMetadata,
  registerPackageExport,
  registerPackageModule,
} = registration;

const linkedComponent = createLinkedComponentFn(
  registerPackageExport,
  () => {},
);

export const packageName = registration.packageName;
export { linkedComponent };
