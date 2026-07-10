"use client";

import { FormEvent, useMemo, useState } from "react";

type Platform = "Airbnb" | "Booking.com" | "Agoda";

type Property = {
  id: number;
  name: string;
  address: string;
};

type CalendarSource = {
  id: number;
  propertyId: number;
  platform: Platform;
  url: string;
};

type Booking = {
  id: number;
  propertyId: number;
  platform: Platform;
  title: string;
  start: string;
  end: string;
};

type CalendarDay = {
  date: string;
  dayNumber: number;
}

const sampleBookings: Booking[] = [
  {
    id: 1,
    propertyId: 1,
    platform: "Airbnb",
    title: "Airbnb reservation",
    start: "2026-07-10",
    end: "2026-07-14",
  },
  {
    id: 2,
    propertyId: 1,
    platform: "Booking.com",
    title: "Booking.com hold",
    start: "2026-07-12",
    end: "2026-07-15",
  },
  {
    id: 3,
    propertyId: 1,
    platform: "Agoda",
    title: "Agoda reservation",
    start: "2026-07-20",
    end: "2026-07-22",
  },
];

const platformStyles: Record<Platform, string> = {
  Airbnb: "border-rose-200 bg-rose-50 text-rose-700",
  "Booking.com": "border-sky-200 bg-sky-50 text-sky-700",
  Agoda: "border-emerald-200 bg-emerald-50 text-emerald-700",
};

function datesOverlap(first: Booking, second: Booking) {
  return first.start < second.end && second.start < first.end;
}


