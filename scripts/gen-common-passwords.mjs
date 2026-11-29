// Genererer src/feature/auth/commonPasswords.ts fra backendens liste over almindelige passwords, så
// registreringssiden kan vise live, at et password vil blive afvist. Kør: npm run gen:passwords
//
// Kun passwords på mindst 15 tegn kommer med: de korte afvises alligevel af længdekravet, og
// hele listen (ca. 100.000 passwords, 800 kB) er for stor at sende til browseren.
import { readFileSync, writeFileSync } from 'node:fs'

const SOURCE = '../backend/Risk.Infrastructure/Identity/common-passwords.txt'
const TARGET = 'src/feature/auth/commonPasswords.ts'
const MIN_LENGTH = 15 // samme som RequiredLength i backendens DependencyInjection.cs

const entries = [
  ...new Set(
    readFileSync(SOURCE, 'utf8')
      .split(/\r?\n/)
      .filter((line) => line.length >= MIN_LENGTH)
      .map((line) => line.toLowerCase()),
  ),
].sort()

writeFileSync(
  TARGET,
  `// Genereret af scripts/gen-common-passwords.mjs fra backendens common-passwords.txt. Ret ikke i hånden.
// Små bogstaver, fordi backenden sammenligner uden hensyn til store og små bogstaver.
export const COMMON_PASSWORDS: ReadonlySet<string> = new Set(${JSON.stringify(entries, null, 2)})
`,
)
// Intet fra listen logges, heller ikke antallet (CodeQL: js/clear-text-logging).
console.log(`Skrev ${TARGET}`)
