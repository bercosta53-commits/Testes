"""Gera a prancha 'Share de investimento por campanha' (Ubots) em SVG e HTML.

Os ângulos do donut são calculados a partir dos valores monetários originais.
Uso: python3 gerar_grafico.py
"""
import math
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

OUT = Path(__file__).resolve().parent

DATA = [
    # campanha, plataforma, investimento, cor, cor do texto interno
    ("Sicoob Cred", "Meta Ads", Decimal("1607.32"), "#243C9A", "#FFFFFF"),
    ("Playbook Viacredi", "Meta Ads", Decimal("1564.76"), "#4969DB", "#FFFFFF"),
    ("Diagnóstico", "Meta Ads", Decimal("1253.75"), "#86A6ED", "#111827"),
    ("Search BOFU", "Google Ads", Decimal("817.66"), "#D23B3B", "#FFFFFF"),
    ("Institucional", "Google Ads", Decimal("81.13"), "#F2B53A", "#111827"),
]

TOTAL = sum(d[2] for d in DATA)

# ---------- verificações ----------
assert TOTAL == Decimal("5324.62"), TOTAL
EXPECTED = ["30,19", "29,39", "23,55", "15,36", "1,52"]


def pct(value: Decimal, digits=2) -> str:
    q = (value / TOTAL * 100).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    return f"{q:.{digits}f}".replace(".", ",")


def brl(value: Decimal) -> str:
    s = f"{value:,.2f}"  # 1,607.32
    return "R$ " + s.replace(",", "X").replace(".", ",").replace("X", ".")


assert [pct(d[2]) for d in DATA] == EXPECTED
meta = sum(d[2] for d in DATA if d[1] == "Meta Ads")
google = sum(d[2] for d in DATA if d[1] == "Google Ads")
assert brl(meta) == "R$ 4.425,83" and pct(meta) == "83,12"
assert brl(google) == "R$ 898,79" and pct(google) == "16,88"
top2 = DATA[0][2] + DATA[1][2]
assert pct(top2) == "59,57"

# ---------- tokens ----------
W, H = 1920, 1080
BG = "#F8FAFC"
INK = "#111827"
MUTED = "#64748B"
RULE = "#E2E8F0"
FONT = "Inter, Manrope, 'Segoe UI', Helvetica, Arial, sans-serif"
M = 120  # margem lateral

# donut
CX, CY = 520, 578
R_OUT = 272
R_IN = R_OUT * 0.64
GAP = 5  # largura (px) dos intervalos radiais entre segmentos


def polar(r, frac):
    """Ponto no círculo; frac 0 = 12h, sentido horário."""
    a = 2 * math.pi * frac
    return CX + r * math.sin(a), CY - r * math.cos(a)


def f(x):
    return f"{x:.2f}"


def sector(f0, f1):
    x0, y0 = polar(R_OUT, f0)
    x1, y1 = polar(R_OUT, f1)
    x2, y2 = polar(R_IN, f1)
    x3, y3 = polar(R_IN, f0)
    large = 1 if (f1 - f0) > 0.5 else 0
    return (
        f"M{f(x0)} {f(y0)} A{f(R_OUT)} {f(R_OUT)} 0 {large} 1 {f(x1)} {f(y1)} "
        f"L{f(x2)} {f(y2)} A{f(R_IN)} {f(R_IN)} 0 {large} 0 {f(x3)} {f(y3)} Z"
    )


parts = []
add = parts.append

add(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" '
    f'font-family="{FONT}" role="img" aria-labelledby="t d">'
)
add('<title id="t">Share de investimento por campanha — Ubots / Mídia paga</title>')
add(
    '<desc id="d">Donut com a distribuição de R$ 5.324,62 entre cinco campanhas: '
    + "; ".join(f"{d[0]} ({d[1]}) {brl(d[2])}, {pct(d[2])}%" for d in DATA)
    + f". Meta Ads {pct(meta)}%, Google Ads {pct(google)}%.</desc>"
)
add(
    "<style>text{font-variant-numeric:tabular-nums;font-feature-settings:'tnum' 1,'cv11' 1;}</style>"
)
add(f'<rect width="{W}" height="{H}" fill="{BG}"/>')

