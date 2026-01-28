package com.digi.util;

import org.apache.tomcat.util.http.fileupload.ByteArrayOutputStream;
import org.bouncycastle.asn1.x500.X500Name;
import org.bouncycastle.asn1.x509.SubjectPublicKeyInfo;
import org.bouncycastle.cert.X509v3CertificateBuilder;
import org.bouncycastle.cert.jcajce.JcaX509CertificateConverter;
import org.bouncycastle.jce.provider.BouncyCastleProvider;
import org.bouncycastle.operator.ContentSigner;
import org.bouncycastle.operator.jcajce.JcaContentSignerBuilder;


import java.io.FileOutputStream;
import java.math.BigInteger;
import java.security.*;
import java.security.cert.Certificate;
import java.security.cert.X509Certificate;
import java.util.Date;

/**
 * Utility class to generate a self-signed certificate keystore
 * Run this once before starting the application
 */
public class KeystoreGenerator {

    public static byte[] generateKeystore(String cn, String org) throws Exception {
        Security.addProvider(new BouncyCastleProvider());

        // Generate key pair
        KeyPairGenerator keyPairGenerator = KeyPairGenerator.getInstance("RSA");
        keyPairGenerator.initialize(2048);
        KeyPair keyPair = keyPairGenerator.generateKeyPair();

        // Generate self-signed certificate
        X509Certificate certificate = generateSelfSignedCertificate(keyPair, cn, org);

        // Create keystore
        KeyStore keyStore = KeyStore.getInstance("PKCS12");
        keyStore.load(null, null);

        // Add private key and certificate to keystore
        keyStore.setKeyEntry(
            "pdfsigner",
            keyPair.getPrivate(),
            "password".toCharArray(),
            new Certificate[]{certificate}
        );

        // Return keystore bytes
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        keyStore.store(bos, "password".toCharArray());
        return bos.toByteArray();
    }

    private static X509Certificate generateSelfSignedCertificate(KeyPair keyPair, String cn, String org) throws Exception {
        long now = System.currentTimeMillis();
        Date startDate = new Date(now);
        Date endDate = new Date(now + 365L * 24 * 60 * 60 * 1000 * 10); // 10 years

        X500Name dnName = new X500Name("CN=" + cn + ", O=" + org + ", L=Mumbai, ST=Maharashtra, C=IN");
        BigInteger certSerialNumber = new BigInteger(Long.toString(now));

        SubjectPublicKeyInfo subjectPublicKeyInfo = SubjectPublicKeyInfo.getInstance(
            keyPair.getPublic().getEncoded()
        );

        X509v3CertificateBuilder certificateBuilder = new X509v3CertificateBuilder(
            dnName,
            certSerialNumber,
            startDate,
            endDate,
            dnName,
            subjectPublicKeyInfo
        );

        ContentSigner contentSigner = new JcaContentSignerBuilder("SHA256WithRSA")
            .setProvider(BouncyCastleProvider.PROVIDER_NAME)
            .build(keyPair.getPrivate());

        return new JcaX509CertificateConverter()
            .setProvider(BouncyCastleProvider.PROVIDER_NAME)
            .getCertificate(certificateBuilder.build(contentSigner));
    }
}
