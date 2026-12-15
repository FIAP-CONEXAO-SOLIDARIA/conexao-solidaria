"""Gera o quadro de Event Storming (PNG) a partir do modelo do Qlerify.

Os dados abaixo espelham o workflow `solidario` no Qlerify (posições [coluna, linha],
raias, comandos, read models, hotspots e conexões). Ao mudar o quadro no Qlerify,
atualize esta lista e rode:  python3 tools/event-storming-board.py
Saída: docs/negocio/img/event-storming-board.png
O quadro é desenhado em SVG num arquivo temporário e convertido para PNG com
Playwright (Node + Chromium); o SVG não fica no repositório.
"""
import os
import subprocess
import tempfile
from html import escape
from pathlib import Path

# ---------------------------------------------------------------- dados ----
LANES = [  # (nome, linha inicial, linha final, tipo)
    ("Visitante (anônimo)", 0, 0, "pessoa"),
    ("Doador", 1, 1, "pessoa"),
    ("Gestor ONG", 2, 4, "pessoa"),
    ("[Sistema] Plataforma (API)", 5, 5, "sistema"),
    ("[Sistema] Worker de Doações", 6, 7, "sistema"),
    ("[Externo] Gateway de Pagamento (simulado)", 8, 8, "externo"),
]
GROUPS = [("1. Acesso", 0, 3), ("2. Campanha", 4, 8), ("3. Doação", 9, 15),
          ("4. Transparência", 16, 17), ("5. Encerramento", 18, 21)]
CONTEXTS = {"I": ("Identity", "User"), "C": ("Campaigns", "Campaign"), "D": ("Donations", "Donation")}

# id: (tipo, texto, col, linha, contexto, comando, [read models], hotspots resolvidos, fora do MVP)
N = {
    "GP": ("E", "Gestor ONG Provisionado (realm import)", 0, 5, "I", "ProvisionInitialManager", [], 1, False),
    "GC": ("E", "Gestor ONG Convidado", 1, 2, "I", "InviteManager", [], 0, False),
    "DC": ("E", "Doador Cadastrado", 2, 1, "I", "RegisterDonor", [], 0, False),
    "UA": ("E", "Usuário Autenticado", 3, 1, "I", "AuthenticateUser", [], 0, False),
    "CC": ("E", "Campanha Criada", 4, 2, "C", "CreateCampaign", [], 1, False),
    "CE": ("E", "Campanha Editada", 5, 2, "C", "EditCampaign", ["GetCampaignDetails"], 1, False),
    "CA": ("E", "Campanha Ativada", 6, 2, "C", "ActivateCampaign", ["GetCampaignDetails", "ListManagerCampaigns"], 0, False),
    "NA": ("E", "Nota de Atualização Publicada", 6, 3, "C", "PublishUpdateNote", [], 0, True),
    "CP": ("E", "Campanha Pausada", 7, 3, "C", "PauseCampaign", ["GetCampaignDetails", "ListManagerCampaigns"], 0, False),
    "CI": ("E", "Campanha Inativada", 7, 4, "C", "DeactivateCampaign", ["GetCampaignDetails", "ListManagerCampaigns"], 0, False),
    "CR": ("E", "Campanha Retomada", 8, 3, "C", "ResumeCampaign", ["GetCampaignDetails", "ListManagerCampaigns"], 0, False),
    "CF": ("E", "CPF do Doador Informado (só na 1ª doação)", 9, 1, "I", "ProvideDonorCpf", [], 0, False),
    "IN": ("E", "Intenção de Doação Registrada", 10, 1, "D", "RegisterDonationIntent", ["ListTransparencyPanelCampaigns", "GetCampaignDetails"], 1, False),
    "Q1": ("D", "Campanha ainda está ativa?", 11, 6, "", "", [], 1, False),
    "DR": ("E", "Doação Rejeitada", 12, 7, "D", "RejectDonation", [], 0, False),
    "PS": ("E", "Pagamento Solicitado", 12, 8, "D", "RequestPayment", ["GetCampaignDonationStatus"], 2, False),
    "Q2": ("D", "Pagamento aprovado?", 13, 8, "", "", [], 0, False),
    "RC": ("E", "Doação Recebida", 14, 6, "D", "ConfirmPayment", [], 1, False),
    "PR": ("E", "Pagamento Recusado", 14, 8, "D", "DeclinePayment", [], 0, False),
    "VA": ("E", "Valor Arrecadado Atualizado", 15, 6, "C", "UpdateTotalRaised", [], 0, False),
    "MD": ("E", "Minhas Doações Consultadas", 15, 1, "D", "", ["MyDonations"], 0, False),
    "PA": ("E", "Painel de Transparência Atualizado", 16, 6, "C", "", [], 0, False),
    "PC": ("E", "Painel de Transparência Consultado", 17, 0, "C", "", ["ListTransparencyPanelCampaigns"], 0, False),
    "Q3": ("D", "Como a campanha termina?", 18, 2, "", "", [], 1, False),
    "PZ": ("E", "Prazo da Campanha Encerrado", 19, 5, "C", "CloseExpiredCampaign", ["ListExpiredActiveCampaigns"], 0, False),
    "CN": ("E", "Campanha Cancelada", 19, 3, "C", "CancelCampaign", ["GetCampaignDetails", "ListManagerCampaigns"], 1, False),
    "CO": ("E", "Campanha Concluída", 20, 2, "C", "CompleteCampaign", ["GetCampaignDetails", "ListManagerCampaigns"], 0, False),
    "RS": ("E", "Estorno Solicitado", 20, 8, "D", "RequestRefund", ["ListPaidDonationsByCampaign"], 0, False),
    "ES": ("E", "Doação Estornada", 21, 6, "D", "ConfirmRefund", ["ListPaidDonationsByCampaign"], 0, False),
}
EDGES = [
    ("GP", "GC", ""), ("GC", "DC", ""), ("DC", "UA", ""), ("UA", "CC", ""),
    ("CC", "CE", ""), ("CE", "CA", ""), ("CE", "NA", ""), ("CA", "CP", ""), ("CA", "CI", ""),
    ("CP", "CR", ""), ("CA", "CF", ""), ("CF", "IN", ""), ("IN", "Q1", ""), ("Q1", "DR", "Não"), ("Q1", "PS", "Sim"),
    ("PS", "Q2", ""), ("Q2", "RC", "Sim"), ("Q2", "PR", "Não / Pix exp."), ("RC", "VA", ""),
    ("RC", "MD", ""), ("VA", "PA", ""), ("PA", "PC", ""), ("PC", "Q3", ""),
    ("Q3", "CO", "Objetivo cumprido"), ("Q3", "PZ", "DataFim atingida"), ("Q3", "CN", "Cancelamento"),
    ("PZ", "CO", ""), ("CN", "RS", ""), ("RS", "ES", ""),
]

