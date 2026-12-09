import { renderToReadableStream } from "react-dom/server"
import { Homepage } from "./components/home/Homepage"
import { SiteErrorBoundary } from "./components/home/SiteErrorBoundary"

export async function renderHomepage(year:number) {
  const stream = await renderToReadableStream(<SiteErrorBoundary><Homepage initialYear={year} /></SiteErrorBoundary>, {onError(error) { throw error }})
  await stream.allReady
  return new Response(stream).text()
}
