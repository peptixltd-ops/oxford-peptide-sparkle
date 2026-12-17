export function referralShareText(link: string): string {
  return `Give £10, get £10 at Oxford Research Peptides. A new customer gets £10 off a first order of £50 or more. You get £10 off 14 days after their paid order. ${link} Research use only.`
}

export function referralShareLinks(link: string) {
  const text = referralShareText(link)
  const subject = "Give £10, get £10 at Oxford Research Peptides"
  return {
    text,
    whatsapp: `https://wa.me/?text=${encodeURIComponent(text)}`,
    sms: `sms:?&body=${encodeURIComponent(text)}`,
    email: `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`,
  }
}
