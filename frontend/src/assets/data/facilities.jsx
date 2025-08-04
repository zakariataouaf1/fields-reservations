import { Car, ShowerHead, Shirt, Sun, Circle } from "lucide-react";

export const facilityIcons = {
  parking: {
    icon: <Car className="w-4 h-4 text-gray-600" />,
    label: "Parking",
  },
  showers: {
    icon: <ShowerHead className="w-4 h-4 text-gray-600" />,
    label: "Showers",
  },
  changing_rooms: {
    icon: <Shirt className="w-4 h-4 text-gray-600" />,
    label: "Changing Rooms",
  },
  lighting: {
    icon: <Sun className="w-4 h-4 text-gray-600" />,
    label: "Lighting",
  },
  default: {
    icon: <Circle className="w-4 h-4 text-gray-600" />,
    label: (facility) =>
      facility.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase()),
  },
};
