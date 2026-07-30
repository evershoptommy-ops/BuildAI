import { notFound } from 'next/navigation'

// Vangt alle onbekende paden binnen een locale op en rendert de 404-pagina
export default function CatchAllPage() {
  notFound()
}
