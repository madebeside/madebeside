import { checkHomepage } from "./check-homepage.mjs"

try {
  const address = await checkHomepage(process.argv[2] || "https://www.madebeside.com/")
  console.log("Homepage healthy:", address)
} catch (error) {
  console.error("Uptime check failed:", error.message, error.cause?.code || "")
  process.exitCode = 1
}
