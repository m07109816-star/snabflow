import source from "./order.json";

export const order = source;
export type Item = (typeof source.items)[number];
export const scenarios = [
  {
    title: "Заявка получена",
    heading: "Получили 10 позиций",
    text: "Проверим заявку и начнём подбор. Пока от вас ничего не требуется.",
  },
  {
    title: "Идёт подбор",
    heading: "Подобрано 9 из 10 позиций",
    text: "Уточняем наличие тройника у поставщиков. Сообщим, когда подбор завершится.",
  },
  {
    title: "Предложение готово",
    heading: "Проверьте 9 позиций",
    text: "Тройника нет в наличии. Сверьте товары и сумму перед оплатой.",
  },
  {
    title: "Готовим к отгрузке",
    heading: "Собираем 9 позиций",
    text: "Оплату получили. Отгрузим товары в два этапа. От вас ничего не требуется.",
  },
] as const;
export const steps = ["Получена", "Подбор товаров", "Предложение", "Отгрузка"];
export function itemsAt(stage: number): Item[] {
  return source.items.map((i) =>
    stage === 0
      ? {
          ...i,
          supplierName: null,
          supplierSku: null,
          shippingEta: null,
          unitPriceKopecks: null,
          lineTotalKopecks: null,
          status: "pending",
        }
      : stage >= 2 && i.status === "pending"
        ? { ...i, status: "absent" }
        : i,
  );
}
export const rub = (v: number | null) =>
  v == null
    ? "—"
    : (v / 100)
        .toLocaleString("ru-RU", { minimumFractionDigits: v % 100 ? 2 : 0 })
        .replace(/^(\d)(\d{3})$/, "$1 $2") + " ₽";
export function eta(i: Item, paid: boolean) {
  if (!i.shippingEta) return "—";
  return i.shippingEta
    .replace("-", "–")
    .replace(" рабочих дня", " раб. дня")
    .replace(" рабочих дней", " раб. дней")
    .replace(" после оплаты", paid ? " с даты оплаты" : " после оплаты");
}
export function exportRows(rows: Item[], paid: boolean) {
  const data = [
    [
      "Заявка",
      "Запрошено",
      "Предложение",
      "Артикул",
      "Количество",
      "Ед.",
      "Цена, руб.",
      "Сумма, руб.",
      "Отгрузка",
      "Статус",
    ],
    ...rows.map((i) => [
      source.number,
      i.clientName,
      i.supplierName,
      i.supplierSku,
      i.quantity,
      i.unit,
      i.unitPriceKopecks == null ? "" : i.unitPriceKopecks / 100,
      i.lineTotalKopecks == null ? "" : i.lineTotalKopecks / 100,
      eta(i, paid),
      i.status === "pending"
        ? "Ожидает подбора"
        : i.status === "absent"
          ? "Нет в наличии"
          : "Подобрано",
    ]),
  ];
  const csv = data
    .map((row) =>
      row
        .map((v) => '"' + String(v ?? "").replaceAll('"', '""') + '"')
        .join(";"),
    )
    .join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
  );
  link.download = "order-" + source.number + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
