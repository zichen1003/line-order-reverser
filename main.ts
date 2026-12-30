// Reverse the lines of a file, byte for byte.
//
// Rules (taken to the letter):
//   - Only LF (0x0A) ends a line. CR, VT, FF, U+0085, U+2028, U+2029 and
//     every other character are ordinary line content, preserved exactly
//     where they stood (so a CR before an LF stays at the end of its line,
//     and the newline this program adds is always LF alone).
//   - A newline at the end of the file ends the last line; no extra empty
//     line follows it. A last line with no newline is still a line, and in
//     the answer it gets a newline like every other line.
//   - An empty file gives an empty file. A file of one LF has one empty
//     line and gives one LF.
//   - Every line keeps exactly its bytes: leading/trailing blanks, empty
//     lines anywhere, control characters (NUL included), combining marks,
//     characters outside the basic plane and U+FEFF (also as the file's
//     first character) all pass through untouched.
//
// The work is done on raw bytes, never on decoded text: LF is ASCII and no
// byte of a multi-byte UTF-8 sequence can equal an ASCII byte, so scanning
// for 0x0A finds exactly the line ends, and copying byte ranges preserves
// every character (including a leading BOM, which a text decoder would
// drop) without any chance of splitting a character across pieces.
//
// Method: record where each line starts (one indexOf scan), then copy the
// lines into a preallocated output buffer in reverse order, each followed
// by one LF, and write the whole answer with a single writeFileSync. That
// is linear time and one write, so the largest inputs (1,000,000 lines,
// 10,000,000 bytes, a 2,000,000-byte line, 999,996 empty lines in a row)
// run far inside their caps; nothing is built by prepending, and no write
// is awaited per line.
//
// Input:  the only file in /input, named <id>.in
// Output: /output/<id>.out with the same <id>

const fs = require("fs");
const path = require("path");

const LF = 0x0a;

function main() {
  // Grader layout is /input + /output; fall back to ./input + ./output only
  // when /input does not exist, for local runs.
  let inDir = "/input";
  let outDir = "/output";
  if (!fs.existsSync(inDir)) {
    inDir = "input";
    outDir = "output";
  }

  const names = fs
    .readdirSync(inDir)
    .filter((name) => name.endsWith(".in"))
    .sort();
  if (names.length === 0) {
    throw new Error("no .in file found in " + inDir);
  }
  const name = names[0];
  const id = name.slice(0, -3);

  const data = fs.readFileSync(path.join(inDir, name));
  const len = data.length;

  let out;
  if (len === 0) {
    // Empty input produces empty output (the file is still written below).
    out = Buffer.alloc(0);
  } else {
    const endsWithLf = data[len - 1] === LF;

    // starts[i] is the byte offset where line i begins. A start is recorded
    // after every LF that is not the file's last byte, so a trailing LF
    // does not invent a further empty line, while an unterminated final
    // line is recorded like any other. The array grows by doubling, so no
    // line count is assumed.
    let starts = new Int32Array(1024);
    let lineCount = 0;
    starts[lineCount++] = 0;
    let pos = 0;
    for (;;) {
      const idx = data.indexOf(LF, pos);
      if (idx === -1 || idx + 1 >= len) break;
      if (lineCount === starts.length) {
        const bigger = new Int32Array(starts.length * 2);
        bigger.set(starts);
        starts = bigger;
      }
      starts[lineCount++] = idx + 1;
      pos = idx + 1;
    }

    // The answer is the input's size, plus one byte for the final LF when
    // the input's last line had none.
    out = Buffer.alloc(len + (endsWithLf ? 0 : 1));
    let outPos = 0;
    for (let i = lineCount - 1; i >= 0; i--) {
      const start = starts[i];
      // Line i's content ends just before the LF that precedes the next
      // line's start; for the last line it ends at the file's end, minus
      // its terminating LF when it has one.
      const end =
        i + 1 < lineCount ? starts[i + 1] - 1 : endsWithLf ? len - 1 : len;
      // Skip the copy call for an empty line: one test file is 999,996
      // empty lines in a row, where a million zero-length copies would be
      // pure call overhead.
      if (end > start) {
        data.copy(out, outPos, start, end);
        outPos += end - start;
      }
      out[outPos++] = LF;
    }
  }

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, id + ".out"), out);
}

main();
