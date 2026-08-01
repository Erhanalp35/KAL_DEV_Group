import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const ROOTS = ["app", "components", "lib"];
const requestedPrefix = process.argv[2]?.replaceAll("\\", "/");
const inventoryMode = process.argv.includes("--inventory");
const SKIPPED = new Set([
  "lib/i18n/translations.ts",
  "lib/auth/google-auth.ts",
  "lib/projects/slug.ts",
]);
const TURKISH_HINT = /[çÇğĞıİöÖşŞüÜ]|\b(?:ve|veya|ile|için|bir|bu|şu|henüz|yeni|tüm|geri|ileri|oluştur|düzenle|gönder|kaydet|sil|iptal|aç|kapat|giriş|çıkış|proje|projelerim|oyun|tasarım|kullanıcı|hesap|profil|takım|topluluk|mesaj|bildirim|sesli|oda|odalar|başvuru|arkadaş|şifre|e-posta|bulunamadı|başarılı|hata|zorunlu|gerekli|seç|yükle|paylaş|katıl|ayrıl|yayınla|keşfet|ara|aranıyor|bekliyor|kabul|reddet|takip|yorum|yorumlar|beğeni|görüntü|mikrofon|kamera|ekran|herkese|özel|açık|kapalı|davetli|şifreli|önceki|sonraki|dakika|saat|gün|kişi|üye|rol|durum|başlık|açıklama|konum|yetenek|araçlar|ayarlar|tema|dil|eser|aday|kategori|platform|temel|teknik|hedef|sorumluluklar|deneyim|beklentiler|etkinlik|yetkili|kapasite|yazar|uzaktan|hibrit|yerinde|esnek|hobi|motor|susturuldu)\b/iu;

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return walk(fullPath);
    return /\.(?:ts|tsx)$/.test(entry.name) ? [fullPath] : [];
  });
}

const findings = [];
const dictionarySource = fs.readFileSync(
  path.join(process.cwd(), "lib/i18n/translations.ts"),
  "utf8",
);
const translatedTexts = new Set(
  [...dictionarySource.matchAll(/^\s*"((?:\\.|[^"\\])+)":/gmu)].map((match) =>
    JSON.parse(`"${match[1]}"`),
  ),
);

for (const root of ROOTS) {
  for (const filePath of walk(path.join(process.cwd(), root))) {
    const relativePath = path.relative(process.cwd(), filePath).replaceAll("\\", "/");
    if (SKIPPED.has(relativePath)) continue;
    if (requestedPrefix && !relativePath.startsWith(requestedPrefix)) continue;

    const sourceText = fs.readFileSync(filePath, "utf8");
    const sourceFile = ts.createSourceFile(
      relativePath,
      sourceText,
      ts.ScriptTarget.Latest,
      true,
      filePath.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
    );

    function record(node, value, force = false) {
      const normalized = value.replace(/\s+/gu, " ").trim();
      if (!normalized || (!force && !TURKISH_HINT.test(normalized))) return;
      if (/^[/?&.]/u.test(normalized)) return;
      if (/^[a-z0-9]+(?:-[a-z0-9]+)+$/u.test(normalized)) return;
      if (["Erhan Yılmaz", "Ayşe"].includes(normalized)) return;
      if (normalized.includes("&apos;")) return;
      if (/^\d+ kişi konuşuyor$/u.test(normalized)) return;
      if (/^.+ · \d+ dk önce$/u.test(normalized)) return;
      if (/^[ıİğĞüÜşŞöÖçÇ]$/u.test(normalized)) return;
      const { line } = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile));
      if (!translatedTexts.has(normalized)) {
        findings.push({ file: relativePath, line: line + 1, text: normalized });
      }
    }

    function visit(node) {
      if (ts.isJsxText(node)) record(node, node.getText(sourceFile), inventoryMode);
      if (ts.isStringLiteralLike(node)) {
        const parent = node.parent;
        const isImport =
          ts.isImportDeclaration(parent) ||
          ts.isExportDeclaration(parent) ||
          ts.isExternalModuleReference(parent);
        const isObjectKey = ts.isPropertyAssignment(parent) && parent.name === node;
        const jsxAttributeName = ts.isJsxAttribute(parent)
          ? parent.name.getText(sourceFile)
          : "";
        const propertyName =
          ts.isPropertyAssignment(parent) && parent.name
            ? parent.name.getText(sourceFile).replaceAll(/["']/gu, "")
            : "";
        const forceInventory =
          inventoryMode &&
          ((ts.isJsxAttribute(parent) &&
            [
              "alt",
              "aria-label",
              "eyebrow",
              "label",
              "placeholder",
              "term",
              "title",
              "value",
            ].includes(
              jsxAttributeName,
            )) ||
            [
              "description",
              "emptyDescription",
              "emptyTitle",
              "label",
              "message",
              "placeholder",
              "subtitle",
              "title",
            ].includes(propertyName));
        if (!isImport && !isObjectKey) record(node, node.text, forceInventory);
      }
      if (ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) {
        record(node, node.text);
      }
      ts.forEachChild(node, visit);
    }

    visit(sourceFile);
  }
}

const uniqueFindings = findings.filter(
  (finding, index, collection) =>
    collection.findIndex((candidate) => candidate.text === finding.text) === index,
);

for (const finding of uniqueFindings) {
  process.stdout.write(`${finding.file}:${finding.line}\t${finding.text}\n`);
}
process.stdout.write(`\nToplam: ${uniqueFindings.length}\n`);

if (process.argv.includes("--check") && uniqueFindings.length > 0) {
  process.exitCode = 1;
}
