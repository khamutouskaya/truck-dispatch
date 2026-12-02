import DetailList, { type DetailItem } from '@/shared/components/DetailList.tsx'
import SectionCard from '@/shared/components/SectionCard.tsx'
import { formatDate } from '@/shared/lib/format.ts'
import { space } from '@/shared/styles/tokens.ts'
import type { Driver } from '../model/types.ts'

interface DriverPersonalCardsProps {
  driver: Driver
}

const text = (value: string | null) => value ?? '—'
const date = (value: string | null) => (value === null ? '—' : formatDate(value))

function DriverPersonalCards({ driver }: DriverPersonalCardsProps) {
  const cards: { title: string; items: DetailItem[] }[] = [
    {
      title: 'Dane osobowe',
      items: [
        { label: 'Data urodzenia', value: date(driver.birthDate) },
        { label: 'PESEL', value: text(driver.pesel) },
        { label: 'Nr dowodu / paszportu', value: text(driver.idDocumentNumber) },
        { label: 'Adres', value: text(driver.address) },
      ],
    },
    {
      title: 'Dokumenty kierowcy',
      items: [
        { label: 'Nr prawa jazdy', value: text(driver.licenseNumber) },
        { label: 'Kategorie', value: text(driver.licenseCategories) },
        { label: 'Prawo jazdy ważne do', value: date(driver.licenseValidUntil) },
        { label: 'Nr karty kierowcy', value: text(driver.driverCardNumber) },
        { label: 'Karta kierowcy ważna do', value: date(driver.driverCardValidUntil) },
      ],
    },
    {
      title: 'Uprawnienia',
      items: [
        { label: 'Badania lekarskie i psychotesty do', value: date(driver.medicalValidUntil) },
        { label: 'Świadectwo kwalifikacji do', value: date(driver.qualificationValidUntil) },
        {
          label: 'ADR',
          value: driver.adr ? `tak${driver.adrValidUntil === null ? '' : `, ważne do ${formatDate(driver.adrValidUntil)}`}` : 'nie',
        },
      ],
    },
    {
      title: 'Praca i kontakt',
      items: [
        { label: 'Data zatrudnienia', value: date(driver.hiredAt) },
        { label: 'Osoba do kontaktu', value: text(driver.emergencyContactName) },
        { label: 'Telefon osoby do kontaktu', value: text(driver.emergencyContactPhone) },
        { label: 'Notatki dyspozytora', value: text(driver.notes) },
      ],
    },
  ]

  return cards.map((card) => (
    <SectionCard key={card.title} title={card.title}>
      <DetailList items={card.items} columnGapPx={space.xxl * 1.5} />
    </SectionCard>
  ))
}

export default DriverPersonalCards
