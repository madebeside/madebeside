const photographs = [
  ['Z62_4909', 'A couple standing together outside a garden venue'],
  ['DSC04363', 'A wedding party gathered around the couple'],
  ['DSC03607', 'The couple framed by an ornate stone doorway'],
  ['Z62_4567', 'A couple beneath a garden arch'],
  ['DSC04499', 'The couple facing each other on the lawn'],
  ['Z62_4859', 'An embrace in front of flowering shrubs'],
  ['Z62_4867', 'The bride walking ahead of the groom in the garden'],
] as const

export const frames = photographs.map(([file, alt]) => ({file, alt, title: alt, image: "/work/" + file + "-1200.webp"}))
export const number = (i: number) => String(i).padStart(2, "0")
