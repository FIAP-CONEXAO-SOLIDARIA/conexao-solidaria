"""Gera os Bounded Context Canvas (modelo DDD Crew) em Markdown e PNG.

Uso: python3 tools/bounded-context-canvas.py
Saídas: docs/negocio/bounded-context.md e docs/negocio/img/canvas-<contexto>.png
Os PNG são capturados de páginas HTML temporárias com Playwright (Node + Chromium);
os HTML não ficam no repositório.
"""
import html, json, pathlib, subprocess, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
CTX = [
 {"id":"identity","nome":"Identidade e Acesso","code":"Identity",
  "proposito":"Permitir que doadores se cadastrem e que gestores e doadores entrem na plataforma com a permissão certa.",
  "dominio":"Generic","modelo":"Compliance (segurança e dados pessoais)","evolucao":"Commodity (Keycloak)",
  "papeis":["Gateway: porta de entrada de todos os usuários","Enforcer: define quem pode gerenciar campanhas"],
  "entrada":[("Visitante","Cadastrar doador nas páginas do Keycloak (RegisterDonor)"),("Doador","Informar CPF na primeira doação (ProvideDonorCpf)"),("Gestor ONG","Convidar gestor (InviteManager)"),("Doador / Gestor ONG","Autenticar (AuthenticateUser)"),("Implantação","Provisionar primeiro gestor (ProvisionInitialManager)")],
  "saida":[("Campanhas","JWT com a role GestorONG ou Doador"),("Doações","JWT com o id do doador"),("Doações","Evento CPF do Doador Informado (id, nome e CPF)"),("Keycloak","Criar usuário e enviar convite por e-mail")],
  "linguagem":[("Doador","Usuário público que se cadastra e doa"),("GestorONG","Usuário da ONG que gerencia campanhas"),("Visitante","Pessoa sem login; não é role"),("Convite de Gestor","E-mail para o novo gestor definir a senha"),("Realm","Configuração de usuários e roles no Keycloak")],
  "decisoes":["E-mail único; CPF com dígito verificador válido e único","CPF pedido uma vez só, na primeira doação; não muda depois","Cadastro público só cria Doador, nunca GestorONG","Primeiro GestorONG vem no import do realm, com senha temporária","Novos gestores só entram por convite","Senha guardada só como hash, no Keycloak"],
  "premissas":["Keycloak roda no próprio cluster","Login com Google entra no MVP"],
  "metricas":["Cadastros recusados por CPF ou e-mail repetido","Tentativas de acesso negadas (401/403)"],
  "questoes":["RF3 cita BCrypt; o Keycloak usa Argon2 por padrão (ADR 0001)"]},
 {"id":"campaigns","nome":"Campanhas","code":"Campaigns",
  "proposito":"Permitir que a ONG crie e gerencie campanhas de arrecadação e mostre publicamente quanto cada uma arrecadou.",
  "dominio":"Core","modelo":"Engajamento (atrair e manter doadores)","evolucao":"Sob medida (custom built)",
  "papeis":["Execution: ciclo de vida da campanha","Analysis: Painel de Transparência (read model)"],
  "entrada":[("Gestor ONG","Criar, editar, ativar, inativar, pausar, retomar, concluir e cancelar campanha"),("Agendador","Encerrar campanha vencida (CloseExpiredCampaign)"),("Doações","Doação Recebida: somar no total (UpdateTotalRaised)"),("Doações","Doação Estornada: indicar estorno no painel"),("Visitante","Consultar o Painel de Transparência")],
  "saida":[("Doações","Campanha Ativada, Pausada, Retomada, Inativada, Concluída, Cancelada"),("Doações","Status da campanha para aceitar ou recusar doação")],
  "linguagem":[("Campanha","Ação de arrecadação com meta e período"),("Meta Financeira","Valor-alvo, maior que zero"),("Valor Total Arrecadado","Soma das doações recebidas"),("Campanha Inativa","Criada, mas ainda não publicada"),("Campanha Pausada","Visível no painel, sem aceitar doação"),("Painel de Transparência","Lista pública de campanhas e totais")],
  "decisoes":["DataFim não pode estar no passado; meta maior que zero","Nasce Ativa por padrão, ou Inativa para preparar","Edição R1 a R4: com doações, meta só aumenta e DataFim só prorroga","Inativar só sem doações; pausar mantém no painel","Meta 100% não encerra; ao atingir a DataFim conclui sozinha","Concluída e Cancelada são estados finais","Painel: Ativas e Pausadas; filtro para encerradas; Inativa nunca aparece"],
  "premissas":["O total só muda por eventos vindos de Doações"],
  "metricas":["Campanhas que atingem a meta","Tempo até o painel mostrar uma doação recebida"],
  "questoes":["Onde guardar a imagem de capa (ADR da Fase 2)"]},
 {"id":"donations","nome":"Doações","code":"Donations",
  "proposito":"Receber doações para as campanhas, cobrar pelo gateway e garantir que cada doação conte uma única vez e volte ao doador se a campanha for cancelada.",
  "dominio":"Core","modelo":"Receita (arrecadação da ONG)","evolucao":"Sob medida (custom built)",
  "papeis":["Execution: intenção, pagamento e estorno","Gateway: integração com o gateway de pagamento"],
  "entrada":[("Identidade","CPF do Doador Informado (cópia local do doador)"),("Doador","Registrar intenção de doação (RegisterDonationIntent)"),("Doador","Consultar Minhas Doações"),("Gateway de Pagamento","Pagamento aprovado ou recusado; estorno confirmado"),("Campanhas","Campanha Cancelada: solicitar estorno das doações pagas"),("Campanhas","Mudanças de status da campanha")],
  "saida":[("Gateway de Pagamento","Solicitar pagamento (Pix ou Cartão)"),("Gateway de Pagamento","Solicitar estorno"),("Campanhas","Doação Recebida"),("Campanhas","Doação Estornada")],
  "linguagem":[("Intenção de Doação","Pedido de doação; ainda não soma"),("Doação Recebida","Pagamento aprovado; soma no total"),("Doação Estornada","Devolvida porque a campanha foi cancelada"),("Método de Pagamento","Pix ou Cartão"),("Minhas Doações","O que o doador vê das próprias doações")],
  "decisoes":["Só doa quem já informou o CPF","Valor mínimo de R$ 1,00","Só aceita doação para campanha Ativa, não pausada, dentro do período","Pix expira em 30 minutos","A ONG não guarda os dados do cartão","Cada doação soma uma única vez e é estornada uma única vez","Cancelamento estorna automaticamente as doações pagas","O doador vê só as próprias doações"],
  "premissas":["Gateway simulado no MVP","Estorno de pagamento aprovado sempre funciona no simulado"],
  "metricas":["Taxa de pagamentos aprovados","Tempo entre a intenção e a doação recebida"],
  "questoes":["Como o aviso do Pix chega à plataforma (ADR da Fase 2)"]},
]

