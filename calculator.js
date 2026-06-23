function currency(value) {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  });
}

function price(value) {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function percent(value) {
  if (!isFinite(value)) return "N/A";
  return (value * 100).toFixed(2) + "%";
}

function multiple(value) {
  if (!isFinite(value)) return "N/A";
  return value.toFixed(1) + "x";
}

function median(values) {
  const clean = values.filter(v => isFinite(v) && v > 0).sort((a, b) => a - b);
  if (clean.length === 0) return 0;
  const mid = Math.floor(clean.length / 2);
  if (clean.length % 2 === 0) {
    return (clean[mid - 1] + clean[mid]) / 2;
  }
  return clean[mid];
}

function average(values) {
  const clean = values.filter(v => isFinite(v) && v > 0);
  if (clean.length === 0) return 0;
  return clean.reduce((sum, value) => sum + value, 0) / clean.length;
}

function getInput(id) {
  return Number(document.getElementById(id).value) || 0;
}

function getText(id) {
  return document.getElementById(id).value || "";
}

function getValuationStatus(upsideDownside) {
  if (upsideDownside >= 0.15) {
    return {
      status: "Undervalued",
      explanation: "The comps-based implied price is meaningfully above the current share price based on the entered peer assumptions."
    };
  }

  if (upsideDownside <= -0.15) {
    return {
      status: "Overvalued",
      explanation: "The comps-based implied price is meaningfully below the current share price based on the entered peer assumptions."
    };
  }

  return {
    status: "Fairly Valued",
    explanation: "The comps-based implied price is relatively close to the current share price based on the entered peer assumptions."
  };
}

function calculateComps() {
  const targetName = getText("targetName") || "Target Company";
  const targetCurrentPrice = getInput("targetCurrentPrice");
  const targetShares = getInput("targetShares");
  const targetNetDebt = getInput("targetNetDebt");
  const targetRevenue = getInput("targetRevenue");
  const targetEbitda = getInput("targetEbitda");
  const targetNetIncome = getInput("targetNetIncome");
  const valuationMethod = document.getElementById("valuationMethod").value;

  if (!targetCurrentPrice || !targetShares || !targetRevenue || !targetEbitda || !targetNetIncome) {
    document.getElementById("results").innerHTML = "<p>Please complete the core target company fields.</p>";
    return;
  }

  const peers = [1, 2, 3, 4].map(i => {
    const name = getText(`peer${i}Name`) || `Peer ${i}`;
    const marketCap = getInput(`peer${i}MarketCap`);
    const netDebt = getInput(`peer${i}NetDebt`);
    const revenue = getInput(`peer${i}Revenue`);
    const ebitda = getInput(`peer${i}Ebitda`);
    const netIncome = getInput(`peer${i}NetIncome`);
    const enterpriseValue = marketCap + netDebt;

    return {
      name,
      marketCap,
      netDebt,
      revenue,
      ebitda,
      netIncome,
      enterpriseValue,
      evRevenue: revenue > 0 ? enterpriseValue / revenue : 0,
      evEbitda: ebitda > 0 ? enterpriseValue / ebitda : 0,
      pe: netIncome > 0 ? marketCap / netIncome : 0
    };
  });

  const evRevenueValues = peers.map(peer => peer.evRevenue);
  const evEbitdaValues = peers.map(peer => peer.evEbitda);
  const peValues = peers.map(peer => peer.pe);

  const avgEvRevenue = average(evRevenueValues);
  const avgEvEbitda = average(evEbitdaValues);
  const avgPe = average(peValues);

  const medEvRevenue = median(evRevenueValues);
  const medEvEbitda = median(evEbitdaValues);
  const medPe = median(peValues);

  const selectedEvRevenue = valuationMethod === "average" ? avgEvRevenue : medEvRevenue;
  const selectedEvEbitda = valuationMethod === "average" ? avgEvEbitda : medEvEbitda;
  const selectedPe = valuationMethod === "average" ? avgPe : medPe;

  const impliedEvFromRevenue = targetRevenue * selectedEvRevenue;
  const impliedEquityFromRevenue = impliedEvFromRevenue - targetNetDebt;
  const impliedPriceFromRevenue = impliedEquityFromRevenue / targetShares;

  const impliedEvFromEbitda = targetEbitda * selectedEvEbitda;
  const impliedEquityFromEbitda = impliedEvFromEbitda - targetNetDebt;
  const impliedPriceFromEbitda = impliedEquityFromEbitda / targetShares;

  const impliedEquityFromPe = targetNetIncome * selectedPe;
  const impliedPriceFromPe = impliedEquityFromPe / targetShares;

  const blendedPrice = (impliedPriceFromRevenue + impliedPriceFromEbitda + impliedPriceFromPe) / 3;
  const upsideDownside = blendedPrice / targetCurrentPrice - 1;

  const status = getValuationStatus(upsideDownside);

  const peerRows = peers.map(peer => `
    <tr>
      <td>${peer.name}</td>
      <td>${currency(peer.enterpriseValue)}</td>
      <td>${multiple(peer.evRevenue)}</td>
      <td>${multiple(peer.evEbitda)}</td>
      <td>${multiple(peer.pe)}</td>
    </tr>
  `).join("");

  document.getElementById("results").innerHTML = `
    <div class="result-grid">
      <div><span>Target Company</span><strong>${targetName}</strong></div>
      <div><span>Method Used</span><strong>${valuationMethod}</strong></div>
      <div><span>Average EV/Revenue</span><strong>${multiple(avgEvRevenue)}</strong></div>
      <div><span>Median EV/Revenue</span><strong>${multiple(medEvRevenue)}</strong></div>
      <div><span>Average EV/EBITDA</span><strong>${multiple(avgEvEbitda)}</strong></div>
      <div><span>Median EV/EBITDA</span><strong>${multiple(medEvEbitda)}</strong></div>
      <div><span>Average P/E</span><strong>${multiple(avgPe)}</strong></div>
      <div><span>Median P/E</span><strong>${multiple(medPe)}</strong></div>
      <div><span>EV/Revenue Implied Price</span><strong>${price(impliedPriceFromRevenue)}</strong></div>
      <div><span>EV/EBITDA Implied Price</span><strong>${price(impliedPriceFromEbitda)}</strong></div>
      <div><span>P/E Implied Price</span><strong>${price(impliedPriceFromPe)}</strong></div>
      <div><span>Blended Implied Price</span><strong>${price(blendedPrice)}</strong></div>
      <div><span>Current Share Price</span><strong>${price(targetCurrentPrice)}</strong></div>
      <div><span>Upside / Downside</span><strong>${percent(upsideDownside)}</strong></div>
    </div>

    <div class="deal ${status.status.toLowerCase().replace(" ", "-")}">
      <h3>Comps Valuation Status: ${status.status}</h3>
      <p>${status.explanation}</p>
    </div>

    <h3>Peer Multiples</h3>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Peer</th>
            <th>Enterprise Value</th>
            <th>EV/Revenue</th>
            <th>EV/EBITDA</th>
            <th>P/E</th>
          </tr>
        </thead>
        <tbody>${peerRows}</tbody>
      </table>
    </div>
  `;
}
