"use client";

import { type FormEvent, useMemo, useState } from "react";

const vinPattern = /^[A-HJ-NPR-Z0-9]{17}$/;

type VehicleResult = {
  vin: string;
  source: string;
  vehicle: {
    vin: string | null;
    make: string | null;
    model: string | null;
    modelYear: string | null;
    trim: string | null;
    vehicleType: string | null;
    bodyClass: string | null;
    manufacturer: string | null;
    plantCountry: string | null;
    engine: string | null;
    fuelType: string | null;
    driveType: string | null;
    transmissionStyle: string | null;
  };
  warnings: {
    code: string | null;
    text: string | null;
  };
};

const details = [
  ["Год", "modelYear"],
  ["Марка", "make"],
  ["Модель", "model"],
  ["Комплектация", "trim"],
  ["Тип транспорта", "vehicleType"],
  ["Кузов", "bodyClass"],
  ["Производитель", "manufacturer"],
  ["Страна сборки", "plantCountry"],
  ["Двигатель", "engine"],
  ["Топливо", "fuelType"],
  ["Привод", "driveType"],
  ["Трансмиссия", "transmissionStyle"],
] as const;

const Input = () => {
  const [vin, setVin] = useState("");
  const [result, setResult] = useState<VehicleResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const normalizedVin = vin.trim().toUpperCase();
  const isTouched = vin.length > 0;
  const isValid = useMemo(() => vinPattern.test(normalizedVin), [normalizedVin]);
  const hasInvalidCharacters = /[IOQ]/i.test(vin);

  const handleSearch = async () => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      // Запрашиваем локальный роут, который валидирует VIN и проксирует NHTSA.
      const response = await fetch(`/api/vin/${normalizedVin}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message ?? "Не удалось получить данные по VIN.");
      }

      setResult(data as VehicleResult);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Не удалось получить данные по VIN.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleVinChange = (value: string) => {
    setVin(value.toUpperCase());
    setError(null);
    setResult(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isValid) {
      return;
    }

    await handleSearch();
  };

  return (
    <div className="mx-auto w-full max-w-2xl">
      <form
        onSubmit={handleSubmit}
        className="rounded-lg border border-emerald-100 bg-white/90 p-4 shadow-[0_24px_80px_rgba(15,118,110,0.12)] backdrop-blur sm:p-5"
      >
        <label
          htmlFor="vin"
          className="mb-2 block text-sm font-medium text-neutral-700"
        >
          VIN-код
        </label>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="vin"
            name="vin"
            value={vin}
            onChange={(event) => handleVinChange(event.target.value)}
            placeholder="Например, 1HGCM82633A004352"
            maxLength={17}
            autoComplete="off"
            spellCheck={false}
            aria-invalid={isTouched && !isValid}
            className="min-h-12 flex-1 rounded-md border border-neutral-200 bg-white px-4 text-base font-medium text-neutral-950 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
          />

          <button
            type="submit"
            disabled={!isValid || isLoading}
            className="min-h-12 rounded-md bg-emerald-600 px-6 text-sm font-semibold text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-neutral-300"
          >
            {isLoading ? "Ищем..." : "Найти"}
          </button>
        </div>

        <div className="mt-3 min-h-5 text-sm">
          {!isTouched && (
            <p className="text-neutral-500">
              Поиск данных выполняется через базу NHTSA.
            </p>
          )}

          {isTouched && isValid && !isLoading && (
            <p className="text-emerald-700">VIN выглядит корректно.</p>
          )}

          {isTouched && isLoading && (
            <p className="text-emerald-700 motion-safe:animate-pulse">
              Запрашиваем данные NHTSA...
            </p>
          )}

          {isTouched && !isValid && (
            <p className="text-red-600">
              VIN должен содержать 17 символов без букв I, O и Q.
            </p>
          )}
        </div>

        {/* VIN состоит из 17 латинских букв и цифр, исключая I, O и Q. */}
        {hasInvalidCharacters && (
          <p className="mt-2 text-xs text-neutral-500">
            Буквы I, O и Q не используются в VIN, чтобы не путать их с цифрами.
          </p>
        )}
      </form>

      {error && (
        <div className="mt-4 rounded-lg border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {result && (
        <section className="mt-4 rounded-lg border border-emerald-100 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-medium text-emerald-700">
                {result.source}
              </p>
              <h2 className="text-2xl font-semibold text-neutral-950">
                {[
                  result.vehicle.modelYear,
                  result.vehicle.make,
                  result.vehicle.model,
                ]
                  .filter(Boolean)
                  .join(" ") || result.vin}
              </h2>
            </div>

            <p className="text-sm font-medium text-neutral-500">{result.vin}</p>
          </div>

          <dl className="grid gap-3 sm:grid-cols-2">
            {details.map(([label, key]) => {
              const value = result.vehicle[key];

              if (!value) {
                return null;
              }

              return (
                <div key={key} className="rounded-md bg-neutral-50 p-3">
                  <dt className="text-xs font-medium uppercase text-neutral-500">
                    {label}
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-neutral-900">
                    {value}
                  </dd>
                </div>
              );
            })}
          </dl>

          {result.warnings.text && result.warnings.code !== "0" && (
            <p className="mt-4 rounded-md bg-amber-50 p-3 text-sm text-amber-800">
              {result.warnings.text}
            </p>
          )}
        </section>
      )}
    </div>
  );
};

export default Input;
