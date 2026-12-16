import { cache } from "react"

import { prisma } from "@/lib/prisma"

export const getRegionWithCountry = cache(async (regionId: string) =>
  prisma.region.findUnique({
    where: { id: regionId },
    select: { id: true, countryCode: true },
  })
)

export const getCityWithRegion = cache(async (cityId: string) =>
  prisma.city.findUnique({
    where: { id: cityId },
    select: { id: true, region: { select: { id: true, countryCode: true } } },
  })
)

export const getCountries = cache(async () =>
  prisma.country.findMany({
    select: { isoCode: true, name: true },
    orderBy: { name: "asc" },
  })
)
