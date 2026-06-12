import type { Booking, BookingServiceLine } from '../data/catalog'

export function getBookingServiceLines(booking: Booking): BookingServiceLine[] {
  if (booking.serviceLines && booking.serviceLines.length > 0) {
    return booking.serviceLines
  }
  return [
    {
      id: `line-${booking.id}-primary`,
      serviceId: booking.serviceId,
      name: booking.serviceName,
      durationMinutes: booking.durationMinutes,
      price: booking.price,
    },
  ]
}

export function sumBookingServiceTotal(lines: BookingServiceLine[]): number {
  return lines.reduce((sum, line) => sum + line.price, 0)
}

export function sumBookingServiceDuration(lines: BookingServiceLine[]): number {
  return lines.reduce((sum, line) => sum + line.durationMinutes, 0)
}

export function syncBookingFromServiceLines(
  booking: Booking,
  lines: BookingServiceLine[],
): Booking {
  const primary = lines[0]
  const total = sumBookingServiceTotal(lines)
  const duration = sumBookingServiceDuration(lines)
  return {
    ...booking,
    serviceLines: lines,
    serviceId: primary?.serviceId ?? booking.serviceId,
    serviceName: primary?.name ?? booking.serviceName,
    serviceIds: lines.map((l) => l.serviceId).filter((id): id is string => !!id),
    price: total,
    durationMinutes: duration || booking.durationMinutes,
  }
}
