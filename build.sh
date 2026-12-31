#!/bin/sh
# Compila Valkruz.apk en Ubuntu/Debian (un solo APK con voz de mujer y de hombre). Requisitos:
#   sudo apt install default-jdk aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 p7zip-full
set -e
cd "$(dirname "$0")"
JAR=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}
rm -rf build && mkdir -p build/classes
[ -f app/jar/sherpa-onnx.jar ] || sh tools/voces.sh
(cd build/classes && unzip -qo ../../app/jar/sherpa-onnx.jar 'com/*' -x 'com/k2fsa/sherpa/onnx/LibraryUtils*')
javac -nowarn -encoding utf-8 -source 8 -target 8 -bootclasspath "$JAR" -cp build/classes -d build/classes app/src/com/lumbrera/app/*.java app/src/com/k2fsa/sherpa/onnx/*.java
dalvik-exchange --dex --output=build/classes.dex build/classes
aapt package -f -M app/AndroidManifest.xml -S app/res -A app/assets -I "$JAR" -F build/unsigned.apk
(cd build && aapt add unsigned.apk classes.dex >/dev/null)
cp -r app/lib build/lib && (cd build && zip -qr unsigned.apk lib)
mkdir build/r && (cd build/r && unzip -q ../unsigned.apk && 7z a -tzip -mx=9 -mfb=258 -mpass=15 ../small.apk . -xr!resources.arsc >/dev/null && 7z a -tzip -mx=0 ../small.apk resources.arsc >/dev/null)
mv build/small.apk build/unsigned.apk
zipalign -f -p 4 build/unsigned.apk build/aligned.apk
[ -f lumbrera.keystore ] || keytool -genkeypair -keystore lumbrera.keystore -storepass lumbrera123 -keypass lumbrera123 -alias lumbrera -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Lumbrera"
apksigner sign --ks lumbrera.keystore --ks-pass pass:lumbrera123 --min-sdk-version 21 --out build/Valkruz.apk build/aligned.apk
apksigner verify build/Valkruz.apk
echo "Listo: build/Valkruz.apk"
