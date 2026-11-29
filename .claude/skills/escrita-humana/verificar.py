#!/usr/bin/env python3
"""Aponta marcas de texto gerado por IA num arquivo em português.

Uso: python3 verificar.py <arquivo> [<arquivo> ...]   ("-" lê da entrada padrão)
Base: Wikipédia:Sinais de texto gerado por inteligência artificial (WP:SINAISDEIA).
Cada aviso é um ponto para reler, não uma correção automática.
Sai com código 1 se encontrar marca "forte".
"""
import re
import sys

F, A = "forte", "atenção"

# (nível, categoria, expressão regular). Todas sem distinção de maiúsculas.
REGRAS = [
    # Importância inflada e legado
    (F, "importância inflada", r"\b(papel|momento|marco|ponto|fator|elemento)s? (crucia(l|is)|fundamenta(l|is)|vita(l|is)|decisivos?|significativos?|central|centrais)\b"),
    (F, "importância inflada", r"\bdesempenha(m|ndo|r|ram|va)? (um )?papel\b"),
    (F, "importância inflada", r"\b(ponto de virada|marca indelével|legado duradouro|profundamente enraizad[ao]s?|preparando o terreno|preparou o terreno|cenário em (evolução|transformação)|ponto focal)\b"),
    (F, "importância inflada", r"\b(é|são|serve como|servindo como) (um |uma )?(verdadeir[oa] )?(testemunho|lembrete)\b"),
    (F, "importância inflada", r"\b(reflete|refletem|refletindo) (as |uma )?tendências mais amplas\b"),
    (F, "importância inflada", r"\b(debates?|discussões|reflexões|contexto) mais amplo?s?\b"),
    # Análise superficial com gerúndio
    (F, "comentário no gerúndio", r",\s*(destacando|sublinhando|enfatizando|ressaltando|evidenciando|reforçando|refletindo|simbolizando|consolidando|fomentando|cultivando|garantindo|contribuindo para|demonstrando|ilustrando|exemplificando)\b"),
    (F, "análise superficial", r"\b(percepções|insights) valios[ao]s\b|\b(alinha-se|alinham-se|ressoa|ressoam) (com|a)\b"),
    # Tom publicitário
    (F, "tom publicitário", r"\b(vibrantes?|ostenta(m|ndo)?|aninhad[ao]s?|no coração d[aoe]|gama diversificada|tapeçaria|de tirar o fôlego|deslumbrantes?|renomad[ao]s?)\b"),
    (F, "tom publicitário", r"\bric[ao]s? (patrimônio|herança|cultura|história|tradição|diversidade|tapeçaria)\b"),
    (A, "tom publicitário", r"\b(beleza natural|compromisso com|inovador(a|es|as)?|exemplifica(m|ndo)?|contando com)\b"),
    # Associação vaga e autoridade vaga
    (A, "associação vaga", r"\b(em conexão com|em associação com|associad[ao]s? (a|à|ao|aos|às)|conectad[ao]s? (a|com))\b"),
    (F, "autoridade vaga", r"\b(especialistas|críticos|observadores|pesquisadores|estudiosos|analistas) (afirmam|argumentam|apontam|destacam|sugerem|citaram|consideram)\b"),
    (F, "autoridade vaga", r"\b(relatórios do setor|diversas fontes|várias fontes|várias publicações|muitos especialistas)\b"),
    # Notoriedade e mídia
    (F, "notoriedade/mídia", r"\b(cobertura independente|publicações especializadas|presença ativa nas redes|veículos de comunicação (locais|regionais|nacionais))\b"),
    # Fecho padronizado
    (F, "fecho padronizado", r"\b(apesar (desses|destes|dos) desafios|perspectivas futuras|desafios e (legado|perspectivas|caminhos))\b"),
    (F, "resumo de fechamento", r"(^|[.!?]\s+)(em resumo|em suma|em síntese|em conclusão|de modo geral|resumindo)\b"),
    # Fuga do "é"
    (F, "fuga do é/tem", r"\b(serve|servem|servindo|serviu) como\b|\b(ergue-se|erguem-se) como\b|\bdetém a distinção\b"),
    (A, "fuga do é/tem", r"\b(funciona|funcionam|atua|atuam|opera|operam) como\b|\brefere-se a\b"),
    # Vocabulário de IA
    (F, "vocabulário de IA", r"\b(crucia(l|is)|meticulos[ao]s?|meticulosamente|intrincad[ao]s?|robust[ao]s?|potencializa\w*|alavanca(r|ndo|m)|fomenta(r|ndo|m)?|angaria\w*|aprimora\w*|sublinha(r|ndo|m)?|mergulha(r|ndo)? (fundo |a fundo )?(n[oa]s?|em)|aprofundar-se|análise aprofundada|desvenda\w*|navegar (pel|n)[oa]s?|jornada)\b"),
    (F, "vocabulário de IA", r"\b(ponto|papel|fator|elemento|questão|conceito)s?-chave\b"),
    (A, "vocabulário de IA", r"\b(vita(l|is)|duradour[ao]s?|valios[ao]s?|panorama|complexidades|destaca(r|ndo|m)?|enfatiza(r|ndo|m)?|um verdadeiro|uma verdadeira)\b"),
    (A, "vocabulário de IA", r"(?<!ensino )(?<!Ensino )\bfundamenta(l|is)\b"),
    (A, "vocabulário de IA", r"\bcenário (global|atual|mundial|regional|nacional|político|econômico|contemporâneo)\b"),
    # Paralelismo negativo
    (F, "paralelismo negativo", r"\bnão (apenas|só|somente)\b[^.!?]{0,80}\bmas (também|sim)\b"),
    (F, "paralelismo negativo", r"\bnão (se trata|é) (apenas |só |de )?[^.,;!?]{1,40}[,;]\s*(é|mas|e sim|trata-se)\b"),
    (A, "paralelismo negativo", r"\bem vez de\b"),
    # Conversa de assistente
    (F, "conversa de assistente", r"\b(aqui está|aqui estão|espero que (isso|isto) ajude|ótima pergunta|você tem toda a razão|se quiser,? posso|me avise se|há mais alguma coisa|fico à disposição|sinta-se à vontade)\b"),
    (F, "conversa de assistente", r"(^|\s)(claro|certamente|com certeza|perfeito|excelente)!"),
    (F, "metacomentário", r"\b(nesta seção|neste artigo|neste texto),? (vamos|iremos|discutiremos|exploraremos|veremos|abordaremos)\b|\ba seguir,? (vamos|veremos|exploraremos)\b"),
    (F, "metacomentário", r"\b(vale (a pena )?(ressaltar|destacar|lembrar|notar|mencionar)|é importante (notar|ressaltar|destacar|lembrar|mencionar)|cabe (ressaltar|destacar)|convém (ressaltar|destacar))\b"),
    (F, "ressalva sobre fontes", r"\b(com base nas informações disponíveis|os detalhes (específicos )?são (limitados|escassos)|não (está|é) amplamente (disponível|documentad[ao]|divulgad[ao])|nas fontes (fornecidas|disponíveis)|não deve ser confundid[ao]|mantém um perfil discreto|até minha última atualização)\b"),
    (F, "recusa/identidade", r"\b(como (um )?(modelo de linguagem|grande modelo de linguagem|uma IA|assistente de IA))\b"),
    (A, "relato do que não foi feito", r"\b(preservei|mantive|evitei|garanti que|tom (neutro|enciclopédico)|mais clar[oa] e fluid[oa]|em conformidade com as diretrizes)\b"),
    # Campos por preencher e resíduos de ferramenta
    (F, "campo por preencher", r"\[(inserir|seu|sua|nome d[oa]|título d[oa]|breve|data)[^\]]*\]"),
    (F, "resíduo de chatbot", r"contentReference|oaicite|oai_citation|turn\d+search\d+|attributableIndex|\[cite: ?\d|start_span|grok_card|grok_render|【[^】]*†[^】]*】|\[(attached_file|web):\d+\]|ppl-ai-file-upload|:::writing|utm_source=(chatgpt|openai|perplexity|copilot|gemini)"),
    # Tipografia
    (A, "aspas curvas", r"[“”‘’]"),
]

