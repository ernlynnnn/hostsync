import { NextResponse } from "next/server";

type Property = {
  id: string;
  name: string;
  address: string;
};

type CreatePropertyRequest = {
  name?: string;
  address?: string;
};

// mock data for properties
const properties: Property[] = [
  {
    id: "1",
    name: "KL Studio Apartment",
    address: "Bukit Bintang, Kuala Lumpur",
  },
  {
    id: "2",
    name: "Penang Seaview Condo",
    address: "Gurney Drive, Penang",
  },
  {
    id: "3",
    name: "JB City Homestay",
    address: "Johor Bahru City Centre, Johor",
  },
  {
    id: "4",
    name: "Melaka Heritage House",
    address: "Jonker Street, Melaka",
  },
  {
    id: "5",
    name: "Ipoh Garden Guesthouse",
    address: "Ipoh Garden, Perak",
  },
];


export async function GET() {
  return NextResponse.json(properties);
}

export async function POST(request: Request) {
  const body = (await request.json()) as CreatePropertyRequest;

  if (!body.name || !body.address) {
    return NextResponse.json(
      { error: "name and address are required" },
      { status: 400 },
    );
  }

  const newProperty: Property = {
    id: String(Date.now()),
    name: body.name,
    address: body.address,
  };

  properties.push(newProperty);
  
  return NextResponse.json(newProperty, { status: 201 });
}