# ---------- cabeçalho ----------
add(
    f'<text x="{M}" y="112" font-size="17" font-weight="600" letter-spacing="2.4" fill="{MUTED}">'
    "UBOTS / MÍDIA PAGA</text>"
)
add(
    f'<text x="{M}" y="176" font-size="52" font-weight="600" letter-spacing="-1.2" fill="{INK}">'
    "Share de investimento por campanha</text>"
)
add(
    f'<text x="{M}" y="220" font-size="23" font-weight="400" fill="{MUTED}">'
    "Distribuição dos recursos entre Meta Ads e Google Ads</text>"
)

# ---------- donut ----------
cum = Decimal(0)
bounds = []
for name, plat, val, color, txt in DATA:
    f0 = float(cum / TOTAL)
    cum += val
    f1 = float(cum / TOTAL)
    bounds.append((f0, f1))
    add(f'<path d="{sector(f0, f1)}" fill="{color}"><title>{name} · {pct(val)}%</title></path>')

# intervalos: linhas radiais na cor do fundo, largura constante para todos os limites
for f0, _ in bounds:
    xa, ya = polar(R_IN - 2, f0)
    xb, yb = polar(R_OUT + 2, f0)
    add(
        f'<line x1="{f(xa)}" y1="{f(ya)}" x2="{f(xb)}" y2="{f(yb)}" '
        f'stroke="{BG}" stroke-width="{GAP}"/>'
    )

# percentuais internos (segmentos com espaço suficiente)
R_MID = (R_OUT + R_IN) / 2
for (name, plat, val, color, txt), (f0, f1) in zip(DATA, bounds):
    if f1 - f0 < 0.08:
        continue
    x, y = polar(R_MID, (f0 + f1) / 2)
    add(
        f'<text x="{f(x)}" y="{f(y + 9)}" text-anchor="middle" font-size="25" '
        f'font-weight="600" fill="{txt}">{pct(val)}%</text>'
    )

# chamada externa para Institucional (1,52%)
f0, f1 = bounds[-1]
fm = (f0 + f1) / 2
px, py = polar(R_OUT + 8, fm)
ex, ey = px - 26, py - 24
lx = ex - 70
add(
    f'<polyline points="{f(px)},{f(py)} {f(ex)},{f(ey)} {f(lx)},{f(ey)}" fill="none" '
    f'stroke="{MUTED}" stroke-width="1.25"/>'
)
add(f'<circle cx="{f(px)}" cy="{f(py)}" r="2.5" fill="{MUTED}"/>')
add(
    f'<text x="{f(lx - 12)}" y="{f(ey + 7)}" text-anchor="end" font-size="20" fill="{MUTED}">'
    f'Institucional <tspan font-weight="600" fill="{INK}">{pct(DATA[-1][2])}%</tspan></text>'
)

# centro
add(
    f'<text x="{CX}" y="{CY + 6}" text-anchor="middle" font-size="46" font-weight="600" '
    f'letter-spacing="-1" fill="{INK}">{brl(TOTAL)}</text>'
)
add(
    f'<text x="{CX}" y="{CY + 44}" text-anchor="middle" font-size="20" fill="{MUTED}">'
    "Investimento total</text>"
)

# ---------- coluna direita: legenda editorial ----------
LX0, LX1 = 1080, W - M
ROW = 84
y = 318


def group_label(y, label, sub):
    add(
        f'<text x="{LX0}" y="{y}" font-size="15" font-weight="600" letter-spacing="2" '
        f'fill="{MUTED}">{label}<tspan font-weight="400" letter-spacing="0.4"> · {sub}</tspan></text>'
    )
    add(
        f'<text x="{LX1}" y="{y}" text-anchor="end" font-size="15" font-weight="600" '
        f'letter-spacing="2" fill="{MUTED}">SHARE</text>'
    )
    add(f'<line x1="{LX0}" y1="{y + 14}" x2="{LX1}" y2="{y + 14}" stroke="{RULE}" stroke-width="1.5"/>')


