"use client"

const clients = [
  { name: "Black & McDonald", file: "black-mcdonald.webp" },
  { name: "The Ordinary", file: "the-ordinary.svg" },
  { name: "Metrolinx", file: "metrolinx.svg" },
  { name: "Crosslinx Transit Solutions", file: "crosslinx.webp" },
  { name: "Nongshim", file: "nongshim.svg" },
  { name: "Altree Developments", file: "altree.webp" },
]

export default function LogoCloudBlock({ revealed = true }: { revealed?: boolean }) {
  return (
    <section className="logo-cloud" aria-labelledby="client-logos-title" data-revealed={revealed}>
      <h2 id="client-logos-title"><span>Selected clients</span></h2>
      <div className="logo-cloud-mask">
        <div className="logo-cloud-track">
          {[false, true].map(duplicate => (
            <ul key={String(duplicate)} aria-hidden={duplicate || undefined}>
              {clients.map(({ name, file }) => (
                <li key={name}><img src={`/clients/${file}`} alt={name} /></li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}
