param(
    [string]$OutputDir = "coverage/step40-probe",
    [string]$UnsignedReleaseApk
)

$ErrorActionPreference = "Stop"
$platformJar = Join-Path $env:ANDROID_HOME "platforms/android-37.0/android.jar"
$sdkTools = Join-Path $env:ANDROID_HOME "build-tools/37.0.0"
$java = Join-Path $env:JAVA_HOME "bin"
$output = [IO.Path]::GetFullPath($OutputDir)
New-Item -ItemType Directory "$output/classes", "$output/dex" -Force | Out-Null

& "$java/javac.exe" --release 11 -cp $platformJar -d "$output/classes" "$PSScriptRoot/ReleaseProbe.java"
if ($LASTEXITCODE) { throw "Probe compilation failed" }
& "$sdkTools/d8.bat" --min-api 24 --lib $platformJar --output "$output/dex" "$output/classes/org/orbitpro/step40/ReleaseProbe.class"
if ($LASTEXITCODE) { throw "Probe DEX compilation failed" }
& "$sdkTools/aapt.exe" package -f -M "$PSScriptRoot/AndroidManifest.xml" -I $platformJar -F "$output/probe-unsigned.apk"
if ($LASTEXITCODE) { throw "Probe APK packaging failed" }
& "$java/jar.exe" uf "$output/probe-unsigned.apk" -C "$output/dex" classes.dex
if ($LASTEXITCODE) { throw "Could not add classes.dex to the probe" }

$testKey = Join-Path $env:TEMP ("orbit-step40-" + [guid]::NewGuid().ToString("N") + ".p12")
$env:ORBIT_STEP40_TEST_SIGNING = [guid]::NewGuid().ToString("N")
try {
    & "$java/keytool.exe" -genkeypair -storetype PKCS12 -keystore $testKey -alias orbitstep40 -keyalg RSA -keysize 2048 -validity 5 -dname "CN=Orbit Pro Step 40 local test" -storepass:env ORBIT_STEP40_TEST_SIGNING
    if ($LASTEXITCODE) { throw "Could not generate the local test signing key" }
    & "$sdkTools/apksigner.bat" sign --ks $testKey --ks-pass env:ORBIT_STEP40_TEST_SIGNING --out "$output/probe.apk" "$output/probe-unsigned.apk"
    if ($LASTEXITCODE) { throw "Probe signing failed" }
    if ($UnsignedReleaseApk) {
        & "$sdkTools/apksigner.bat" sign --ks $testKey --ks-pass env:ORBIT_STEP40_TEST_SIGNING --out "$output/academic-release-step40.apk" $UnsignedReleaseApk
        if ($LASTEXITCODE) { throw "Release verification copy signing failed" }
    }
} finally {
    if (Test-Path -LiteralPath $testKey) { Remove-Item -LiteralPath $testKey }
    Remove-Item Env:ORBIT_STEP40_TEST_SIGNING
}
