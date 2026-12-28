# etch-memory

Etch is the fastest memory for coding agents. This package runs it with npx:

```sh
npx etch-memory init
```

On first run it downloads the Etch binary for your platform from the matching GitHub release, checks its SHA-256 and installs it to `~/.etch/bin/etch`. Later runs reuse that binary. `etch init` also installs the meaning model to `~/.etch/model/meaning.bin`, and etch works by words without it. Arguments, input, output, exit codes and signals pass through unchanged.

Supported: Linux x64, Linux arm64, macOS arm64. Node 18 or newer. No dependencies.
