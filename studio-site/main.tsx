import { createRoot, hydrateRoot } from "react-dom/client"
import { Homepage } from "./components/home/Homepage"
import { SiteErrorBoundary } from "./components/home/SiteErrorBoundary"
import "./homepage.css"

const root = document.getElementById("root")!
const page = <SiteErrorBoundary><Homepage initialYear={Number(root.dataset.year) || undefined} /></SiteErrorBoundary>
if (root.hasAttribute("data-prerendered")) hydrateRoot(root, page)
else createRoot(root).render(page)