function formatIcsDate(value: string) {
  return `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
}

function getIcsField(eventText: string, fieldName: string) {
  const line = eventText
    .split("\n")
    .find((currentLine) => currentLine.startsWith(fieldName));

  return line?.split(":")[1]?.trim() ?? "";
}

// add ics parse functions 
function parseIcsBookings(
  icsText: string,
  source: CalendarSource,
): Booking[] {
  const events = icsText
    .split("BEGIN:VEVENT")
    .slice(1)
    .map((eventText) => eventText.split("END:VEVENT")[0]);

  return events.map((eventText, index) => {
    const summary = getIcsField(eventText, "SUMMARY");
    const start = getIcsField(eventText, "DTSTART");
    const end = getIcsField(eventText, "DTEND");

    return {
      id: Date.now() + index,
      propertyId: source.propertyId,
      platform: source.platform,
      title: summary || `${source.platform} booking`,
      start: formatIcsDate(start),
      end: formatIcsDate(end),
    };
  });
}


export default function Home() {
  const [properties, setProperties] = useState<Property[]>([
    {
      id: 1,
      name: "KL Studio Apartment",
      address: "Bukit Bintang, Kuala Lumpur",
    },
  ]);

  const [sources, setSources] = useState<CalendarSource[]>([
    {
      id: 1,
      propertyId: 1,
      platform: "Airbnb",
      url: "/airbnb-mock.ics",
    },
    {
      id: 2,
      propertyId: 1,
      platform: "Booking.com",
      url: "/booking-com-mock.ics",
    },
    {
      id: 3,
      propertyId: 1,
      platform: "Agoda",
      url: "/agoda-mock.ics",
    },
  ]);

  const [selectedPropertyId, setSelectedPropertyId] = useState(1);
  const [propertyName, setPropertyName] = useState("");
  const [propertyAddress, setPropertyAddress] = useState("");
  const [platform, setPlatform] = useState<Platform>("Airbnb");
  const [calendarUrl, setCalendarUrl] = useState("");
  const [masterBookings, setMasterBookings] = useState<Booking[]>([]);

  const selectedProperty = properties.find(
    (property) => property.id === selectedPropertyId,
  );

  const visibleBookings = useMemo(
    () =>
      sampleBookings.filter(
        (booking) => booking.propertyId === selectedPropertyId,
      ),
    [selectedPropertyId],
  );

  const conflictIds = useMemo(() => {
    const ids = new Set<number>();

    for (let i = 0; i < visibleBookings.length; i += 1) {
      for (let j = i + 1; j < visibleBookings.length; j += 1) {
        if (datesOverlap(visibleBookings[i], visibleBookings[j])) {
          ids.add(visibleBookings[i].id);
          ids.add(visibleBookings[j].id);
        }
      }
    }

    return ids;
  }, [visibleBookings]);

  function addProperty(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = propertyName.trim();
    if (!name) {
      return;
    }

    const property = {
      id: Date.now(),
      name,
      address: propertyAddress.trim(),
    };

    setProperties((current) => [...current, property]);
    setSelectedPropertyId(property.id);
    setPropertyName("");
    setPropertyAddress("");
  }

  function addCalendarSource(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const url = calendarUrl.trim();
    if (!url) {
      return;
    }

    setSources((current) => [
      ...current,
      {
        id: Date.now(),
        propertyId: selectedPropertyId,
        platform,
        url,
      },
    ]);
    setCalendarUrl("");
  }

  function getJuly2026Days(): CalendarDay[] {
    const days: CalendarDay[] = [];

    for (let day = 1; day <= 31; day++) {
      const dayNumber = String(day).padStart(2, "0");

      days.push({
        date: `2026-07-${dayNumber}`,
        dayNumber: day,
      });
    }

    return days;
  }

  function bookingIsOnDay(booking: Booking, date: string) {
    return booking.start <= date && booking.end > date;
  }

  async function loadMasterCalendar() {
  const loadedBookings: Booking[] = [];

  for (const source of sources) {
    const response = await fetch(source.url);
    const icsText = await response.text();

    const parsedBookings = parseIcsBookings(icsText, source);

    loadedBookings.push(...parsedBookings);
  }

  setMasterBookings(loadedBookings);
}

  const calendarDays = getJuly2026Days();


  return (
    <main className="min-h-screen bg-[#f7f7f2] text-stone-950">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-5 py-6 sm:px-8 lg:px-10">
        <header className="flex flex-col gap-4 border-b border-stone-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-teal-700">
              HostSync MVP
            </p>
            <h1 className="mt-2 text-4xl font-semibold tracking-normal sm:text-5xl">
              Master calendar for short-stay hosts
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-stone-600">
              Add a property, connect platform calendar links, and preview how
              occupied dates and double-booking risks will appear.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <Metric label="Properties" value={properties.length} />
            <Metric label="Feeds" value={sources.length} />
            <Metric label="Risks" value={conflictIds.size > 0 ? 1 : 0} />
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-[360px_1fr]">
          <aside className="flex flex-col gap-5">
            <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-semibold">Add property</h2>
              <form className="mt-4 flex flex-col gap-3" onSubmit={addProperty}>
                <label className="flex flex-col gap-1 text-sm font-medium text-stone-700">
                  Property name
                  <input
                    className="h-11 rounded-md border border-stone-300 px-3 text-base outline-none transition focus:border-teal-600"
                    onChange={(event) => setPropertyName(event.target.value)}
                    placeholder="Seaview Studio"
                    value={propertyName}
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm font-medium text-stone-700">
                  Address
                  <input
                    className="h-11 rounded-md border border-stone-300 px-3 text-base outline-none transition focus:border-teal-600"
                    onChange={(event) =>
                      setPropertyAddress(event.target.value)
                    }
                    placeholder="Penang, Malaysia"
                    value={propertyAddress}
                  />
                </label>
                <button className="mt-1 h-11 rounded-md bg-teal-700 px-4 font-semibold text-white transition hover:bg-teal-800">
                  Add property
                </button>
              </form>
            </section>

            <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-semibold">Connect calendar link</h2>
              <form
                className="mt-4 flex flex-col gap-3"
                onSubmit={addCalendarSource}
              >
                <label className="flex flex-col gap-1 text-sm font-medium text-stone-700">
                  Platform
                  <select
                    className="h-11 rounded-md border border-stone-300 px-3 text-base outline-none transition focus:border-teal-600"
                    onChange={(event) =>
                      setPlatform(event.target.value as Platform)
                    }
                    value={platform}
                  >
                    <option>Airbnb</option>
                    <option>Booking.com</option>
                    <option>Agoda</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-sm font-medium text-stone-700">
                  Calendar URL
                  <input
                    className="h-11 rounded-md border border-stone-300 px-3 text-base outline-none transition focus:border-teal-600"
                    onChange={(event) => setCalendarUrl(event.target.value)}
                    placeholder="https://example.com/calendar.ics"
                    value={calendarUrl}
                  />
                </label>
                <button className="mt-1 h-11 rounded-md bg-stone-950 px-4 font-semibold text-white transition hover:bg-stone-800">
                  Add calendar
                </button>
              </form>
            </section>
          </aside>

          <section className="flex flex-col gap-5">
            <div className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold">Properties</h2>
                  <p className="text-sm text-stone-500">
                    Choose a property to preview its connected calendars.
                  </p>
                </div>
                <select
                  className="h-11 rounded-md border border-stone-300 px-3 text-base outline-none transition focus:border-teal-600"
                  onChange={(event) =>
                    setSelectedPropertyId(Number(event.target.value))
                  }
                  value={selectedPropertyId}
                >
                  {properties.map((property) => (
                    <option key={property.id} value={property.id}>
                      {property.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {properties.map((property) => (
                  <button
                    className={`rounded-lg border p-4 text-left transition ${
                      property.id === selectedPropertyId
                        ? "border-teal-600 bg-teal-50"
                        : "border-stone-200 bg-white hover:border-stone-400"
                    }`}
                    key={property.id}
                    onClick={() => setSelectedPropertyId(property.id)}
                  >
                    <span className="block font-semibold">{property.name}</span>
                    <span className="mt-1 block text-sm text-stone-500">
                      {property.address || "No address added"}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <button onClick={loadMasterCalendar}>Load Master Calendar</button>
            <h2>Master Calendar - July 2026</h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(7, 1fr)",
                gap: "8px",
              }}
            >
              {calendarDays.map((day) => {
                const bookingsForDay = masterBookings.filter((booking) =>
                  bookingIsOnDay(booking, day.date),
                );

                return (
                  <div
                    key={day.date}
                    style={{
                      border: "1px solid #ccc",
                      minHeight: "100px",
                      padding: "8px",
                    }}
                  >
                    <strong>{day.dayNumber}</strong>

                    {bookingsForDay.map((booking) => (
                      <div
                        key={booking.id}
                        style={{
                          marginTop: "6px",
                          padding: "4px",
                          backgroundColor: "#e0f2fe",
                          fontSize: "12px",
                        }}
                      >
                        {booking.platform}: {booking.title}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>

            <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
              <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-lg font-semibold">
                      {selectedProperty?.name ?? "Selected property"} bookings
                    </h2>
                    <p className="text-sm text-stone-500">
                      Demo bookings are hardcoded for now. Real .ics fetching
                      can come later.
                    </p>
                  </div>
                  {conflictIds.size > 0 && (
                    <span className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
                      Double-booking risk
                    </span>
                  )}
                </div>

                <div className="mt-5 grid gap-3">
                  {visibleBookings.map((booking) => (
                    <div
                      className={`rounded-lg border p-4 ${
                        conflictIds.has(booking.id)
                          ? "border-red-300 bg-red-50"
                          : "border-stone-200 bg-stone-50"
                      }`}
                      key={booking.id}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="font-semibold">{booking.title}</p>
                          <p className="mt-1 text-sm text-stone-500">
                            {booking.start} to {booking.end}
                          </p>
                        </div>
                        <span
                          className={`w-fit rounded-md border px-3 py-1 text-sm font-medium ${platformStyles[booking.platform]}`}
                        >
                          {booking.platform}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
                <h2 className="text-lg font-semibold">Connected feeds</h2>
                <div className="mt-4 flex flex-col gap-3">
                  {sources
                    .filter((source) => source.propertyId === selectedPropertyId)
                    .map((source) => (
                      <div
                        className="rounded-lg border border-stone-200 bg-stone-50 p-3"
                        key={source.id}
                      >
                        <span
                          className={`inline-flex rounded-md border px-2 py-1 text-xs font-semibold ${platformStyles[source.platform]}`}
                        >
                          {source.platform}
                        </span>
                        <p className="mt-2 break-all text-sm text-stone-500">
                          {source.url}
                        </p>
                      </div>
                    ))}
                </div>
              </section>
            </div>
          </section>
        </section>
      </div>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="min-w-24 rounded-lg border border-stone-200 bg-white px-4 py-3 shadow-sm">
      <p className="text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-xs font-medium uppercase tracking-[0.14em] text-stone-500">
        {label}
      </p>
    </div>
  );
}
