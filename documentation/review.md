# Opt-in review

`review = on` in `~/.etch/config` turns on one review per session. `etch init` asks once, in a terminal, and `etch doctor` shows the state. The default is off, and a review sends the redacted session to the user's own agent provider and spends its tokens.

- `SessionEnd` distills the session as usual, then starts `env ETCH_REVIEWING=1 etch review ...` detached and returns. The hook costs about 1 ms more when on, and nothing when off.
- `ETCH_REVIEWING` makes every `etch hook` exit at once, so a review never triggers another one.
- `etch review` skips a session with no answer or too little conversation, then spends one of 20 reviews a day (`~/.etch/review-quota`). It reads the session's journal (prompts and answers first, about 24 KB), the automatic memories of that session and up to 10 decisions and preferences closest to it (by meaning, or by words without the model), and asks `claude -p --model haiku --tools "" --strict-mcp-config --setting-sources "" --no-session-persistence --output-format json --system-prompt <instructions>` in the `~/.etch` folder, with only data on stdin, with a 180 s timeout. Each call appends its tokens to `~/.etch/review-usage.log`. `ETCH_REVIEW_PROGRAM` replaces the program, for tests.
- The reply must be one JSON object with `drop`, `add` and `replace`. Only automatic memories of that session can be dropped, at most 5 are added (never goals), and only a decision or preference that was shown can be replaced; the old one stays in the history. A preference is dropped only when the reply writes something. New memories are written before any drop. Every new text is redacted again and bounded. A failure logs one line in `~/.etch/errors.log` and changes nothing.
- `packages/review` holds the pure parts (journal text, prompt, JSON parsing, choice, quota, CLI arguments) with `caps: []`. Only `etch.main` has `std.sys.Process`.

