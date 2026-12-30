import test from "node:test";
import assert from "node:assert/strict";
import { splitByDirection, textDirection } from "../src/client/assets/js/text-direction.js";

const directions = (text) => splitByDirection(text).map((line) => line.dir);

test("direction follows the message language", () => {
  assert.equal(textDirection("سلام، حال شما چطور است؟"), "rtl");
  assert.equal(textDirection("Hello, how are you?"), "ltr");
  assert.equal(textDirection("שלום עולם"), "rtl");
  assert.equal(textDirection("Привет, мир"), "ltr");
});

test("the dominant language wins over the first strong character", () => {
  assert.equal(textDirection("React یک کتابخانه جاوااسکریپت بسیار محبوب است."), "rtl");
  assert.equal(textDirection("سلام means hello in Persian."), "ltr");
});

test("long Latin names, URLs and inline code do not outweigh a Persian sentence", () => {
  assert.equal(textDirection("مستندات در https://example.com/a/very/long/documentation/path است"), "rtl");
  assert.equal(textDirection("دستور `npm install --save-dev some package` را اجرا کنید"), "rtl");
  assert.equal(textDirection("`npm install`"), "ltr");
});

test("a tie is RTL and text without letters has no direction", () => {
  assert.equal(textDirection("React چیست؟"), "rtl");
  assert.equal(textDirection("123 ... ۴۵۶"), "");
  assert.equal(textDirection(""), "");
});

test("each line gets its own direction and neutral lines follow the message", () => {
  assert.deepEqual(directions("سلام دنیا، خوش آمدید\nHello world\n۱۲۳"), ["rtl", "ltr", "rtl"]);
  assert.deepEqual(directions("OK"), ["ltr"]);
  assert.deepEqual(directions("123"), [""]);
});

test("fenced code stays LTR inside a Persian reply", () => {
  const text = "این تابع را ببینید:\n```js\nif (ok) {\n  // سلام دنیا\n}\n```\nهمین بود.";
  assert.deepEqual(directions(text), ["rtl", "ltr", "ltr", "ltr", "ltr", "ltr", "rtl"]);
});

test("the original text is preserved exactly", () => {
  const text = "  سلام <b>&amp;\n\nHello\tworld  \n";
  assert.equal(splitByDirection(text).map((line) => line.text).join("\n"), text);
});