EMOJI = re.compile("[\U0001F300-\U0001FAFF☀-➿⭐⬆↔-⇿]")
TITULO_MD = re.compile(r"^\s{0,3}#{1,6}\s+(.+?)\s*#*\s*$")
MINUSCULAS = {"a", "o", "as", "os", "e", "de", "da", "do", "das", "dos", "em", "na", "no", "nas", "nos",
              "um", "uma", "por", "para", "com", "sem", "ao", "à", "às", "aos", "ou", "que", "se"}

COMPILADAS = [(n, c, re.compile(p, re.IGNORECASE | re.MULTILINE)) for n, c, p in REGRAS]


def titulo_capitalizado(texto):
    palavras = [p for p in re.findall(r"[A-Za-zÀ-ÿ]+", texto) if p.lower() not in MINUSCULAS]
    if len(palavras) < 3:
        return False
    resto = palavras[1:]
    return len(resto) >= 2 and all(p[0].isupper() for p in resto)


def analisar(nome, texto):
    achados = []
    linhas = texto.splitlines()
    em_codigo = False
    itens_negrito = []
    for i, linha in enumerate(linhas, 1):
        if linha.strip().startswith("```"):
            em_codigo = not em_codigo
            continue
        if em_codigo:
            continue
        sem_url = re.sub(r"https?://\S+", lambda m: " " * len(m.group(0)), linha)
        for nivel, cat, rx in COMPILADAS:
            alvo = linha if cat == "resíduo de chatbot" else sem_url
            for m in rx.finditer(alvo):
                achados.append((i, m.start() + 1, nivel, cat, m.group(0).strip()))
        if EMOJI.search(linha):
            achados.append((i, 1, A, "emoji", EMOJI.search(linha).group(0)))
        t = TITULO_MD.match(linha)
        if t and titulo_capitalizado(t.group(1)):
            achados.append((i, 1, A, "título Com Maiúsculas", t.group(1)))
        negritos = re.findall(r"\*\*[^*]+\*\*", linha)
        if len(negritos) >= 3:
            achados.append((i, 1, A, "excesso de negrito", f"{len(negritos)} trechos em negrito"))
        if re.match(r"^\s*([-*•]|\d+\.)\s+\*\*[^*]+:?\*\*:?", linha):
            itens_negrito.append(i)

    # Travessões: densidade por parágrafo
    pos = 0
    for par in re.split(r"\n\s*\n", texto):
        inicio = texto.find(par, pos)
        pos = inicio + len(par)
        qtd = par.count("—") + par.count(" – ")
        palavras = len(par.split())
        if qtd >= 2 and qtd / max(palavras, 1) > 1 / 40:
            lin = texto.count("\n", 0, inicio) + 1
            achados.append((lin, 1, A, "travessões em excesso", f"{qtd} no parágrafo de {palavras} palavras"))

        trincas = re.findall(r"\b\w+, \w+ e \w+\b", par)
        if len(trincas) >= 2:
            lin = texto.count("\n", 0, inicio) + 1
            achados.append((lin, 1, A, "regra de três", f"{len(trincas)} enumerações 'x, y e z' no mesmo parágrafo"))

    if len(itens_negrito) >= 4:
        linhas_txt = ", ".join(map(str, itens_negrito[:8])) + ("..." if len(itens_negrito) > 8 else "")
        achados.append((itens_negrito[0], 1, A, "listas com título em negrito",
                        f"{len(itens_negrito)} itens no molde '**Título:** texto' (linhas {linhas_txt}); "
                        "aceitável onde o modelo do lab pede, senão prefira prosa"))

    achados.sort()
    for lin, col, nivel, cat, trecho in achados:
        local = f"{nome}:{lin}:{col}" if lin else nome
        print(f"{local}  [{nivel}] {cat}: {trecho}")
    fortes = sum(1 for a in achados if a[2] == F)
    print(f"\n{nome}: {fortes} marca(s) forte(s), {len(achados) - fortes} ponto(s) de atenção.")
    return fortes


def main(args):
    if not args:
        print(__doc__)
        return 2
    total = 0
    for nome in args:
        texto = sys.stdin.read() if nome == "-" else open(nome, encoding="utf-8").read()
        total += analisar(nome, texto)
    return 1 if total else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
