@echo off
echo Generating self-signed keystore for PDF signing...

keytool -genkeypair ^
  -alias pdfsigner ^
  -keyalg RSA ^
  -keysize 2048 ^
  -validity 3650 ^
  -storetype PKCS12 ^
  -keystore src\main\resources\keystore.p12 ^
  -storepass password ^
  -keypass password ^
  -dname "CN=PDF Signer, OU=Development, O=Digi, L=Mumbai, ST=Maharashtra, C=IN"

echo.
echo Keystore generated successfully at: src\main\resources\keystore.p12
echo Password: password
echo Alias: pdfsigner
pause
