import { NextResponse } from "next/server";

type Booking = {
  id: string;
  propertyId: string;
  platform: string;
  title: string;
  start: string;
  end: string;
};

// mock data for bookings
const bookings: Booking[] = [
  {
    id: "1",
    propertyId: "1",
    platform: "AIRBNB",
    title: "Airbnb reservation",
    start: "2026-07-10",
    end: "2026-07-14",
  },
  {
    id: "2",
    propertyId: "1",
    platform: "BOOKING",
    title: "Booking.com hold",
    start: "2026-07-12",
    end: "2026-07-15",
  },
  {
    id: "3",
    propertyId: "1",
    platform: "AGODA",
    title: "Agoda reservation",
    start: "2026-07-20",
    end: "2026-07-22",
  },
];

// GET API route that returns bookings 
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const propertyId = searchParams.get("propertyId");

  // if no propertyId is provided, return all bookings
  if (!propertyId) {
    return NextResponse.json(bookings); 
  }

  const filteredBookings = bookings.filter(
    (booking) => booking.propertyId === propertyId,
  );

  return NextResponse.json(filteredBookings);

}
