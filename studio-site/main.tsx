import { createRoot } from "react-dom/client"
import { Homepage } from "./components/home/Homepage"
import { SiteErrorBoundary } from "./components/home/SiteErrorBoundary"
import "./homepage.css"

createRoot(document.getElementById("root")!).render(<SiteErrorBoundary><Homepage /></SiteErrorBoundary>)
