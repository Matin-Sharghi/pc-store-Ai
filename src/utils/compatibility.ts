import type { Build } from '../types'

const BASE_WATT = 100 // مادربرد، رم، فن و حافظه
const HEADROOM = 1.25

export const requiredWatt = ({ cpu, gpu }: Build) =>
  Math.ceil((BASE_WATT + (cpu?.watt ?? 0) + (gpu?.watt ?? 0)) * HEADROOM)

export function checkBuild(build: Build): string[] {
  const { cpu, motherboard: mb, ram, gpu, cooler, psu, case: box } = build
  const errors: string[] = []
  if (cpu && mb && cpu.socket !== mb.socket) errors.push(`سوکت پردازنده (${cpu.socket}) با مادربرد (${mb.socket}) یکی نیست.`)
  if (ram && mb && ram.ram !== mb.ram) errors.push(`مادربرد رم ${mb.ram} می‌خواهد ولی رم انتخابی ${ram.ram} است.`)
  if (cooler && cpu && !cooler.sockets.includes(cpu.socket)) errors.push('خنک‌کننده روی این سوکت نصب نمی‌شود.')
  if (cooler && cpu && cpu.watt > cooler.maxWatt) errors.push('خنک‌کننده برای حرارت این پردازنده ضعیف است.')
  if (box && mb && !box.forms.includes(mb.form)) errors.push(`مادربرد ${mb.form} در این کیس جا نمی‌شود.`)
  if (box && gpu && gpu.length > box.maxGpu) errors.push('کارت گرافیک بلندتر از فضای کیس است.')
  if (box && cooler && cooler.height > box.maxCooler) errors.push('ارتفاع خنک‌کننده از فضای کیس بیشتر است.')
  if (psu && psu.capacity < requiredWatt(build)) errors.push(`پاور کم است؛ حداقل ${requiredWatt(build)} وات لازم است.`)
  return errors
}
