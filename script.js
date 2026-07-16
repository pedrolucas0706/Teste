const API_URL = "https://brapi.dev/api/quote/VALE3,PETR4";

const elements = {
  VALE3: {
    price: document.getElementById("vale-price"),
    change: document.getElementById("vale-change"),
    meta: document.getElementById("vale-meta"),
  },
  PETR4: {
    price: document.getElementById("petr-price"),
    change: document.getElementById("petr-change"),
    meta: document.getElementById("petr-meta"),
  },
};

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function renderQuote(quote) {
  const el = elements[quote.symbol];
  if (!el) return;

  el.price.textContent = currencyFormatter.format(quote.regularMarketPrice);

  const changePercent = quote.regularMarketChangePercent ?? 0;
  const isUp = changePercent >= 0;
  el.change.textContent = `${isUp ? "▲" : "▼"} ${changePercent.toFixed(2)}%`;
  el.change.classList.remove("up", "down");
  el.change.classList.add(isUp ? "up" : "down");

  const updatedAt = quote.regularMarketTime
    ? new Date(quote.regularMarketTime).toLocaleString("pt-BR")
    : "horário indisponível";
  el.meta.textContent = `Atualizado em ${updatedAt}`;
}

function renderError(symbol) {
  const el = elements[symbol];
  if (!el) return;
  el.price.textContent = "--";
  el.change.textContent = "";
  el.meta.textContent = "Não foi possível carregar a cotação.";
}

async function loadQuotes() {
  const button = document.getElementById("refresh-btn");
  button.disabled = true;
  button.textContent = "Atualizando...";

  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();

    if (!data.results || data.results.length === 0) {
      throw new Error("Sem resultados na resposta da API.");
    }

    data.results.forEach(renderQuote);
  } catch (error) {
    console.error("Erro ao buscar cotações:", error);
    renderError("VALE3");
    renderError("PETR4");
  } finally {
    button.disabled = false;
    button.textContent = "Atualizar cotações";
  }
}

document.getElementById("refresh-btn").addEventListener("click", loadQuotes);
loadQuotes();