# --------------------------------------------------------------- layout ----
LABEL_W, HEAD_H, CW, RH = 190, 96, 210, 190
COLS = 22
ROWS = 9
W, H = LABEL_W + COLS * CW + 20, HEAD_H + ROWS * RH + 110
EV_W, EV_H, NOTE_H = 160, 64, 22
C = {
    "event": "#FFA94D", "event_b": "#E8590C", "cmd": "#74C0FC", "cmd_b": "#1971C2",
    "rm": "#8CE99A", "rm_b": "#2B8A3E", "agg": "#FFE066", "agg_b": "#E0A800",
    "dec": "#D0BFFF", "dec_b": "#6741D9", "hot": "#FFC9C9", "hot_b": "#E03131",
    "gray": "#DEE2E6", "gray_b": "#868E96", "text": "#212529", "muted": "#495057",
}
LANE_BG = {"pessoa": "#FFF9DB", "sistema": "#E7F5FF", "externo": "#F3F0FF"}
GROUP_BG = ["#FFE8CC", "#D3F9D8", "#D0EBFF", "#E5DBFF", "#FFDEEB"]


def wrap(text, limit):
    lines, cur = [], ""
    for word in text.split():
        if len(cur) + len(word) + (1 if cur else 0) <= limit:
            cur = f"{cur} {word}".strip()
        else:
            lines.append(cur)
            cur = word
    if cur:
        lines.append(cur)
    return lines


def txt(x, y, s, size=13, weight="normal", color=C["text"], anchor="middle", italic=False):
    style = ' font-style="italic"' if italic else ""
    return (f'<text x="{x:.0f}" y="{y:.0f}" font-size="{size}" font-weight="{weight}" '
            f'fill="{color}" text-anchor="{anchor}"{style}>{escape(s)}</text>')


def cell(col, row):
    return LABEL_W + col * CW, HEAD_H + row * RH


def anchor_box(nid):
    """Retângulo do evento/losango (usado para ligar as setas)."""
    kind, _, col, row, *_ = N[nid]
    x0, y0 = cell(col, row)
    cx = x0 + CW / 2
    if kind == "D":
        cy = y0 + RH / 2
        return cx - 55, cy - 55, cx + 55, cy + 55
    by = y0 + RH - EV_H - 18
    return cx - EV_W / 2, by, cx + EV_W / 2, by + EV_H


