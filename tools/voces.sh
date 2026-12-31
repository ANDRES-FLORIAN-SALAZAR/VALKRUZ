#!/bin/sh
# Descarga las voces neuronales en español (mujer y hombre) y las librerías. Se ejecuta una vez antes de compilar.
set -e
cd "$(dirname "$0")/.."
B=https://github.com/k2-fsa/sherpa-onnx/releases/download
T=$(mktemp -d)
voz() { curl -sSL "$B/tts-models/$1.tar.bz2" | tar xj -C "$T"; mkdir -p app/assets/voces/$2
  cp "$T/$1"/*.onnx app/assets/voces/$2/voz.onnx; cp "$T/$1/tokens.txt" "$T/$1/MODEL_CARD" app/assets/voces/$2/; E="$T/$1/espeak-ng-data"; }
voz vits-piper-es_MX-claude-high-int8 es-narradora
voz vits-piper-es_MX-ald-medium-int8 es-personaje
rm -rf app/assets/voces/espeak-ng-data; cp -r "$E" app/assets/voces/espeak-ng-data
find app/assets/voces/espeak-ng-data -name '*_dict' ! -name es_dict -delete
find app/assets/voces/espeak-ng-data/lang -type f ! -name es ! -name es-419 -delete
rm -rf app/assets/voces/espeak-ng-data/voices
curl -sSL $B/v1.12.14/sherpa-onnx-v1.12.14-android.tar.bz2 | tar xj -C "$T"
for a in arm64-v8a armeabi-v7a; do mkdir -p app/lib/$a; cp "$T/jniLibs/$a/libonnxruntime.so" "$T/jniLibs/$a/libsherpa-onnx-jni.so" app/lib/$a/; done
mkdir -p app/jar; curl -sSL -o app/jar/sherpa-onnx.jar $B/v1.12.14/sherpa-onnx-v1.12.14.jar
rm -rf "$T"
