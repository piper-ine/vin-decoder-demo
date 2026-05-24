const NHTSA_API_URL = "https://vpic.nhtsa.dot.gov/api/vehicles";
const vinPattern = /^[A-HJ-NPR-Z0-9]{17}$/;

type NhtsaVinResult = Record<string, string | null | undefined>;

type NhtsaVinResponse = {
  Count?: number;
  Message?: string;
  Results?: NhtsaVinResult[];
};

type VinRouteContext = {
  params: Promise<{
    vin: string;
  }>;
};

const getValue = (result: NhtsaVinResult, key: string) => {
  const value = result[key]?.trim();

  return value ? value : null;
};

export async function GET(_request: Request, context: VinRouteContext) {
  const { vin } = await context.params;
  const normalizedVin = vin.trim().toUpperCase();

  if (!vinPattern.test(normalizedVin)) {
    return Response.json(
      { message: "VIN должен содержать 17 символов без букв I, O и Q." },
      { status: 400 },
    );
  }

  const url = `${NHTSA_API_URL}/DecodeVinValuesExtended/${encodeURIComponent(
    normalizedVin,
  )}?format=json`;

  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      return Response.json(
        { message: "NHTSA временно не вернул данные по этому VIN." },
        { status: 502 },
      );
    }

    const data = (await response.json()) as NhtsaVinResponse;
    const result = data.Results?.[0];

    if (!result) {
      return Response.json(
        { message: "Данные по этому VIN не найдены." },
        { status: 404 },
      );
    }

    // Оставляем raw-ответ, чтобы позже можно было вывести больше полей NHTSA.
    return Response.json({
      vin: normalizedVin,
      source: "NHTSA vPIC",
      vehicle: {
        vin: getValue(result, "VIN") ?? normalizedVin,
        make: getValue(result, "Make"),
        model: getValue(result, "Model"),
        modelYear: getValue(result, "ModelYear"),
        trim: getValue(result, "Trim"),
        vehicleType: getValue(result, "VehicleType"),
        bodyClass: getValue(result, "BodyClass"),
        manufacturer: getValue(result, "Manufacturer"),
        plantCountry: getValue(result, "PlantCountry"),
        engine: getValue(result, "EngineModel"),
        fuelType: getValue(result, "FuelTypePrimary"),
        driveType: getValue(result, "DriveType"),
        transmissionStyle: getValue(result, "TransmissionStyle"),
      },
      warnings: {
        code: getValue(result, "ErrorCode"),
        text: getValue(result, "ErrorText"),
      },
      raw: result,
    });
  } catch {
    return Response.json(
      { message: "Не удалось подключиться к NHTSA. Попробуйте позже." },
      { status: 502 },
    );
  }
}
