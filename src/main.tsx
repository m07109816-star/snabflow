import { createRoot } from "react-dom/client";
import { useState, useRef, useEffect, type ReactNode } from "react";
import {
  ArrowDownToLine,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Copy,
  Download,
  FileText,
  Search,
  SlidersHorizontal,
  Truck,
  X,
  Clock3,
  PackageSearch,
  CircleCheck,
  Info,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "./style.css";
import {
  order,
  scenarios,
  steps,
  itemsAt,
  rub,
  eta,
  exportRows,
  type Item,
} from "./model";
import { Product } from "./Product";

function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="modalTitle"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="modalBody">
        <div className="flex justify-between items-center gap-3 mb-5">
          <h2 id="modalTitle">{title}</h2>
          <button className="icon" onClick={close} aria-label="Закрыть">
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
function Details({ item, paid }: { item: Item; paid: boolean }) {
  return (
    <>
      <div className="detailName flex gap-4 items-center">
        <Product id={item.id} />
        <div>
          <small>В заявке</small>
          <h3>{item.clientName}</h3>
        </div>
      </div>
      <dl>
        {Object.entries({
          "Поставщик предлагает":
            item.supplierName ??
            (item.status === "pending" ? "Ожидает подбора" : "Нет в наличии"),
          Артикул: item.supplierSku,
          Количество: item.quantity + " " + item.unit,
          "Цена за единицу": rub(item.unitPriceKopecks),
          Сумма: rub(item.lineTotalKopecks),
          Отгрузка: eta(item, paid),
        }).map(
          ([k, v]) =>
            v &&
            v !== "—" && (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ),
        )}
      </dl>
      {item.status !== "matched" && <p>Позиция не включена в сумму счёта.</p>}
    </>
  );
}

function App() {
  const [stage, setStage] = useState(1);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState<"buyer" | "help" | Item | null>(null);
  const [notice, setNotice] = useState("");
  const timer = useRef<number>(0);
  const paid = stage === 3;
  const invoice = stage > 0;
  const data = itemsAt(stage);
  const matched = data.filter((i) => i.status === "matched");
  const amount = matched.reduce((s, i) => s + (i.lineTotalKopecks ?? 0), 0);
  const state = scenarios[stage];
  const tabs = [
    ["all", "Все", data.length],
    ["matched", "Подобраны", matched.length],
    [
      stage < 2 ? "pending" : "absent",
      stage < 2 ? "В подборе" : "Нет в наличии",
      data.length - matched.length,
    ],
  ] as const;
  const visible = data.filter(
    (i) =>
      (filter === "all" || filter === i.status) &&
      [i.clientName, i.supplierName, i.supplierSku]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  function reset() {
    setFilter("all");
    setQuery("");
  }
  function flash(text: string) {
    setNotice(text);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice(""), 2100);
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(order.number);
      flash("Номер заявки скопирован");
    } catch {
      flash("Номер заявки — " + order.number);
    }
  }
  return (
    <>
      <header>
        <div className="wrap flex items-center justify-between">
          <div className="brand flex items-center">
            <img src="./mark.svg" alt="" width="38" />
            СнабФлоу<span>Кабинет покупателя</span>
          </div>
          <div className="flex items-center gap-3">
            <label className="demo">
              <SlidersHorizontal size={16} />
              Демо<span>режим</span>
              <ChevronDown size={16} />
              <select
                aria-label="Демонстрационный сценарий"
                value={stage}
                onChange={(e) => {
                  setStage(+e.target.value);
                  reset();
                }}
              >
                {scenarios.map((v, i) => (
                  <option key={i} value={i}>
                    {i + 1}. {v.title}
                    {i === 1 ? " · исходные данные" : ""}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="icon help"
              aria-label="Справка"
              onClick={() => setModal("help")}
            >
              <CircleHelp />
            </button>
            <button
              className="avatar"
              aria-label="Реквизиты организации"
              onClick={() => setModal("buyer")}
            >
              УП
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="titleLine flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h1>Заявка №{order.number}</h1>
            <button
              onClick={copy}
              className="icon"
              aria-label="Скопировать номер заявки"
              title="Скопировать номер"
            >
              <Copy size={18} />
            </button>
          </div>
          <button
            className="buyer flex items-center gap-2"
            onClick={() => setModal("buyer")}
          >
            <Building2 size={17} />
            {order.payer.name}
            <ChevronRight size={16} />
          </button>
        </div>
        <section
          className="overview"
          aria-label="Сводка заявки"
          aria-live="polite"
        >
          <article className="progress card" key={stage}>
            <img alt="" className="pipes" src="./pipes.svg" />
            <div className="relative">
              <span className="tag blue">
                <i />
                {state.title}
              </span>
              <h2>{state.heading}</h2>
              <p>{state.text}</p>
            </div>
            <ol className="steps">
              {steps.map((s, i) => (
                <li
                  key={s}
                  aria-current={i === stage ? "step" : undefined}
                  className={i < stage ? "done" : i === stage ? "current" : ""}
                >
                  <b>
                    {i < stage ? <Check size={15} strokeWidth={3} /> : i + 1}
                  </b>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </article>
          <article className="bill card">
            <div className="flex items-center justify-between">
              <h3>
                {stage === 3
                  ? "Оплачено"
                  : stage === 0
                    ? "Сумма заявки"
                    : "Сумма по счёту"}
              </h3>
              <span
                className={"tag " + (paid ? "green" : invoice ? "amber" : "")}
              >
                {paid ? "Оплачен" : invoice ? "Не оплачен" : "Счёт не готов"}
              </span>
            </div>
            <strong>{invoice ? rub(amount) : "—"}</strong>
            <p>
              {
                [
                  "Сумма появится после подбора товаров.",
                  "За 9 позиций. После подбора последней сумма может измениться.",
                  "За 9 позиций. Тройник не вошёл в счёт.",
                  "Счёт за 9 позиций оплачен полностью.",
                ][stage]
              }
            </p>
            {invoice ? (
              <a
                className="primary"
                download={order.invoice.filename}
                href={"./" + order.invoice.filename}
              >
                <Download size={19} />
                Скачать счёт <span>PDF</span>
              </a>
            ) : (
              <button className="primary" disabled>
                <FileText size={18} />
                Счёт готовится
              </button>
            )}
          </article>
        </section>
        <section className="card items" aria-label="Товарные позиции">
          <div className="tools flex items-center">
            <h2>Товары</h2>
            <div className="tabs flex">
              {tabs.map(([code, label, n]) => (
                <button
                  key={code}
                  aria-pressed={code === filter}
                  onClick={() => setFilter(code)}
                >
                  {label} <span>{n}</span>
                </button>
              ))}
            </div>
            <div className="search flex items-center gap-2">
              <Search size={18} />
              <input
                placeholder="Поиск по товарам"
                aria-label="Поиск по товарам и артикулам"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <button
                  aria-label="Очистить поиск"
                  onClick={() => setQuery("")}
                >
                  <X size={16} />
                </button>
              )}
            </div>
            <button
              className="export icon"
              title="Скачать все позиции в CSV"
              aria-label="Скачать все позиции в CSV"
              onClick={() => exportRows(data, paid)}
            >
              <ArrowDownToLine size={18} />
              <span>CSV</span>
            </button>
          </div>
          <table>
            <thead>
              <tr>
                {[
                  "№",
                  "Ваша заявка",
                  "Предложение поставщика",
                  "Кол-во",
                  "Цена",
                  "Сумма",
                  "Отгрузка",
                  "",
                ].map((v) => (
                  <th key={v}>{v}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((i) => (
                <tr key={i.id} onClick={() => setModal(i)}>
                  <td>{i.id}</td>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="thumb">
                        <Product id={i.id} />
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setModal(i);
                        }}
                      >
                        {i.clientName}
                      </button>
                    </div>
                  </td>
                  <td>
                    {i.supplierName ? (
                      <>
                        {i.supplierName}
                        <small>{i.supplierSku}</small>
                      </>
                    ) : (
                      <span className="waiting">
                        <Clock3 size={15} />
                        {i.status === "pending"
                          ? "Ожидает подбора"
                          : "Нет в наличии"}
                      </span>
                    )}
                  </td>
                  <td data-label="Количество">
                    {i.quantity} {i.unit}
                  </td>
                  <td data-label="Цена">{rub(i.unitPriceKopecks)}</td>
                  <td data-label="Сумма">{rub(i.lineTotalKopecks)}</td>
                  <td>
                    {i.shippingEta ? (
                      <div className="flex gap-2">
                        <Truck size={16} />
                        <div>
                          {eta(i, paid).split(paid ? " с даты" : " после")[0]}
                          <small>
                            {paid ? "с даты оплаты" : "после оплаты"}
                          </small>
                        </div>
                      </div>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>
                    <ChevronRight size={17} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!visible.length && (
            <div className="empty">
              <PackageSearch size={32} />
              <h3>Ничего не найдено</h3>
              <button onClick={reset}>Сбросить фильтры</button>
            </div>
          )}
          <div className="summary flex justify-between">
            <span>
              Показано {visible.length} из {data.length}
            </span>
            <b>Итого по заявке · {invoice ? rub(amount) : "—"}</b>
          </div>
        </section>
        <footer>
          <Info size={15} />
          Учебная заявка. Счёт не предназначен для оплаты.
        </footer>
      </main>
      {modal && (
        <Modal
          title={
            modal === "help"
              ? "Как работает кабинет"
              : modal === "buyer"
                ? "Реквизиты плательщика"
                : "Позиция №" + modal.id
          }
          close={() => setModal(null)}
        >
          {modal === "buyer" ? (
            <>
              <h3>{order.payer.name}</h3>
              <dl>
                {Object.entries({
                  ИНН: order.payer.inn,
                  КПП: order.payer.kpp,
                  Адрес: order.payer.address,
                  "Электронная почта": order.payer.email,
                }).map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <p>{order.payer.note}</p>
            </>
          ) : modal === "help" ? (
            <>
              <p>
                В меню «Деморежим» можно посмотреть четыре этапа одной заявки.
                Второй этап соответствует исходным данным. Остальные показывают
                возможное развитие заказа.
              </p>
              <p>
                Нажмите на товар, чтобы сравнить запрос и предложение. CSV
                содержит все позиции текущего этапа. В PDF входят только
                подобранные товары.
              </p>
              <p>Это демонстрация. Оплачивать счёт не нужно.</p>
            </>
          ) : (
            <Details item={modal} paid={paid} />
          )}
        </Modal>
      )}
      {notice && (
        <div role="status" className="toast">
          <CircleCheck size={17} />
          {notice}
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
