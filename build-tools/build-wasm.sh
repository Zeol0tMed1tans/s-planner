#!/bin/sh
# Build wasm/sp_core.wasm (baseline) and wasm/sp_core.simd.wasm (128-bit SIMD)
# from build-tools/rust/sp-core. Needs rustup with the wasm32-unknown-unknown target.
set -e
cd "$(dirname "$0")/rust/sp-core"
mkdir -p ../../../wasm
cargo build --release --target wasm32-unknown-unknown
cp target/wasm32-unknown-unknown/release/sp_core.wasm ../../../wasm/sp_core.wasm
RUSTFLAGS="-C target-feature=+simd128" cargo build --release --target wasm32-unknown-unknown --target-dir target-simd
cp target-simd/wasm32-unknown-unknown/release/sp_core.wasm ../../../wasm/sp_core.simd.wasm
ls -l ../../../wasm
