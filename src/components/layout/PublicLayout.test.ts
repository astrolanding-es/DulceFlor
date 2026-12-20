import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { describe, expect, it } from "vitest";
import PublicLayout from "./PublicLayout";

function footer(location: string) {
  const page = renderToStaticMarkup(
    createElement(StaticRouter, { location }, createElement(PublicLayout)),
  );
  return page.match(/<footer\b[\s\S]*?<\/footer>/)?.[0] ?? "";
}

describe("crédito de desarrollo", () => {
  it.each(["/", "/?utm_source=local#contacto"])("enlaza el caso una sola vez en %s", (path) => {
    const html = footer(path);
    expect(html.match(/href="https:\/\/www\.astrolanding\.es\/portfolio\/dulce-flor"/g)).toHaveLength(1);
    expect(html).toMatch(/Desarrollo web de\s*<a [^>]+>AstroLanding<\/a>/);
    expect(html).toContain('href="/aviso-legal"');
    expect(html).toContain('href="https://wa.me/');
    expect(html).toContain('href="tel:');
  });

  it.each(["/carta", "/pedido", "/aviso-legal"])("mantiene el pie sin crédito en %s", (path) => {
    const html = footer(path);
    expect(html).toContain('href="/aviso-legal"');
    expect(html).not.toContain("astrolanding.es");
  });
});
