const Title = () => {
  return (
    <div className="mx-auto mb-8 max-w-2xl text-center">
      <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
        <span className="h-3 w-3 rounded-full bg-emerald-600 motion-safe:animate-pulse" />
      </div>

      <p className="mb-3 text-sm font-semibold uppercase text-emerald-700">
        NHTSA VIN Lookup
      </p>

      <h1 className="text-3xl font-semibold text-neutral-950 sm:text-5xl">
        Проверьте автомобиль по VIN-коду
      </h1>

      <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-neutral-600 sm:text-lg">
        Введите VIN, чтобы подготовить поиск технических данных автомобиля из
        источников NHTSA.
      </p>
    </div>
  );
};

export default Title;
