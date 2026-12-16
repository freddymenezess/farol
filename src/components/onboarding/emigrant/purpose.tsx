"use client"

import { HugeiconsIcon } from "@hugeicons/react"
import {
  Briefcase01Icon,
  GraduationScrollIcon,
} from "@hugeicons/core-free-icons"
import { useTranslations } from "next-intl"

import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

import { EmigrantPurpose } from "@/generated/prisma/enums"

const OPTIONS = [
  {
    value: EmigrantPurpose.STUDY,
    labelKey: "purposeStudy",
    descriptionKey: "purposeStudyDescription",
    icon: GraduationScrollIcon,
  },
  {
    value: EmigrantPurpose.WORK,
    labelKey: "purposeWork",
    descriptionKey: "purposeWorkDescription",
    icon: Briefcase01Icon,
  },
] as const

type PurposeFieldProps = {
  value: EmigrantPurpose | ""
  onChange: (value: EmigrantPurpose | "") => void
}

export function Purpose({ value, onChange }: PurposeFieldProps) {
  const t = useTranslations("onboarding.emigrant.emigrationData")

  return (
    <RadioGroup<EmigrantPurpose | "">
      value={value}
      onValueChange={(v) => onChange(v)}
      className="grid-cols-2"
    >
      {OPTIONS.map((option) => (
        <Label
          key={option.value}
          className="flex justify-between cursor-pointer items-start gap-3 rounded-lg border p-4 has-data-checked:border-primary has-data-checked:bg-primary/5"
        >
          <div className="flex items-center gap-2 font-medium">
            <HugeiconsIcon icon={option.icon} size={16} />
            {t(option.labelKey)}
          </div>
          <RadioGroupItem value={option.value} />
        </Label>
      ))}
    </RadioGroup>
  )
}