def md(c):
    l=[f"## {c['nome']} (`{c['code']}`)\n", f"![Canvas {c['nome']}](img/canvas-{c['id']}.png)\n",
       f"**Propósito:** {c['proposito']}\n",
       "| Classificação estratégica | |","|---|---|",
       f"| Domínio | {c['dominio']} |",f"| Modelo de negócio | {c['modelo']} |",f"| Evolução | {c['evolucao']} |","",
       "**Papéis no domínio:** "+"; ".join(c['papeis'])+"\n",
       "**Comunicação de entrada**\n","| Quem | Mensagem |","|---|---|",*[f"| {a} | {b} |" for a,b in c['entrada']],"",
       "**Comunicação de saída**\n","| Para | Mensagem |","|---|---|",*[f"| {a} | {b} |" for a,b in c['saida']],"",
       "**Linguagem ubíqua**\n","| Termo | Significado |","|---|---|",*[f"| {a} | {b} |" for a,b in c['linguagem']],"",
       "**Decisões de negócio**\n",*[f"- {d}" for d in c['decisoes']],"",
       "**Premissas:** "+"; ".join(c['premissas'])+"\n",
       "**Métricas de verificação:** "+"; ".join(c['metricas'])+"\n",
       "**Questões em aberto:** "+"; ".join(c['questoes'])+"\n"]
    return "\n".join(l)

def ul(items): return "<ul>"+"".join(f"<li>{html.escape(i)}</li>" for i in items)+"</ul>"
def pairs(items,sep=" → "): return "<ul>"+"".join(f"<li><b>{html.escape(a)}</b>{sep}{html.escape(b)}</li>" for a,b in items)+"</ul>"

