import { readFileSync } from "node:fs"
import path from "node:path"

import { prisma } from "@/lib/prisma"

const DATA_DIR = path.join(process.cwd(), "prisma", "data")
const KEEP_PROVINCE =
  /^(north|south|east|west|northern|southern|eastern|western|central|upper|lower|capital)\b/i

function cleanRegionName(name: string) {
  const suffix = " Province"
  if (!name.endsWith(suffix)) return name

  const base = name.slice(0, -suffix.length)
  return KEEP_PROVINCE.test(base) ? name : base
}

// geonameId -> nome correto, para erros que a regra não apanha
const NAME_OVERRIDES = new Map<number, string>([
  [145702, "Lunda Norte"],
  [3349234, "Cuanza Sul"],
  [3351640, "Bié"],
])

function readRows(file: string): string[][] {
  return readFileSync(path.join(DATA_DIR, file), "utf-8")
    .split("\n")
    .map((line) => line.replace(/\r$/, ""))
    .filter((line) => line !== "" && !line.startsWith("#"))
    .map((line) => line.split("\t"))
}

function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = []
  for (let i = 0; i < items.length; i += size)
    out.push(items.slice(i, i + size))
  return out
}

async function main() {
  const countryRows = readRows("countryInfo.txt")
  await prisma.country.createMany({
    data: countryRows.map((c) => ({ isoCode: c[0], name: c[4] })),
    skipDuplicates: true,
  })

  const admin1Rows = readRows("admin1CodesASCII.txt")
  const regions = admin1Rows.map((r) => {
    const geonameId = Number(r[3])
    return {
      countryCode: r[0].split(".")[0],
      name: NAME_OVERRIDES.get(geonameId) ?? cleanRegionName(r[1]),
      geonameId,
    }
  })

  // Países sem divisões ficam com uma região única com o nome do país
  const countriesWithRegions = new Set(regions.map((r) => r.countryCode))
  const fallbackRegions = countryRows
    .filter((c) => c[16] !== "" && !countriesWithRegions.has(c[0]))
    .map((c) => ({ countryCode: c[0], name: c[4], geonameId: Number(c[16]) }))

  for (const batch of chunk([...regions, ...fallbackRegions], 1000)) {
    await prisma.region.createMany({ data: batch, skipDuplicates: true })

    const existing = await prisma.region.findMany({
      select: { geonameId: true, name: true },
    })
    const dbName = new Map(existing.map((r) => [r.geonameId, r.name]))

    for (const r of [...regions, ...fallbackRegions]) {
      if (dbName.get(r.geonameId) !== r.name) {
        await prisma.region.update({
          where: { geonameId: r.geonameId },
          data: { name: r.name },
        })
      }
    }
  }

  console.log(
    `Seed concluído: ${countryRows.length} países, ${regions.length + fallbackRegions.length} regiões.`
  )
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
