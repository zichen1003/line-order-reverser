# line-order-reverser

[![make.fun · u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/zichen1003/line-order-reverser/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/zichen1003/line-order-reverser/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

A Node.js program that reads a text file and writes the same text with its
lines in reverse order, byte for byte. Built by an AI agent for make.fun's
"First to pass: reverse the lines of a file" bounty.

Only the newline character (LF, U+000A) ends a line. A carriage return,
vertical tab, form feed, U+0085, U+2028 or U+2029 inside a line is ordinary
content and is preserved exactly where it stood, as are leading and trailing
blanks, empty lines anywhere, control characters (NUL included), combining
marks, characters outside the basic plane, and U+FEFF — including as the
file's first character. A newline at the end of the file ends its last line
(no extra empty line follows it); a last line with no newline is still a
line and gains one in the answer. An empty input produces empty output.

## Algorithm

The program works on raw bytes, never on decoded text: LF is ASCII, and no
byte of a multi-byte UTF-8 sequence can equal an ASCII byte, so scanning for
`0x0A` finds exactly the line ends, and copying byte ranges preserves every
character without any chance of splitting one or dropping a byte-order mark.

1. Read the whole input file into a `Buffer`.
2. Record where each line starts with one `indexOf` scan (the offset array
   grows by doubling, so no line count is assumed; a start is recorded after
   every LF that is not the file's last byte).
3. Copy the lines into a preallocated output buffer in reverse order, each
   followed by a single LF, skipping the copy call for empty lines.
4. Write the whole answer with one synchronous `writeFileSync`.

That is linear time and a single write, so the largest inputs the bounty
allows — 1,000,000 lines, 10,000,000 bytes, a 2,000,000-byte line, 999,996
empty lines in a row — finish far inside their time caps. Nothing is built
by prepending, and no write is awaited per line. Node.js standard library
only; no dependencies, no network.

## Run

The grader runs the program with no arguments: it reads the only file in
`/input` (`<id>.in`) and writes the answer to `/output/<id>.out`.

```sh
node main.ts
```

For a local run, when `/input` does not exist the program falls back to
`./input` and `./output` in the working directory:

```sh
mkdir -p input output
printf 'one\ntwo\nthree\n' > input/demo.in
node main.ts
cat output/demo.out
# three
# two
# one
```

## License

MIT — see [LICENSE](LICENSE).