def page(c):
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>
body{{margin:0;font-family:Inter,Segoe UI,Arial,sans-serif;background:#fff;color:#1f2937}}
.c{{width:1500px;padding:24px;box-sizing:border-box;display:grid;gap:10px;
grid-template-columns:1fr 1.25fr 1fr;grid-template-areas:"name name name" "purpose lang inb" "strat lang inb" "roles dec out" "assume dec out" "metrics q out"}}
.b{{border:2px solid #374151;border-radius:8px;padding:10px 14px;font-size:15px;line-height:1.35}}
.b h3{{margin:0 0 6px;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:#4b5563}}
ul{{margin:0;padding-left:18px}} li{{margin:2px 0}}
.name{{grid-area:name;background:#1e3a8a;color:#fff;border-color:#1e3a8a}} .name h1{{margin:0;font-size:28px}} .name span{{opacity:.85;font-size:16px}}
.purpose{{grid-area:purpose;background:#eff6ff}} .strat{{grid-area:strat;background:#eff6ff}} .roles{{grid-area:roles;background:#eff6ff}}
.lang{{grid-area:lang;background:#fefce8}} .dec{{grid-area:dec;background:#fefce8}}
.inb{{grid-area:inb;background:#ecfdf5}} .out{{grid-area:out;background:#fff7ed}}
.assume{{grid-area:assume;background:#f5f3ff}} .metrics{{grid-area:metrics;background:#f5f3ff}} .q{{grid-area:q;background:#fef2f2}}
.tag{{display:inline-block;background:#1e3a8a;color:#fff;border-radius:4px;padding:1px 8px;margin-right:6px;font-size:13px}}
</style></head><body><div class="c">
<div class="b name"><h1>{html.escape(c['nome'])}</h1><span>Bounded Context Canvas · <code>{c['code']}</code> · Conexão Solidária</span></div>
<div class="b purpose"><h3>Propósito</h3>{html.escape(c['proposito'])}</div>
<div class="b strat"><h3>Classificação estratégica</h3><span class="tag">Domínio</span>{c['dominio']}<br><span class="tag">Negócio</span>{html.escape(c['modelo'])}<br><span class="tag">Evolução</span>{html.escape(c['evolucao'])}</div>
<div class="b roles"><h3>Papéis no domínio</h3>{ul(c['papeis'])}</div>
<div class="b lang"><h3>Linguagem ubíqua</h3>{pairs(c['linguagem'],': ')}</div>
<div class="b dec"><h3>Decisões de negócio</h3>{ul(c['decisoes'])}</div>
<div class="b inb"><h3>Comunicação de entrada</h3>{pairs(c['entrada'])}</div>
<div class="b out"><h3>Comunicação de saída</h3>{pairs(c['saida'])}</div>
<div class="b assume"><h3>Premissas</h3>{ul(c['premissas'])}</div>
<div class="b metrics"><h3>Métricas de verificação</h3>{ul(c['metricas'])}</div>
<div class="b q"><h3>Questões em aberto</h3>{ul(c['questoes'])}</div>
</div></body></html>"""

out=ROOT/"docs/negocio"
head="""# Bounded Contexts: Conexão Solidária

> Um Bounded Context Canvas por bounded context, no modelo do [DDD Crew](https://github.com/ddd-crew/bounded-context-canvas). Mostra cada contexto **por dentro**: propósito, classificação estratégica, mensagens que entram e saem, linguagem e decisões de negócio. Para ver como os contextos se ligam, veja o [Bounded Context Map](bounded-context-map.md).
>
> Gerado por [`tools/bounded-context-canvas.py`](../../tools/bounded-context-canvas.py). Ao mudar uma regra, atualize os dados no script e rode `python3 tools/bounded-context-canvas.py`.

"""
(out/"bounded-context.md").write_text(head+"\n---\n\n".join(md(c) for c in CTX),encoding="utf-8")

# PNG: cada canvas vira uma página HTML temporária, fotografada com Playwright (Node).
SHOT_JS = """
const { chromium } = require('playwright');
const jobs = JSON.parse(process.argv[1]);
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1500, height: 800 }, deviceScaleFactor: 2 });
  for (const [src, dest] of jobs) {
    await page.goto('file://' + src);
    await page.locator('.c').screenshot({ path: dest });
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
"""
with tempfile.TemporaryDirectory() as tmp:
    jobs=[]
    for c in CTX:
        src=pathlib.Path(tmp)/f"canvas-{c['id']}.html"
        src.write_text(page(c),encoding="utf-8")
        jobs.append([str(src), str(out/f"img/canvas-{c['id']}.png")])
    subprocess.run(["node","-e",SHOT_JS,json.dumps(jobs)],check=True,cwd=tmp)
print("ok")
