# Comparable Company Analysis Calculator

This is a browser-based calculator for basic comparable company valuation analysis.

It is designed as a practical investment analysis tool for comparing peer company valuation multiples and applying those multiples to a target company.

## What It Calculates

- Peer EV/Revenue
- Peer EV/EBITDA
- Peer P/E
- Average peer multiples
- Median peer multiples
- Target implied enterprise value
- Target implied equity value
- Target implied share price
- Upside / downside to current price
- Basic valuation status: Undervalued / Fairly Valued / Overvalued

## Use Case

Comparable company analysis is a common investment banking, equity research, corporate finance, and investment analysis method. The basic idea is to look at how similar companies are valued by the market, then apply those valuation multiples to a target company.

## Calculator Logic

```text
Enterprise value = Market cap + net debt

EV/Revenue = enterprise value ÷ revenue
EV/EBITDA = enterprise value ÷ EBITDA
P/E = market cap ÷ net income

Target implied enterprise value = target financial metric × selected peer multiple
Target implied equity value = implied enterprise value - target net debt
Target implied share price = implied equity value ÷ diluted shares
Upside / downside = implied share price ÷ current share price - 1
```

## Files

- `index.html` — calculator interface
- `calculator.js` — comparable company analysis logic
- `style.css` — styling
- `sample-comps.csv` — sample peer company data

## Notes

This is a sample portfolio project. It is not investment advice, a recommendation to buy or sell securities, or a substitute for full due diligence, accounting review, valuation work, risk analysis, or professional financial advice.