out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" '
       f'font-family="Segoe UI, Helvetica, Arial, sans-serif">',
       '<defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" '
       'orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#495057"/></marker>'
       '<filter id="sh" x="-10%" y="-10%" width="130%" height="140%"><feDropShadow dx="1.5" dy="2" '
       'stdDeviation="1.5" flood-opacity="0.25"/></filter></defs>',
       f'<rect width="{W}" height="{H}" fill="#FFFFFF"/>']

# título
out.append(txt(20, 34, "Conexão Solidária: Event Storming (Big Picture + Process Level)", 24, "bold", anchor="start"))
out.append(txt(20, 58, "Exportado do Qlerify, workflow \"solidario\" (2026-12-02). Fluxo da esquerda para a direita; "
               "cada raia é um ator.", 13, color=C["muted"], anchor="start"))

# fases
for i, (name, a, b) in enumerate(GROUPS):
    x0, _ = cell(a, 0)
    x1 = LABEL_W + (b + 1) * CW
    out.append(f'<rect x="{x0 + 2}" y="66" width="{x1 - x0 - 4}" height="26" rx="6" fill="{GROUP_BG[i]}"/>')
    out.append(txt((x0 + x1) / 2, 84, name, 14, "bold"))

# raias
for name, r0, r1, kind in LANES:
    _, y0 = cell(0, r0)
    h = (r1 - r0 + 1) * RH
    out.append(f'<rect x="10" y="{y0 + 2}" width="{W - 20}" height="{h - 4}" rx="8" fill="{LANE_BG[kind]}" '
               f'stroke="#CED4DA"/>')
    out.append(f'<rect x="10" y="{y0 + 2}" width="{LABEL_W - 14}" height="{h - 4}" rx="8" fill="#F8F9FA" '
               f'stroke="#CED4DA"/>')
    lines = wrap(name, 20)
    cy = y0 + h / 2 - (len(lines) - 1) * 9
    for i, line in enumerate(lines):
        out.append(txt(10 + (LABEL_W - 14) / 2, cy + i * 18 + 5, line, 14, "bold"))

# setas (antes dos cartões, para ficarem por baixo)
for a, b, label in EDGES:
    ax0, ay0, ax1, ay1 = anchor_box(a)
    bx0, by0, bx1, by1 = anchor_box(b)
    sx, sy = ax1, (ay0 + ay1) / 2
    tx, ty = bx0, (by0 + by1) / 2
    if N[a][0] == "D":  # losango: sai pelo vértice mais próximo do destino
        if ty < sy - 20:
            sx, sy = (ax0 + ax1) / 2, ay0
        elif ty > sy + 20:
            sx, sy = (ax0 + ax1) / 2, ay1
    dx = max(40, (tx - sx) / 2)
    path = f"M{sx:.0f},{sy:.0f} C{sx + dx:.0f},{sy:.0f} {tx - dx:.0f},{ty:.0f} {tx - 2:.0f},{ty:.0f}"
    if sx in ((ax0 + ax1) / 2,):  # saída vertical
        path = f"M{sx:.0f},{sy:.0f} C{sx:.0f},{ty:.0f} {sx:.0f},{ty:.0f} {tx - 2:.0f},{ty:.0f}"
    dash = ' stroke-dasharray="6 5"' if N[b][8] else ""
    out.append(f'<path d="{path}" fill="none" stroke="#495057" stroke-width="1.6"{dash} marker-end="url(#arr)"/>')
    if label:
        w = len(label) * 7 + 12
        if abs(ty - sy) < 20:  # mesma linha: rótulo acima do meio da seta
            lx, ly = (sx + tx) / 2 + w / 2, ty - 12
        else:
            lx, ly = tx - 8, ty - 8
        out.append(f'<rect x="{lx - w:.0f}" y="{ly - 14:.0f}" width="{w}" height="19" rx="9" fill="#FFFFFF" '
                   f'stroke="{C["dec_b"]}"/>')
        out.append(txt(lx - w / 2, ly, label, 11, "bold", C["dec_b"]))

