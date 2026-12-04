# Quando o Sling Model busca dados no servidor

No AEM SPA, muita coisa chega pronta no `model.json` porque o Sling Model chama um
service no servidor: token de API externa, Content Fragment resolvido, consulta ao
JCR. No EDS não há renderização no servidor, então o bloco precisa buscar esses dados
no browser. **Segredos nunca vão para o browser.**

## Padrão validado (instagram-timeline)

1. **Servlet GET fino no AEM**, que só repassa o service existente. O backend
   (service, mapper, cache, fallback, renovação de token) fica intacto.
   - `@SlingServletPathsStrict(paths = "/bin/insper/<recurso>", selectors = {"pt","en"}, extensions = "json", methods = "GET")`
   - Idioma (ou outra variação) como **seletor**, não query string: query string
     fura o cache do dispatcher/CDN.
   - `Cache-Control` alinhado ao TTL do service, e TTL curto quando a resposta vier vazia.
   - Resposta `{ "<itens>": [...] }` com a mesma forma do DTO que o Sling Model expunha.
   - Pendências de infra: liberar o path no filtro do dispatcher e rotear no CDN do
     domínio (como `/bin/search/proxy`).
2. **Campo `source` no model do bloco**, com o caminho do servlet como padrão
   (`/bin/insper/<recurso>`). O bloco pede `${source}.${lang}.json`. Assim o preview
   local aponta para `test/fixtures/<recurso>` sem código de teste no bloco — mesmo
   padrão do `partner-catalog`.
3. **Falha = mesmo comportamento do original.** Se o original some quando faltam dados,
   o bloco remove o wrapper em qualquer falha (status não-2xx, rede, JSON inválido,
   forma inesperada). Testar cada uma com `fetch` simulado.
4. Idioma: `inferLanguageFromURL` do portal (segmento `/pt/` ou `/en/` no path), com
   `pt` como padrão.

## Onde fica o servlet

O servlet é código do **portal** (new-portal), não do repo EDS. Escrevê-lo como
proposta em `.docs-internos/eds-port-poc/blocks/<bloco>/server/` e **compilar** contra
o classpath real para não entregar Java quebrado:

```bash
M=~/.m2/repository
CP="modules/bundle/target/classes;<aem-sdk-api da versão do pom.xml>;\
$M/org/jetbrains/annotations/18.0.0/annotations-18.0.0.jar;\
$M/org/apache/sling/org.apache.sling.servlets.annotations/1.2.6/org.apache.sling.servlets.annotations-1.2.6.jar;\
$M/org/osgi/org.osgi.service.component.annotations/1.5.0/org.osgi.service.component.annotations-1.5.0.jar"
javac --release 11 -proc:none -d <scratchpad> -cp "$CP" <Servlet.java>
```

(caminhos com `cygpath -w` no Windows; versão do SDK em `<aem.sdk.api>` do `pom.xml`;
o `maven-dependency-plugin` não está em cache offline). Compilar não é rodar: dizer
"compila, não rodou no AEM".

## Blocos que vão precisar disso

`teacher`, `instructors` e `header` estão marcados "sem contrato" no plano: o Sling
Model monta os dados no servidor. Começar pela leitura do model e do service antes de
desenhar o bloco.
