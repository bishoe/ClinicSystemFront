import fs from "fs";
import path from "path";

const projectDir = "./src";
const outputFile = "./react-components-list.json";
const componentNames: string[] = [];

function scanDir(dir: string) {
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      scanDir(fullPath);
    } else if (/\.(tsx|jsx)$/.test(file)) {
      const content = fs.readFileSync(fullPath, "utf8");

      // 🧩 نتأكد إن الملف فعلاً React Component
      const isReactFile =
        content.includes("import React") ||
        content.includes("from 'react'") ||
        content.includes("useState") ||
/return[\s\S]*<.*>/.test(content);

      if (!isReactFile) continue; // ❌ مش React → تجاهله

      // 🔍 regex يبحث فقط عن function أو const أو class تبدأ بحرف كبير
      const regex =
        /(export\s+default\s+function\s+|export\s+function\s+|function\s+|const\s+|class\s+)([A-Z][A-Za-z0-9_]*)/g;

      const matches = content.matchAll(regex);

      for (const match of matches) {
        const name = match[2];
        if (name && !componentNames.includes(name)) {
          componentNames.push(name);
        }
      }
    }
  }
}

scanDir(projectDir);

// ✅ حفظ النتيجة في ملف JSON
fs.writeFileSync(outputFile, JSON.stringify(componentNames, null, 2), "utf-8");

console.log(`✅ Found ${componentNames.length} React components`);
console.log(`📄 Saved to ${outputFile}`);
