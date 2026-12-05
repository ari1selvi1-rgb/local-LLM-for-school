import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { kindOf, titleFromName, decodeText, htmlToLessonText, docxText, pdfPages, UserError } from "../js/importers.js";
import { chunkPages } from "../js/chunking.js";
import mammothNode from "mammoth";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";

const fixture = (n) => readFile(new URL(`./fixtures/${n}`, import.meta.url));
// In Node, mammoth wants a Buffer; in the browser build it takes {arrayBuffer} like the app passes.
const mammoth = { convertToHtml: (o) => mammothNode.convertToHtml({ buffer: Buffer.from(o.arrayBuffer) }) };
const ab = (buf) => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);

test("kindOf and titleFromName", () => {
  assert.equal(kindOf("Cours.PDF"), "pdf");
  assert.equal(kindOf("notes.docx"), "docx");
  assert.equal(kindOf("a.md"), "text");
  assert.equal(kindOf("IMG_0001.HEIC"), "image");
  assert.equal(kindOf("photo", "image/jpeg"), "image");
  assert.equal(kindOf("song.mp3"), null);
  assert.equal(titleFromName("maths_linear-equations.md"), "maths linear equations");
});

test("decodeText handles UTF-8, BOMs and Windows-1252", () => {
  assert.equal(decodeText(new TextEncoder().encode("\uFEFFÉté")), "Été");
  assert.equal(decodeText(new Uint8Array([0xff, 0xfe, 0x41, 0x00, 0xe9, 0x00])), "Aé");
  assert.equal(decodeText(new Uint8Array([0x63, 0x61, 0x66, 0xe9])), "café");
});

test("htmlToLessonText keeps headings, lists and tables", () => {
  const t = htmlToLessonText("<h1>Title</h1><p>Hello &amp; welcome</p><ul><li>one</li><li>two</li></ul><table><tr><td>x</td><td>4</td></tr></table>");
  assert.match(t, /^# Title/);
  assert.match(t, /Hello & welcome/);
  assert.match(t, /- one/);
  assert.match(t, /x \| 4/);
});

test("docxText reads a Word file with headings", async () => {
  const text = await docxText(mammoth, ab(await fixture("lesson.docx")));
  assert.match(text, /# Linear equations/);
  assert.match(text, /## Checking/);
  assert.match(text, /subtract 3 from both sides/);
  const chunks = chunkPages([{ page: null, text }]);
  assert.ok(chunks.some((c) => c.heading === "Checking"));
});

test("docxText gives a friendly error for a broken file", async () => {
  await assert.rejects(docxText(mammoth, new ArrayBuffer(10)), UserError);
});

test("pdfPages reads every page with its number", async () => {
  const pages = await pdfPages(pdfjs, ab(await fixture("lesson.pdf")));
  assert.equal(pages.length, 2);
  assert.equal(pages[0].page, 1);
  assert.match(pages[0].text, /chlorophylle/);
  assert.match(pages[1].text, /mitochondries/);
  const chunks = chunkPages(pages);
  assert.deepEqual(chunks.map((c) => c.page), [1, 2]);
});

test("pdfPages gives a friendly error for a broken file", async () => {
  await assert.rejects(pdfPages(pdfjs, new TextEncoder().encode("not a pdf").buffer), UserError);
});