# cartões
for nid, (kind, label, col, row, ctx, cmd, rms, hot, out_mvp) in N.items():
    x0, y0 = cell(col, row)
    cx = x0 + CW / 2
    if kind == "D":
        cy = y0 + RH / 2
        out.append(f'<polygon points="{cx},{cy - 55} {cx + 55},{cy} {cx},{cy + 55} {cx - 55},{cy}" '
                   f'fill="{C["dec"]}" stroke="{C["dec_b"]}" stroke-width="1.5" filter="url(#sh)"/>')
        lines = wrap(label, 13)
        for i, line in enumerate(lines):
            out.append(txt(cx, cy - (len(lines) - 1) * 7 + i * 14 + 4, line, 11, "bold"))
    else:
        ex0, ey0, _, _ = anchor_box(nid)
        fill, stroke = (C["gray"], C["gray_b"]) if out_mvp else (C["event"], C["event_b"])
        # read models (verde) e comando (azul) empilhados acima do evento
        notes = [("rm", r) for r in rms] + ([("cmd", cmd)] if cmd else [])
        ny = ey0 - 6 - len(notes) * (NOTE_H + 4)
        for nkind, ntext in notes:
            nf, nb = (C["gray"], C["gray_b"]) if out_mvp else (C[nkind], C[nkind + "_b"])
            out.append(f'<rect x="{cx - EV_W / 2 + 6}" y="{ny}" width="{EV_W - 12}" height="{NOTE_H}" rx="3" '
                       f'fill="{nf}" stroke="{nb}"/>')
            size = 11 if len(ntext) <= 24 else 10 if len(ntext) <= 28 else 9
            out.append(txt(cx, ny + 15, ntext, size, color=C["text"]))
            ny += NOTE_H + 4
        out.append(f'<rect x="{ex0}" y="{ey0}" width="{EV_W}" height="{EV_H}" rx="4" fill="{fill}" '
                   f'stroke="{stroke}" stroke-width="1.5" filter="url(#sh)"/>')
        lines = wrap(label + (" (fora do MVP)" if out_mvp else ""), 22)
        for i, line in enumerate(lines[:3]):
            out.append(txt(cx, ey0 + EV_H / 2 - (min(len(lines), 3) - 1) * 8 + i * 16 + 2, line, 13, "bold"))
        # agregado (amarelo) como etiqueta embaixo do evento
        ctx_name, agg = CONTEXTS[ctx]
        tag = f"{agg} · {ctx_name}"
        tw = len(tag) * 6.2 + 12
        out.append(f'<rect x="{cx - tw / 2:.0f}" y="{ey0 + EV_H + 3}" width="{tw:.0f}" height="15" rx="3" '
                   f'fill="{C["agg"]}" stroke="{C["agg_b"]}"/>')
        out.append(txt(cx, ey0 + EV_H + 14, tag, 10, color=C["text"]))
    if hot:
        bx, by = (cx + 40, y0 + RH / 2 - 62) if kind == "D" else (cx + EV_W / 2 - 6, anchor_box(nid)[1] - 8)
        badge = f"✓ {hot} hotspot" + ("s" if hot > 1 else "")
        bw = len(badge) * 6.4 + 10
        out.append(f'<rect x="{bx - bw + 14:.0f}" y="{by - 2:.0f}" width="{bw:.0f}" height="16" rx="8" '
                   f'fill="{C["hot"]}" stroke="{C["hot_b"]}"/>')
        out.append(txt(bx - bw / 2 + 14, by + 10, badge, 10, "bold", C["hot_b"]))

# legenda
ly = H - 70
items = [("event", "Evento de domínio"), ("cmd", "Comando"), ("rm", "Read model (o que o ator vê antes de agir)"),
         ("agg", "Agregado · bounded context"), ("dec", "Decisão (losango)"), ("hot", "Hotspot resolvido"),
         ("gray", "Fora do MVP")]
x = 20
out.append(txt(20, ly - 12, "Legenda", 14, "bold", anchor="start"))
for key, name in items:
    out.append(f'<rect x="{x}" y="{ly}" width="26" height="18" rx="3" fill="{C[key]}" stroke="{C[key + "_b"]}"/>')
    out.append(txt(x + 34, ly + 14, name, 13, anchor="start"))
    x += 34 + len(name) * 7.2 + 30
out.append(txt(20, ly + 46, "Regras de negócio (Given-When-Then) e decisões: docs/negocio/event-storming.md "
               "e CONTEXTO.md, seção 6.", 12, color=C["muted"], anchor="start"))
out.append("</svg>")

# SVG temporário -> PNG com Playwright (Node).
SHOT_JS = """
const fs = require('fs');
const { chromium } = require('playwright');
const [src, dest, scale] = process.argv.slice(1);
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: Number(scale) });
  await page.setContent('<html><body style="margin:0">' + fs.readFileSync(src, 'utf8') + '</body></html>');
  await page.locator('svg').first().screenshot({ path: dest });
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
"""
SCALE = 2  # deviceScaleFactor: PNG com o dobro da resolução do SVG

dest = Path(__file__).resolve().parent.parent / "docs/negocio/img/event-storming-board.png"
with tempfile.TemporaryDirectory() as tmp:
    src = os.path.join(tmp, "event-storming-board.svg")
    Path(src).write_text("\n".join(out), encoding="utf-8")
    subprocess.run(["node", "-e", SHOT_JS, src, str(dest), str(SCALE)], check=True, cwd=tmp)
print(f"ok: {dest} ({W}x{H}, escala {SCALE}x)")
