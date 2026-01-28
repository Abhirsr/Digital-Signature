package com.digi.service;

import com.digi.model.SigningProfile;
import com.digi.repository.SigningProfileRepository;
import com.itextpdf.text.Rectangle;
import com.itextpdf.text.pdf.PdfReader;
import com.itextpdf.text.pdf.PdfSignatureAppearance;
import com.itextpdf.text.pdf.PdfStamper;
import com.itextpdf.text.pdf.security.*;
import org.bouncycastle.jce.provider.BouncyCastleProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.security.KeyStore;
import java.security.PrivateKey;
import java.security.Security;
import java.security.cert.Certificate;
import java.util.Date;

@Service
public class PdfSignatureService {

    private static final String KEY_ALIAS = "pdfsigner";
    private static final String KEYSTORE_PASSWORD = "password";

    @Autowired
    private SigningProfileRepository profileRepository;

    static {
        Security.addProvider(new BouncyCastleProvider());
    }

    @Transactional(readOnly = true)
    public byte[] signPdf(Long profileId, byte[] pdfBytes, String reason, String location, 
                         float llx, float lly, float urx, float ury, Float fontSize) throws Exception {
        PdfReader reader = null;
        ByteArrayOutputStream outputStream = null;
        PdfStamper stamper = null;
        
        try {
            // Fetch profile
            SigningProfile profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new Exception("Signing profile not found"));

            // Load user's keystore
            KeyStore keystore = KeyStore.getInstance("PKCS12");
            keystore.load(new ByteArrayInputStream(profile.getKeystore()), KEYSTORE_PASSWORD.toCharArray());

            // Get private key and certificate
            PrivateKey privateKey = (PrivateKey) keystore.getKey(KEY_ALIAS, KEYSTORE_PASSWORD.toCharArray());
            Certificate[] certificateChain = keystore.getCertificateChain(KEY_ALIAS);

            if (certificateChain == null || certificateChain.length == 0) {
                throw new Exception("Certificate chain not found in keystore");
            }

            // Create PDF reader
            reader = new PdfReader(pdfBytes);
            outputStream = new ByteArrayOutputStream();

            // Create stamper for signing
            stamper = PdfStamper.createSignature(reader, outputStream, '\0');

            // Configure signature appearance
            PdfSignatureAppearance appearance = stamper.getSignatureAppearance();
            appearance.setReason(reason);
            appearance.setLocation(location);

            appearance.setVisibleSignature(
                new Rectangle(llx, lly, urx, ury),
                1,  // Page number (1 = first page)
                "signature"  // Field name
            );
            
            if (fontSize != null && fontSize > 0) {
                 com.itextpdf.text.Font font = new com.itextpdf.text.Font(com.itextpdf.text.Font.FontFamily.HELVETICA, fontSize);
                 appearance.setLayer2Font(font);
            }
            
            // Customized Visual Text
            String visualText = "Digitally Signed by: " + profile.getUser().getFullName() + "\n" +
                              "Designation: " + profile.getDesignation() + "\n" +
                              "Organization: " + profile.getOrganization() + "\n" +
                              "Date: " + new Date().toString();
                              
            appearance.setLayer2Text(visualText);

            // Create external signature
            ExternalSignature externalSignature = new PrivateKeySignature(
                privateKey,
                DigestAlgorithms.SHA256,
                BouncyCastleProvider.PROVIDER_NAME
            );

            ExternalDigest externalDigest = new BouncyCastleDigest();

            // Sign the document
            MakeSignature.signDetached(
                appearance,
                externalDigest,
                externalSignature,
                certificateChain,
                null,
                null,
                null,
                0,
                MakeSignature.CryptoStandard.CMS
            );

            return outputStream.toByteArray();
            
        } catch (com.itextpdf.text.exceptions.InvalidPdfException e) {
            throw new Exception("Invalid or corrupted PDF file. Please ensure the PDF is valid and not password-protected.", e);
        } catch (Exception e) {
            throw new Exception("Error signing PDF: " + e.getMessage(), e);
        } finally {
            if (stamper != null) {
                try {
                    stamper.close();
                } catch (Exception ignored) {}
            }
            if (reader != null) {
                try {
                    reader.close();
                } catch (Exception ignored) {}
            }
        }
    }
}
