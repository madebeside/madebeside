import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

export const buttonVariants = cva("neon-button", {
  variants: { variant: { default: "", solid: "neon-solid", ghost: "neon-ghost" },
    size: { default: "", sm: "neon-small", lg: "neon-large" } },
  defaultVariants: { variant: "default", size: "default" }
})
type Options = VariantProps<typeof buttonVariants> & { neon?: boolean }
export const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & Options>(
  ({ neon = true, size, variant, className, children, ...props }, ref) =>
    <button type="button" data-neon={neon} ref={ref} {...props} className={cn(buttonVariants({size,variant}),className)}><span className="nav-word">{children}</span></button>
)
Button.displayName = "NeonButton"
export function NeonLink({ neon = true, size, variant, className, children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & Options) {
  return <a data-neon={neon} {...props} className={cn(buttonVariants({size,variant}),className)}><span className="nav-word">{children}</span></a>
}