def row(y, name, val, color, last):
    add(f'<rect x="{LX0}" y="{y + 20}" width="14" height="14" rx="3" fill="{color}"/>')
    add(f'<text x="{LX0 + 32}" y="{y + 34}" font-size="24" font-weight="500" fill="{INK}">{name}</text>')
    add(f'<text x="{LX0 + 32}" y="{y + 63}" font-size="20" fill="{MUTED}">{brl(val)}</text>')
    add(
        f'<text x="{LX1}" y="{y + 54}" text-anchor="end" font-size="36" font-weight="600" '
        f'letter-spacing="-0.8" fill="{INK}">{pct(val)}<tspan font-size="24" font-weight="500" '
        f'fill="{MUTED}" dx="2">%</tspan></text>'
    )
    if not last:
        add(f'<line x1="{LX0 + 32}" y1="{y + ROW}" x2="{LX1}" y2="{y + ROW}" stroke="{RULE}" stroke-width="1"/>')


group_label(y, "META ADS", f"3 campanhas · {brl(meta)}")
y += 22
metas = [d for d in DATA if d[1] == "Meta Ads"]
for i, d in enumerate(metas):
    row(y, d[0], d[2], d[3], i == len(metas) - 1)
    y += ROW

y += 46
group_label(y, "GOOGLE ADS", f"2 campanhas · {brl(google)}")
y += 22
googles = [d for d in DATA if d[1] == "Google Ads"]
for i, d in enumerate(googles):
    row(y, d[0], d[2], d[3], i == len(googles) - 1)
    y += ROW

# ---------- rodapé: consolidação por plataforma ----------
FY = 930  # linha de base dos rótulos
BAR_Y, BAR_H = FY + 18, 10
bar_w = W - 2 * M
meta_w = bar_w * float(meta / TOTAL)
add(f'<line x1="{M}" y1="{FY - 52}" x2="{W - M}" y2="{FY - 52}" stroke="{RULE}" stroke-width="1"/>')
add(
    f'<text x="{M}" y="{FY}" font-size="20" font-weight="500" fill="{INK}">Meta Ads '
    f'<tspan font-weight="600">{pct(meta)}%</tspan>'
    f'<tspan fill="{MUTED}" font-weight="400"> · {brl(meta)}</tspan></text>'
)
add(
    f'<text x="{W - M}" y="{FY}" text-anchor="end" font-size="20" font-weight="500" fill="{INK}">'
    f'<tspan fill="{MUTED}" font-weight="400">{brl(google)} · </tspan>Google Ads '
    f'<tspan font-weight="600">{pct(google)}%</tspan></text>'
)
add(
    f'<text x="{W / 2}" y="{FY}" text-anchor="middle" font-size="15" font-weight="600" '
    f'letter-spacing="2" fill="{MUTED}">CONSOLIDAÇÃO POR PLATAFORMA</text>'
)
add(f'<rect x="{M}" y="{BAR_Y}" width="{f(meta_w - 2)}" height="{BAR_H}" rx="5" fill="#243C9A"/>')
add(
    f'<rect x="{f(M + meta_w + 2)}" y="{BAR_Y}" width="{f(bar_w - meta_w - 2)}" height="{BAR_H}" '
    f'rx="5" fill="#D23B3B"/>'
)

NY = 1016
add(
    f'<text x="{M}" y="{NY}" font-size="20" fill="{MUTED}">Sicoob Cred e Playbook Viacredi concentram '
    f'<tspan font-weight="600" fill="{INK}">{pct(top2)}%</tspan> do investimento.</text>'
)
add(
    f'<text x="{W - M}" y="{NY}" text-anchor="end" font-size="16" fill="{MUTED}">'
    "Fonte: Meta Ads e Google Ads | Período não informado nos relatórios fornecidos.</text>"
)

add("</svg>")
svg = "\n".join(parts)
(OUT / "share_investimento_ubots.svg").write_text(svg, encoding="utf-8")

html = f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ubots — Share de investimento por campanha</title>
<meta name="claude:search" content="Prancha estática 16:9 com gráfico de rosca do share de investimento em mídia paga entre cinco campanhas de Meta Ads e Google Ads, legenda editorial com percentuais e barra de consolidação por plataforma. Visual claro, sóbrio, em azuis e vermelho e amarelo.">
<style>
  html,body{{margin:0;height:100%;background:{BG};}}
  body{{display:flex;align-items:center;justify-content:center;}}
  svg{{width:100%;height:auto;max-height:100vh;display:block;}}
</style>
</head>
<body>
{svg}
</body>
</html>
"""
(OUT / "index.html").write_text(html, encoding="utf-8")
print("ok", brl(TOTAL), [pct(d[2]) for d in DATA], pct(meta), pct(google), pct(top2))
