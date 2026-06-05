import { redirect } from 'next/navigation'

/**
 * The internal /bayar payment page has been replaced by Xendit Invoice.
 * Redirects to the order detail page so customer can use the "Bayar Sekarang" link.
 */
export default function BayarPage({ params }: { params: { id: string } }) {
  redirect(`/dashboard/pesanan/${params.id}`)
}
