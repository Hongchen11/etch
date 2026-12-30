#!/bin/sh
set -eu

repository="francogalfre/etch"
install_directory="$HOME/.etch/bin"
staged_binary="$install_directory/.etch.$$"
model_asset="etch-meaning.bin"
model_directory="$HOME/.etch/model"
model_path="$model_directory/meaning.bin"
staged_model="$model_directory/.meaning.$$"

fail() {
    printf 'etch install: %s\n' "$1" >&2
    exit 1
}

detect_platform() {
    case "$(uname -s):$(uname -m)" in
        Linux:x86_64) platform="linux-x86_64" ;;
        Linux:aarch64 | Linux:arm64) platform="linux-arm64" ;;
        Darwin:arm64) platform="macos-arm64" ;;
        MINGW*:* | MSYS*:* | CYGWIN*:*) fail "Etch does not run natively on Windows; run it inside WSL, where the Linux binary works: https://learn.microsoft.com/windows/wsl/install" ;;
        *) fail "unsupported platform $(uname -s) $(uname -m); supported: Linux x86_64, Linux arm64, macOS arm64" ;;
    esac
}

choose_release_url() {
    if [ -n "${ETCH_DOWNLOAD_URL:-}" ]; then
        release_url="${ETCH_DOWNLOAD_URL%/}"
    elif [ -n "${ETCH_VERSION:-}" ]; then
        case "$ETCH_VERSION" in
            v*) release_url="https://github.com/$repository/releases/download/$ETCH_VERSION" ;;
            *) fail "ETCH_VERSION must be a release tag such as v0.1.0" ;;
        esac
    else
        release_url="https://github.com/$repository/releases/latest/download"
    fi
}

download_file() {
    curl -fsSL --retry 3 --output "$2" "$1" || fail "could not download $1"
}

sha256_of() {
    if command -v sha256sum > /dev/null 2>&1; then
        sha256sum "$1" | cut -d ' ' -f 1
    else
        shasum -a 256 "$1" | cut -d ' ' -f 1
    fi
}

verify_checksum() {
    expected=$(awk -v name="$3" '$2 == name { print $1 }' "$2")
    [ -n "$expected" ] || fail "SHA256SUMS.txt has no entry for $3"
    actual=$(sha256_of "$1")
    [ -n "$actual" ] || fail "no sha256sum or shasum command found"
    [ "$actual" = "$expected" ] || fail "checksum mismatch for $3; nothing was installed"
}

install_binary() {
    tar -xzf "$1" -C "$2" || fail "could not extract $3"
    [ -f "$2/etch" ] || fail "$3 does not contain an etch binary"
    mkdir -p "$install_directory"
    cp "$2/etch" "$staged_binary"
    chmod 755 "$staged_binary"
    rm -f "$install_directory/etch.version"
    mv -f "$staged_binary" "$install_directory/etch"
}

model_not_installed() {
    printf 'etch meaning model not installed (%s): etch works by words until the installer runs again\n' "$1" >&2
}

model_is_installed() {
    [ -f "$model_path" ] && [ "$(sha256_of "$model_path")" = "$1" ]
}

download_model() {
    curl -fsSL --retry 3 --output "$work/$model_asset" "$release_url/$model_asset"
}

place_model() {
    mkdir -p "$model_directory"
    cp "$work/$model_asset" "$staged_model"
    mv -f "$staged_model" "$model_path"
}

install_model() {
    expected=$(awk -v name="$model_asset" '$2 == name { print $1 }' "$work/SHA256SUMS.txt")
    if [ -z "$expected" ]; then
        printf 'this release has no meaning model; etch works by words\n'
        return
    fi
    if model_is_installed "$expected"; then return; fi
    if ! download_model; then
        model_not_installed "could not download $model_asset"
        return
    fi
    if [ "$(sha256_of "$work/$model_asset")" != "$expected" ]; then
        model_not_installed "checksum mismatch for $model_asset"
        return
    fi
    place_model
    printf 'installed %s\n' "$model_path"
}

print_path_hint() {
    printf 'add etch to your PATH:\n  export PATH="$HOME/.etch/bin:$PATH"\n'
}

add_to_shell_profile() {
    case "$(basename "${SHELL:-}")" in
        zsh) profile="$HOME/.zshrc"; line='export PATH="$HOME/.etch/bin:$PATH"' ;;
        bash)
            if [ "${platform#macos}" != "$platform" ]; then
                profile="$HOME/.bash_profile"
            else
                profile="$HOME/.bashrc"
            fi
            line='export PATH="$HOME/.etch/bin:$PATH"'
            ;;
        fish) profile="$HOME/.config/fish/config.fish"; line='fish_add_path "$HOME/.etch/bin"' ;;
        *) print_path_hint; return ;;
    esac
    if [ -f "$profile" ] && grep -qF '.etch/bin' "$profile"; then return; fi
    mkdir -p "$(dirname "$profile")"
    printf '\n%s\n' "$line" >> "$profile"
    printf 'added etch to your PATH in %s, open a new shell to use it\n' "$profile"
}

configure_path() {
    if [ "${ETCH_NO_MODIFY_PATH:-}" = 1 ]; then
        print_path_hint
        return
    fi
    add_to_shell_profile
}

connect_agents() {
    if ! (: < /dev/tty) 2> /dev/null; then
        printf 'connect your agents with:\n  etch init\n'
        return
    fi
    "$install_directory/etch" init < /dev/tty
}

main() {
    command -v curl > /dev/null 2>&1 || fail "curl is required"
    detect_platform
    choose_release_url
    asset="etch-$platform.tar.gz"
    work=$(mktemp -d)
    trap 'rm -rf "$work"; rm -f "$staged_binary" "$staged_model"' EXIT
    download_file "$release_url/SHA256SUMS.txt" "$work/SHA256SUMS.txt"
    download_file "$release_url/$asset" "$work/$asset"
    verify_checksum "$work/$asset" "$work/SHA256SUMS.txt" "$asset"
    mkdir "$work/extracted"
    install_binary "$work/$asset" "$work/extracted" "$asset"
    printf 'installed %s/etch\n' "$install_directory"
    install_model
    configure_path
    connect_agents
}

main
