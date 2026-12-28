// Builds one Word report per project step from a small JSON description.
// usage: node make_step_doc.js step.json output.docx
// JSON: { title, subtitle, sections: [ { heading, blocks: [ {p}|{bullets:[]}|{code}|{image, caption} ] } ] }
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, ImageRun, AlignmentType,
  LevelFormat, BorderStyle, ShadingType, Footer, PageNumber,
} = require('docx');

const [, , specFile, outFile] = process.argv;
const spec = JSON.parse(fs.readFileSync(specFile, 'utf8'));
const baseDir = path.dirname(path.resolve(specFile));
const MAX_W = 600; // px, fits A4 with 1-inch margins

function pngSize(buf) {
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}

// "**bold** text" -> runs
function runs(text) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/).filter(Boolean).map((t) => {
    if (t.startsWith('**')) return new TextRun({ text: t.slice(2, -2), bold: true });
    if (t.startsWith('`')) return new TextRun({ text: t.slice(1, -1), font: 'Consolas', size: 20 });
    return new TextRun(t);
  });
}

const children = [
  new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun(spec.title)] }),
];
if (spec.subtitle) children.push(new Paragraph({ children: [new TextRun({ text: spec.subtitle, italics: true, color: '555555' })], spacing: { after: 240 } }));

for (const s of spec.sections) {
  children.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(s.heading)] }));
  for (const b of s.blocks) {
    if (b.p) children.push(new Paragraph({ children: runs(b.p), spacing: { after: 120 } }));
    if (b.bullets) for (const item of b.bullets) children.push(new Paragraph({ numbering: { reference: 'bullets', level: 0 }, children: runs(item) }));
    if (b.code) {
      for (const line of b.code.split('\n')) {
        children.push(new Paragraph({
          shading: { type: ShadingType.CLEAR, fill: 'F1F5F9', color: 'auto' },
          spacing: { after: 0 },
          children: [new TextRun({ text: line || ' ', font: 'Consolas', size: 18 })],
        }));
      }
      children.push(new Paragraph({ children: [] }));
    }
    if (b.image) {
      const file = path.resolve(baseDir, b.image);
      if (!fs.existsSync(file)) {
        children.push(new Paragraph({ children: [new TextRun({ text: `[Screenshot to add: ${b.caption || b.image}]`, color: 'B45309', bold: true })] }));
        continue;
      }
      const buf = fs.readFileSync(file);
      const { w, h } = pngSize(buf);
      const scale = Math.min(1, MAX_W / w);
      children.push(new Paragraph({
        alignment: AlignmentType.CENTER,
        keepNext: true,
        spacing: { before: 120 },
        children: [new ImageRun({ type: 'png', data: buf, transformation: { width: Math.round(w * scale), height: Math.round(h * scale) } })],
      }));
      if (b.caption) children.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: b.caption, italics: true, size: 18, color: '555555' })] }));
    }
  }
}

const doc = new Document({
  styles: {
    default: { document: { run: { font: 'Calibri', size: 22 } } },
    paragraphStyles: [
      { id: 'Title', name: 'Title', basedOn: 'Normal', run: { font: 'Calibri', size: 44, bold: true, color: '0F172A' }, paragraph: { spacing: { before: 0, after: 120 }, keepNext: true } },
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', run: { font: 'Calibri', size: 30, bold: true, color: '0F766E' }, paragraph: { spacing: { before: 280, after: 120 }, keepNext: true, outlineLevel: 0, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1', space: 2 } } } },
    ],
  },
  numbering: { config: [{ reference: 'bullets', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } }] }] },
  sections: [{
    properties: { page: { margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Streamflix DevOps project · page ', size: 16, color: '888888' }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: '888888' })] })] }) },
    children,
  }],
});

Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(outFile, buf); console.log('wrote', outFile); });
